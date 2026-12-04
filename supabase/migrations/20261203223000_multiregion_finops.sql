-- ---------------------------------------------------------------------------
-- Residencia de dados (multi-region) e FinOps por empresa/funcionario.
--
-- Por que existe: docs/ROADMAP_2026.md (Q4, Enterprise Platform P2) promete
-- `company_regions` (BR/US/EU) com roteamento de uploads e data residency
-- auditavel, e um painel `/admin/finops` com custo por funcionario
-- (storage + AI + edge). Antes desta migration nada disso existia no codigo e
-- o custo so era conhecido pela fatura da Supabase.
--
-- Decisao de arquitetura: o banco e unico (Supabase us-east-1). "Regiao" aqui e
-- a regiao DECLARADA da empresa, que decide onde os binarios ficam e onde o
-- usuario e atendido. O roteamento e feito por `resolve_storage_region`, para
-- que trocar de provedor de storage nao exija mudar o front. Replicacao real de
-- banco continua fora de escopo (ver risco registrado no roadmap).
-- ---------------------------------------------------------------------------

-- 1. Regioes suportadas.
CREATE TABLE IF NOT EXISTS public.data_regions (
  code text PRIMARY KEY,
  name text NOT NULL,
  -- Endpoint de storage da regiao; NULL = regiao no proprio projeto Supabase.
  storage_endpoint text,
  legal_basis text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT data_regions_code_lower CHECK (code = lower(code))
);

COMMENT ON TABLE public.data_regions IS
  'Regioes de residencia de dados oferecidas. `storage_endpoint` NULL significa o bucket do projeto atual.';

INSERT INTO public.data_regions (code, name, legal_basis)
VALUES
  ('br', 'Brasil (São Paulo)', 'LGPD art. 33 — transferência internacional exige base legal'),
  ('us', 'Estados Unidos (us-east-1)', 'Projeto Supabase atual; SCCs para titulares no EEE'),
  ('eu', 'União Europeia (Frankfurt)', 'GDPR Cap. V — transferência por SCCs')
ON CONFLICT (code) DO NOTHING;

-- 2. Regiao por empresa e por bucket.
CREATE TABLE IF NOT EXISTS public.company_regions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  region_code text NOT NULL REFERENCES public.data_regions(code),
  -- NULL = vale para todos os buckets da empresa.
  bucket_id text,
  is_default boolean NOT NULL DEFAULT false,
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.company_regions IS
  'Onde os binarios da empresa ficam. Sem linhas, a empresa usa a regiao padrao (`is_default`).';

CREATE UNIQUE INDEX IF NOT EXISTS uq_company_regions_bucket
  ON public.company_regions (company_id, coalesce(bucket_id, ''));

-- Uma unica regiao padrao por empresa.
CREATE UNIQUE INDEX IF NOT EXISTS uq_company_regions_default
  ON public.company_regions (company_id) WHERE is_default;

CREATE TABLE IF NOT EXISTS public.company_region_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  region_code text NOT NULL,
  bucket_id text,
  changed_by uuid,
  changed_at timestamptz NOT NULL DEFAULT now(),
  reason text
);

COMMENT ON TABLE public.company_region_history IS
  'Trilha de auditoria de troca de regiao — exigencia de "data residency auditavel".';

CREATE OR REPLACE FUNCTION public.log_company_region_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP = 'DELETE' THEN
    INSERT INTO public.company_region_history (company_id, region_code, bucket_id, changed_by, reason)
    VALUES (OLD.company_id, 'removida', OLD.bucket_id, auth.uid(), 'região removida');
    RETURN OLD;
  END IF;

  INSERT INTO public.company_region_history (company_id, region_code, bucket_id, changed_by, reason)
  VALUES (NEW.company_id, NEW.region_code, NEW.bucket_id, auth.uid(), NULL);
  NEW.updated_at := now();
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_log_company_region_change ON public.company_regions;
CREATE TRIGGER trg_log_company_region_change
  AFTER INSERT OR UPDATE ON public.company_regions
  FOR EACH ROW EXECUTE FUNCTION public.log_company_region_change();

DROP TRIGGER IF EXISTS trg_log_company_region_delete ON public.company_regions;
CREATE TRIGGER trg_log_company_region_delete
  AFTER DELETE ON public.company_regions
  FOR EACH ROW EXECUTE FUNCTION public.log_company_region_change();

