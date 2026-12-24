CREATE OR REPLACE FUNCTION public.fn_vincular_tecnicas_espelho(p_fonte text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_afetados INTEGER;
BEGIN
  UPDATE public.produto_tecnicas_espelho t
     SET produto_espelho_id = p.id
    FROM public.produtos_espelho p
   WHERE t.fonte = p_fonte
     AND p.fonte = p_fonte
     AND t.produto_origem_id = p.origem_id
     AND t.produto_espelho_id IS DISTINCT FROM p.id;

  GET DIAGNOSTICS v_afetados = ROW_COUNT;
  RETURN v_afetados;
END;
$function$
