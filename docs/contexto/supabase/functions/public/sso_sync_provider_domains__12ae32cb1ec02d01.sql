CREATE OR REPLACE FUNCTION public.sso_sync_provider_domains()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  DELETE FROM public.sso_provider_domains WHERE provider_id = NEW.id;

  IF NEW.is_active THEN
    BEGIN
      INSERT INTO public.sso_provider_domains (domain, provider_id, company_id)
      SELECT DISTINCT lower(trim(d)), NEW.id, NEW.company_id
      FROM unnest(NEW.domains) AS d
      WHERE d IS NOT NULL AND length(trim(d)) > 0;
    EXCEPTION WHEN unique_violation THEN
      RAISE EXCEPTION 'dominio ja vinculado a outro provedor de SSO ativo'
        USING ERRCODE = '23505';
    END;
  END IF;

  RETURN NULL;
END;
$function$
