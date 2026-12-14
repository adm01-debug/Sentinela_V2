CREATE OR REPLACE FUNCTION public.benchmark_sectors(p_company_id uuid, p_de date DEFAULT (CURRENT_DATE - 29), p_ate date DEFAULT CURRENT_DATE)
 RETURNS TABLE(setor text, headcount integer, dias_com_registro integer, produtivo_seg bigint, improdutivo_seg bigint, neutro_seg bigint, produtivo_pct numeric, jornada_ativa_diaria_seg numeric, indice numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.assert_company_access(p_company_id);

  RETURN QUERY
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
  ORDER BY c.pct DESC, c.setor;
END;
$function$
