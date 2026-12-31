CREATE OR REPLACE FUNCTION public.edr_violacoes_correlacionaveis(p_company_id uuid, p_de timestamp with time zone, p_ate timestamp with time zone)
 RETURNS TABLE(id uuid, device text, ip_address text, created_at timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT v.id, v.device, v.ip_address, v.created_at
  FROM public.security_violations v
  WHERE public.user_in_company(auth.uid(), p_company_id)
    AND v.created_at BETWEEN p_de AND p_ate;
$function$
