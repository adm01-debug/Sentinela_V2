CREATE OR REPLACE FUNCTION public.audit_chain_status()
 RETURNS TABLE(selados bigint, sem_selo bigint, problemas bigint, redigidos bigint, primeiro_elo bigint, ultimo_elo bigint)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'audit_chain_status exige papel de admin'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  RETURN QUERY
  WITH v AS (SELECT * FROM public.verify_audit_chain()),
  base AS (
    SELECT
      count(*) FILTER (WHERE a.chain_seq IS NOT NULL) AS selados,
      count(*) FILTER (WHERE a.chain_seq IS NULL) AS sem_selo,
      min(a.chain_seq) AS primeiro,
      max(a.chain_seq) AS ultimo
    FROM public.audit_logs a
  )
  SELECT
    base.selados,
    base.sem_selo,
    -- Registro redigido nao e defeito da cadeia: e um elo cujo conteudo foi
    -- apagado a pedido do titular. Contado em coluna propria.
    (SELECT count(*) FROM v WHERE v.problema NOT LIKE 'redigido em%'),
    (SELECT count(*) FROM v WHERE v.problema LIKE 'redigido em%'),
    base.primeiro,
    base.ultimo
  FROM base;
END;
$function$
