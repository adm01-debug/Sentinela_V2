CREATE OR REPLACE FUNCTION public.snapshot_company_finops(_company_id uuid, _period_start date DEFAULT NULL::date)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_period date := coalesce(_period_start, (date_trunc('month', CURRENT_DATE))::date);
  v_data   jsonb;
  v_id     uuid;
BEGIN
  IF NOT (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), _company_id)) THEN
    RAISE EXCEPTION 'Somente o admin da empresa fecha o FinOps.' USING ERRCODE = 'insufficient_privilege';
  END IF;

  v_data := public.compute_company_finops(
    _company_id,
    v_period,
    (v_period + interval '1 month - 1 day')::date
  );

  INSERT INTO public.finops_monthly_snapshots (
    company_id, period_start, storage_bytes, ai_analyses, edge_invocations,
    storage_usd, ai_usd, edge_usd, total_usd, headcount, cost_per_employee_usd, generated_by
  ) VALUES (
    _company_id, v_period,
    (v_data->>'storage_bytes')::bigint, (v_data->>'ai_analyses')::int, (v_data->>'edge_invocations')::int,
    (v_data->>'storage_usd')::numeric, (v_data->>'ai_usd')::numeric, (v_data->>'edge_usd')::numeric,
    (v_data->>'total_usd')::numeric, (v_data->>'headcount')::int, (v_data->>'cost_per_employee_usd')::numeric,
    auth.uid()
  )
  ON CONFLICT (company_id, period_start) DO UPDATE SET
    storage_bytes = EXCLUDED.storage_bytes,
    ai_analyses = EXCLUDED.ai_analyses,
    edge_invocations = EXCLUDED.edge_invocations,
    storage_usd = EXCLUDED.storage_usd,
    ai_usd = EXCLUDED.ai_usd,
    edge_usd = EXCLUDED.edge_usd,
    total_usd = EXCLUDED.total_usd,
    headcount = EXCLUDED.headcount,
    cost_per_employee_usd = EXCLUDED.cost_per_employee_usd,
    generated_by = EXCLUDED.generated_by,
    generated_at = now()
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$function$
