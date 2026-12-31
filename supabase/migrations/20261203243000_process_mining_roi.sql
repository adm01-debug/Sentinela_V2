-- ===========================================================================
-- Process mining do ciclo de vida de incidentes + ROI do tratamento.
-- (roadmap: process mining / ROI)
--
-- O Sentinela nao tem funil comercial: tem INCIDENTE. O processo real e
--   detectado -> empregado notificado -> reconhecido -> resolvido
-- e cada uma dessas etapas tem timestamp proprio em security_violations:
--   created_at, employee_notified_at, employee_acknowledged_at, resolved_at.
-- Nao ha coletor novo. O que faltava era transformar esses carimbos em
-- processo: quantas etapas seguiram na ordem correta, quanto a etapa levou,
-- e quanto tempo o tratamento economizou.
--
-- ROI e o que o negocio pergunta: "quantas horas de gestor esta automacao
-- devolve por mes?". Calculado como tempo de espera entre a DETECCAO e a
-- RESOLUCAO, multiplicado pelo custo/hora configurado por empresa. NAO e
-- economia de multa nem de vazamento — isso e hipotese, nao medida.
--
-- Etapas fora de ordem (resolvido antes de notificado) NAO sao corrigidas em
-- silencio: contam em `com_quebra_ordem`, porque incidente assim e defeito de
-- processo e precisa aparecer na tela.
-- ===========================================================================

