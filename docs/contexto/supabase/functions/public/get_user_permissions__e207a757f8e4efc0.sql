CREATE OR REPLACE FUNCTION public.get_user_permissions(_user_id uuid)
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE(array_agg(DISTINCT p.name), ARRAY[]::text[])
  FROM public.user_roles ur
  JOIN public.roles r ON lower(r.name) = ur.role::text
  JOIN public.role_permissions rp ON rp.role_id = r.id
  JOIN public.permissions p ON p.id = rp.permission_id
  WHERE ur.user_id = _user_id;
$function$
