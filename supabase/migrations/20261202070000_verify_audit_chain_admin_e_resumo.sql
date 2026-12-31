-- Fecha o acesso de `verify_audit_chain` e acrescenta o resumo que a UI usa.
--
-- Correcao de um buraco aberto na migration 20261202050000: a funcao recebeu
-- `GRANT EXECUTE ... TO authenticated`, ou seja QUALQUER usuario logado podia
-- chamar e receber de volta `chain_seq`, `id` e o texto do problema — incluindo
-- o motivo de uma redacao de PII. Trilha de auditoria e informacao de admin.
--
-- Entra tambem `audit_chain_status()`, que devolve UMA linha com o resumo. A
-- tela de conformidade nao precisa (e nao deve) receber a lista de problemas
-- para dizer se a cadeia esta intacta.

/**
 * Agora com guarda de papel. SECURITY DEFINER com `search_path` fixo e a
 * checagem no corpo: `has_role` nao pode ser contornada pelo chamador.
 */
CREATE OR REPLACE FUNCTION public.verify_audit_chain(_from bigint DEFAULT 1, _to bigint DEFAULT NULL)
RETURNS TABLE (chain_seq bigint, id uuid, problema text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

REVOKE ALL ON FUNCTION public.verify_audit_chain(bigint, bigint) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.verify_audit_chain(bigint, bigint) FROM anon;
-- `authenticated` segue podendo chamar porque a guarda de papel esta DENTRO da
-- funcao: tirar o GRANT devolveria "function does not exist" ao admin logado,
-- que e pior de diagnosticar que um erro de permissao explicito.
GRANT EXECUTE ON FUNCTION public.verify_audit_chain(bigint, bigint) TO authenticated, service_role;

/**
 * Resumo da cadeia em uma linha, para a tela de conformidade.
 *
 * `selados` conta as linhas com selo; as gravadas antes da 20261202050000 ficam
 * fora, de proposito (nunca tiveram integridade garantida).
 */
CREATE OR REPLACE FUNCTION public.audit_chain_status()
RETURNS TABLE (
  selados bigint,
  sem_selo bigint,
  problemas bigint,
  redigidos bigint,
  primeiro_elo bigint,
  ultimo_elo bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'audit_chain_status exige papel de admin'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  RETURN QUERY
  WITH v AS (SELECT * FROM public.verify_audit_chain()),
  base AS (
    SELECT
      count(*) FILTER (WHERE a.chain_seq IS NOT NULL) AS selados,
      count(*) FILTER (WHERE a.chain_seq IS NULL) AS sem_selo,
      min(a.chain_seq) AS primeiro,
      max(a.chain_seq) AS ultimo
    FROM public.audit_logs a
  )
  SELECT
    base.selados,
    base.sem_selo,
    -- Registro redigido nao e defeito da cadeia: e um elo cujo conteudo foi
    -- apagado a pedido do titular. Contado em coluna propria.
    (SELECT count(*) FROM v WHERE v.problema NOT LIKE 'redigido em%'),
    (SELECT count(*) FROM v WHERE v.problema LIKE 'redigido em%'),
    base.primeiro,
    base.ultimo
  FROM base;
END;
$$;

REVOKE ALL ON FUNCTION public.audit_chain_status() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.audit_chain_status() FROM anon;
GRANT EXECUTE ON FUNCTION public.audit_chain_status() TO authenticated, service_role;

COMMENT ON FUNCTION public.audit_chain_status() IS
  'Resumo da cadeia de auditoria para /compliance. problemas > 0 significa trilha adulterada.';
