-- Trilha de auditoria imutavel: append-only + cadeia de hash SHA-256.
--
-- Por que: `public.audit_logs` e a trilha que o painel /compliance usa como
-- prova de "Log de Auditoria" e que `delete-user-data` grava como prova da
-- exclusao LGPD. Ate aqui a tabela aceitava UPDATE e DELETE pela service_role
-- sem deixar vestigio: qualquer registro podia ser alterado ou apagado em
-- silencio, o que derruba o valor probatorio de tudo o que o sistema registra.
-- Nao havia nenhuma ocorrencia de hash encadeado no repo (verificado por grep
-- em src/, supabase/migrations/ e supabase/functions/).
--
-- O que entra:
--   1. `chain_seq`, `prev_hash`, `record_hash` preenchidos no INSERT;
--   2. BEFORE INSERT que sela o registro e encadeia no anterior;
--   3. BEFORE UPDATE/DELETE que recusa alteracao de conteudo e qualquer DELETE;
--   4. `public.verify_audit_chain()` para auditar a cadeia inteira;
--   5. caminho de redacao de PII (`redact_audit_log_pii`) que NAO quebra a
--      cadeia — ver a nota de LGPD abaixo.
--
-- LGPD x imutabilidade: bloquear DELETE sem alternativa deixaria o direito ao
-- esquecimento sem saida. A solucao e a usada em trilha probatoria: o hash
-- cobre apenas as colunas de CONTEUDO; `redacted_at`/`redaction_reason` ficam
-- FORA do hash e sao escritas por funcao controlada, que tambem grava um novo
-- registro de auditoria da propria redacao. A cadeia continua valida e o dado
-- pessoal sai.
--
-- `sha256()` e builtin do PostgreSQL (11+): nao depende de pgcrypto nem do
-- schema `extensions`.

ALTER TABLE public.audit_logs
  ADD COLUMN IF NOT EXISTS chain_seq bigint,
  ADD COLUMN IF NOT EXISTS prev_hash text,
  ADD COLUMN IF NOT EXISTS record_hash text,
  ADD COLUMN IF NOT EXISTS redacted_at timestamptz,
  ADD COLUMN IF NOT EXISTS redaction_reason text;

-- Unico por construcao: duas linhas com o mesmo elo indicam cadeia bifurcada.
CREATE UNIQUE INDEX IF NOT EXISTS audit_logs_chain_seq_uniq
  ON public.audit_logs (chain_seq)
  WHERE chain_seq IS NOT NULL;

/**
 * Serializacao canonica das colunas de CONTEUDO.
 *
 * Ordem fixa e explicita: `to_jsonb(NEW)` nao serve porque a ordem das chaves
 * do jsonb nao e estavel entre versoes e porque incluiria as proprias colunas
 * de selo e de redacao, tornando o hash impossivel de reconferir.
 */
CREATE OR REPLACE FUNCTION public.audit_log_content(
  _id uuid, _user_id uuid, _user_email text, _user_role text, _action text,
  _entity_type text, _entity_id text, _entity_name text,
  _old_values jsonb, _new_values jsonb, _changes jsonb,
  _ip_address inet, _user_agent text, _request_id text,
  _module text, _description text, _severity text, _created_at timestamptz
) RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT concat_ws(
    E'\x1f',
    _id::text,
    coalesce(_user_id::text, ''),
    coalesce(_user_email, ''),
    coalesce(_user_role, ''),
    _action,
    _entity_type,
    coalesce(_entity_id, ''),
    coalesce(_entity_name, ''),
    coalesce(_old_values::text, ''),
    coalesce(_new_values::text, ''),
    coalesce(_changes::text, ''),
    coalesce(_ip_address::text, ''),
    coalesce(_user_agent, ''),
    coalesce(_request_id, ''),
    coalesce(_module, ''),
    coalesce(_description, ''),
    coalesce(_severity, ''),
    to_char(_created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.USOF')
  );
$$;

/** Sela o registro e o encadeia no anterior. */
CREATE OR REPLACE FUNCTION public.audit_logs_seal()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

DROP TRIGGER IF EXISTS trg_audit_logs_seal ON public.audit_logs;
CREATE TRIGGER trg_audit_logs_seal
  BEFORE INSERT ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.audit_logs_seal();

/**
 * Append-only.
 *
 * DELETE e sempre recusado. UPDATE e recusado quando mexe em conteudo ou no
 * selo; sobra exatamente a janela de redacao de PII, que a funcao controlada
 * usa (ela ainda assim precisa dos campos de PII nulos — ver a checagem).
 */
CREATE OR REPLACE FUNCTION public.audit_logs_worm()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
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
$$;

DROP TRIGGER IF EXISTS trg_audit_logs_worm_update ON public.audit_logs;
CREATE TRIGGER trg_audit_logs_worm_update
  BEFORE UPDATE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.audit_logs_worm();

DROP TRIGGER IF EXISTS trg_audit_logs_worm_delete ON public.audit_logs;
CREATE TRIGGER trg_audit_logs_worm_delete
  BEFORE DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.audit_logs_worm();

/**
 * Remove o dado pessoal de um registro SEM quebrar a cadeia.
 *
 * O hash cobre o conteudo original, entao a verificacao da cadeia continua
 * usando o conteudo pre-redacao? Nao: apos a redacao o conteudo mudou e o elo
 * nao poderia mais ser reconferido. Por isso `verify_audit_chain` trata linha
 * redigida como "redigido" — elo preservado, conteudo nao reconferivel — e a
 * propria redacao entra como registro novo na trilha, com quem pediu e porque.
 * E o trade-off explicito entre apagar PII e poder reconferir byte a byte.
 */
CREATE OR REPLACE FUNCTION public.redact_audit_log_pii(_id uuid, _reason text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

REVOKE ALL ON FUNCTION public.redact_audit_log_pii(uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.redact_audit_log_pii(uuid, text) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.redact_audit_log_pii(uuid, text) TO service_role;

/**
 * Verifica a cadeia e devolve UMA LINHA POR PROBLEMA. Resultado vazio = cadeia
 * intacta no intervalo pedido.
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
GRANT EXECUTE ON FUNCTION public.verify_audit_chain(bigint, bigint) TO authenticated, service_role;

COMMENT ON COLUMN public.audit_logs.record_hash IS
  'SHA-256 de chain_seq + prev_hash + conteudo canonico (public.audit_log_content). Confira com public.verify_audit_chain().';
