CREATE OR REPLACE FUNCTION public.log_company_region_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP = 'DELETE' THEN
    INSERT INTO public.company_region_history (company_id, region_code, bucket_id, changed_by, reason)
    VALUES (OLD.company_id, 'removida', OLD.bucket_id, auth.uid(), 'região removida');
    RETURN OLD;
  END IF;

  INSERT INTO public.company_region_history (company_id, region_code, bucket_id, changed_by, reason)
  VALUES (NEW.company_id, NEW.region_code, NEW.bucket_id, auth.uid(), NULL);
  NEW.updated_at := now();
  RETURN NEW;
END;
$function$
