CREATE OR REPLACE FUNCTION public.is_company_admin(_company_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_companies uc
    WHERE uc.user_id = auth.uid()
      AND uc.company_id = _company_id
      AND public.has_role(auth.uid(), 'admin'::public.app_role)
  );
$function$
