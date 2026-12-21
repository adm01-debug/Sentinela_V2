-- Resgatado de volume Docker orfao (esquema 133b9d452b36); NAO e migration.
-- Itens: FUNCTION:evidence_manifest_text
-- Bancos de origem (exemplos): 28a693192842/postgres (+0)

CREATE FUNCTION public.evidence_manifest_text(p_title text, p_reason text, p_from bigint, p_to bigint, p_scope jsonb) RETURNS text
    LANGUAGE sql IMMUTABLE
    AS $$
  SELECT 'title=' || coalesce(p_title, '') || E'\n'
      || 'reason=' || coalesce(p_reason, '') || E'\n'
      || 'from=' || p_from || E'\n'
      || 'to=' || p_to || E'\n'
      || 'filters=' || coalesce(p_scope::text, '{}') || E'\n'
      || 'items=' || COALESCE(
           (SELECT string_agg(chain_seq::text || '|' || record_hash, E'\n' ORDER BY chain_seq)
              FROM public.evidence_export_items
             WHERE export_id = current_setting('sentinela.evidence_export_id', true)::uuid),
           ''
         );
$$;
