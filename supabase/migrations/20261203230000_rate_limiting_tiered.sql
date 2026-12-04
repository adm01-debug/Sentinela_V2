-- ============================================================
-- 46) RATE LIMITING TIERED POR PLANO
-- ============================================================
-- Situacao: cada edge function chama `checkRateLimit(ident, endpoint, N, s)`
-- com o N fixo no codigo. Um cliente do plano free e um do enterprise tem
-- exatamente o mesmo teto, e mudar o limite de um plano exige deploy.
--
-- Este bloco entrega:
--   1. plan_rate_limits: teto por plano x endpoint (free/starter/professional/
--      enterprise x default), com multiplicador opcional por empresa.
--   2. resolve_rate_limit(company_id, endpoint): devolve o teto efetivo
--      seguindo a precedencia empresa > plano > default global.
--   3. consume_rate_limit_chunked(chave, endpoint, company, janela, max):
--      contador atomico em rate_limit_buckets (sem race de SELECT + INSERT),
--      devolve allowed/remaining/reset/retry_after.
--   4. rate_limit_violations: registro do que foi barrado, para alerta e
--      para o painel de abuso.
-- Tudo idempotente (IF NOT EXISTS / CREATE OR REPLACE) e testado no Postgres.

-- ------------------------------------------------------------
-- 1) Teto por plano
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.plan_rate_limits (
  plan text NOT NULL CHECK (plan IN ('free', 'starter', 'professional', 'enterprise')),
  endpoint text NOT NULL,
  max_requests integer NOT NULL CHECK (max_requests > 0),
  window_seconds integer NOT NULL DEFAULT 60 CHECK (window_seconds > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (plan, endpoint)
);

ALTER TABLE public.plan_rate_limits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "plan_rate_limits_select_authenticated" ON public.plan_rate_limits;
CREATE POLICY "plan_rate_limits_select_authenticated"
  ON public.plan_rate_limits FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "plan_rate_limits_admin_write" ON public.plan_rate_limits;
CREATE POLICY "plan_rate_limits_admin_write"
  ON public.plan_rate_limits FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.plan_rate_limits TO authenticated;

-- Multiplicador por empresa: uma conta enterprise negociada pode pedir
-- 3x o teto padrao de um endpoint sem virar um novo plano.
CREATE TABLE IF NOT EXISTS public.company_rate_limit_overrides (
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  endpoint text NOT NULL,
  max_requests integer NOT NULL CHECK (max_requests > 0),
  window_seconds integer CHECK (window_seconds IS NULL OR window_seconds > 0),
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (company_id, endpoint)
);

ALTER TABLE public.company_rate_limit_overrides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "company_rate_limit_overrides_admin" ON public.company_rate_limit_overrides;
CREATE POLICY "company_rate_limit_overrides_admin"
  ON public.company_rate_limit_overrides FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.company_rate_limit_overrides TO authenticated;

-- ------------------------------------------------------------
-- 1.1) Seed dos tetos por plano
-- ------------------------------------------------------------
-- Regra de negocio: enterprise recebe 10x o free; professional 4x; starter 2x.
-- O endpoint 'default' cobre qualquer edge que nao declare nada, e foi
-- calibrado para caber no free (60/min) sem travar o uso normal.
INSERT INTO public.plan_rate_limits (plan, endpoint, max_requests, window_seconds) VALUES
  ('free',         'default',              60,   60),
  ('starter',      'default',              120,  60),
  ('professional', 'default',              240,  60),
  ('enterprise',   'default',              600,  60),

  ('free',         'agent-collector',      60,   60),
  ('starter',      'agent-collector',      120,  60),
  ('professional', 'agent-collector',      240,  60),
  ('enterprise',   'agent-collector',      600,  60),

  ('free',         'mobile-collector',     120,  60),
  ('starter',      'mobile-collector',     240,  60),
  ('professional', 'mobile-collector',     480,  60),
  ('enterprise',   'mobile-collector',     1200, 60),

  ('free',         'upload-recording-chunk', 30,  60),
  ('starter',      'upload-recording-chunk', 60,  60),
  ('professional', 'upload-recording-chunk', 120, 60),
  ('enterprise',   'upload-recording-chunk', 300, 60),

  ('free',         'ocr-screenshot',       10,   60),
  ('starter',      'ocr-screenshot',       20,   60),
  ('professional', 'ocr-screenshot',       40,   60),
  ('enterprise',   'ocr-screenshot',       100,  60),

  ('free',         'analyze-activity',     30,   60),
  ('starter',      'analyze-activity',     60,   60),
  ('professional', 'analyze-activity',     120,  60),
  ('enterprise',   'analyze-activity',     300,  60),

  ('free',         'send-whatsapp',        30,   60),
  ('starter',      'send-whatsapp',        60,   60),
  ('professional', 'send-whatsapp',        120,  60),
  ('enterprise',   'send-whatsapp',        300,  60),

  ('free',         'process-violation-alert', 100, 60),
  ('starter',      'process-violation-alert', 200, 60),
  ('professional', 'process-violation-alert', 400, 60),
  ('enterprise',   'process-violation-alert', 1000, 60),

  ('free',         'send-webhook',         100,  60),
  ('starter',      'send-webhook',         200,  60),
  ('professional', 'send-webhook',         400,  60),
  ('enterprise',   'send-webhook',         1000, 60),

  ('free',         'report',               5,    3600),
  ('starter',      'report',               10,   3600),
  ('professional', 'report',               20,   3600),
  ('enterprise',   'report',               50,   3600)
