CREATE OR REPLACE FUNCTION public.process_mining_settings_for(_company_id uuid)
 RETURNS TABLE(custo_hora numeric, sla_horas integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE(s.custo_hora, 80.00), COALESCE(s.sla_horas, 48)
  FROM (SELECT 1) AS x
  LEFT JOIN public.process_mining_settings s ON s.company_id = _company_id
$function$
