CREATE OR REPLACE FUNCTION public.company_plan(p_company_id uuid)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE(
    (SELECT CASE
              WHEN c.plan IN ('free', 'starter', 'professional', 'enterprise') THEN c.plan
              ELSE 'free'
            END
       FROM public.companies c
      WHERE c.id = p_company_id),
    'free'
  );
$function$
