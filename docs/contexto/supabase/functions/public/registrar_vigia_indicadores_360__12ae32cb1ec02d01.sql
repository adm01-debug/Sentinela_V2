CREATE OR REPLACE FUNCTION public.registrar_vigia_indicadores_360()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_minutos int;
BEGIN
  SELECT (public.indicadores_360_vigia()->>'minutos_desde_a_ultima_leitura')::int INTO v_minutos;

  -- Sem nenhuma leitura no periodo, ou a ultima ja passou de 24h: o silencio
  -- vira falha registrada, para nao depender de alguem abrir a tela.
  IF v_minutos IS NULL OR v_minutos >= 1440 THEN
    INSERT INTO public.indicadores_360_leituras (consumidor, ok, erro)
    VALUES (NULL, false, 'sem_leitura_24h');
  END IF;
END;
$function$
