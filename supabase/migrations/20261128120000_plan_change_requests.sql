-- 5) plan_change_requests: solicitacoes de mudanca de plano pedidas pelo
-- usuario em /settings/billing. Antes disso o botao "Solicitar contato" so
-- mostrava um toast: nada era persistido e o pedido se perdia.
CREATE TABLE IF NOT EXISTS public.plan_change_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL,
  requested_plan text NOT NULL
    CHECK (requested_plan IN ('free', 'starter', 'professional', 'enterprise')),
  current_plan text,
  notes text CHECK (notes IS NULL OR char_length(notes) <= 1000),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'contacted', 'approved', 'rejected', 'cancelled')),
  admin_notes text CHECK (admin_notes IS NULL OR char_length(admin_notes) <= 1000),
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- No maximo uma solicitacao pendente por usuario: "Solicitar contato" de novo
-- reaproveita o pedido aberto em vez de duplicar a fila do comercial.
CREATE UNIQUE INDEX IF NOT EXISTS plan_change_requests_pending_uniq
  ON public.plan_change_requests (user_id)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS plan_change_requests_status_created_idx
  ON public.plan_change_requests (status, created_at DESC);

CREATE OR REPLACE FUNCTION public.touch_plan_change_requests_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- CREATE OR REPLACE: toda migration precisa ser reaplicavel (o deploy roda
-- `supabase db push --include-all`), e trigger nao tem CREATE OR REPLACE.
DROP TRIGGER IF EXISTS trg_plan_change_requests_updated_at ON public.plan_change_requests;
CREATE TRIGGER trg_plan_change_requests_updated_at
  BEFORE UPDATE ON public.plan_change_requests
  FOR EACH ROW EXECUTE FUNCTION public.touch_plan_change_requests_updated_at();

ALTER TABLE public.plan_change_requests ENABLE ROW LEVEL SECURITY;

-- O usuario cria e enxerga apenas as proprias solicitacoes.
DROP POLICY IF EXISTS "Users can view own plan requests" ON public.plan_change_requests;
CREATE POLICY "Users can view own plan requests"
  ON public.plan_change_requests FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can create own plan requests" ON public.plan_change_requests;
CREATE POLICY "Users can create own plan requests"
  ON public.plan_change_requests FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND status = 'pending'
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
  );

-- O usuario so cancela o proprio pedido, e apenas enquanto pendente.
DROP POLICY IF EXISTS "Users can cancel own pending plan requests" ON public.plan_change_requests;
CREATE POLICY "Users can cancel own pending plan requests"
  ON public.plan_change_requests FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND status = 'pending')
  WITH CHECK (user_id = auth.uid() AND status = 'cancelled');

DROP POLICY IF EXISTS "Admins can manage plan requests" ON public.plan_change_requests;
CREATE POLICY "Admins can manage plan requests"
  ON public.plan_change_requests FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

REVOKE ALL ON public.plan_change_requests FROM anon;

COMMENT ON TABLE public.plan_change_requests IS
  'Solicitacoes de mudanca de plano criadas em /settings/billing e triadas pelo admin.';