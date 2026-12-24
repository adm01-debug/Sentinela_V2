CREATE OR REPLACE FUNCTION public.benchmark_sector_series(p_company_id uuid, p_de date DEFAULT (CURRENT_DATE - 29), p_ate date DEFAULT CURRENT_DATE)
 RETURNS TABLE(dia date, setor text, produtivo_pct numeric, colaboradores integer)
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
  ORDER BY 1, 2;
END;
$function$
