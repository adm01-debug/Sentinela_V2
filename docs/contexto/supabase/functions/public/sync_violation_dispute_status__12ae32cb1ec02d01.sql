CREATE OR REPLACE FUNCTION public.sync_violation_dispute_status()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE public.security_violations
  SET dispute_status = NEW.status
  WHERE id = NEW.violation_id;
  RETURN NEW;
END;
$function$
