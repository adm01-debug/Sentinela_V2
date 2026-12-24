CREATE OR REPLACE FUNCTION public.collaboration_sentiment_daily(p_company_id uuid, p_de date DEFAULT (CURRENT_DATE - 29), p_ate date DEFAULT CURRENT_DATE)
 RETURNS TABLE(dia date, media numeric, eventos integer, tensos integer, criticos integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH cfg AS (
    SELECT * FROM public.collaboration_settings_for(p_company_id)
  ),
  ev AS (
    SELECT e.occurred_at::date AS dia,
           public.collaboration_event_score(e.metadata) AS nota
    FROM public.collaboration_events e, cfg c
    WHERE e.company_id = p_company_id
      AND e.occurred_at::date BETWEEN p_de AND p_ate
      AND e.occurred_at >= now() - make_interval(days => c.retention_days)
  )
  SELECT
    ev.dia,
    ROUND(AVG(ev.nota), 1),
    COUNT(*)::integer,
    COUNT(*) FILTER (WHERE ev.nota <= -2)::integer,
    COUNT(*) FILTER (WHERE ev.nota <= -5)::integer
  FROM ev
  WHERE ev.nota IS NOT NULL
  GROUP BY ev.dia
  ORDER BY ev.dia
$function$
