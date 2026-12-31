CREATE OR REPLACE FUNCTION public.audit_logs_seal()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_prev_seq  bigint;
  v_prev_hash text;
  v_content   text;
BEGIN
  -- Sem o lock, dois INSERT concorrentes leem o mesmo "ultimo" elo e produzem
  -- cadeia bifurcada (o indice unico passaria a recusar um dos dois). O volume
  -- aqui e de acao administrativa, entao serializar nao e gargalo.
  PERFORM pg_advisory_xact_lock(hashtext('public.audit_logs_chain'));

  SELECT chain_seq, record_hash
    INTO v_prev_seq, v_prev_hash
    FROM public.audit_logs
   WHERE chain_seq IS NOT NULL
   ORDER BY chain_seq DESC
   LIMIT 1;

  NEW.chain_seq := coalesce(v_prev_seq, 0) + 1;
  -- Primeiro elo ancora em zeros: deixa explicito que e o inicio da cadeia.
  NEW.prev_hash := coalesce(v_prev_hash, repeat('0', 64));
  NEW.created_at := coalesce(NEW.created_at, now());
  NEW.redacted_at := NULL;
  NEW.redaction_reason := NULL;

  v_content := public.audit_log_content(
    NEW.id, NEW.user_id, NEW.user_email, NEW.user_role, NEW.action,
    NEW.entity_type, NEW.entity_id, NEW.entity_name,
    NEW.old_values, NEW.new_values, NEW.changes,
    NEW.ip_address, NEW.user_agent, NEW.request_id,
    NEW.module, NEW.description, NEW.severity, NEW.created_at
  );

  NEW.record_hash := encode(
    sha256(convert_to(NEW.chain_seq::text || E'\x1f' || NEW.prev_hash || E'\x1f' || v_content, 'UTF8')),
    'hex'
  );

  RETURN NEW;
END;
$function$
