CREATE OR REPLACE FUNCTION public.ponto_somente_dp()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
  -- current_user = role efetivo da instrucao (authenticated/anon no app;
  -- service_role mesmo com SET ROLE nos testes e nas edges).
  IF current_user IN ('authenticated', 'anon') THEN
    RAISE EXCEPTION 'O registro de ponto agora e feito no Departamento Pessoal (DP). O Sentinela mantem apenas o historico, somente leitura.'
      USING ERRCODE = '42501';
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$function$
