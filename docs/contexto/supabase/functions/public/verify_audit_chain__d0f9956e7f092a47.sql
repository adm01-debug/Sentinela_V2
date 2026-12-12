CREATE OR REPLACE FUNCTION public.verify_audit_chain(_from bigint DEFAULT 1, _to bigint DEFAULT NULL::bigint)
 RETURNS TABLE(chain_seq bigint, id uuid, problema text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  r           record;
  v_esperado  text;
  v_prev_hash text := NULL;
  v_prev_seq  bigint := NULL;
BEGIN
  -- service_role chama sem sessao (auth.uid() nulo) e e confiavel por
  -- definicao; usuario logado precisa ser admin.
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'verify_audit_chain exige papel de admin'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  FOR r IN
    SELECT a.* FROM public.audit_logs a
     WHERE a.chain_seq IS NOT NULL
       AND a.chain_seq >= _from
       AND (_to IS NULL OR a.chain_seq <= _to)
     ORDER BY a.chain_seq
  LOOP
    IF v_prev_seq IS NOT NULL AND r.chain_seq <> v_prev_seq + 1 THEN
      RETURN QUERY SELECT r.chain_seq, r.id, format('elo faltando entre %s e %s', v_prev_seq, r.chain_seq);
    END IF;

    IF v_prev_hash IS NOT NULL AND r.prev_hash <> v_prev_hash THEN
      RETURN QUERY SELECT r.chain_seq, r.id, 'prev_hash nao corresponde ao registro anterior'::text;
    END IF;

    IF r.redacted_at IS NOT NULL THEN
      RETURN QUERY SELECT r.chain_seq, r.id,
        format('redigido em %s: conteudo nao reconferivel (motivo: %s)', r.redacted_at, coalesce(r.redaction_reason, '-'));
    ELSE
      v_esperado := encode(
        sha256(convert_to(
          r.chain_seq::text || E'\x1f' || r.prev_hash || E'\x1f' ||
          public.audit_log_content(
            r.id, r.user_id, r.user_email, r.user_role, r.action,
            r.entity_type, r.entity_id, r.entity_name,
            r.old_values, r.new_values, r.changes,
            r.ip_address, r.user_agent, r.request_id,
            r.module, r.description, r.severity, r.created_at
          ), 'UTF8')),
        'hex'
      );
      IF v_esperado <> r.record_hash THEN
        RETURN QUERY SELECT r.chain_seq, r.id, 'record_hash nao corresponde ao conteudo'::text;
      END IF;
    END IF;

    v_prev_hash := r.record_hash;
    v_prev_seq := r.chain_seq;
  END LOOP;
END;
$function$
