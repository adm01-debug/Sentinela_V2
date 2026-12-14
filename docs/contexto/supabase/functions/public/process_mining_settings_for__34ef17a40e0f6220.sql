CREATE OR REPLACE FUNCTION public.process_mining_settings_for(_company_id uuid)
 RETURNS TABLE(custo_hora numeric, sla_horas integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.assert_company_access(_company_id);

  RETURN QUERY
  SELECT COALESCE(s.custo_hora, 80.00), COALESCE(s.sla_horas, 48)
  FROM (SELECT 1) AS x
  LEFT JOIN public.process_mining_settings s ON s.company_id = _company_id;
END;
$function$
