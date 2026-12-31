-- ===========================================================================
-- Benchmarking normalizado entre setores (roadmap: benchmarking normalizado).
--
-- Problema de negocio: o painel mostra produtividade por colaborador. Comparar
-- SETORES exige normalizar por headcount e por jornada — senao o setor com mais
-- gente ou com mais horas sempre ganha. Precisa comparar % da jornada ativa,
-- nao segundos absolutos.
--
-- Nada novo e coletado: productivity_logs ja tem company_id, employee_name e
-- os tres baldes de tempo por dia. O vinculo colaborador->setor existe em
-- team_members (employee_name) -> teams (company_id). Colaborador sem equipe
-- cai no balde Sem setor — esconde-lo faria o total nao fechar.
--
-- Normalizacao:
--   * produtivo_pct = produtivo / (produtivo + improdutivo + neutro)
--   * jornada_ativa_diaria_seg = soma dos tres baldes / headcount
--   * indice = produtivo_pct / produtivo_pct da empresa (1.00 = media)
--
-- Por que indice e nao nota: 90% num setor nao e melhor que 85% em outro com
-- cultura diferente. O indice responde acima ou abaixo da propria media, que e
-- o que a conversa de gestao usa.
-- ===========================================================================

CREATE TABLE IF NOT EXISTS public.benchmark_settings (
  company_id       uuid PRIMARY KEY REFERENCES public.companies(id) ON DELETE CASCADE,
  janela_dias      integer NOT NULL DEFAULT 30 CHECK (janela_dias BETWEEN 7 AND 365),
  minimo_registros integer NOT NULL DEFAULT 3 CHECK (minimo_registros BETWEEN 1 AND 100),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.benchmark_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "benchmark_settings_select" ON public.benchmark_settings;
CREATE POLICY "benchmark_settings_select" ON public.benchmark_settings
  FOR SELECT TO authenticated
  USING (public.user_in_company(auth.uid(), company_id));

DROP POLICY IF EXISTS "benchmark_settings_admin" ON public.benchmark_settings;
CREATE POLICY "benchmark_settings_admin" ON public.benchmark_settings
  FOR ALL TO authenticated
  USING (
    public.user_in_company(auth.uid(), company_id)
    AND public.has_role(auth.uid(), 'admin'::app_role)
  )
  WITH CHECK (
    public.user_in_company(auth.uid(), company_id)
    AND public.has_role(auth.uid(), 'admin'::app_role)
  );

GRANT SELECT, INSERT, UPDATE, DELETE ON public.benchmark_settings TO authenticated;

CREATE OR REPLACE FUNCTION public.benchmark_settings_for(_company_id uuid)
RETURNS TABLE (janela_dias integer, minimo_registros integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
  SELECT COALESCE(s.janela_dias, 30), COALESCE(s.minimo_registros, 3)
  FROM (SELECT 1) AS x
  LEFT JOIN public.benchmark_settings s ON s.company_id = _company_id
$fn$;

GRANT EXECUTE ON FUNCTION public.benchmark_settings_for(uuid) TO authenticated;

-- Setor de cada colaborador na empresa. team_members nao tem company_id:
-- chega-se pela teams. Colaborador em mais de uma equipe conta no setor da
-- equipe de menor id (estavel entre execucoes) — somar nos dois inflaria o
-- headcount e quebraria o percentual.
CREATE OR REPLACE FUNCTION public.benchmark_sectors(
  p_company_id uuid,
  p_de         date DEFAULT (CURRENT_DATE - 29),
  p_ate        date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  setor                      text,
  headcount                  integer,
  dias_com_registro          integer,
  produtivo_seg              bigint,
  improdutivo_seg            bigint,
  neutro_seg                 bigint,
  produtivo_pct              numeric,
  jornada_ativa_diaria_seg   numeric,
  indice                     numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
  WITH filtrado AS (
    SELECT
      pl.employee_name,
      pl.recorded_date::date               AS dia,
      pl.productive_time_seconds::bigint   AS produtivo,
      pl.unproductive_time_seconds::bigint AS improdutivo,
      pl.neutral_time_seconds::bigint      AS neutro
    FROM public.productivity_logs pl
    WHERE pl.company_id = p_company_id
      AND pl.recorded_date BETWEEN p_de AND p_ate
  ),
  setor_de AS (
    SELECT DISTINCT ON (tm.employee_name)
      tm.employee_name,
      t.name AS setor
    FROM public.team_members tm
    JOIN public.teams t ON t.id = tm.team_id
    WHERE t.company_id = p_company_id
    ORDER BY tm.employee_name, t.id
  ),
  por_pessoa_dia AS (
    SELECT
      COALESCE(s.setor, 'Sem setor') AS setor,
      f.employee_name,
      f.dia,
      SUM(f.produtivo)   AS produtivo,
      SUM(f.improdutivo) AS improdutivo,
      SUM(f.neutro)      AS neutro
    FROM filtrado f
    LEFT JOIN setor_de s ON s.employee_name = f.employee_name
    GROUP BY 1, 2, 3
  ),
  agregado AS (
    SELECT
      d.setor,
      COUNT(DISTINCT d.employee_name)::integer AS headcount,
      COUNT(*)::integer                       AS dias_com_registro,
      SUM(d.produtivo)::bigint                AS produtivo_seg,
      SUM(d.improdutivo)::bigint              AS improdutivo_seg,
      SUM(d.neutro)::bigint                   AS neutro_seg
    FROM por_pessoa_dia d
    GROUP BY 1
  ),
  com_pct AS (
    SELECT
      a.*,
      CASE
        WHEN (a.produtivo_seg + a.improdutivo_seg + a.neutro_seg) = 0 THEN 0::numeric
        ELSE round(
          a.produtivo_seg::numeric * 100
          / (a.produtivo_seg + a.improdutivo_seg + a.neutro_seg)::numeric, 1)
      END AS pct
    FROM agregado a
  ),
  media AS (
    SELECT
      CASE
        WHEN SUM(c.produtivo_seg + c.improdutivo_seg + c.neutro_seg) = 0 THEN 0::numeric
        ELSE round(
          SUM(c.produtivo_seg)::numeric * 100
          / SUM(c.produtivo_seg + c.improdutivo_seg + c.neutro_seg)::numeric, 2)
      END AS pct_empresa
    FROM com_pct c
  )
  SELECT
    c.setor,
    c.headcount,
    c.dias_com_registro,
    c.produtivo_seg,
    c.improdutivo_seg,
    c.neutro_seg,
    c.pct,
    CASE
      WHEN c.headcount = 0 THEN 0::numeric
      ELSE round(
        (c.produtivo_seg + c.improdutivo_seg + c.neutro_seg)::numeric
        / c.headcount::numeric, 0)
    END,
    CASE
      WHEN m.pct_empresa = 0 THEN NULL
      ELSE round(c.pct / m.pct_empresa, 2)
    END
  FROM com_pct c
  CROSS JOIN media m
  ORDER BY c.pct DESC, c.setor
$fn$;

GRANT EXECUTE ON FUNCTION public.benchmark_sectors(uuid, date, date) TO authenticated;

-- Serie diaria do setor, para leitura de tendencia. Mesma normalizacao.
CREATE OR REPLACE FUNCTION public.benchmark_sector_series(
  p_company_id uuid,
  p_de         date DEFAULT (CURRENT_DATE - 29),
  p_ate        date DEFAULT CURRENT_DATE
)
RETURNS TABLE (dia date, setor text, produtivo_pct numeric, colaboradores integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
  WITH filtrado AS (
    SELECT
      pl.employee_name,
      pl.recorded_date::date               AS dia,
      pl.productive_time_seconds::bigint   AS produtivo,
      (pl.productive_time_seconds
        + pl.unproductive_time_seconds
        + pl.neutral_time_seconds)::bigint AS total
    FROM public.productivity_logs pl
    WHERE pl.company_id = p_company_id
      AND pl.recorded_date BETWEEN p_de AND p_ate
  ),
  setor_de AS (
    SELECT DISTINCT ON (tm.employee_name)
      tm.employee_name,
      t.name AS setor
    FROM public.team_members tm
    JOIN public.teams t ON t.id = tm.team_id
    WHERE t.company_id = p_company_id
    ORDER BY tm.employee_name, t.id
  )
  SELECT
    f.dia,
    COALESCE(s.setor, 'Sem setor') AS setor,
    CASE
      WHEN SUM(f.total) = 0 THEN 0::numeric
      ELSE round(SUM(f.produtivo)::numeric * 100 / SUM(f.total)::numeric, 1)
    END,
    COUNT(DISTINCT f.employee_name)::integer
  FROM filtrado f
  LEFT JOIN setor_de s ON s.employee_name = f.employee_name
  GROUP BY 1, 2
  ORDER BY 1, 2
$fn$;

GRANT EXECUTE ON FUNCTION public.benchmark_sector_series(uuid, date, date) TO authenticated;