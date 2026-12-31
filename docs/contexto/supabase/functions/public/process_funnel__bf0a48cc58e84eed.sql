CREATE OR REPLACE FUNCTION public.process_funnel(p_company_id uuid, p_de date DEFAULT (CURRENT_DATE - 89), p_ate date DEFAULT CURRENT_DATE)
 RETURNS TABLE(etapa text, ordem integer, incidentes integer, pct_do_anterior numeric, media_horas_etapa numeric, p95_horas_etapa numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.assert_company_access(p_company_id);

  RETURN QUERY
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
  ORDER BY d.ordem;
END;
$function$
