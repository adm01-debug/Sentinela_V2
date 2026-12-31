-- Habilita o expurgo por politica de retencao: corrige a FK que o faria falhar
-- e agenda o job.
--
-- Contexto: `data_retention_policies` aceita seis `data_type`, mas so dois
-- tinham efeito (`recordings` via upload-recording-chunk e `file_transfers` via
-- expire-recordings). `screen_captures`, `keystroke_logs`, `activities` e
-- `security_violations` cresciam sem limite e a politica cadastrada em
-- /admin/retention nao descartava nada. A edge `data-retention-enforcer` entra
-- no mesmo PR.

-- 1) whatsapp_message_logs.violation_id referencia security_violations SEM
--    clausula ON DELETE, o que no PostgreSQL significa NO ACTION. Resultado: o
--    expurgo de violacoes antigas FALHARIA com violacao de chave estrangeira
--    em toda violacao que ja gerou mensagem de WhatsApp — e o canal WhatsApp
--    tem trafego real medido neste projeto. ON DELETE SET NULL preserva o log
--    da mensagem (que e prova de notificacao) e solta apenas o vinculo.
DO $fk$
DECLARE
  v_constraint text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables
                  WHERE table_schema = 'public' AND table_name = 'whatsapp_message_logs') THEN
    RAISE NOTICE 'whatsapp_message_logs ausente: nada a corrigir';
    RETURN;
  END IF;

  SELECT con.conname INTO v_constraint
    FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    JOIN pg_class fre ON fre.oid = con.confrelid
   WHERE nsp.nspname = 'public'
     AND rel.relname = 'whatsapp_message_logs'
     AND fre.relname = 'security_violations'
     AND con.contype = 'f'
     -- 'a' = NO ACTION; so mexe se ainda estiver no default perigoso.
     AND con.confdeltype = 'a'
   LIMIT 1;

  IF v_constraint IS NULL THEN
    RAISE NOTICE 'FK de whatsapp_message_logs ja tem ON DELETE definido: nada a corrigir';
    RETURN;
  END IF;

  EXECUTE format('ALTER TABLE public.whatsapp_message_logs DROP CONSTRAINT %I', v_constraint);
  ALTER TABLE public.whatsapp_message_logs
    ADD CONSTRAINT whatsapp_message_logs_violation_id_fkey
    FOREIGN KEY (violation_id) REFERENCES public.security_violations(id) ON DELETE SET NULL;
  RAISE NOTICE 'FK % recriada com ON DELETE SET NULL', v_constraint;
END
$fk$;

-- 2) Indices que o expurgo usa. Sem eles, cada execucao varre a tabela inteira.
--    CREATE INDEX simples (nao CONCURRENTLY): o gateway envolve em transacao.
CREATE INDEX IF NOT EXISTS screen_captures_captured_at_idx
  ON public.screen_captures (captured_at);
CREATE INDEX IF NOT EXISTS keystroke_logs_recorded_at_idx
  ON public.keystroke_logs (recorded_at);

-- `public.activities` e uma VIEW auto-atualizavel em producao, nao tabela:
-- indice em view e proibido (SQLSTATE 42809 "cannot create index on relation
-- activities / This operation is not supported for views", visto no deploy
-- 46804295439, que abortou a migration inteira). Evidencia do tipo:
-- src/integrations/supabase/types.ts gera `Insert`/`Update` para `activities` e
-- apenas `Row` para as views nao atualizaveis (all_keystroke_logs,
-- recent_activities, ...). O bloco abaixo indexa a TABELA BASE da view,
-- resolvida por pg_rewrite/pg_depend, e serve tambem ao caso de `activities`
-- virar tabela um dia.
DO $idx$
DECLARE
  v_target regclass := to_regclass('public.activities');
  v_kind   "char";
  v_base   oid;
  v_name   text;
