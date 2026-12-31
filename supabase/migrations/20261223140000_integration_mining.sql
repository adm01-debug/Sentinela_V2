-- ===========================================================================
-- Integration mining: quem fala com quem, por qual ferramenta e por quanto tempo.
-- (roadmap: integration mining — Slack/Teams/Jira/Salesforce/O365)
--
-- O Sentinela ja sabe quanto tempo o empregado passa em cada janela. O que
-- faltava e a ARESTA: com quem ele trocou mensagem, em qual canal, e se essa
-- conversa atravessou o horario de trabalho. E a aresta que responde "esta
-- equipe esta integrada?" ou "este colaborador esta isolado antes de sair?".
--
-- Por que a fonte e tabela e nao uma edge que chama a API da ferramenta:
--   * o conector (Slack app, Jira OAuth...) entrega o evento para uma edge
--     que so grava em `collaboration_events`. A agregacao fica no banco,
--     onde a RLS protege por empresa e o juridico pode reconferir a conta.
--   * nenhum token de ferramenta de terceiro passa pelo navegador.
--
-- PRIVACIDADE (LGPD art. 6, III / art. 46):
--   * `participants` guarda NOME normalizado, nunca o conteudo da mensagem.
--     O conteudo nao e coletado; `subject_hash` e hash do assunto quando a
--     integracao exige categorizar, sem guardar o texto.
--   * `metadata` e jsonb LIVRE mas o insert e feito por service_role via
--     edge; `authenticated` so le. Nao ha policy de INSERT para usuario.
--   * retencao: `collaboration_retention_days` (padrao 180) e aplicada pela
--     RPC `collaboration_purge`, chamada pelo enforcer de retencao ja
--     existente. Evento vencido nao aparece em nenhuma agregacao.
--
-- Medida honesta: mensagem nao e produtividade. A tela chama isso de
-- "intensidade de colaboracao" e cruza com horas trabalhadas para nao
-- premiar quem conversa mais.
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- 1) Conexao: qual ferramenta esta ligada em qual empresa.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.collaboration_connectors (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id   uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  provider     text NOT NULL
               CHECK (provider IN ('slack', 'teams', 'jira', 'salesforce', 'o365')),
  label        text,
  secret_ref   text,                -- nome do secret no Vault/edge env, nunca o token
  enabled      boolean NOT NULL DEFAULT true,
  last_sync_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, provider, label)
);

COMMENT ON COLUMN public.collaboration_connectors.secret_ref IS
  'Nome do secret (Vault/edge env). O token em si nunca e gravado nesta tabela.';

-- ---------------------------------------------------------------------------
-- 2) Evento bruto de colaboracao. Sem conteudo de mensagem.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.collaboration_events (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id    uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  connector_id  uuid REFERENCES public.collaboration_connectors(id) ON DELETE SET NULL,
  provider      text NOT NULL
                CHECK (provider IN ('slack', 'teams', 'jira', 'salesforce', 'o365')),
  channel_kind  text NOT NULL DEFAULT 'message'
                CHECK (channel_kind IN ('message', 'call', 'meeting', 'issue', 'comment', 'email')),
  channel_ref   text,               -- id/nome do canal no provedor (ex.: C0123, PROJ-4)
  participants  text[] NOT NULL DEFAULT '{}',
  subject_hash  text,
  occurred_at   timestamptz NOT NULL,
  duration_min  integer CHECK (duration_min IS NULL OR duration_min >= 0),
  external_id   text,
  metadata      jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now(),
  CHECK (cardinality(participants) > 0)
);

-- Mesmo evento entregue duas vezes (retry do webhook) nao duplica a aresta.
CREATE UNIQUE INDEX IF NOT EXISTS collaboration_events_dedupe
  ON public.collaboration_events (company_id, provider, external_id)
  WHERE external_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS collaboration_events_company_time
  ON public.collaboration_events (company_id, occurred_at DESC);

-- Consulta por participante (nome normalizado dentro do array).
CREATE INDEX IF NOT EXISTS collaboration_events_participants
  ON public.collaboration_events USING gin (participants);

-- ---------------------------------------------------------------------------
-- 3) Configuracao de retencao e de janela de analise.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.collaboration_settings (
  company_id           uuid PRIMARY KEY REFERENCES public.companies(id) ON DELETE CASCADE,
  retention_days       integer NOT NULL DEFAULT 180
                       CHECK (retention_days BETWEEN 7 AND 3650),
  fora_do_expediente   boolean NOT NULL DEFAULT true,  -- sinal de sobrecarga
  min_eventos_por_par  integer NOT NULL DEFAULT 3
                       CHECK (min_eventos_por_par BETWEEN 1 AND 1000),
  updated_at           timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 4) Triggers de updated_at.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.collaboration_touch()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $fn$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END
