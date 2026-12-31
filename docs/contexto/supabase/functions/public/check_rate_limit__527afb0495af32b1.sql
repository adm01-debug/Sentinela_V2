CREATE OR REPLACE FUNCTION public.check_rate_limit(p_identifier text, p_identifier_type text, p_endpoint text, p_max_requests integer, p_window_seconds integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_window_start TIMESTAMPTZ;
  v_current_count INTEGER;
  v_result JSONB;
BEGIN
  -- Calculate window start
  v_window_start := now() - (p_window_seconds || ' seconds')::INTERVAL;
  
  -- Get current count in window
  SELECT COALESCE(SUM(request_count), 0)
  INTO v_current_count
  FROM rate_limit_logs
  WHERE identifier = p_identifier
    AND endpoint = p_endpoint
    AND window_start >= v_window_start;
  
  -- Check if over limit
  IF v_current_count >= p_max_requests THEN
    RETURN jsonb_build_object(
      'allowed', false,
      'current_count', v_current_count,
      'max_requests', p_max_requests,
      'retry_after_seconds', p_window_seconds
    );
  END IF;
  
  -- Insert new request log
  INSERT INTO rate_limit_logs (identifier, identifier_type, endpoint, request_count, window_start)
  VALUES (p_identifier, p_identifier_type, p_endpoint, 1, now());
  
  RETURN jsonb_build_object(
    'allowed', true,
    'current_count', v_current_count + 1,
    'max_requests', p_max_requests,
    'remaining', p_max_requests - (v_current_count + 1)
  );
END;
$function$
