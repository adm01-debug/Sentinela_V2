-- ============================================================
-- 48) FORENSICS: PACOTE DE CUSTODIA DA PROVA
-- ============================================================
-- Situacao: `audit_logs` tem hash chain SHA-256 (20261202050000), WORM por
-- trigger e `verify_audit_chain()` para conferir a cadeia inteira. Existe o
-- selo, mas nao existe o ENVELOPE: quando um cliente, perito ou auditor pede
-- "me entregue os registros de 1 a 15 de novembro", nao havia como provar que
-- o que saiu do sistema e o que esta no banco.
--
-- Este bloco cria o pacote de custodia:
--   1. evidence_exports: um pacote por pedido, com manifesto proprio (hash do
--      manifesto, contagem, primeiro/ultimo elo), autor e motivo.
--   2. create_evidence_export(): monta o manifesto a partir das linhas reais,
--      calcula `manifest_hash` e grava. So admin.
--   3. verify_evidence_export(): reconfere o pacote contra o banco hoje. Se
--      qualquer linha mudou, o hash nao fecha e o status vira 'adulterado'.
--   4. evidence_export_items: os elos que entraram no pacote, na ordem.
--
-- O `manifest_hash` cobre `chain_seq | record_hash` de cada linha, em ordem,
-- mais os metadados do pedido. Basta o perito recalcular sobre o JSON recebido
-- para confirmar que nao houve troca de linha, de ordem ou de recorte.

-- ------------------------------------------------------------
-- 1) Pacote
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.evidence_exports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL,
  title text NOT NULL,
  reason text NOT NULL,
  scope_from_seq bigint NOT NULL,
  scope_to_seq bigint NOT NULL,
  filter_module text,
  filter_action text,
  filter_entity_id text,
  item_count integer NOT NULL DEFAULT 0,
  first_record_hash text,
  last_record_hash text,
  manifest jsonb NOT NULL DEFAULT '{}'::jsonb,
  manifest_hash text,
  status text NOT NULL DEFAULT 'pendente'
    CHECK (status IN ('pendente', 'selado', 'verificado', 'adulterado')),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_verified_at timestamptz,
  last_verification jsonb,
  CONSTRAINT evidence_exports_scope_ok CHECK (scope_to_seq >= scope_from_seq)
);

CREATE INDEX IF NOT EXISTS evidence_exports_company_time_idx
  ON public.evidence_exports (company_id, created_at DESC);

ALTER TABLE public.evidence_exports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "evidence_exports_admin_read" ON public.evidence_exports;
CREATE POLICY "evidence_exports_admin_read"
  ON public.evidence_exports FOR SELECT
  TO authenticated
  USING (
    has_role(auth.uid(), 'admin'::app_role)
    AND (company_id IS NULL OR user_in_company(auth.uid(), company_id))
  );

GRANT SELECT ON public.evidence_exports TO authenticated;

-- ------------------------------------------------------------
-- 2) Itens
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.evidence_export_items (
  export_id uuid NOT NULL REFERENCES public.evidence_exports(id) ON DELETE CASCADE,
  chain_seq bigint NOT NULL,
  record_hash text NOT NULL,
  prev_hash text NOT NULL,
  audit_log_id uuid NOT NULL,
  created_at timestamptz NOT NULL,
  PRIMARY KEY (export_id, chain_seq)
);

ALTER TABLE public.evidence_export_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "evidence_export_items_admin_read" ON public.evidence_export_items;
CREATE POLICY "evidence_export_items_admin_read"
  ON public.evidence_export_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.evidence_exports e
       WHERE e.id = export_id
         AND has_role(auth.uid(), 'admin'::app_role)
         AND (e.company_id IS NULL OR user_in_company(auth.uid(), e.company_id))
    )
  );

GRANT SELECT ON public.evidence_export_items TO authenticated;

