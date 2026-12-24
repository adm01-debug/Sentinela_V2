CREATE OR REPLACE FUNCTION public.collaboration_sentiment(p_company_id uuid, p_de date DEFAULT (CURRENT_DATE - 29), p_ate date DEFAULT CURRENT_DATE)
 RETURNS TABLE(pessoa text, media numeric, tom text, eventos integer, eventos_periodo integer, cobertura numeric, confiavel boolean, pior_evento integer, melhor_evento integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH cfg AS (
    SELECT * FROM public.collaboration_settings_for(p_company_id)
  ),
  ev AS (
    SELECT e.id, e.participants, e.occurred_at,
           public.collaboration_event_score(e.metadata) AS nota
    FROM public.collaboration_events e, cfg c
    WHERE e.company_id = p_company_id
      AND e.occurred_at::date BETWEEN p_de AND p_ate
      -- Evento vencido nao aparece em nenhuma agregacao (retencao LGPD).
      AND e.occurred_at >= now() - make_interval(days => c.retention_days)
  ),
  nomes AS (
    SELECT DISTINCT ev.id, ev.nota, lower(trim(p.nome)) AS nome
    FROM ev
    CROSS JOIN LATERAL unnest(ev.participants) AS p(nome)
    WHERE trim(p.nome) <> ''
  )
  SELECT
    n.nome,
    ROUND(AVG(n.nota) FILTER (WHERE n.nota IS NOT NULL), 1),
    CASE
      WHEN AVG(n.nota) FILTER (WHERE n.nota IS NOT NULL) IS NULL THEN NULL
      WHEN AVG(n.nota) FILTER (WHERE n.nota IS NOT NULL) >= 2 THEN 'positivo'
      WHEN AVG(n.nota) FILTER (WHERE n.nota IS NOT NULL) <= -5 THEN 'critico'
      WHEN AVG(n.nota) FILTER (WHERE n.nota IS NOT NULL) <= -2 THEN 'tensionado'
      ELSE 'neutro'
    END,
    COUNT(n.id) FILTER (WHERE n.nota IS NOT NULL)::integer,
    COUNT(n.id)::integer,
    ROUND(
      (COUNT(n.id) FILTER (WHERE n.nota IS NOT NULL))::numeric / NULLIF(COUNT(n.id), 0), 2
    ),
    -- Cobertura abaixo de metade: a media descreve uma minoria, nao a pessoa.
    (COUNT(n.id) FILTER (WHERE n.nota IS NOT NULL))::numeric / NULLIF(COUNT(n.id), 0) >= 0.5,
    MIN(n.nota),
    MAX(n.nota)
  FROM nomes n
  GROUP BY n.nome
  HAVING COUNT(n.id) FILTER (WHERE n.nota IS NOT NULL) > 0
$function$
