CREATE OR REPLACE FUNCTION public.backup_health()
 RETURNS TABLE(source text, last_backup_at timestamp with time zone, last_probe_at timestamp with time zone, last_restored_ok boolean, age_minutes numeric, rpo_minutes integer, within_rpo boolean, status text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH ultimo AS (
    SELECT DISTINCT ON (p.source) p.*
      FROM public.backup_probes p
     ORDER BY p.source, p.backup_taken_at DESC
  ),
  meta AS (
    SELECT o.rpo_minutes FROM public.dr_objectives o WHERE o.service = 'database' AND o.is_active
  )
  SELECT
    u.source,
    u.backup_taken_at,
    u.probe_ran_at,
    u.restored_ok,
    round(extract(epoch FROM (now() - u.backup_taken_at)) / 60.0, 2),
    m.rpo_minutes,
    COALESCE(round(extract(epoch FROM (now() - u.backup_taken_at)) / 60.0, 2) <= m.rpo_minutes, false),
    CASE
      WHEN NOT u.restored_ok THEN 'restore_falhou'
      WHEN round(extract(epoch FROM (now() - u.backup_taken_at)) / 60.0, 2) <= m.rpo_minutes THEN 'ok'
      ELSE 'rpo_estourado'
    END
  FROM ultimo u
  CROSS JOIN meta m
  ORDER BY u.source;
$function$
