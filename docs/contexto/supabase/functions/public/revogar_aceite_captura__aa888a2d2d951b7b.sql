CREATE OR REPLACE FUNCTION public.revogar_aceite_captura(p_consent_id uuid)
 RETURNS monitoring_policy_consents
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_linha public.monitoring_policy_consents;
begin
  update public.monitoring_policy_consents c
     set revoked_at = now(), revoked_by = auth.uid()
   where c.id = p_consent_id
     and c.revoked_at is null
     and public.has_role(auth.uid(), 'admin'::public.app_role)
     and public.user_in_company(auth.uid(), c.company_id)
  returning c.* into v_linha;
  if v_linha.id is not null then
    return v_linha;
  end if;
  raise exception 'consentimento nao encontrado ou sem permissao' using errcode = '42883';
end;
$function$
