CREATE OR REPLACE FUNCTION public.consume_rate_limit(p_bucket_key text, p_endpoint text, p_company_id uuid DEFAULT NULL::uuid, p_max_override integer DEFAULT NULL::integer, p_window_override integer DEFAULT NULL::integer)
 RETURNS TABLE(allowed boolean, hits integer, max_requests integer, remaining integer, reset_at timestamp with time zone, retry_after integer, plan text, source text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_lim record;
  v_window integer;
  v_max integer;
  v_start timestamptz;
  v_hits integer;
  v_key text := COALESCE(NULLIF(trim(p_bucket_key), ''), 'anon');
  v_endpoint text := COALESCE(NULLIF(trim(p_endpoint), ''), 'default');
BEGIN
  IF p_company_id IS NOT NULL THEN
    PERFORM public.assert_company_access(p_company_id);
  END IF;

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
$function$
