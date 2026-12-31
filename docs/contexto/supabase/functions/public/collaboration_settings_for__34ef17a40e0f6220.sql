CREATE OR REPLACE FUNCTION public.collaboration_settings_for(_company_id uuid)
 RETURNS TABLE(retention_days integer, fora_do_expediente boolean, min_eventos_por_par integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT
    COALESCE(s.retention_days, 180),
    COALESCE(s.fora_do_expediente, true),
    COALESCE(s.min_eventos_por_par, 3)
  FROM (SELECT 1) AS x
  LEFT JOIN public.collaboration_settings s ON s.company_id = _company_id
$function$
