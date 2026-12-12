CREATE OR REPLACE FUNCTION public.get_company_finops(_company_id uuid, _from date DEFAULT (date_trunc('month'::text, (CURRENT_DATE)::timestamp with time zone))::date, _to date DEFAULT CURRENT_DATE)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), _company_id)) THEN
    RAISE EXCEPTION 'Somente o admin da empresa consulta o FinOps.' USING ERRCODE = 'insufficient_privilege';
  END IF;

  RETURN public.compute_company_finops(_company_id, _from, _to);
END;
$function$
