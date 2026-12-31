CREATE OR REPLACE FUNCTION public.threat_intel_violacoes(p_company_id uuid, p_de timestamp with time zone, p_ate timestamp with time zone)
 RETURNS TABLE(id uuid, policy_name text, violation_type text, severity text, description text, device text, ip_address text, source text, created_at timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT v.id,
         v.policy_name,
         v.violation_type,
         v.severity,
         v.description,
         v.device,
         v.ip_address,
         v.source,
         v.created_at
  FROM public.security_violations v
  WHERE v.company_id = p_company_id
    AND v.created_at >= p_de
    AND v.created_at < p_ate
    -- Sem nome de colaborador: a coluna nem e selecionada. Garantia na
    -- origem, nao na tela.
  ORDER BY v.created_at, v.id;
$function$