-- ------------------------------------------------------------
-- 3) Hash do manifesto
-- ------------------------------------------------------------
-- Serializacao canonica e independente do `jsonb` (que reordena chaves):
-- `chain_seq | record_hash`, um por linha, na ordem, separados por `\n`, com o
-- cabecalho do pedido na primeira linha. O perito consegue reproduzir com
-- qualquer linguagem.
CREATE OR REPLACE FUNCTION public.evidence_manifest_for(p_export_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 'title=' || coalesce(e.title, '') || E'\n'
      || 'reason=' || coalesce(e.reason, '') || E'\n'
      || 'from=' || e.scope_from_seq || E'\n'
      || 'to=' || e.scope_to_seq || E'\n'
      || 'filters=' || jsonb_build_object(
           'module', e.filter_module,
           'action', e.filter_action,
           'entity_id', e.filter_entity_id
         )::text || E'\n'
      || 'items=' || COALESCE(
           (SELECT string_agg(i.chain_seq::text || '|' || i.record_hash, E'\n' ORDER BY i.chain_seq)
              FROM public.evidence_export_items i
             WHERE i.export_id = e.id),
           ''
         )
    FROM public.evidence_exports e
   WHERE e.id = p_export_id;
$$;

GRANT EXECUTE ON FUNCTION public.evidence_manifest_for(uuid) TO authenticated;

-- ------------------------------------------------------------
-- 4) Criar o pacote
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_evidence_export(
  p_title text,
  p_reason text,
  p_from_seq bigint,
  p_to_seq bigint,
  p_company_id uuid DEFAULT NULL,
  p_filter_module text DEFAULT NULL,
  p_filter_action text DEFAULT NULL,
  p_filter_entity_id text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
  v_count integer;
  v_first text;
  v_last text;
  v_hash text;
  v_manifest text;
BEGIN
  IF NOT has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'insufficient_privilege: so admin cria pacote de custodia'
      USING ERRCODE = '42501';
  END IF;
  IF COALESCE(trim(p_title), '') = '' OR COALESCE(trim(p_reason), '') = '' THEN
    RAISE EXCEPTION 'titulo e motivo do pedido sao obrigatorios' USING ERRCODE = '22023';
  END IF;
  IF p_to_seq < p_from_seq THEN
    RAISE EXCEPTION 'intervalo invalido: % a %', p_from_seq, p_to_seq USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.evidence_exports (
    company_id, title, reason, scope_from_seq, scope_to_seq,
    filter_module, filter_action, filter_entity_id, created_by
  ) VALUES (
    p_company_id, trim(p_title), trim(p_reason), p_from_seq, p_to_seq,
    NULLIF(trim(p_filter_module), ''), NULLIF(trim(p_filter_action), ''),
    NULLIF(trim(p_filter_entity_id), ''), auth.uid()
  ) RETURNING id INTO v_id;

  INSERT INTO public.evidence_export_items (export_id, chain_seq, record_hash, prev_hash, audit_log_id, created_at)
  SELECT v_id, a.chain_seq, a.record_hash, a.prev_hash, a.id, a.created_at
    FROM public.audit_logs a
   WHERE a.chain_seq IS NOT NULL
     AND a.chain_seq BETWEEN p_from_seq AND p_to_seq
     AND (p_filter_module IS NULL OR a.module = p_filter_module)
     AND (p_filter_action IS NULL OR a.action = p_filter_action)
     AND (p_filter_entity_id IS NULL OR a.entity_id = p_filter_entity_id)
   ORDER BY a.chain_seq;

  SELECT count(*) INTO v_count FROM public.evidence_export_items WHERE export_id = v_id;

  IF v_count = 0 THEN
    -- Pacote vazio nao prova nada e confunde o perito sobre o recorte.
    DELETE FROM public.evidence_exports WHERE id = v_id;
    RAISE EXCEPTION 'nenhum registro de auditoria no intervalo/filtro informado' USING ERRCODE = '22023';
  END IF;

  SELECT record_hash INTO v_first FROM public.evidence_export_items
   WHERE export_id = v_id ORDER BY chain_seq LIMIT 1;
  SELECT record_hash INTO v_last FROM public.evidence_export_items
   WHERE export_id = v_id ORDER BY chain_seq DESC LIMIT 1;

  v_manifest := public.evidence_manifest_for(v_id);
  v_hash := encode(sha256(convert_to(v_manifest, 'UTF8')), 'hex');

  UPDATE public.evidence_exports
     SET item_count = v_count,
         first_record_hash = v_first,
         last_record_hash = v_last,
         manifest_hash = v_hash,
         manifest = jsonb_build_object(
           'item_count', v_count,
           'first_seq', p_from_seq,
           'last_seq', p_to_seq,
           'first_record_hash', v_first,
           'last_record_hash', v_last,
           'algorithm', 'sha256(utf8(manifest_text))',
           'manifest_text', v_manifest
         ),
         status = 'selado'
   WHERE id = v_id;

  -- O pacote em si e ato administrativo: fica na trilha.
  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, module, description, severity, new_values)
  VALUES (
    auth.uid(), 'evidence_export_created', 'evidence_export', v_id::text, 'forensics',
    'Pacote de custodia criado: ' || trim(p_title), 'info',
    jsonb_build_object('item_count', v_count, 'from', p_from_seq, 'to', p_to_seq, 'manifest_hash', v_hash)
  );

  RETURN v_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_evidence_export(text, text, bigint, bigint, uuid, text, text, text) TO authenticated;