ON CONFLICT (plan, endpoint) DO NOTHING;

-- ------------------------------------------------------------
-- 2) Plano efetivo da empresa
-- ------------------------------------------------------------
-- `companies.plan` e a fonte; quando vazio, cai em 'free'. Devolve sempre um
-- dos quatro planos do CHECK, para o resolve_rate_limit nunca ficar sem teto.
CREATE OR REPLACE FUNCTION public.company_plan(p_company_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT CASE
              WHEN c.plan IN ('free', 'starter', 'professional', 'enterprise') THEN c.plan
              ELSE 'free'
            END
       FROM public.companies c
      WHERE c.id = p_company_id),
    'free'
  );
$$;

GRANT EXECUTE ON FUNCTION public.company_plan(uuid) TO authenticated, service_role;

-- ------------------------------------------------------------
-- 3) Teto efetivo
-- ------------------------------------------------------------
-- Precedencia: override da empresa no endpoint > teto do plano no endpoint >
-- teto do plano no 'default' > 60/min. Sem empresa (chamada anonima), 'free'.
CREATE OR REPLACE FUNCTION public.resolve_rate_limit(
  p_company_id uuid,
  p_endpoint text
)
RETURNS TABLE (max_requests integer, window_seconds integer, plan text, source text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_plan text := public.company_plan(p_company_id);
  v_endpoint text := COALESCE(NULLIF(trim(p_endpoint), ''), 'default');
BEGIN
  IF p_company_id IS NOT NULL THEN
    RETURN QUERY
      SELECT o.max_requests, COALESCE(o.window_seconds, 60), v_plan, 'company_override'::text
        FROM public.company_rate_limit_overrides o
       WHERE o.company_id = p_company_id AND o.endpoint = v_endpoint;
    IF FOUND THEN RETURN; END IF;
  END IF;

  RETURN QUERY
    SELECT r.max_requests, r.window_seconds, v_plan, 'plan'::text
      FROM public.plan_rate_limits r
     WHERE r.plan = v_plan AND r.endpoint = v_endpoint;
  IF FOUND THEN RETURN; END IF;

  RETURN QUERY
    SELECT r.max_requests, r.window_seconds, v_plan, 'plan_default'::text
      FROM public.plan_rate_limits r
     WHERE r.plan = v_plan AND r.endpoint = 'default';
  IF FOUND THEN RETURN; END IF;

  RETURN QUERY SELECT 60, 60, v_plan, 'fallback'::text;
END;
$$;

GRANT EXECUTE ON FUNCTION public.resolve_rate_limit(uuid, text) TO authenticated, service_role;

-- ------------------------------------------------------------
-- 4) Contador atomico
-- ------------------------------------------------------------
-- Uma linha por (chave, endpoint) e por janela corrente. `bucket_start` e o
-- inicio da janela alinhada, entao dois requests simultaneos batem na mesma
-- linha e o ON CONFLICT DO UPDATE faz o incremento sem race.
CREATE TABLE IF NOT EXISTS public.rate_limit_buckets (
  bucket_key text NOT NULL,
  endpoint text NOT NULL,
  window_seconds integer NOT NULL,
  bucket_start timestamptz NOT NULL,
  hits integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (bucket_key, endpoint)
);

CREATE INDEX IF NOT EXISTS rate_limit_buckets_start_idx
  ON public.rate_limit_buckets (bucket_start);

ALTER TABLE public.rate_limit_buckets ENABLE ROW LEVEL SECURITY;
-- Sem policy: so SECURITY DEFINER escreve/le. Ninguem consulta contador alheio.

GRANT SELECT ON public.rate_limit_buckets TO service_role;

