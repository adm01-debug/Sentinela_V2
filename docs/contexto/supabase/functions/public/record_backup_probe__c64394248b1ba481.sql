CREATE OR REPLACE FUNCTION public.record_backup_probe(p_source text, p_backup_taken_at timestamp with time zone, p_restored_ok boolean DEFAULT true, p_rows_checked bigint DEFAULT NULL::bigint, p_details jsonb DEFAULT '{}'::jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_id uuid;
BEGIN
  INSERT INTO public.backup_probes (source, backup_taken_at, restored_ok, rows_checked, details)
  VALUES (p_source, p_backup_taken_at, p_restored_ok, p_rows_checked, COALESCE(p_details, '{}'::jsonb))
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$function$