-- Resolve em qual regiao um upload da empresa deve cair.
CREATE OR REPLACE FUNCTION public.resolve_storage_region(_company_id uuid, _bucket_id text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_region text;
BEGIN
  SELECT coalesce(
           (SELECT r.region_code FROM public.company_regions r
             WHERE r.company_id = _company_id AND r.bucket_id = _bucket_id LIMIT 1),
           (SELECT r.region_code FROM public.company_regions r
             WHERE r.company_id = _company_id AND r.bucket_id IS NULL AND r.is_default LIMIT 1),
           (SELECT r.region_code FROM public.company_regions r
             WHERE r.company_id = _company_id AND r.bucket_id IS NULL LIMIT 1),
           (SELECT code FROM public.data_regions WHERE is_active ORDER BY code = 'us' DESC, code LIMIT 1)
         )
  INTO v_region;

  RETURN (
    SELECT jsonb_build_object(
      'region_code', d.code,
      'name', d.name,
      'storage_endpoint', d.storage_endpoint
    )
    FROM public.data_regions d
    WHERE d.code = v_region
  );
END;
$function$;

-- 3. Precos para o FinOps. Editavel pela empresa; custo default e o publicado.
CREATE TABLE IF NOT EXISTS public.cost_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.companies(id) ON DELETE CASCADE,
  category text NOT NULL,
  unit text NOT NULL,
  unit_price_usd numeric(14, 6) NOT NULL,
  effective_from date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT cost_rates_category_check
    CHECK (category IN ('storage', 'ai', 'edge', 'ocr', 'bandwidth')),
  CONSTRAINT cost_rates_price_nonneg CHECK (unit_price_usd >= 0)
);

COMMENT ON TABLE public.cost_rates IS
  'Preco por unidade de cada categoria de custo. `company_id` NULL = preco global.';

CREATE UNIQUE INDEX IF NOT EXISTS uq_cost_rates_scope
  ON public.cost_rates (coalesce(company_id, '00000000-0000-0000-0000-000000000000'::uuid), category, effective_from);

INSERT INTO public.cost_rates (company_id, category, unit, unit_price_usd)
VALUES
  (NULL, 'storage', 'GB-mês', 0.021),
  (NULL, 'ai', 'análise', 0.004),
  (NULL, 'edge', 'mil invocações', 0.020),
  (NULL, 'ocr', 'página', 0.0015),
  (NULL, 'bandwidth', 'GB', 0.090)
ON CONFLICT DO NOTHING;

-- 4. Fatura mensal calculada (snapshot). Calculo sob demanda em
-- `compute_company_finops`; a tabela guarda o fechamento para comparar meses.
CREATE TABLE IF NOT EXISTS public.finops_monthly_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  period_start date NOT NULL,
  storage_bytes bigint NOT NULL DEFAULT 0,
  ai_analyses integer NOT NULL DEFAULT 0,
  edge_invocations integer NOT NULL DEFAULT 0,
  storage_usd numeric(14, 4) NOT NULL DEFAULT 0,
  ai_usd numeric(14, 4) NOT NULL DEFAULT 0,
  edge_usd numeric(14, 4) NOT NULL DEFAULT 0,
  total_usd numeric(14, 4) NOT NULL DEFAULT 0,
  headcount integer NOT NULL DEFAULT 0,
  cost_per_employee_usd numeric(14, 4) NOT NULL DEFAULT 0,
  generated_by uuid,
  generated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, period_start)
);

COMMENT ON TABLE public.finops_monthly_snapshots IS
  'Fechamento mensal do custo por empresa, para tendencia. O valor ao vivo vem de compute_company_finops.';

