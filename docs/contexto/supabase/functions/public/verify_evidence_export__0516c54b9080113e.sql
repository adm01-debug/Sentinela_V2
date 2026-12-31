CREATE OR REPLACE FUNCTION public.verify_evidence_export(p_export_id uuid)
 RETURNS TABLE(status text, expected_hash text, actual_hash text, items integer, missing integer, redacted_after integer, checked_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$
