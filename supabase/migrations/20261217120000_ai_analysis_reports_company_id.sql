-- ai_analysis_reports nasceu sem company_id: a policy so checava `has_role(admin)`,
-- entao administrador da empresa A lia (e apagava) relatorios de analise da empresa B.
-- A leitura pelo painel ja e filtrada no app, mas com service_role e sem coluna o
-- isolamento entre empresas nao existe no banco.

ALTER TABLE public.ai_analysis_reports
  ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES public.companies(id);

-- Relatorio antigo fica com a empresa do autor; sem autor conhecido, sem empresa
-- (visivel apenas para a service_role, como antes).
UPDATE public.ai_analysis_reports r
SET company_id = uc.company_id
FROM public.user_companies uc
WHERE r.company_id IS NULL
  AND r.generated_by IS NOT NULL
  AND uc.user_id = r.generated_by;

CREATE INDEX IF NOT EXISTS idx_ai_analysis_reports_company
  ON public.ai_analysis_reports(company_id, created_at DESC);

DROP POLICY IF EXISTS "Admins can view AI reports" ON public.ai_analysis_reports;
DROP POLICY IF EXISTS "Admins can insert AI reports" ON public.ai_analysis_reports;
DROP POLICY IF EXISTS "Admins can delete AI reports" ON public.ai_analysis_reports;

CREATE POLICY "Admins leem os relatorios da propria empresa"
  ON public.ai_analysis_reports FOR SELECT
  USING (
    has_role(auth.uid(), 'admin'::app_role)
    AND (company_id IS NULL OR company_id = get_user_company_id(auth.uid()))
  );

CREATE POLICY "Admins gravam relatorio da propria empresa"
  ON public.ai_analysis_reports FOR INSERT
  WITH CHECK (
    has_role(auth.uid(), 'admin'::app_role)
    AND (company_id IS NULL OR company_id = get_user_company_id(auth.uid()))
  );

CREATE POLICY "Admins apagam relatorio da propria empresa"
  ON public.ai_analysis_reports FOR DELETE
  USING (
    has_role(auth.uid(), 'admin'::app_role)
    AND company_id = get_user_company_id(auth.uid())
  );
