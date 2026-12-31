CREATE OR REPLACE FUNCTION public.threat_intel_resumo(p_company_id uuid, p_de timestamp with time zone, p_ate timestamp with time zone)
 RETURNS TABLE(violacoes bigint, com_ip bigint, com_host bigint, sem_observavel bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT COUNT(*)::BIGINT,
         COUNT(*) FILTER (WHERE public.ip_vira_indicador(v.ip_address))::BIGINT,
         COUNT(*) FILTER (WHERE v.device IS NOT NULL AND btrim(v.device) <> '')::BIGINT,
         COUNT(*) FILTER (
           WHERE NOT public.ip_vira_indicador(v.ip_address)
             AND (v.device IS NULL OR btrim(v.device) = '')
         )::BIGINT
  FROM public.security_violations v
  WHERE v.company_id = p_company_id
    AND v.created_at >= p_de
    AND v.created_at < p_ate;
$function$
