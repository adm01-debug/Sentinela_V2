CREATE OR REPLACE FUNCTION public.aceite_captura_vigente(p_company_id uuid)
 RETURNS TABLE(policy_id uuid, policy_version text, collected_items text[], consent_id uuid, signer_name text, employee_name text, accepted_at timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select p.id, p.version, p.collected_items, c.id, c.signer_name, c.employee_name, c.accepted_at
    from public.monitoring_policies p
    left join public.monitoring_policy_consents c
      on c.policy_id = p.id
     and c.company_id = p.company_id
     and c.policy_version = p.version
     and c.revoked_at is null
   where p.company_id = p_company_id
     and p.published = true
   order by p.published_at desc nulls last, p.created_at desc
   limit 1;
$function$