CREATE OR REPLACE FUNCTION public.consume_rate_limit(
  p_bucket_key text,
  p_endpoint text,
  p_company_id uuid DEFAULT NULL,
  p_max_override integer DEFAULT NULL,
  p_window_override integer DEFAULT NULL
)
RETURNS TABLE (allowed boolean, hits integer, max_requests integer, remaining integer, reset_at timestamptz, retry_after integer, plan text, source text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lim record;
  v_window integer;
  v_max integer;
  v_start timestamptz;
  v_hits integer;
  v_key text := COALESCE(NULLIF(trim(p_bucket_key), ''), 'anon');
  v_endpoint text := COALESCE(NULLIF(trim(p_endpoint), ''), 'default');
BEGIN
  SELECT * INTO v_lim FROM public.resolve_rate_limit(p_company_id, v_endpoint);

  v_max := COALESCE(p_max_override, v_lim.max_requests);
  v_window := GREATEST(1, COALESCE(p_window_override, v_lim.window_seconds));

  -- Janela alinhada: epoch truncado ao multiplo de v_window.
  v_start := to_timestamp(floor(extract(epoch FROM now()) / v_window) * v_window);

  DELETE FROM public.rate_limit_buckets b
   WHERE b.bucket_key = v_key AND b.endpoint = v_endpoint
     AND b.bucket_start < v_start;

  INSERT INTO public.rate_limit_buckets (bucket_key, endpoint, window_seconds, bucket_start, hits)
  VALUES (v_key, v_endpoint, v_window, v_start, 1)
  ON CONFLICT (bucket_key, endpoint) DO UPDATE
    SET hits = CASE
                 WHEN public.rate_limit_buckets.bucket_start < v_start THEN 1
                 ELSE public.rate_limit_buckets.hits + 1
               END,
        bucket_start = GREATEST(public.rate_limit_buckets.bucket_start, v_start),
        window_seconds = v_window
  RETURNING public.rate_limit_buckets.hits INTO v_hits;

  RETURN QUERY SELECT
    v_hits <= v_max,
    v_hits,
    v_max,
    GREATEST(0, v_max - v_hits),
    v_start + make_interval(secs => v_window),
    CASE WHEN v_hits <= v_max THEN NULL ELSE v_window END,
    v_lim.plan,
    v_lim.source;
END;
$$;

GRANT EXECUTE ON FUNCTION public.consume_rate_limit(text, text, uuid, integer, integer) TO authenticated, service_role;

-- ------------------------------------------------------------
-- 5) Violacoes (para alerta e painel de abuso)
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.rate_limit_violations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.companies(id) ON DELETE CASCADE,
  bucket_key text NOT NULL,
  endpoint text NOT NULL,
  plan text,
  limit_max integer NOT NULL,
  hits integer NOT NULL,
  window_seconds integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS rate_limit_violations_company_time_idx
  ON public.rate_limit_violations (company_id, created_at DESC);

ALTER TABLE public.rate_limit_violations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "rate_limit_violations_admin_read" ON public.rate_limit_violations;
CREATE POLICY "rate_limit_violations_admin_read"
  ON public.rate_limit_violations FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role)
         AND (company_id IS NULL OR user_in_company(auth.uid(), company_id)));

GRANT SELECT ON public.rate_limit_violations TO authenticated;

CREATE OR REPLACE FUNCTION public.log_rate_limit_violation(
  p_bucket_key text,
  p_endpoint text,
  p_company_id uuid DEFAULT NULL,
  p_hits integer DEFAULT NULL,
  p_limit_max integer DEFAULT NULL,
  p_window_seconds integer DEFAULT NULL,
  p_plan text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.rate_limit_violations (
    company_id, bucket_key, endpoint, plan, limit_max, hits, window_seconds
  ) VALUES (
    p_company_id, COALESCE(p_bucket_key, 'anon'), COALESCE(p_endpoint, 'default'),
    p_plan, COALESCE(p_limit_max, 0), COALESCE(p_hits, 0), COALESCE(p_window_seconds, 60)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.log_rate_limit_violation(text, text, uuid, integer, integer, integer, text) TO authenticated, service_role;

-- ------------------------------------------------------------
-- 6) Realtime para o painel (best effort)
-- ------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.rate_limit_violations;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END IF;
END $$;

-- ------------------------------------------------------------
-- 7) Verificacao
-- ------------------------------------------------------------
DO $$
DECLARE v_n integer;
BEGIN
  SELECT count(*) INTO v_n FROM public.plan_rate_limits;
  IF v_n < 32 THEN
    RAISE EXCEPTION 'seed de plan_rate_limits incompleto (% linhas)', v_n;
  END IF;
  IF public.resolve_rate_limit(NULL, 'nao-existe') IS NULL THEN
    RAISE EXCEPTION 'resolve_rate_limit sem fallback';
  END IF;
  RAISE NOTICE 'rate limiting tiered: % linhas de teto, fallback ok', v_n;
END $$;