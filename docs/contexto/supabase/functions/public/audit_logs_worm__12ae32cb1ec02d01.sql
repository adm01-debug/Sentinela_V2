CREATE OR REPLACE FUNCTION public.audit_logs_worm()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION
      'audit_logs e append-only: DELETE recusado (registro %). Para remover dado pessoal use public.redact_audit_log_pii(id, motivo).',
      OLD.id
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.chain_seq IS DISTINCT FROM OLD.chain_seq
     OR NEW.prev_hash IS DISTINCT FROM OLD.prev_hash
     OR NEW.record_hash IS DISTINCT FROM OLD.record_hash
     OR NEW.action IS DISTINCT FROM OLD.action
     OR NEW.entity_type IS DISTINCT FROM OLD.entity_type
     OR NEW.entity_id IS DISTINCT FROM OLD.entity_id
     OR NEW.entity_name IS DISTINCT FROM OLD.entity_name
     OR NEW.old_values IS DISTINCT FROM OLD.old_values
     OR NEW.new_values IS DISTINCT FROM OLD.new_values
     OR NEW.changes IS DISTINCT FROM OLD.changes
     OR NEW.module IS DISTINCT FROM OLD.module
     OR NEW.description IS DISTINCT FROM OLD.description
     OR NEW.severity IS DISTINCT FROM OLD.severity
     OR NEW.created_at IS DISTINCT FROM OLD.created_at
     OR NEW.user_id IS DISTINCT FROM OLD.user_id
  THEN
    RAISE EXCEPTION
      'audit_logs e imutavel: UPDATE de conteudo recusado (registro %).',
      OLD.id
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  -- A unica alteracao permitida e a redacao: os tres campos de PII vao a NULL
  -- e a marca de redacao e preenchida.
  IF NEW.redacted_at IS NULL
     OR (NEW.user_email IS NOT NULL OR NEW.user_agent IS NOT NULL OR NEW.ip_address IS NOT NULL)
  THEN
    RAISE EXCEPTION
      'audit_logs: UPDATE permitido apenas pela redacao de PII (use public.redact_audit_log_pii).'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  RETURN NEW;
END;
$function$
