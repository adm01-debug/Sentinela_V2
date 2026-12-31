CREATE OR REPLACE FUNCTION public.is_country_blocked(p_country_code text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_settings RECORD;
  v_tem_allowlist BOOLEAN;
  v_liberado BOOLEAN;
BEGIN
  SELECT * INTO v_settings FROM geo_blocking_settings LIMIT 1;

  IF v_settings IS NULL OR NOT v_settings.enabled THEN
    RETURN false;
  END IF;

  -- Bloqueio explicito vale em qualquer modo.
  IF EXISTS (
    SELECT 1 FROM geo_blocks
    WHERE country_code = UPPER(p_country_code)
      AND block_type = 'block'
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
  ) THEN
    RETURN true;
  END IF;

  IF v_settings.mode = 'blocklist' THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM geo_blocks
    WHERE block_type = 'allow'
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
  ) INTO v_tem_allowlist;

  IF NOT v_tem_allowlist THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM geo_blocks
    WHERE country_code = UPPER(p_country_code)
      AND block_type = 'allow'
      AND is_active = true
      AND (expires_at IS NULL OR expires_at > now())
  ) INTO v_liberado;

  RETURN NOT v_liberado;
END;
$function$