BEGIN
  IF v_target IS NULL THEN
    RAISE NOTICE 'public.activities ausente: nada a indexar';
    RETURN;
  END IF;

  SELECT relkind INTO v_kind FROM pg_class WHERE oid = v_target;

  IF v_kind IN ('r', 'p') THEN
    v_base := v_target;
  ELSE
    -- Tabela base da view: dependencia da regra de reescrita (_RETURN) para uma
    -- relacao real que tenha a coluna de tempo usada pelo expurgo.
    SELECT d.refobjid INTO v_base
      FROM pg_depend d
      JOIN pg_rewrite r ON r.oid = d.objid
      JOIN pg_class   c ON c.oid = d.refobjid
      JOIN pg_attribute a
        ON a.attrelid = c.oid AND a.attname = 'created_at' AND a.attnum > 0 AND NOT a.attisdropped
     WHERE r.ev_class = v_target
       AND d.classid = 'pg_rewrite'::regclass
       AND d.refclassid = 'pg_class'::regclass
       AND d.refobjid <> v_target
       AND c.relkind IN ('r', 'p')
     ORDER BY d.refobjid
     LIMIT 1;
  END IF;

  IF v_base IS NULL THEN
    RAISE NOTICE 'tabela base de public.activities nao resolvida: indice nao criado';
    RETURN;
  END IF;

  v_name := (SELECT relname FROM pg_class WHERE oid = v_base) || '_created_at_idx';
  EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON %s (created_at)', v_name, v_base::regclass);
  RAISE NOTICE 'indice % criado em %', v_name, v_base::regclass;
END
$idx$;

-- 3) Segredo e agendamento do job. Diario as 03:40 UTC: depois dos cleanups de
--    03:00/03:10 e antes do baseline de 04:12.
INSERT INTO public.cron_secrets (name) VALUES ('data-retention-enforcer')
ON CONFLICT (name) DO NOTHING;

DO $cron$
DECLARE
  v_jobname text := 'data-retention-enforcer-daily';
  v_fn      text := 'data-retention-enforcer';
  v_secret  text;
  v_apikey  text;
  v_cmd     text;
BEGIN
  -- Preview/branch sem pg_cron: sem o schema cron nao ha job para ler nem
  -- (re)agendar. Em producao a extensao existe e o bloco roda normalmente.
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise notice 'pg_cron ausente neste ambiente: cron nao agendado';
    return;
  end if;

  SELECT secret INTO v_secret FROM public.cron_secrets WHERE name = v_fn;
  IF v_secret IS NULL THEN
    RAISE EXCEPTION 'segredo ausente para %', v_fn;
  END IF;

  -- A anon key nao entra no repo: e reaproveitada de um job existente em
  -- cron.job (mesma tecnica das migrations 20261123220000 e 20261202020000).
  SELECT coalesce(
           substring(command from '''apikey''\s*,\s*''([^'']+)'''),
           substring(command from '''apikey''\s*:\s*''([^'']+)'''),
           substring(command from 'Bearer ([A-Za-z0-9_\.\-]+)')
         )
    INTO v_apikey
    FROM cron.job
   WHERE command LIKE '%/functions/v1/%'
     AND coalesce(
           substring(command from '''apikey''\s*,\s*''([^'']+)'''),
           substring(command from '''apikey''\s*:\s*''([^'']+)'''),
           substring(command from 'Bearer ([A-Za-z0-9_\.\-]+)')
         ) IS NOT NULL
   ORDER BY jobid
   LIMIT 1;

  -- Ambiente novo/CI nao tem job anterior de onde copiar a chave; o cofre

  -- (20261123220000_cron_secrets_auth_jobs.sql) e a fonte correta.

  if v_apikey is null then

    select secret into v_apikey from public.cron_secrets where name = 'public-apikey';

  end if;


  IF v_apikey IS NULL THEN
    RAISE EXCEPTION
      'nenhum job existente em cron.job com apikey para reaproveitar: agende % pelo painel',
      v_jobname;
  END IF;

  v_cmd := format(
    'select net.http_post(url:=%L, headers:=jsonb_build_object(''Content-Type'',''application/json'',''apikey'',%L,''Authorization'',%L,''x-cron-secret'',%L), timeout_milliseconds:=120000, body:=%L::jsonb);',
    'https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/' || v_fn,
    v_apikey,
    'Bearer ' || v_apikey,
    v_secret,
    '{"trigger":"cron"}'
  );

  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = v_jobname) THEN
    PERFORM cron.unschedule(v_jobname);
  END IF;
  PERFORM cron.schedule(v_jobname, '40 3 * * *', v_cmd);
  RAISE NOTICE 'job % agendado (40 3 * * *)', v_jobname;
END
$cron$;

COMMENT ON TABLE public.data_retention_policies IS
  'Retencao por tipo de dado. Aplicada por: upload-recording-chunk (recordings), expire-recordings (file_transfers) e data-retention-enforcer (screenshots, keystrokes, activity_logs, violations). Sem politica ativa nada e descartado.';