CREATE TABLE IF NOT EXISTS public.process_mining_settings (
  company_id   uuid PRIMARY KEY REFERENCES public.companies(id) ON DELETE CASCADE,
  custo_hora   numeric(10, 2) NOT NULL DEFAULT 80.00
               CHECK (custo_hora >= 0 AND custo_hora <= 100000),
  sla_horas    integer NOT NULL DEFAULT 48
               CHECK (sla_horas BETWEEN 1 AND 8760),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.process_mining_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "process_mining_settings_select" ON public.process_mining_settings;
CREATE POLICY "process_mining_settings_select" ON public.process_mining_settings
  FOR SELECT TO authenticated
  USING (public.user_in_company(auth.uid(), company_id));

DROP POLICY IF EXISTS "process_mining_settings_admin" ON public.process_mining_settings;
CREATE POLICY "process_mining_settings_admin" ON public.process_mining_settings
  FOR ALL TO authenticated
  USING (
    public.user_in_company(auth.uid(), company_id)
    AND public.has_role(auth.uid(), 'admin'::app_role)
  )
  WITH CHECK (
    public.user_in_company(auth.uid(), company_id)
    AND public.has_role(auth.uid(), 'admin'::app_role)
  );

GRANT SELECT, INSERT, UPDATE, DELETE ON public.process_mining_settings TO authenticated;

CREATE OR REPLACE FUNCTION public.process_mining_settings_for(_company_id uuid)
RETURNS TABLE (custo_hora numeric, sla_horas integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
  SELECT COALESCE(s.custo_hora, 80.00), COALESCE(s.sla_horas, 48)
  FROM (SELECT 1) AS x
  LEFT JOIN public.process_mining_settings s ON s.company_id = _company_id
$fn$;

GRANT EXECUTE ON FUNCTION public.process_mining_settings_for(uuid) TO authenticated;

-- Caminho de cada incidente como sequencia de etapas concluidas.
-- A ordem canonica e fixa: detectado, notificado, reconhecido, resolvido.
CREATE OR REPLACE FUNCTION public.process_incident_paths(
  p_company_id uuid,
  p_de         date DEFAULT (CURRENT_DATE - 89),
  p_ate        date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  violation_id       uuid,
  caminho            text,
  etapas             integer,
  completa           boolean,
  com_quebra_ordem   boolean,
  horas_ate_notificar    numeric,
  horas_ate_reconhecer   numeric,
  horas_ate_resolver     numeric,
  horas_total            numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
  WITH base AS (
    SELECT
      sv.id,
      sv.created_at,
      sv.employee_notified_at,
      sv.employee_acknowledged_at,
      sv.resolved_at
    FROM public.security_violations sv
    WHERE sv.company_id = p_company_id
      AND sv.created_at::date BETWEEN p_de AND p_ate
  ),
  marcado AS (
    SELECT
      b.id,
      b.created_at,
      b.employee_notified_at,
      b.employee_acknowledged_at,
      b.resolved_at,
      -- quebra de ordem: qualquer carimbo anterior ao que o antecede
      (
        (b.employee_notified_at IS NOT NULL AND b.employee_notified_at < b.created_at)
        OR (b.employee_acknowledged_at IS NOT NULL
            AND b.employee_acknowledged_at < COALESCE(b.employee_notified_at, b.created_at))
        OR (b.resolved_at IS NOT NULL
            AND b.resolved_at < COALESCE(b.employee_acknowledged_at, b.employee_notified_at, b.created_at))
      ) AS quebra,
      concat_ws(' > ',
        'detectado',
        CASE WHEN b.employee_notified_at IS NOT NULL THEN 'notificado' END,
        CASE WHEN b.employee_acknowledged_at IS NOT NULL THEN 'reconhecido' END,
        CASE WHEN b.resolved_at IS NOT NULL THEN 'resolvido' END
      ) AS caminho,
      (1
        + (b.employee_notified_at IS NOT NULL)::integer
        + (b.employee_acknowledged_at IS NOT NULL)::integer
        + (b.resolved_at IS NOT NULL)::integer
      ) AS etapas
    FROM base b
  )
  SELECT
    m.id,
    m.caminho,
    m.etapas,
    m.etapas = 4 AS completa,
    m.quebra,
    round(EXTRACT(EPOCH FROM (m.employee_notified_at - m.created_at))::numeric / 3600, 2),
    round(
      EXTRACT(EPOCH FROM (
        m.employee_acknowledged_at - COALESCE(m.employee_notified_at, m.created_at)
      ))::numeric / 3600, 2),
    round(
      EXTRACT(EPOCH FROM (
        m.resolved_at
        - COALESCE(m.employee_acknowledged_at, m.employee_notified_at, m.created_at)
      ))::numeric / 3600, 2),
    round(EXTRACT(EPOCH FROM (m.resolved_at - m.created_at))::numeric / 3600, 2)
  FROM marcado m
  ORDER BY m.created_at
$fn$;

GRANT EXECUTE ON FUNCTION public.process_incident_paths(uuid, date, date) TO authenticated;

-- Funil agregado: quantos chegaram a cada etapa e quanto tempo a etapa levou.
CREATE OR REPLACE FUNCTION public.process_funnel(
  p_company_id uuid,
  p_de         date DEFAULT (CURRENT_DATE - 89),
  p_ate        date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  etapa              text,
  ordem              integer,
  incidentes         integer,
  pct_do_anterior    numeric,
  media_horas_etapa  numeric,
  p95_horas_etapa    numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
  WITH p AS (
    SELECT * FROM public.process_incident_paths(p_company_id, p_de, p_ate)
  ),
  duracoes AS (
    SELECT 1 AS ordem, 'detectado'::text AS etapa,
           COUNT(*)::integer AS incidentes,
           NULL::numeric AS media_horas, NULL::numeric AS p95_horas
    FROM p
    UNION ALL
    SELECT 2, 'notificado', COUNT(*)::integer,
           round(AVG(horas_ate_notificar), 2),
           round(percentile_cont(0.95) WITHIN GROUP (ORDER BY horas_ate_notificar)::numeric, 2)
    FROM p WHERE horas_ate_notificar IS NOT NULL
    UNION ALL
    SELECT 3, 'reconhecido', COUNT(*)::integer,
           round(AVG(horas_ate_reconhecer), 2),
           round(percentile_cont(0.95) WITHIN GROUP (ORDER BY horas_ate_reconhecer)::numeric, 2)
    FROM p WHERE horas_ate_reconhecer IS NOT NULL
    UNION ALL
    SELECT 4, 'resolvido', COUNT(*)::integer,
           round(AVG(horas_ate_resolver), 2),
           round(percentile_cont(0.95) WITHIN GROUP (ORDER BY horas_ate_resolver)::numeric, 2)
    FROM p WHERE horas_ate_resolver IS NOT NULL
  )
  SELECT
    d.etapa,
    d.ordem,
    d.incidentes,
    CASE
      WHEN d.ordem = 1 THEN 100::numeric
      WHEN (SELECT COUNT(*) FROM p) = 0 THEN 0::numeric
      ELSE round(d.incidentes::numeric * 100 / (SELECT COUNT(*) FROM p)::numeric, 1)
    END,
    d.media_horas,
    d.p95_horas
  FROM duracoes d
  ORDER BY d.ordem
$fn$;

GRANT EXECUTE ON FUNCTION public.process_funnel(uuid, date, date) TO authenticated;

-- ROI: tempo de ciclo devolvido ao gestor, convertido em dinheiro pelo
-- custo/hora da empresa. Horas so contam para incidente ja resolvido —
-- incidente aberto ainda nao economizou nada.
CREATE OR REPLACE FUNCTION public.process_roi(
  p_company_id uuid,
  p_de         date DEFAULT (CURRENT_DATE - 89),
  p_ate        date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  incidentes         integer,
  incidentes_resolvidos integer,
  horas_economizadas numeric,
  valor_economizado  numeric,
  custo_hora         numeric,
  sla_horas          integer,
  dentro_do_sla      integer,
  pct_dentro_do_sla  numeric,
  horas_por_incidente numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
  WITH cfg AS (
    SELECT * FROM public.process_mining_settings_for(p_company_id)
  ),
  p AS (
    SELECT * FROM public.process_incident_paths(p_company_id, p_de, p_ate)
  ),
  res AS (
    SELECT * FROM p WHERE horas_total IS NOT NULL
  )
  SELECT
    (SELECT COUNT(*)::integer FROM p),
    (SELECT COUNT(*)::integer FROM res),
    COALESCE((SELECT round(SUM(horas_total), 2) FROM res), 0::numeric),
    COALESCE((SELECT round(SUM(r.horas_total), 2) FROM res r) * c.custo_hora, 0::numeric),
    c.custo_hora,
    c.sla_horas,
    COALESCE((SELECT COUNT(*)::integer FROM res WHERE horas_total <= c.sla_horas), 0),
    CASE
      WHEN (SELECT COUNT(*) FROM res) = 0 THEN NULL
      ELSE COALESCE(round(
        (SELECT COUNT(*) FROM res WHERE horas_total <= c.sla_horas)::numeric * 100
        / (SELECT COUNT(*) FROM res)::numeric, 1), 0::numeric)
    END,
    COALESCE((SELECT round(AVG(horas_total), 2) FROM res), 0::numeric)
  FROM cfg c
$fn$;

GRANT EXECUTE ON FUNCTION public.process_roi(uuid, date, date) TO authenticated;

-- Riscos de processo: o que a mineracao expoe e nao aparece em nenhum painel.
CREATE OR REPLACE FUNCTION public.process_risk_alerts(
  p_company_id uuid,
  p_de         date DEFAULT (CURRENT_DATE - 89),
  p_ate        date DEFAULT CURRENT_DATE
)
RETURNS TABLE (codigo text, descricao text, afetados integer, ordem integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
  WITH cfg AS (
    SELECT * FROM public.process_mining_settings_for(p_company_id)
  ),
  p AS (
    SELECT * FROM public.process_incident_paths(p_company_id, p_de, p_ate)
  )
  SELECT 'sem_notificacao'::text,
         'Incidente criado sem o empregado ter sido notificado'::text,
         COUNT(*)::integer, 1
  FROM p WHERE horas_ate_notificar IS NULL
  UNION ALL
  SELECT 'quebra_ordem',
         'Etapa registrada antes da anterior (timestamps fora de ordem)',
         COUNT(*)::integer, 2
  FROM p WHERE com_quebra_ordem
  UNION ALL
  SELECT 'aberto_alem_sla',
         'Incidente sem resolucao alem do SLA configurado',
         COUNT(*)::integer, 3
  FROM p, cfg c
  WHERE horas_total IS NULL
    AND (EXTRACT(EPOCH FROM (now() - (SELECT MIN(created_at) FROM security_violations sv WHERE sv.id = p.violation_id)))::numeric / 3600) > c.sla_horas
  UNION ALL
  SELECT 'sem_reconhecimento',
         'Resolvido sem o empregado ter reconhecido o incidente',
         COUNT(*)::integer, 4
  FROM p WHERE horas_ate_reconhecer IS NULL AND horas_total IS NOT NULL
  ORDER BY 4
$fn$;

GRANT EXECUTE ON FUNCTION public.process_risk_alerts(uuid, date, date) TO authenticated;