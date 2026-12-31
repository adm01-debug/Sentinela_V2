CREATE OR REPLACE FUNCTION public.indicadores_360_registrar_recusa()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  INSERT INTO public.indicadores_360_leituras (consumidor, ok, erro)
  VALUES (NULL, false, 'chave_invalida');
END;
$function$
