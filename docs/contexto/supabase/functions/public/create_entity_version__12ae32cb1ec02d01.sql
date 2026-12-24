CREATE OR REPLACE FUNCTION public.create_entity_version()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
DECLARE
  next_version INT;
BEGIN
  SELECT COALESCE(MAX(v.version_number), 0) + 1
    INTO next_version
  FROM public.entity_versions v
  WHERE v.entity_type = TG_TABLE_NAME
    AND v.entity_id = OLD.id;

  INSERT INTO public.entity_versions (
    entity_type, entity_id, version_number, data, changed_by, change_summary
  ) VALUES (
    TG_TABLE_NAME,
    OLD.id,
    next_version,
    to_jsonb(OLD),
    auth.uid(),
    'Auto-versioned on update'
  );

  RETURN NEW;
END;
$function$
