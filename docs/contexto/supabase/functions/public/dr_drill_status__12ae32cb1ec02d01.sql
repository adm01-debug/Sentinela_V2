CREATE OR REPLACE FUNCTION public.dr_drill_status()
 RETURNS TABLE(service text, rto_minutes integer, rpo_minutes integer, drill_frequency_days integer, last_drill_at timestamp with time zone, last_drill_kind text, last_drill_passed boolean, last_rto_minutes numeric, last_rpo_minutes numeric, days_since_drill integer, is_overdue boolean, conformance text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH ultimo AS (
    SELECT DISTINCT ON (d.service) d.*
      FROM public.dr_drills d
     ORDER BY d.service, d.started_at DESC
  )
  SELECT
    o.service, o.rto_minutes, o.rpo_minutes, o.drill_frequency_days,
    u.started_at,
    u.kind,
    COALESCE(u.passed, false),
    u.rto_minutes,
    u.rpo_minutes,
    CASE WHEN u.started_at IS NULL THEN NULL
         ELSE floor(extract(epoch FROM (now() - u.started_at)) / 86400)::integer END,
    CASE WHEN u.started_at IS NULL THEN true
         ELSE now() > u.started_at + make_interval(days => o.drill_frequency_days) END,
    CASE
      WHEN u.started_at IS NULL THEN 'sem_drill'
      WHEN now() > u.started_at + make_interval(days => o.drill_frequency_days) THEN 'vencido'
      WHEN COALESCE(u.passed, false) THEN 'conforme'
      ELSE 'fora_da_meta'
    END
  FROM public.dr_objectives o
  LEFT JOIN ultimo u ON u.service = o.service
  WHERE o.is_active
  ORDER BY
    CASE
      WHEN u.started_at IS NULL THEN 0
      WHEN now() > u.started_at + make_interval(days => o.drill_frequency_days) THEN 1
      WHEN COALESCE(u.passed, false) THEN 3
      ELSE 2
    END,
    o.service;
$function$
