CREATE OR REPLACE FUNCTION public.enqueue_siem_event()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_event_type public.siem_event_type;
  v_company_id UUID;
  v_payload JSONB;
  v_severity TEXT;
  v_connector RECORD;
  v_severity_rank INTEGER;
  v_min_rank INTEGER;
BEGIN
  -- Determine event_type from trigger argument
  v_event_type := TG_ARGV[0]::public.siem_event_type;

  -- Build payload + extract company_id/severity per source table
  IF TG_TABLE_NAME = 'security_violations' THEN
    v_company_id := NULL;
    v_severity := COALESCE(NEW.severity, 'medium');
    v_payload := to_jsonb(NEW);
  ELSIF TG_TABLE_NAME = 'dlp_incidents' THEN
    v_company_id := NEW.company_id;
    v_severity := COALESCE(NEW.severity, 'medium');
    v_payload := to_jsonb(NEW);
  ELSIF TG_TABLE_NAME = 'user_risk_scores' THEN
    v_company_id := NULL;
    v_severity := COALESCE(NEW.level, 'medium');
    v_payload := to_jsonb(NEW);
    -- Only forward high/critical risk scores
    IF v_severity NOT IN ('high', 'critical') THEN
      RETURN NEW;
    END IF;
  ELSE
    v_payload := to_jsonb(NEW);
    v_severity := 'medium';
  END IF;

  -- Severity ranks for filter comparison
  v_severity_rank := CASE lower(v_severity)
    WHEN 'low' THEN 1
    WHEN 'medium' THEN 2
    WHEN 'high' THEN 3
    WHEN 'critical' THEN 4
    ELSE 2
  END;

  -- Fan-out to matching active connectors
  FOR v_connector IN
    SELECT id, company_id, min_severity
    FROM public.siem_connectors
    WHERE is_active = true
      AND (paused_until IS NULL OR paused_until <= now())
      AND v_event_type = ANY(event_filters)
      AND (company_id IS NULL OR v_company_id IS NULL OR company_id = v_company_id)
  LOOP
    v_min_rank := CASE lower(v_connector.min_severity)
      WHEN 'low' THEN 1
      WHEN 'medium' THEN 2
      WHEN 'high' THEN 3
      WHEN 'critical' THEN 4
      ELSE 1
    END;

    IF v_severity_rank >= v_min_rank THEN
      INSERT INTO public.siem_event_outbox (
        connector_id, company_id, event_type, source_table, source_id, payload
      ) VALUES (
        v_connector.id,
        v_connector.company_id,
        v_event_type,
        TG_TABLE_NAME,
        NEW.id,
        v_payload
      );
    END IF;
  END LOOP;

  RETURN NEW;
END;
$function$
