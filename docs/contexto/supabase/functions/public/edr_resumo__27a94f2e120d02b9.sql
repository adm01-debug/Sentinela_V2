CREATE OR REPLACE FUNCTION public.edr_resumo(p_company_id uuid, p_desde timestamp with time zone)
 RETURNS TABLE(total bigint, criticas bigint, correlacionadas bigint, hosts bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT count(*)::BIGINT,
         count(*) FILTER (WHERE severidade = 'critical')::BIGINT,
         count(*) FILTER (WHERE correlacionada)::BIGINT,
         count(DISTINCT hostname)::BIGINT
  FROM public.edr_deteccoes
  WHERE company_id = p_company_id
    AND public.user_in_company(auth.uid(), p_company_id)
    AND ocorrida_em >= p_desde;
$function$
