CREATE OR REPLACE FUNCTION public.fn_vincular_contatos_espelho(p_fonte text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_afetados INTEGER;
BEGIN
  UPDATE public.contatos_empresa_espelho c
     SET empresa_espelho_id = e.id
    FROM public.empresas_espelho e
   WHERE c.fonte = p_fonte
     AND e.fonte = p_fonte
     AND c.empresa_origem_id = e.origem_id
     AND c.empresa_espelho_id IS DISTINCT FROM e.id;

  GET DIAGNOSTICS v_afetados = ROW_COUNT;
  RETURN v_afetados;
END;
$function$
