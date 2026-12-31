CREATE OR REPLACE FUNCTION public.evidence_manifest_for(p_export_id uuid)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
$function$
