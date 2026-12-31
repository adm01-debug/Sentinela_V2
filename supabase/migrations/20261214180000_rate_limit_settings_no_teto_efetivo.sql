-- ============================================================
-- 47) rate_limit_settings entra no teto efetivo
-- ============================================================
-- Situacao: o painel /admin/rate-limits le e escreve `rate_limit_settings`
-- (src/hooks/useRateLimitDashboardPage.ts:84-141), mas `resolve_rate_limit`
-- so consultava `company_rate_limit_overrides` e `plan_rate_limits`
-- (20261203230000_rate_limiting_tiered.sql:161-196). Resultado: criar ou
-- editar um limite na tela nao mudava o limite aplicado por
-- `consume_rate_limit` — a configuracao era gravada e ignorada.
--
-- Correcao: `resolve_rate_limit` passa a considerar `rate_limit_settings`
-- antes do teto do plano. Precedencia final:
--   1. company_rate_limit_overrides (empresa + endpoint)
--   2. rate_limit_settings da empresa (company_id = p_company_id, is_active)
--   3. rate_limit_settings global (company_id IS NULL, is_active)
--   4. plan_rate_limits do plano no endpoint
--   5. plan_rate_limits do plano em 'default'
--   6. 60 req / 60 s
--
-- `is_active = false` mantem o comportamento antigo (o limite nao se aplica),
-- e a coluna `block_duration_seconds` continua fora do teto: ela descreve
-- quanto tempo o bloqueio dura, nao a janela de contagem.
--
-- Idempotente: CREATE OR REPLACE + GRANT.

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

    RETURN QUERY
      SELECT s.max_requests, s.window_seconds, v_plan, 'company_setting'::text
        FROM public.rate_limit_settings s
       WHERE s.company_id = p_company_id AND s.endpoint = v_endpoint AND s.is_active;
    IF FOUND THEN RETURN; END IF;
  END IF;

  -- Configuracao global do painel: company_id nulo. A tela impede duplicar o
  -- mesmo endpoint, mas o indice unico trata NULLs como distintos; ordenar
  -- por updated_at mantem a regra deterministica se houver mais de uma.
  RETURN QUERY
    SELECT s.max_requests, s.window_seconds, v_plan, 'global_setting'::text
      FROM public.rate_limit_settings s
     WHERE s.company_id IS NULL AND s.endpoint = v_endpoint AND s.is_active
     ORDER BY s.updated_at DESC
     LIMIT 1;
  IF FOUND THEN RETURN; END IF;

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
