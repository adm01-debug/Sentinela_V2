CREATE OR REPLACE FUNCTION public.update_violation_comment_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
    NEW.updated_at = now();
    NEW.is_edited = true;
    NEW.edited_at = now();
    RETURN NEW;
END;
$function$
