CREATE OR REPLACE FUNCTION public.benchmark_settings_for(_company_id uuid)
 RETURNS TABLE(janela_dias integer, minimo_registros integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.assert_company_access(_company_id);

  RETURN QUERY
  SELECT COALESCE(s.janela_dias, 30), COALESCE(s.minimo_registros, 3)
  FROM (SELECT 1) AS x
  LEFT JOIN public.benchmark_settings s ON s.company_id = _company_id;
END;
$function$
