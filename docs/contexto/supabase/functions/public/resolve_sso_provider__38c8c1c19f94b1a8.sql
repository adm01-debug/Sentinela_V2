CREATE OR REPLACE FUNCTION public.resolve_sso_provider(_email text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_domain text;
  v_row    public.sso_identity_providers;
BEGIN
  v_domain := lower(split_part(coalesce(_email, ''), '@', 2));
  IF v_domain = '' THEN
    RETURN NULL;
  END IF;

  SELECT p.* INTO v_row
  FROM public.sso_provider_domains d
  JOIN public.sso_identity_providers p ON p.id = d.provider_id
  WHERE d.domain = v_domain
    AND p.is_active
  LIMIT 1;

  IF v_row.id IS NULL THEN
    RETURN NULL;
  END IF;

  RETURN jsonb_build_object(
    'provider_id', v_row.id,
    'name', v_row.name,
    'protocol', v_row.protocol,
    'company_id', v_row.company_id,
    'issuer_url', v_row.issuer_url,
    'client_id', v_row.client_id,
    'scopes', v_row.scopes
  );
END;
$function$
