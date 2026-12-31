-- DSAR: pedidos do titular dos dados (LGPD).
--
-- Por que: o sistema ja tinha as duas pontas tecnicas da LGPD —
-- `delete-user-data` (exclusao, chamada por EmployeeDetailPage) e `export-data`
-- (portabilidade, chamada por DataExportPage) —, mas nenhum REGISTRO do pedido:
-- nao havia fila, prazo, responsavel nem prova de atendimento. Numa fiscalizacao
-- o que se pede e exatamente isso: quem pediu o que, quando, e o que foi feito.
-- `grep -ri dsar` no repo nao retornava nada antes desta migration.
--
-- Prazo: a LGPD (Lei 13.709, art. 19, II e §3) da 15 dias para a resposta
-- completa aos pedidos de acesso. `due_at` ja nasce com esse prazo, e a tela
-- mostra quanto falta — prazo que ninguem ve nao e cumprido.

CREATE TABLE IF NOT EXISTS public.dsar_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Quem abriu o pedido. O titular normalmente e o proprio usuario, mas o
  -- pedido tambem pode chegar por canal externo e ser registrado por um admin:
  -- por isso `subject_email` e independente de `requested_by`.
  requested_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL,
  subject_email text NOT NULL CHECK (char_length(subject_email) BETWEEN 3 AND 320),
  subject_name text CHECK (subject_name IS NULL OR char_length(subject_name) <= 200),
  /** employee_id quando o titular tem cadastro: liga o pedido ao dado real. */
  employee_id uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  request_type text NOT NULL CHECK (request_type IN (
    'access',        -- art. 18, II: confirmacao e acesso
    'portability',   -- art. 18, V: portabilidade
    'erasure',       -- art. 18, VI: eliminacao
    'rectification', -- art. 18, III: correcao
    'objection'      -- art. 18, Paragrafo 2: oposicao ao tratamento
  )),
  details text CHECK (details IS NULL OR char_length(details) <= 2000),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending',       -- recebido, sem triagem
    'in_progress',   -- em atendimento
    'fulfilled',     -- atendido
    'rejected',      -- recusado com justificativa
    'cancelled'      -- cancelado pelo proprio titular
  )),
  /** Justificativa obrigatoria ao recusar: recusa sem motivo nao se sustenta. */
  resolution_notes text CHECK (resolution_notes IS NULL OR char_length(resolution_notes) <= 2000),
  /** Prova do atendimento: id da exportacao, protocolo da exclusao etc. */
  evidence_ref text CHECK (evidence_ref IS NULL OR char_length(evidence_ref) <= 500),
  handled_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  handled_at timestamptz,
  due_at timestamptz NOT NULL DEFAULT (now() + interval '15 days'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Recusa sem justificativa e pedido atendido sem data nao podem existir.
  CONSTRAINT dsar_requests_recusa_justificada
    CHECK (status <> 'rejected' OR (resolution_notes IS NOT NULL AND btrim(resolution_notes) <> '')),
  CONSTRAINT dsar_requests_atendido_datado
    CHECK (status NOT IN ('fulfilled', 'rejected') OR handled_at IS NOT NULL)
);

-- Um pedido aberto por titular e tipo: reenviar o mesmo pedido nao duplica a
-- fila nem reinicia o prazo legal.
CREATE UNIQUE INDEX IF NOT EXISTS dsar_requests_open_uniq
  ON public.dsar_requests (lower(subject_email), request_type)
  WHERE status IN ('pending', 'in_progress');

CREATE INDEX IF NOT EXISTS dsar_requests_status_due_idx
  ON public.dsar_requests (status, due_at);
CREATE INDEX IF NOT EXISTS dsar_requests_requested_by_idx
  ON public.dsar_requests (requested_by, created_at DESC);

CREATE OR REPLACE FUNCTION public.touch_dsar_requests_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- CREATE OR REPLACE nao existe para trigger, e toda migration precisa ser
-- reaplicavel (o deploy roda `supabase db push --include-all`).
DROP TRIGGER IF EXISTS trg_dsar_requests_updated_at ON public.dsar_requests;
CREATE TRIGGER trg_dsar_requests_updated_at
  BEFORE UPDATE ON public.dsar_requests
  FOR EACH ROW EXECUTE FUNCTION public.touch_dsar_requests_updated_at();

ALTER TABLE public.dsar_requests ENABLE ROW LEVEL SECURITY;

-- O titular ve e abre os proprios pedidos.
DROP POLICY IF EXISTS "Users view own dsar requests" ON public.dsar_requests;
CREATE POLICY "Users view own dsar requests"
  ON public.dsar_requests FOR SELECT TO authenticated
  USING (requested_by = auth.uid() OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Users create own dsar requests" ON public.dsar_requests;
CREATE POLICY "Users create own dsar requests"
  ON public.dsar_requests FOR INSERT TO authenticated
  WITH CHECK (
    requested_by = auth.uid()
    AND status = 'pending'
    AND handled_by IS NULL
    AND handled_at IS NULL
  );

-- O titular so cancela o proprio pedido, e apenas enquanto nao foi atendido.
DROP POLICY IF EXISTS "Users cancel own open dsar requests" ON public.dsar_requests;
CREATE POLICY "Users cancel own open dsar requests"
  ON public.dsar_requests FOR UPDATE TO authenticated
  USING (requested_by = auth.uid() AND status IN ('pending', 'in_progress'))
  WITH CHECK (requested_by = auth.uid() AND status = 'cancelled');

DROP POLICY IF EXISTS "Admins manage dsar requests" ON public.dsar_requests;
CREATE POLICY "Admins manage dsar requests"
  ON public.dsar_requests FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

REVOKE ALL ON public.dsar_requests FROM anon;

COMMENT ON TABLE public.dsar_requests IS
  'Pedidos do titular dos dados (LGPD art. 18). due_at nasce com o prazo legal de 15 dias; a triagem e do admin em /admin/dsar.';
