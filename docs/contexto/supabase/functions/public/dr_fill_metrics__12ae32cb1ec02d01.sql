CREATE OR REPLACE FUNCTION public.dr_fill_metrics()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_obj record;
BEGIN
  IF NEW.recovered_at IS NOT NULL AND NEW.recovered_at < NEW.started_at THEN
    RAISE EXCEPTION 'recovered_at (%) anterior a started_at (%)', NEW.recovered_at, NEW.started_at;
  END IF;
  IF NEW.last_write_restored IS NOT NULL AND NEW.last_write_before_failure IS NOT NULL
     AND NEW.last_write_restored < NEW.last_write_before_failure THEN
    RAISE EXCEPTION 'last_write_restored anterior a last_write_before_failure';
  END IF;

  SELECT * INTO v_obj FROM public.dr_objectives WHERE service = NEW.service;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'servico % nao tem objetivo de RTO/RPO em dr_objectives', NEW.service;
  END IF;

  IF NEW.recovered_at IS NOT NULL THEN
    NEW.rto_minutes := round(extract(epoch FROM (NEW.recovered_at - NEW.started_at)) / 60.0, 2);
    NEW.within_rto := NEW.rto_minutes <= v_obj.rto_minutes;
  END IF;

  IF NEW.last_write_restored IS NOT NULL AND NEW.last_write_before_failure IS NOT NULL THEN
    NEW.rpo_minutes := round(extract(epoch FROM (NEW.last_write_restored - NEW.last_write_before_failure)) / 60.0, 2);
    NEW.within_rpo := NEW.rpo_minutes <= v_obj.rpo_minutes;
  END IF;

  -- Só é aprovado quando os dois foram medidos e os dois cabem na meta.
  NEW.passed := COALESCE(NEW.within_rto, false) AND COALESCE(NEW.within_rpo, false);

  RETURN NEW;
END;
$function$
