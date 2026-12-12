CREATE OR REPLACE FUNCTION public.is_country_blocked(p_country_code text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_settings RECORD;
  v_is_in_list BOOLEAN;
BEGIN
  -- Get settings
  SELECT * INTO v_settings FROM geo_blocking_settings LIMIT 1;
  
  -- If geo blocking is disabled, allow all
  IF v_settings IS NULL OR NOT v_settings.enabled THEN
    RETURN false;
  END IF;
  
  -- Check if country is in the list
  SELECT EXISTS (
    SELECT 1 FROM geo_blocks
    WHERE country_code = UPPER(p_country_code)
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
  ) INTO v_is_in_list;
  
  -- In blocklist mode: block if in list
  -- In allowlist mode: block if NOT in list
  IF v_settings.mode = 'blocklist' THEN
    RETURN v_is_in_list;
  ELSE
    RETURN NOT v_is_in_list;
  END IF;
END;
$function$
