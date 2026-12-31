CREATE OR REPLACE FUNCTION public.create_evidence_export(p_title text, p_reason text, p_from_seq bigint, p_to_seq bigint, p_company_id uuid DEFAULT NULL::uuid, p_filter_module text DEFAULT NULL::text, p_filter_action text DEFAULT NULL::text, p_filter_entity_id text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_id uuid;
  v_count integer;
  v_first text;
  v_last text;
  v_hash text;
  v_manifest text;
BEGIN
  PERFORM public.assert_company_access(p_company_id);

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
$function$
