CREATE OR REPLACE FUNCTION public.redact_audit_log_pii(_id uuid, _reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_seq bigint;
BEGIN
  IF _reason IS NULL OR btrim(_reason) = '' THEN
    RAISE EXCEPTION 'redacao de audit_logs exige motivo';
  END IF;

  UPDATE public.audit_logs
     SET user_email = NULL,
         user_agent = NULL,
         ip_address = NULL,
         redacted_at = now(),
         redaction_reason = _reason
   WHERE id = _id
     AND redacted_at IS NULL
  RETURNING chain_seq INTO v_seq;

  IF v_seq IS NULL THEN
    RAISE EXCEPTION 'registro % inexistente ou ja redigido', _id;
  END IF;

  INSERT INTO public.audit_logs (action, entity_type, entity_id, module, description, severity)
  VALUES ('update', 'audit_logs', _id::text, 'compliance',
          format('Redacao de PII no registro de auditoria %s (elo %s): %s', _id, v_seq, _reason),
          'warning');
END;
$function$
