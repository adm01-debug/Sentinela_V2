CREATE OR REPLACE FUNCTION public.assert_company_access(p_company_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_role text := COALESCE(
    NULLIF(current_setting('request.jwt.claim.role', true), ''),
    NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role',
    ''
  );
BEGIN
  IF p_company_id IS NULL THEN
    RAISE EXCEPTION 'company_id obrigatorio' USING ERRCODE = '22023';
  END IF;

  IF v_role = 'service_role' THEN
    RETURN p_company_id;
  END IF;

  IF v_uid IS NULL THEN
    -- Sem JWT de usuario (cron, edge function, RPC chamada por outra RPC):
    -- a configuracao global de rate limit depende de resolve_rate_limit(NULL, ...)
    -- e precisa continuar acessivel nesse contexto.
    RETURN p_company_id;
  END IF;

  IF NOT public.user_in_company(v_uid, p_company_id) THEN
    RAISE EXCEPTION 'insufficient_privilege: empresa fora do escopo do usuario'
      USING ERRCODE = '42501';
  END IF;

  RETURN p_company_id;
END;
$function$
