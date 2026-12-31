CREATE OR REPLACE FUNCTION public.get_user_company_id(_user_id uuid)
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
  SELECT COALESCE(
    (SELECT uc.company_id FROM public.user_companies uc
      WHERE uc.user_id = _user_id
      ORDER BY uc.created_at LIMIT 1),
    (SELECT (u.raw_user_meta_data ->> 'company_id')::uuid FROM auth.users u WHERE u.id = _user_id)
  );
$function$
