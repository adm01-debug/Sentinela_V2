-- ===================================================== risco de saida (RH)
--
-- O painel de padroes comportamentais devolve o risco de saida calculado na
-- hora (edge `behavior-pattern`). Sem historico, a analise de hoje nao
-- conversa com a de ontem: nao da para ver "piorou desde a semana passada".
-- Esta tabela guarda cada avaliacao por colaborador para virar tendencia.

CREATE TABLE IF NOT EXISTS public.attrition_risk_snapshots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  employee_name TEXT,
  level TEXT NOT NULL CHECK (level IN ('low', 'moderate', 'high')),
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  signals JSONB NOT NULL DEFAULT '[]'::jsonb,
  analysis_period_days INTEGER NOT NULL DEFAULT 30,
  activities_analyzed INTEGER NOT NULL DEFAULT 0,
  computed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_attrition_risk_snapshots_employee
  ON public.attrition_risk_snapshots(employee_id, computed_at DESC);

CREATE INDEX IF NOT EXISTS idx_attrition_risk_snapshots_company
  ON public.attrition_risk_snapshots(company_id, computed_at DESC);

ALTER TABLE public.attrition_risk_snapshots ENABLE ROW LEVEL SECURITY;

-- Mesmo desenho das demais leituras por empresa: quem enxerga a empresa
-- enxerga o snapshot. A escrita e feita pela edge com service_role, que ignora
-- RLS, e por isso nao existe policy de INSERT para o cliente.
DROP POLICY IF EXISTS "Users can view attrition snapshots of their company"
  ON public.attrition_risk_snapshots;

CREATE POLICY "Users can view attrition snapshots of their company"
  ON public.attrition_risk_snapshots FOR SELECT
  TO authenticated
  USING (user_in_company(auth.uid(), company_id));

GRANT SELECT ON public.attrition_risk_snapshots TO authenticated;
GRANT ALL ON public.attrition_risk_snapshots TO service_role;
