CREATE OR REPLACE FUNCTION public.get_ip_whitelist_info(p_ip_address text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE(
    (SELECT jsonb_build_object(
      'is_whitelisted', true,
      'bypass_rate_limit', bypass_rate_limit,
      'bypass_auth', bypass_auth,
      'allowed_endpoints', allowed_endpoints,
      'expires_at', expires_at,
      'description', description
    )
    FROM public.whitelisted_ips
    WHERE ip_address = p_ip_address
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
      AND public.has_role(auth.uid(), 'admin')
    LIMIT 1),
    jsonb_build_object('is_whitelisted', false)
  )
$function$