$fn$;

DROP TRIGGER IF EXISTS collaboration_connectors_touch ON public.collaboration_connectors;
CREATE TRIGGER collaboration_connectors_touch
  BEFORE UPDATE ON public.collaboration_connectors
  FOR EACH ROW EXECUTE FUNCTION public.collaboration_touch();

DROP TRIGGER IF EXISTS collaboration_settings_touch ON public.collaboration_settings;
CREATE TRIGGER collaboration_settings_touch
  BEFORE UPDATE ON public.collaboration_settings
  FOR EACH ROW EXECUTE FUNCTION public.collaboration_touch();

-- ---------------------------------------------------------------------------
-- 5) RLS: leitura por empresa; escrita de conector so admin.
--    Eventos: sem INSERT/UPDATE/DELETE para `authenticated` (so service_role).
-- ---------------------------------------------------------------------------
ALTER TABLE public.collaboration_connectors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_events     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_settings   ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "collaboration_connectors_select" ON public.collaboration_connectors;
CREATE POLICY "collaboration_connectors_select" ON public.collaboration_connectors
  FOR SELECT TO authenticated
  USING (public.user_in_company(auth.uid(), company_id));

DROP POLICY IF EXISTS "collaboration_connectors_admin" ON public.collaboration_connectors;
CREATE POLICY "collaboration_connectors_admin" ON public.collaboration_connectors
  FOR ALL TO authenticated
  USING (
    public.user_in_company(auth.uid(), company_id)
    AND public.has_role(auth.uid(), 'admin'::app_role)
  )
  WITH CHECK (
    public.user_in_company(auth.uid(), company_id)
    AND public.has_role(auth.uid(), 'admin'::app_role)
  );

DROP POLICY IF EXISTS "collaboration_events_select" ON public.collaboration_events;
CREATE POLICY "collaboration_events_select" ON public.collaboration_events
  FOR SELECT TO authenticated
  USING (public.user_in_company(auth.uid(), company_id));

DROP POLICY IF EXISTS "collaboration_settings_select" ON public.collaboration_settings;
CREATE POLICY "collaboration_settings_select" ON public.collaboration_settings
  FOR SELECT TO authenticated
  USING (public.user_in_company(auth.uid(), company_id));

DROP POLICY IF EXISTS "collaboration_settings_admin" ON public.collaboration_settings;
CREATE POLICY "collaboration_settings_admin" ON public.collaboration_settings
  FOR ALL TO authenticated
  USING (
    public.user_in_company(auth.uid(), company_id)
    AND public.has_role(auth.uid(), 'admin'::app_role)
  )
  WITH CHECK (
    public.user_in_company(auth.uid(), company_id)
    AND public.has_role(auth.uid(), 'admin'::app_role)
  );

-- O Supabase aplica DEFAULT PRIVILEGES que concedem ALL em toda tabela nova
-- para anon/authenticated/service_role. Por isso o GRANT abaixo NAO basta para
-- limitar escrita: e preciso REVOGAR antes e reconceder so o necessario.
REVOKE ALL ON public.collaboration_connectors FROM anon, authenticated;
REVOKE ALL ON public.collaboration_events     FROM anon, authenticated;
REVOKE ALL ON public.collaboration_settings   FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.collaboration_connectors TO authenticated;
-- Evento e escrita apenas por service_role (edge do conector). Usuario le.
GRANT SELECT ON public.collaboration_events TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.collaboration_settings TO authenticated;

