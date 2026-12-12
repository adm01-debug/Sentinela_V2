CREATE OR REPLACE FUNCTION public.ip_bypasses_rate_limit(p_ip_address text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.whitelisted_ips
    WHERE ip_address = p_ip_address
      AND is_active = true
      AND bypass_rate_limit = true
      AND (expires_at IS NULL OR expires_at > now())
  )
$function$
