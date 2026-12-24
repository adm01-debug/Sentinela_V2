CREATE OR REPLACE FUNCTION public.collaboration_people(p_company_id uuid, p_de date DEFAULT (CURRENT_DATE - 29), p_ate date DEFAULT CURRENT_DATE)
 RETURNS TABLE(pessoa text, eventos integer, pares integer, provedores text[], minutos integer, minutos_fora_expediente integer, pct_fora_expediente numeric, primeira timestamp with time zone, ultima timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH cfg AS (
    SELECT * FROM public.collaboration_settings_for(p_company_id)
  ),
  ev AS (
    SELECT e.id, e.provider, e.participants, e.occurred_at,
           COALESCE(e.duration_min, 0) AS minutos,
           c.fora_do_expediente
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
  por_pessoa AS (
    -- uma linha por (pessoa, evento): a duracao do evento entra uma vez so
    SELECT DISTINCT
      n.nome,
      ev.id,
      ev.provider,
      ev.minutos,
      ev.occurred_at,
      -- expediente: seg-sex, 08:00-18:00 no fuso de referencia
      NOT (
        extract(isodow FROM ev.occurred_at AT TIME ZONE 'America/Sao_Paulo') BETWEEN 1 AND 5
        AND extract(hour FROM ev.occurred_at AT TIME ZONE 'America/Sao_Paulo') BETWEEN 8 AND 17
      ) AS fora
    FROM nomes n
    JOIN ev ON ev.id = n.id
  ),
  agregado AS (
    SELECT
      pp.nome,
      COUNT(*)::integer AS eventos,
      ARRAY_AGG(DISTINCT pp.provider ORDER BY pp.provider)::text[] AS provedores,
      COALESCE(SUM(pp.minutos), 0)::integer AS minutos,
      COALESCE(SUM(CASE WHEN pp.fora THEN pp.minutos ELSE 0 END), 0)::integer AS minutos_fora,
      MIN(pp.occurred_at) AS primeira,
      MAX(pp.occurred_at) AS ultima
    FROM por_pessoa pp
    GROUP BY pp.nome
  ),
  -- pares contados direto do evento, sem o limiar min_eventos_por_par: o
  -- "com quem eu falei" nao depende de ter falado muito com a pessoa.
  rede AS (
    SELECT DISTINCT n.nome, m.nome AS par
    FROM nomes n
    JOIN nomes m ON m.id = n.id AND m.nome <> n.nome
  ),
  pares AS (
    SELECT nome, COUNT(DISTINCT par)::integer AS pares FROM rede GROUP BY nome
  )
  SELECT
    a.nome,
    a.eventos,
    COALESCE(p.pares, 0),
    a.provedores,
    a.minutos,
    a.minutos_fora,
    CASE
      WHEN a.minutos = 0 THEN NULL
      ELSE round(a.minutos_fora::numeric * 100 / a.minutos::numeric, 1)
    END,
    a.primeira,
    a.ultima
  FROM agregado a
  LEFT JOIN pares p ON p.nome = a.nome
$function$
