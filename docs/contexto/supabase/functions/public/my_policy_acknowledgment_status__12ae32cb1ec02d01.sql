CREATE OR REPLACE FUNCTION public.my_policy_acknowledgment_status()
 RETURNS TABLE(has_acknowledged_today boolean, last_acknowledged_at timestamp with time zone, is_exempt boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_name text;
begin
  if v_uid is null then
    return query select false, null::timestamptz, false;
    return;
  end if;

  select u.email, coalesce(u.raw_user_meta_data->>'name', u.raw_user_meta_data->>'full_name')
    into v_email, v_name
  from auth.users u
  where u.id = v_uid;

  return query
  select
    exists (select 1 from public.policy_acknowledgments pa where pa.user_id = v_uid and pa.acknowledged_at >= current_date),
    (select max(pa.acknowledged_at) from public.policy_acknowledgments pa where pa.user_id = v_uid),
    exists (select 1 from public.policy_exemptions pe where (pe.employee_name = v_email or pe.employee_name = v_name) and (pe.expires_at is null or pe.expires_at > now()));
end;
$function$
