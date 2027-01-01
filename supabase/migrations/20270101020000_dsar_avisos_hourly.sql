-- E058: aviso aos administradores quando entra pedido do titular (LGPD art. 18)
-- e lembrete quando o prazo de 15 dias esta a 3 dias ou menos.
--
-- Por que existe: `dsar_requests` (20261202080000) guarda o pedido com `due_at`
-- de 15 dias e um trigger de `updated_at`, mas NADA avisa quem tem que atender;
-- o contador so aparece para quem abre /admin/dsar. A edge `dsar-avisos` faz o
-- envio e esta migration:
--   1. cria as duas colunas de controle do aviso (uma para o aviso de pedido
--      novo, outra para o lembrete de vencimento), para o job ser idempotente:
--      mesma hora rodando de novo = 0 e-mail;
--   2. registra o segredo do cron em `cron_secrets` (gate x-cron-secret);
--   3. agenda `dsar-avisos-hourly` de hora em hora via pg_net, no molde da
--      20261207030000;
--   4. falha o deploy se alguma peca nao ficou instalada.
--
-- Nao muda o prazo de 15 dias, nao mexe em RLS (colunas novas herdam as
-- policies existentes; o job roda com service_role) e nao envia e-mail ao
-- titular nem a outra empresa.
--
-- Aprovacao humana: esta migration e R3 (spec E058 "aprovacao humana: sim,
-- antes de aplicar ou mergear"). NAO aplicar em producao sem o sim do dono.

-- ---------------------------------------------------------------------------
-- 1. Colunas de controle do aviso.
--    aviso_enviado_em: quando o aviso de pedido novo saiu para os admins.
--    lembrete_vencimento_em: quando o lembrete de vencimento (<= 3 dias) saiu.
-- ---------------------------------------------------------------------------
ALTER TABLE public.dsar_requests
  ADD COLUMN IF NOT EXISTS aviso_enviado_em timestamptz,
  ADD COLUMN IF NOT EXISTS lembrete_vencimento_em timestamptz;

COMMENT ON COLUMN public.dsar_requests.aviso_enviado_em IS
  'E058: quando a edge dsar-avisos avisou os administradores da empresa sobre o pedido novo. NULL = ainda nao avisado.';
COMMENT ON COLUMN public.dsar_requests.lembrete_vencimento_em IS
  'E058: quando a edge dsar-avisos enviou o lembrete de prazo (<= 3 dias para due_at). NULL = ainda nao lembrado.';

-- Indice parcial para o job achar rapido o que falta avisar/lembrar.
CREATE INDEX IF NOT EXISTS idx_dsar_requests_aviso_pendente
  ON public.dsar_requests (due_at)
  WHERE status IN ('pending', 'in_progress')
    AND (aviso_enviado_em IS NULL OR lembrete_vencimento_em IS NULL);

-- ---------------------------------------------------------------------------
-- 2. Segredo do cron (mesmo molde de sync-fonte-externa / data-retention-enforcer).
--    RLS sem policy: so service_role le. A edge compara com x-cron-secret.
-- ---------------------------------------------------------------------------
INSERT INTO public.cron_secrets (name) VALUES ('dsar-avisos')
ON CONFLICT (name) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 3. Job horario: minuto 27 para nao cair junto com :00/:05/:15/:20/:35.
-- ---------------------------------------------------------------------------
DO $cron$
DECLARE
  v_jobname text := 'dsar-avisos-hourly';
  v_fn      text := 'dsar-avisos';
  v_secret  text;
  v_apikey  text;
  v_cmd     text;
BEGIN
  IF to_regclass('cron.job') IS NULL THEN
    RAISE NOTICE 'pg_cron ausente neste banco: job % NAO agendado', v_jobname;
    RETURN;
  END IF;

  SELECT secret INTO v_secret FROM public.cron_secrets WHERE name = v_fn;
  IF v_secret IS NULL THEN
    RAISE EXCEPTION 'segredo ausente para %', v_fn;
  END IF;

  -- Sem o segredo nao ha job: nao cai no fallback de anon key de outro job.
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE command LIKE '%/functions/v1/%') THEN
    RAISE EXCEPTION 'nenhum job existente em cron.job com apikey para reaproveitar: agende % pelo painel', v_jobname;
  END IF;

  -- A anon key nao entra no repo: reaproveitada de um job que ja existe em
  -- producao (mesma tecnica de 20261123220000 e 20261207030000).
  SELECT COALESCE(
           substring(command FROM '''apikey''\s*,\s*''([^'']+)'''),
           substring(command FROM '''apikey''\s*:\s*''([^'']+)'''),
           substring(command FROM 'Bearer ([A-Za-z0-9_\.\-]+)')
         )
    INTO v_apikey
    FROM cron.job
   WHERE command LIKE '%/functions/v1/%'
     AND COALESCE(
           substring(command FROM '''apikey''\s*,\s*''([^'']+)'''),
           substring(command FROM '''apikey''\s*:\s*''([^'']+)'''),
           substring(command FROM 'Bearer ([A-Za-z0-9_\.\-]+)')
         ) IS NOT NULL
   ORDER BY jobid
   LIMIT 1;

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
  PERFORM cron.schedule(v_jobname, '27 * * * *', v_cmd);
  RAISE NOTICE 'job % agendado (27 * * * *)', v_jobname;
END
$cron$;

-- ---------------------------------------------------------------------------
-- 4. Fechar a prova do que ficou instalado: se faltar peca, o deploy falha aqui.
-- ---------------------------------------------------------------------------
DO $fecha$
DECLARE
  v_faltando text[] := ARRAY[]::text[];
  v_tem_job  int;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                  WHERE table_schema = 'public' AND table_name = 'dsar_requests'
                    AND column_name = 'aviso_enviado_em') THEN
    v_faltando := v_faltando || ARRAY['dsar_requests.aviso_enviado_em'];
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                  WHERE table_schema = 'public' AND table_name = 'dsar_requests'
                    AND column_name = 'lembrete_vencimento_em') THEN
    v_faltando := v_faltando || ARRAY['dsar_requests.lembrete_vencimento_em'];
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.cron_secrets WHERE name = 'dsar-avisos') THEN
    v_faltando := v_faltando || ARRAY['cron_secrets.dsar-avisos'];
  END IF;
  -- pg_cron e pre-instalado no Supabase (schema extensions), nem sempre refletido
  -- aqui: so falha quando o catalogo existe e o job nao esta la.
  IF to_regclass('cron.job') IS NOT NULL THEN
    EXECUTE 'SELECT 1 FROM cron.job WHERE jobname = ''dsar-avisos-hourly'''
      INTO v_tem_job;
    IF v_tem_job IS NULL THEN
      v_faltando := v_faltando || ARRAY['cron.job.dsar-avisos-hourly'];
    END IF;
  END IF;
  IF array_length(v_faltando, 1) > 0 THEN
    RAISE EXCEPTION 'E058 incompleta, faltando: %', array_to_string(v_faltando, ', ');
  END IF;
END
$fecha$;