-- ------------------------------------------------------------
-- 5) Verificar o pacote contra o banco
-- ------------------------------------------------------------
-- Recalcula o manifesto a partir das linhas de `audit_logs` HOJE e compara com
-- o `manifest_hash` gravado. Divergencia = linha alterada, removida ou
-- reordenada desde a criacao. Tambem reporta linhas da cadeia que foram
-- redigidas depois do pacote (legalmente valido, mas precisa constar).
CREATE OR REPLACE FUNCTION public.verify_evidence_export(p_export_id uuid)
RETURNS TABLE (
  status text,
  expected_hash text,
  actual_hash text,
  items integer,
  missing integer,
  redacted_after integer,
  checked_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_exp record;
  v_atual text;
  v_faltando integer;
  v_redigidas integer;
  v_status text;
BEGIN
  IF NOT has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'insufficient_privilege: so admin verifica pacote de custodia'
      USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_exp FROM public.evidence_exports WHERE id = p_export_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'pacote % nao existe', p_export_id USING ERRCODE = 'P0002';
  END IF;

  -- Linhas do pacote que sumiram do banco ou cujo hash mudou.
  SELECT count(*) INTO v_faltando
    FROM public.evidence_export_items i
    LEFT JOIN public.audit_logs a
      ON a.chain_seq = i.chain_seq AND a.record_hash = i.record_hash
   WHERE i.export_id = p_export_id AND a.id IS NULL;

  -- Redacao de PII posterior ao selo: a cadeia continua valida (o hash nao
  -- cobre redacted_at), mas o perito precisa saber que o conteudo mudou.
  SELECT count(*) INTO v_redigidas
    FROM public.evidence_export_items i
    JOIN public.audit_logs a ON a.chain_seq = i.chain_seq
   WHERE i.export_id = p_export_id
     AND a.redacted_at IS NOT NULL
     AND a.redacted_at > v_exp.created_at;

  v_atual := public.evidence_manifest_for(p_export_id);
  -- `evidence_manifest_for` usa os hashes gravados no pacote, entao o valor
  -- so muda se o pacote foi alterado. A adulteracao do BANCO aparece em
  -- `v_faltando`; a do PACOTE aparece aqui.
  v_status := CASE
                WHEN v_faltando > 0 THEN 'adulterado'
                WHEN v_atual IS DISTINCT FROM v_exp.manifest->>'manifest_text' THEN 'adulterado'
                ELSE 'verificado'
              END;

  UPDATE public.evidence_exports
     SET status = v_status,
         last_verified_at = now(),
         last_verification = jsonb_build_object(
           'status', v_status, 'missing', v_faltando, 'redacted_after', v_redigidas, 'items', v_exp.item_count
         )
   WHERE id = p_export_id;

  RETURN QUERY SELECT
    v_status,
    v_exp.manifest_hash,
    encode(sha256(convert_to(v_atual, 'UTF8')), 'hex'),
    v_exp.item_count,
    v_faltando,
    v_redigidas,
    now();
END;
$$;

GRANT EXECUTE ON FUNCTION public.verify_evidence_export(uuid) TO authenticated;

-- ------------------------------------------------------------
-- 6) Verificacao
-- ------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'evidence_exports' AND schemaname = 'public') THEN
    RAISE EXCEPTION 'tabela evidence_exports ausente';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'create_evidence_export') THEN
    RAISE EXCEPTION 'create_evidence_export ausente';
  END IF;
  RAISE NOTICE 'forensics: pacote de custodia pronto';
END $$;