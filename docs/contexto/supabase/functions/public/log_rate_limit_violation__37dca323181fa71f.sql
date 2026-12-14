CREATE OR REPLACE FUNCTION public.log_rate_limit_violation(p_bucket_key text, p_endpoint text, p_company_id uuid DEFAULT NULL::uuid, p_hits integer DEFAULT NULL::integer, p_limit_max integer DEFAULT NULL::integer, p_window_seconds integer DEFAULT NULL::integer, p_plan text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF p_company_id IS NOT NULL THEN
    PERFORM public.assert_company_access(p_company_id);
  END IF;

  INSERT INTO public.rate_limit_violations (
    company_id, bucket_key, endpoint, plan, limit_max, hits, window_seconds
  ) VALUES (
    p_company_id, COALESCE(p_bucket_key, 'anon'), COALESCE(p_endpoint, 'default'),
    p_plan, COALESCE(p_limit_max, 0), COALESCE(p_hits, 0), COALESCE(p_window_seconds, 60)
  );
END;
$function$
