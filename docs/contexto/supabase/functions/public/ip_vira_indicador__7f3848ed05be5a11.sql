CREATE OR REPLACE FUNCTION public.ip_vira_indicador(p_ip text)
 RETURNS boolean
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
DECLARE
  partes TEXT[];
  a INT;
  b INT;
BEGIN
  IF p_ip IS NULL OR btrim(p_ip) = '' THEN RETURN false; END IF;
  IF p_ip !~ '^([0-9]{1,3}\.){3}[0-9]{1,3}$' THEN RETURN false; END IF;
  partes := string_to_array(btrim(p_ip), '.');
  BEGIN
    a := partes[1]::int; b := partes[2]::int;
    IF partes[1]::int > 255 OR partes[2]::int > 255
       OR partes[3]::int > 255 OR partes[4]::int > 255 THEN RETURN false; END IF;
  EXCEPTION WHEN others THEN
    RETURN false;
  END;
  -- Nao identificam ativo: publica-los faz todo consumidor casar com tudo.
  IF a = 0 OR a = 127 OR a = 255 THEN RETURN false; END IF;
  IF a = 169 AND b = 254 THEN RETURN false; END IF;
  RETURN true;
END;
$function$
