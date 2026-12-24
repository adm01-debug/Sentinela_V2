CREATE OR REPLACE FUNCTION public.resolve_storage_region(_company_id uuid, _bucket_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_region text;
BEGIN
  PERFORM public.assert_company_access(_company_id);

  SELECT coalesce(
           (SELECT r.region_code FROM public.company_regions r
             WHERE r.company_id = _company_id AND r.bucket_id = _bucket_id LIMIT 1),
           (SELECT r.region_code FROM public.company_regions r
             WHERE r.company_id = _company_id AND r.bucket_id IS NULL AND r.is_default LIMIT 1),
           (SELECT r.region_code FROM public.company_regions r
             WHERE r.company_id = _company_id AND r.bucket_id IS NULL LIMIT 1),
           (SELECT code FROM public.data_regions WHERE is_active ORDER BY code = 'us' DESC, code LIMIT 1)
         )
  INTO v_region;

  RETURN (
    SELECT jsonb_build_object(
      'region_code', d.code,
      'name', d.name,
      'storage_endpoint', d.storage_endpoint
    )
    FROM public.data_regions d
    WHERE d.code = v_region
  );
END;
$function$
