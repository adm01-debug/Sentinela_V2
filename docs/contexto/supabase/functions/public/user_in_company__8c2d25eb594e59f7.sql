CREATE OR REPLACE FUNCTION public.user_in_company(_user_id uuid, _company_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
  SELECT (_user_id IS NOT NULL) AND (
    EXISTS (
      SELECT 1 FROM public.user_companies uc
      WHERE uc.user_id = _user_id AND uc.company_id = _company_id
    )
    OR EXISTS (
      SELECT 1 FROM auth.users u
      WHERE u.id = _user_id
        AND (u.raw_user_meta_data ->> 'company_id')::uuid = _company_id
    )
  );
$function$
