CREATE OR REPLACE FUNCTION public.create_scim_token(_company_id uuid, _label text, _expires_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_raw     text;
  v_prefix  text;
  v_id      uuid;
BEGIN
  IF NOT (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), _company_id)) THEN
    RAISE EXCEPTION 'Somente o admin da empresa cria token SCIM.' USING ERRCODE = 'insufficient_privilege';
  END IF;

  v_raw := 'scim_' || replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  v_prefix := left(v_raw, 12);

  INSERT INTO public.scim_tokens (company_id, label, token_hash, token_prefix, created_by, expires_at)
  VALUES (
    _company_id,
    coalesce(nullif(btrim(_label), ''), 'SCIM'),
    encode(sha256(convert_to(v_raw, 'UTF8')), 'hex'),
    v_prefix,
    auth.uid(),
    _expires_at
  )
  RETURNING id INTO v_id;

  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, entity_name, module, description, severity)
  VALUES (auth.uid(), 'scim_token_created', 'scim_token', v_id::text,
          coalesce(nullif(btrim(_label), ''), 'SCIM'), 'sso',
          'Token SCIM 2.0 criado (prefixo ' || v_prefix || ').', 'warning');

  RETURN jsonb_build_object('id', v_id, 'token', v_raw, 'prefix', v_prefix);
END;
$function$
