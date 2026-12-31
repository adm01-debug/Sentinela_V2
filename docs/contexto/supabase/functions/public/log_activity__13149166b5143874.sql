CREATE OR REPLACE FUNCTION public.log_activity(p_entity_type text, p_entity_id uuid, p_activity_type text, p_description text, p_changes jsonb DEFAULT NULL::jsonb, p_metadata jsonb DEFAULT NULL::jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_log_id UUID;
BEGIN
  INSERT INTO activity_logs (
    entity_type,
    entity_id,
    activity_type,
    description,
    changes,
    metadata,
    user_id
  ) VALUES (
    p_entity_type,
    p_entity_id,
    p_activity_type,
    p_description,
    p_changes,
    p_metadata,
    auth.uid()
  )
  RETURNING id INTO v_log_id;

  RETURN v_log_id;
END;
$function$
