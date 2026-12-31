CREATE OR REPLACE FUNCTION public.get_geo_blocking_info(p_country_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_settings RECORD;
  v_block RECORD;
  v_is_blocked BOOLEAN;
BEGIN
  SELECT * INTO v_settings FROM geo_blocking_settings LIMIT 1;

  IF v_settings IS NULL OR NOT v_settings.enabled THEN
    RETURN jsonb_build_object('enabled', false, 'blocked', false);
  END IF;

  SELECT * INTO v_block FROM geo_blocks
  WHERE country_code = UPPER(p_country_code)
    AND is_active = true
    AND (expires_at IS NULL OR expires_at > now())
  ORDER BY (block_type = 'block') DESC
  LIMIT 1;

  v_is_blocked := is_country_blocked(p_country_code);

  RETURN jsonb_build_object(
    'enabled', true,
    'blocked', v_is_blocked,
    'mode', v_settings.mode,
    'reason', v_block.reason,
    'block_vpn', v_settings.block_vpn,
    'block_tor', v_settings.block_tor,
    'block_proxy', v_settings.block_proxy
  );
END;
$function$
