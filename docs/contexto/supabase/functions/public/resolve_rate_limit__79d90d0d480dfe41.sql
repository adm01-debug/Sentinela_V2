CREATE OR REPLACE FUNCTION public.resolve_rate_limit(p_company_id uuid, p_endpoint text)
 RETURNS TABLE(max_requests integer, window_seconds integer, plan text, source text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$
