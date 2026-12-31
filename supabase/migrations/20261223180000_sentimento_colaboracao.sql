-- ===========================================================================
-- Sentimento de colaboracao por pessoa e por periodo.
-- (roadmap: sentiment analysis em comunicacoes)
--
-- Depende de `20261223140000_integration_mining.sql` (tabelas de evento).
--
-- POR QUE NAO HA NLP AQUI
--   O conector entrega evento para `ingest-collaboration-event`, e aquela
--   edge recusa qualquer payload com o texto da conversa. O Sentinela nao
--   guarda o que foi dito — por desenho, nao por falta de tempo. Portanto o
--   sentimento sai dos sinais ESTRUTURADOS que a ferramenta publica:
--   reacao, tom declarado, prazo estourado, bloqueio, conversa longa.
--
--   A mesma conta existe em `supabase/functions/_shared/sentiment.ts` e o
--   teste de comportamento a exercita. As duas implementacoes precisam
--   concordar; se divergirem, a tela mostra o numero do banco.
--
-- AUSENCIA NAO E NEUTRALIDADE
--   Evento sem nenhum sinal NAO entra na media. A funcao devolve, junto da
--   media, quantos eventos tinham sinal (`eventos`) e sobre quantos
--   (`eventos_periodo`). A tela so exibe o resumo como confiavel quando a
--   cobertura passa de 50%. Um `neutro` calculado sobre 3 eventos de 400
--   seria mentira confortavel.
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- 1) Extrai os sinais de `metadata` e pontua o evento.
--    IMMUTABLE: mesma entrada, mesma saida — pode ser usada em indice/CTE.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.collaboration_event_score(_metadata jsonb)
RETURNS integer
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $fn$
DECLARE
  nota        integer := 0;
  tem_sinal   boolean := false;
  r           text;
  tom         text;
  interacoes  integer;
BEGIN
  IF _metadata IS NULL OR jsonb_typeof(_metadata) <> 'object' THEN
    RETURN NULL;
  END IF;

  -- Reacoes: +1/thumbsup/like/heart/clap/done/approved => +2
  --           -1/thumbsdown/dislike/angry/confused/failed/rejected/blocked => -2
  --           qualquer outra (ex.: "eyes") nao carrega tom.
  IF jsonb_typeof(_metadata -> 'reacoes') = 'array' THEN
    FOR r IN SELECT lower(trim(value)) FROM jsonb_array_elements_text(_metadata -> 'reacoes') AS value
    LOOP
      IF r IN ('1', '+1', 'thumbsup', 'like', 'heart', 'clap', 'done', 'approved', 'check', 'ok') THEN
        nota := nota + 2;
        tem_sinal := true;
      ELSIF r IN ('-1', 'thumbsdown', 'dislike', 'angry', 'confused', 'x', 'failed', 'rejected', 'blocked') THEN
        nota := nota - 2;
        tem_sinal := true;
      END IF;
    END LOOP;
  END IF;

  -- Tom declarado pelo autor. Pesa 3, mais que uma reacao isolada.
  IF jsonb_typeof(_metadata -> 'tom_declarado') = 'string' THEN
    tom := lower(trim(_metadata ->> 'tom_declarado'));
    IF tom IN ('positivo', 'bom', 'otimo', 'ótimo', 'satisfeito', 'happy', 'positive', 'good') THEN
      nota := nota + 3;
      tem_sinal := true;
    ELSIF tom IN ('negativo', 'ruim', 'insatisfeito', 'frustrado', 'angry', 'negative', 'bad', 'tenso') THEN
      nota := nota - 3;
      tem_sinal := true;
    END IF;
  END IF;

  IF jsonb_typeof(_metadata -> 'prazo_estourado') = 'boolean'
     AND (_metadata ->> 'prazo_estourado')::boolean IS TRUE THEN
    nota := nota - 2;
    tem_sinal := true;
  END IF;

  IF jsonb_typeof(_metadata -> 'bloqueio') = 'boolean'
     AND (_metadata ->> 'bloqueio')::boolean IS TRUE THEN
    nota := nota - 3;
    tem_sinal := true;
  END IF;

  IF jsonb_typeof(_metadata -> 'interacoes') = 'number' THEN
    interacoes := (_metadata ->> 'interacoes')::integer;
    IF interacoes > 8 THEN
      nota := nota - 1;
      tem_sinal := true;
    END IF;
  END IF;

  IF NOT tem_sinal THEN
    RETURN NULL;
  END IF;

  RETURN GREATEST(-10, LEAST(10, nota));
END
$fn$;

COMMENT ON FUNCTION public.collaboration_event_score(jsonb) IS
  'Sentimento de um evento a partir de metadado estruturado. NULL quando nao ha sinal: ausencia nao e neutralidade.';

-- ---------------------------------------------------------------------------
-- 2) Resumo por pessoa no periodo.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.collaboration_sentiment(
  p_company_id uuid,
  p_de         date DEFAULT (CURRENT_DATE - 29),
  p_ate        date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  pessoa           text,
  media            numeric,
  tom              text,
  eventos          integer,
  eventos_periodo  integer,
  cobertura        numeric,
  confiavel        boolean,
  pior_evento      integer,
  melhor_evento    integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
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
$fn$;

GRANT EXECUTE ON FUNCTION public.collaboration_sentiment(uuid, date, date) TO authenticated;

-- ---------------------------------------------------------------------------
-- 3) Serie diaria para o grafico: como o tom da equipe andou no periodo.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.collaboration_sentiment_daily(
  p_company_id uuid,
  p_de         date DEFAULT (CURRENT_DATE - 29),
  p_ate        date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  dia       date,
  media     numeric,
  eventos   integer,
  tensos    integer,
  criticos  integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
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
$fn$;

GRANT EXECUTE ON FUNCTION public.collaboration_sentiment_daily(uuid, date, date) TO authenticated;

-- Sem anon em nenhuma das tres: sentimento de pessoa e dado sensivel
-- (LGPD art. 5, II). O `authenticated` ja e filtrado pela RPC, que exige
-- `p_company_id` — e o hook so passa a empresa do proprio usuario.
--
-- REVOKE de `anon` sozinho NAO basta: o Postgres concede EXECUTE a PUBLIC em
-- toda funcao nova, e `anon` herda de PUBLIC. E preciso revogar de PUBLIC
-- primeiro e reconceder so a `authenticated`.
REVOKE ALL ON FUNCTION public.collaboration_event_score(jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.collaboration_sentiment(uuid, date, date) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.collaboration_sentiment_daily(uuid, date, date) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.collaboration_event_score(jsonb) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.collaboration_sentiment(uuid, date, date) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.collaboration_sentiment_daily(uuid, date, date) TO authenticated, service_role;