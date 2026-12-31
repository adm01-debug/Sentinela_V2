CREATE OR REPLACE FUNCTION public.collaboration_network(p_company_id uuid, p_de date DEFAULT (CURRENT_DATE - 29), p_ate date DEFAULT CURRENT_DATE)
 RETURNS TABLE(pessoa_a text, pessoa_b text, eventos integer, canais integer, provedores text[], minutos integer, ultima_interacao timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$