-- 5. Calculo do custo ao vivo.
--
-- Fontes reais (conferidas em information_schema nesta sessao):
--   storage  -> recording_chunks.size_bytes + screen_captures (bucket violation-screenshots)
--   AI       -> ai_analysis_reports por periodo
--   edge     -> edge_function_logs por created_at
-- O custo por funcionario usa `employees` ativos.
CREATE OR REPLACE FUNCTION public.compute_company_finops(
  _company_id uuid,
  _from date DEFAULT (date_trunc('month', CURRENT_DATE))::date,
  _to date DEFAULT CURRENT_DATE
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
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
$function$;

-- Versao autenticada do calculo: valida a empresa antes de calcular.
CREATE OR REPLACE FUNCTION public.get_company_finops(
  _company_id uuid,
  _from date DEFAULT (date_trunc('month', CURRENT_DATE))::date,
  _to date DEFAULT CURRENT_DATE
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), _company_id)) THEN
    RAISE EXCEPTION 'Somente o admin da empresa consulta o FinOps.' USING ERRCODE = 'insufficient_privilege';
  END IF;

  RETURN public.compute_company_finops(_company_id, _from, _to);
END;
$function$;

CREATE OR REPLACE FUNCTION public.snapshot_company_finops(_company_id uuid, _period_start date DEFAULT NULL)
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
$function$;

-- 6. RLS.
ALTER TABLE public.data_regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_region_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cost_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finops_monthly_snapshots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Regioes visiveis a qualquer autenticado" ON public.data_regions;
CREATE POLICY "Regioes visiveis a qualquer autenticado"
  ON public.data_regions FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin le regiao da empresa" ON public.company_regions;
CREATE POLICY "Admin le regiao da empresa"
  ON public.company_regions FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id));

DROP POLICY IF EXISTS "Admin escreve regiao da empresa" ON public.company_regions;
CREATE POLICY "Admin escreve regiao da empresa"
  ON public.company_regions FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id));

DROP POLICY IF EXISTS "Admin le historico de regiao" ON public.company_region_history;
CREATE POLICY "Admin le historico de regiao"
  ON public.company_region_history FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id));

DROP POLICY IF EXISTS "Precos globais visiveis ao admin" ON public.cost_rates;
CREATE POLICY "Precos globais visiveis ao admin"
  ON public.cost_rates FOR SELECT TO authenticated
  USING (company_id IS NULL OR (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id)));

DROP POLICY IF EXISTS "Admin escreve preco da empresa" ON public.cost_rates;
CREATE POLICY "Admin escreve preco da empresa"
  ON public.cost_rates FOR ALL TO authenticated
  USING (company_id IS NOT NULL AND has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))
  WITH CHECK (company_id IS NOT NULL AND has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id));

DROP POLICY IF EXISTS "Admin le fechamento FinOps" ON public.finops_monthly_snapshots;
CREATE POLICY "Admin le fechamento FinOps"
  ON public.finops_monthly_snapshots FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id));

-- 7. Grants.
GRANT SELECT ON public.data_regions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.company_regions TO authenticated;
GRANT SELECT ON public.company_region_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cost_rates TO authenticated;
GRANT SELECT ON public.finops_monthly_snapshots TO authenticated;
GRANT ALL ON public.data_regions, public.company_regions, public.company_region_history,
  public.cost_rates, public.finops_monthly_snapshots TO service_role;

REVOKE ALL ON FUNCTION public.resolve_storage_region(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.resolve_storage_region(uuid, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_company_finops(uuid, date, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_company_finops(uuid, date, date) TO authenticated;

REVOKE ALL ON FUNCTION public.snapshot_company_finops(uuid, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.snapshot_company_finops(uuid, date) TO authenticated;

REVOKE ALL ON FUNCTION public.compute_company_finops(uuid, date, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.compute_company_finops(uuid, date, date) TO service_role;

-- 8. Verificacao.
DO $$
DECLARE
  faltando text;
BEGIN
  SELECT string_agg(o, ', ') INTO faltando
  FROM (
    SELECT t AS o FROM (VALUES
      ('data_regions'), ('company_regions'), ('company_region_history'),
      ('cost_rates'), ('finops_monthly_snapshots')
    ) AS v(t)
    WHERE to_regclass('public.' || t) IS NULL
  ) s;

  IF faltando IS NOT NULL THEN
    RAISE EXCEPTION 'Tabelas ausentes apos a migration: %', faltando;
  END IF;

  IF NOT has_table_privilege('authenticated', 'public.data_regions', 'SELECT') THEN
    RAISE EXCEPTION 'authenticated sem SELECT em data_regions';
  END IF;

  IF to_regprocedure('public.get_company_finops(uuid, date, date)') IS NULL THEN
    RAISE EXCEPTION 'RPC get_company_finops ausente';
  END IF;
END $$;