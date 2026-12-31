CREATE OR REPLACE FUNCTION public.audit_log_content(_id uuid, _user_id uuid, _user_email text, _user_role text, _action text, _entity_type text, _entity_id text, _entity_name text, _old_values jsonb, _new_values jsonb, _changes jsonb, _ip_address inet, _user_agent text, _request_id text, _module text, _description text, _severity text, _created_at timestamp with time zone)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  SELECT concat_ws(
    E'\x1f',
    _id::text,
    coalesce(_user_id::text, ''),
    coalesce(_user_email, ''),
    coalesce(_user_role, ''),
    _action,
    _entity_type,
    coalesce(_entity_id, ''),
    coalesce(_entity_name, ''),
    coalesce(_old_values::text, ''),
    coalesce(_new_values::text, ''),
    coalesce(_changes::text, ''),
    coalesce(_ip_address::text, ''),
    coalesce(_user_agent, ''),
    coalesce(_request_id, ''),
    coalesce(_module, ''),
    coalesce(_description, ''),
    coalesce(_severity, ''),
    to_char(_created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.USOF')
  );
$function$
