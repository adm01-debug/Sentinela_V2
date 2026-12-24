CREATE OR REPLACE FUNCTION public.forensic_cases_registrar_activity()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_action text;
  v_detail jsonb;
begin
  if tg_op = 'INSERT' then
    v_action := 'case_opened';
    v_detail := jsonb_build_object(
      'title', new.title,
      'severity', new.severity,
      'owner_user_id', new.owner_user_id,
      'due_at', new.due_at
    );
  else
    v_detail := jsonb_strip_nulls(jsonb_build_object(
      'status', case when new.status is distinct from old.status
                     then jsonb_build_object('de', old.status, 'para', new.status) end,
      'owner_user_id', case when new.owner_user_id is distinct from old.owner_user_id
                     then jsonb_build_object('de', old.owner_user_id, 'para', new.owner_user_id) end,
      'due_at', case when new.due_at is distinct from old.due_at
                     then jsonb_build_object('de', old.due_at, 'para', new.due_at) end,
      'severity', case when new.severity is distinct from old.severity
                     then jsonb_build_object('de', old.severity, 'para', new.severity) end,
      'resolution', case when new.resolution is distinct from old.resolution
                     then jsonb_build_object('de', old.resolution, 'para', new.resolution) end
    ));
    -- update sem mudanca util nao polui a trilha
    if v_detail = '{}'::jsonb then
      return new;
    end if;
    v_action := case when new.status = 'closed' and old.status <> 'closed'
                     then 'case_closed' else 'case_updated' end;
  end if;

  insert into public.forensic_case_activity (company_id, case_id, user_id, action, detail)
  values (new.company_id, new.id, auth.uid(), v_action, v_detail);

  return new;
end;
$function$
