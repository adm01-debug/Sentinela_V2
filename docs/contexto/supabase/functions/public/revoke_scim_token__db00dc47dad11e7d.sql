CREATE OR REPLACE FUNCTION public.revoke_scim_token(_token_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_company uuid;
BEGIN
  SELECT company_id INTO v_company FROM public.scim_tokens WHERE id = _token_id;
  IF v_company IS NULL THEN
    RAISE EXCEPTION 'Token SCIM inexistente.' USING ERRCODE = 'no_data_found';
  END IF;
  IF NOT (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), v_company)) THEN
    RAISE EXCEPTION 'Somente o admin da empresa revoga token SCIM.' USING ERRCODE = 'insufficient_privilege';
  END IF;

  UPDATE public.scim_tokens SET revoked_at = now() WHERE id = _token_id AND revoked_at IS NULL;

  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, module, description, severity)
  VALUES (auth.uid(), 'scim_token_revoked', 'scim_token', _token_id::text, 'sso',
          'Token SCIM 2.0 revogado.', 'warning');
END;
$function$
