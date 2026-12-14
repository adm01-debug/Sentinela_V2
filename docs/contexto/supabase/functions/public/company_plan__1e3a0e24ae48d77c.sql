CREATE OR REPLACE FUNCTION public.company_plan(p_company_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- p_company_id nulo = leitura da configuracao global de rate limit.
  IF p_company_id IS NOT NULL THEN
    PERFORM public.assert_company_access(p_company_id);
  END IF;

  RETURN COALESCE(
    (SELECT CASE
              WHEN c.plan IN ('free', 'starter', 'professional', 'enterprise') THEN c.plan
              ELSE 'free'
            END
       FROM public.companies c
      WHERE c.id = p_company_id),
    'free'
  );
END;
$function$
