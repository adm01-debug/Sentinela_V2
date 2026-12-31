CREATE OR REPLACE FUNCTION public.edr_expurgar_antigas(p_dias integer DEFAULT 180)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_apagadas INTEGER;
BEGIN
  IF p_dias < 30 THEN
    RAISE EXCEPTION 'janela_minima_30_dias';
  END IF;
  DELETE FROM public.edr_deteccoes
  WHERE ocorrida_em < now() - make_interval(days => p_dias);
  GET DIAGNOSTICS v_apagadas = ROW_COUNT;
  RETURN v_apagadas;
END;
$function$
