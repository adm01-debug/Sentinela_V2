CREATE OR REPLACE FUNCTION public.process_roi(p_company_id uuid, p_de date DEFAULT (CURRENT_DATE - 89), p_ate date DEFAULT CURRENT_DATE)
 RETURNS TABLE(incidentes integer, incidentes_resolvidos integer, horas_economizadas numeric, valor_economizado numeric, custo_hora numeric, sla_horas integer, dentro_do_sla integer, pct_dentro_do_sla numeric, horas_por_incidente numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.assert_company_access(p_company_id);

  RETURN QUERY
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
  FROM cfg c;
END;
$function$