-- ---------------------------------------------------------------------------
-- 6) Settings com fallback: chamada sem linha devolve o padrao.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.collaboration_settings_for(_company_id uuid)
RETURNS TABLE (retention_days integer, fora_do_expediente boolean, min_eventos_por_par integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
  SELECT
    COALESCE(s.retention_days, 180),
    COALESCE(s.fora_do_expediente, true),
    COALESCE(s.min_eventos_por_par, 3)
  FROM (SELECT 1) AS x
  LEFT JOIN public.collaboration_settings s ON s.company_id = _company_id
$fn$;

GRANT EXECUTE ON FUNCTION public.collaboration_settings_for(uuid) TO authenticated;

-- ---------------------------------------------------------------------------
-- 7) Rede de colaboracao: pares que trocaram evento no periodo.
--    Par e sempre (a < b) para nao contar duas vezes. A duracao e somada por
--    aresta (nao por participante), senao uma call de 3 pessoas viraria 3x.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.collaboration_network(
  p_company_id uuid,
  p_de         date DEFAULT (CURRENT_DATE - 29),
  p_ate        date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  pessoa_a         text,
  pessoa_b         text,
  eventos          integer,
  canais           integer,
  provedores       text[],
  minutos          integer,
  ultima_interacao timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
  WITH cfg AS (
    SELECT * FROM public.collaboration_settings_for(p_company_id)
  ),
  ev AS (
    SELECT e.id, e.provider, e.channel_ref, e.participants, e.occurred_at,
           COALESCE(e.duration_min, 0) AS minutos
    FROM public.collaboration_events e, cfg c
    WHERE e.company_id = p_company_id
      AND e.occurred_at::date BETWEEN p_de AND p_ate
      AND e.occurred_at >= now() - make_interval(days => c.retention_days)
  ),
  nomes AS (
    SELECT DISTINCT ev.id, lower(trim(p.nome)) AS nome
    FROM ev
    CROSS JOIN LATERAL unnest(ev.participants) AS p(nome)
    WHERE trim(p.nome) <> ''
  ),
  pares AS (
    SELECT a.nome AS pessoa_a, b.nome AS pessoa_b, ev.id, ev.provider, ev.channel_ref,
           ev.minutos, ev.occurred_at
    FROM ev
    JOIN nomes a ON a.id = ev.id
    JOIN nomes b ON b.id = ev.id AND b.nome > a.nome
  )
  SELECT
    p.pessoa_a,
    p.pessoa_b,
    COUNT(DISTINCT p.id)::integer,
    COUNT(DISTINCT p.provider || ':' || COALESCE(p.channel_ref, ''))::integer,
    ARRAY_AGG(DISTINCT p.provider ORDER BY p.provider)::text[],
    COALESCE(SUM(p.minutos), 0)::integer,
    MAX(p.occurred_at)
  FROM pares p
  GROUP BY p.pessoa_a, p.pessoa_b
  HAVING COUNT(DISTINCT p.id) >= (SELECT min_eventos_por_par FROM cfg)
$fn$;

GRANT EXECUTE ON FUNCTION public.collaboration_network(uuid, date, date) TO authenticated;

-- ---------------------------------------------------------------------------
-- 8) Perfil de colaboracao por pessoa: com quantos fala, por quantos canais,
--    quanto tempo, e quanto disso caiu fora do expediente.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.collaboration_people(
  p_company_id uuid,
  p_de         date DEFAULT (CURRENT_DATE - 29),
  p_ate        date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  pessoa              text,
  eventos             integer,
  pares               integer,
  provedores          text[],
  minutos             integer,
  minutos_fora_expediente integer,
  pct_fora_expediente numeric,
  primeira            timestamptz,
  ultima              timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
  WITH cfg AS (
    SELECT * FROM public.collaboration_settings_for(p_company_id)
  ),
  ev AS (
    SELECT e.id, e.provider, e.participants, e.occurred_at,
           COALESCE(e.duration_min, 0) AS minutos,
           c.fora_do_expediente
    FROM public.collaboration_events e, cfg c
    WHERE e.company_id = p_company_id
      AND e.occurred_at::date BETWEEN p_de AND p_ate
      AND e.occurred_at >= now() - make_interval(days => c.retention_days)
  ),
  nomes AS (
    SELECT DISTINCT ev.id, lower(trim(p.nome)) AS nome
    FROM ev
    CROSS JOIN LATERAL unnest(ev.participants) AS p(nome)
    WHERE trim(p.nome) <> ''
  ),
  por_pessoa AS (
    -- uma linha por (pessoa, evento): a duracao do evento entra uma vez so
    SELECT DISTINCT
      n.nome,
      ev.id,
      ev.provider,
      ev.minutos,
      ev.occurred_at,
      -- expediente: seg-sex, 08:00-18:00 no fuso de referencia
      NOT (
        extract(isodow FROM ev.occurred_at AT TIME ZONE 'America/Sao_Paulo') BETWEEN 1 AND 5
        AND extract(hour FROM ev.occurred_at AT TIME ZONE 'America/Sao_Paulo') BETWEEN 8 AND 17
      ) AS fora
    FROM nomes n
    JOIN ev ON ev.id = n.id
  ),
  agregado AS (
    SELECT
      pp.nome,
      COUNT(*)::integer AS eventos,
      ARRAY_AGG(DISTINCT pp.provider ORDER BY pp.provider)::text[] AS provedores,
      COALESCE(SUM(pp.minutos), 0)::integer AS minutos,
      COALESCE(SUM(CASE WHEN pp.fora THEN pp.minutos ELSE 0 END), 0)::integer AS minutos_fora,
      MIN(pp.occurred_at) AS primeira,
      MAX(pp.occurred_at) AS ultima
    FROM por_pessoa pp
    GROUP BY pp.nome
  ),
  -- pares contados direto do evento, sem o limiar min_eventos_por_par: o
  -- "com quem eu falei" nao depende de ter falado muito com a pessoa.
  rede AS (
    SELECT DISTINCT n.nome, m.nome AS par
    FROM nomes n
    JOIN nomes m ON m.id = n.id AND m.nome <> n.nome
  ),
  pares AS (
    SELECT nome, COUNT(DISTINCT par)::integer AS pares FROM rede GROUP BY nome
  )
  SELECT
    a.nome,
    a.eventos,
    COALESCE(p.pares, 0),
    a.provedores,
    a.minutos,
    a.minutos_fora,
    CASE
      WHEN a.minutos = 0 THEN NULL
      ELSE round(a.minutos_fora::numeric * 100 / a.minutos::numeric, 1)
    END,
    a.primeira,
    a.ultima
  FROM agregado a
  LEFT JOIN pares p ON p.nome = a.nome
$fn$;

GRANT EXECUTE ON FUNCTION public.collaboration_people(uuid, date, date) TO authenticated;

-- ---------------------------------------------------------------------------
-- 9) Retencao: apaga evento vencido. Chamada pelo enforcer de retencao.
--    Devolve quantas linhas sairam para o log do enforcer conferir.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.collaboration_purge(p_company_id uuid DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_total integer := 0;
  v_apagadas integer;
  r record;
  v_dias integer;
BEGIN
  FOR r IN
    SELECT c.id AS company_id
    FROM public.companies c
    WHERE p_company_id IS NULL OR c.id = p_company_id
  LOOP
    -- funcao RETURNS TABLE nao expoe campo via (registro).campo: le escalar.
    SELECT s.retention_days INTO v_dias
    FROM public.collaboration_settings_for(r.company_id) AS s;

    DELETE FROM public.collaboration_events e
    WHERE e.company_id = r.company_id
      AND e.occurred_at < now() - make_interval(days => COALESCE(v_dias, 180));
    GET DIAGNOSTICS v_apagadas = ROW_COUNT;
    v_total := v_total + v_apagadas;
  END LOOP;

  RETURN v_total;
END
$fn$;

REVOKE ALL ON FUNCTION public.collaboration_purge(uuid) FROM anon, authenticated;

-- ---------------------------------------------------------------------------
-- 10) Verificacao. Se qualquer linha abaixo aparecer na saida, a migration
--     ficou pela metade e precisar ser revista.
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  v_falta text;
BEGIN
  SELECT string_agg(t, ', ') INTO v_falta
  FROM unnest(ARRAY[
    'collaboration_connectors', 'collaboration_events', 'collaboration_settings'
  ]) AS t
  WHERE NOT EXISTS (
    SELECT 1 FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = t AND c.relkind = 'r'
  );
  IF v_falta IS NOT NULL THEN
    RAISE EXCEPTION 'tabelas ausentes apos a migration: %', v_falta;
  END IF;

  SELECT string_agg(t, ', ') INTO v_falta
  FROM unnest(ARRAY[
    'collaboration_connectors', 'collaboration_events', 'collaboration_settings'
  ]) AS t
  WHERE NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = t
  );
  IF v_falta IS NOT NULL THEN
    RAISE EXCEPTION 'tabelas sem policy de RLS: %', v_falta;
  END IF;

  -- evento de colaboracao nao pode ser escrito por usuario comum.
  -- Conferido no catalogo (information_schema), onde o privilegio efetivo
  -- por role aparece independente do role da sessao que esta aplicando.
  IF EXISTS (
    SELECT 1 FROM information_schema.role_table_grants g
    WHERE g.table_schema = 'public' AND g.table_name = 'collaboration_events'
      AND g.grantee = 'authenticated'
      AND g.privilege_type IN ('INSERT', 'UPDATE', 'DELETE')
  ) THEN
    RAISE EXCEPTION 'authenticated nao pode escrever em collaboration_events';
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.role_table_grants g
    WHERE g.table_schema = 'public' AND g.table_name IN (
      'collaboration_events', 'collaboration_connectors', 'collaboration_settings'
    )
      AND g.grantee = 'anon'
  ) THEN
    RAISE EXCEPTION 'anon nao pode ter privilegio nas tabelas de colaboracao';
  END IF;
END
$$;
