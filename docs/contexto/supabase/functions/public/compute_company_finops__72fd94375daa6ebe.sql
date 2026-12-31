CREATE OR REPLACE FUNCTION public.compute_company_finops(_company_id uuid, _from date DEFAULT (date_trunc('month'::text, (CURRENT_DATE)::timestamp with time zone))::date, _to date DEFAULT CURRENT_DATE)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_storage_bytes   bigint;
  v_ai              integer;
  v_edge            integer;
  v_headcount       integer;
  v_storage_usd     numeric;
  v_ai_usd          numeric;
  v_edge_usd        numeric;
  v_total           numeric;
  v_per_employee    numeric;
  v_rate_storage    numeric;
  v_rate_ai         numeric;
  v_rate_edge       numeric;
  v_top             jsonb;
BEGIN
  -- Sem checagem de papel: e SDF e chamavel por qualquer authenticated. O
  -- controle de acesso fica no RPC `get_company_finops`, que valida a empresa.
  SELECT coalesce(sum(size_bytes), 0) INTO v_storage_bytes
  FROM public.recording_chunks
  WHERE company_id = _company_id;

  SELECT count(*) INTO v_ai
  FROM public.ai_analysis_reports r
  JOIN public.employees e ON e.name = r.employee_name
  WHERE e.company_id = _company_id
    AND r.created_at >= _from
    AND r.created_at < (_to + 1);

  SELECT count(*) INTO v_edge
  FROM public.edge_function_logs
  WHERE company_id = _company_id
    AND created_at >= _from
    AND created_at < (_to + 1);

  SELECT count(*) INTO v_headcount
  FROM public.employees
  WHERE company_id = _company_id AND coalesce(status, 'active') = 'active';

  SELECT
    coalesce((SELECT c.unit_price_usd FROM public.cost_rates c
               WHERE c.category = 'storage' AND (c.company_id = _company_id OR c.company_id IS NULL)
               ORDER BY c.company_id NULLS LAST, c.effective_from DESC LIMIT 1), 0),
    coalesce((SELECT c.unit_price_usd FROM public.cost_rates c
               WHERE c.category = 'ai' AND (c.company_id = _company_id OR c.company_id IS NULL)
               ORDER BY c.company_id NULLS LAST, c.effective_from DESC LIMIT 1), 0),
    coalesce((SELECT c.unit_price_usd FROM public.cost_rates c
               WHERE c.category = 'edge' AND (c.company_id = _company_id OR c.company_id IS NULL)
               ORDER BY c.company_id NULLS LAST, c.effective_from DESC LIMIT 1), 0)
  INTO v_rate_storage, v_rate_ai, v_rate_edge;

  v_storage_usd := round((v_storage_bytes / 1073741824.0) * v_rate_storage, 4);
  v_ai_usd      := round(v_ai * v_rate_ai, 4);
  v_edge_usd    := round((v_edge / 1000.0) * v_rate_edge, 4);
  v_total       := round(v_storage_usd + v_ai_usd + v_edge_usd, 4);
  v_per_employee := CASE WHEN v_headcount > 0 THEN round(v_total / v_headcount, 4) ELSE 0 END;

  SELECT coalesce(jsonb_agg(x ORDER BY x->>'cost_usd' DESC), '[]'::jsonb) INTO v_top
  FROM (
    SELECT jsonb_build_object(
             'employee_name', coalesce(e.name, '(sem nome)'),
             'storage_bytes', coalesce(sum(rc.size_bytes), 0),
             'cost_usd', round((coalesce(sum(rc.size_bytes), 0) / 1073741824.0) * v_rate_storage, 4)
           ) AS x
    FROM public.recording_chunks rc
    JOIN public.recording_sessions rs ON rs.id = rc.session_id
    LEFT JOIN public.employees e ON e.id = rs.employee_id
    WHERE rc.company_id = _company_id
    GROUP BY e.name
    ORDER BY 1 DESC
    LIMIT 10
  ) s;

  RETURN jsonb_build_object(
    'company_id', _company_id,
    'period_from', _from,
    'period_to', _to,
    'storage_bytes', v_storage_bytes,
    'storage_usd', v_storage_usd,
    'ai_analyses', v_ai,
    'ai_usd', v_ai_usd,
    'edge_invocations', v_edge,
    'edge_usd', v_edge_usd,
    'total_usd', v_total,
    'headcount', v_headcount,
    'cost_per_employee_usd', v_per_employee,
    'rates', jsonb_build_object('storage', v_rate_storage, 'ai', v_rate_ai, 'edge', v_rate_edge),
    'top_storage_by_employee', coalesce(v_top, '[]'::jsonb)
  );
END;
$function$
