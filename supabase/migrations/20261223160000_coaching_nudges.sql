-- =============================================
-- COACHING AUTOMATIZADO COM NUDGES CONTEXTUAIS
-- =============================================
-- O produto ja mede desgaste (burnout), foco (focus time) e sinal de saida
-- (attrition). O que faltava era transformar medida em empurrao acionavel:
-- um nudge curto, no contexto, com o que fazer nas proximas 24h.
--
-- `coaching_nudges` guarda o que foi enviado e para quem. O indice unico por
-- (company_id, employee_id, nudge_id) com `ja_enviado_at` e o que impede o
-- mesmo empurrao de repetir todo dia: a edge so regrava quando o estado muda
-- (`resolvido_at` volta a NULL se o sinal voltar).
--
-- O calculo do nudge nao vive aqui: `_shared/coaching.ts` e puro e testado
-- (`coaching_test.ts`, 9 casos). Esta tabela so registra o resultado.

CREATE TABLE IF NOT EXISTS public.coaching_nudges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  employee_id uuid NOT NULL,
  nudge_id text NOT NULL CHECK (nudge_id IN ('pausa', 'foco', 'conversa')),
  tom text NOT NULL CHECK (tom IN ('pausa', 'foco', 'conversa')),
  titulo text NOT NULL,
  mensagem text NOT NULL,
  acao text NOT NULL,
  prioridade integer NOT NULL DEFAULT 0,
  ja_enviado_at timestamptz,
  resolvido_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, employee_id, nudge_id)
);

CREATE INDEX IF NOT EXISTS coaching_nudges_company_abertos_idx
  ON public.coaching_nudges (company_id, prioridade DESC)
  WHERE resolvido_at IS NULL;

CREATE INDEX IF NOT EXISTS coaching_nudges_employee_idx
  ON public.coaching_nudges (employee_id);

CREATE OR REPLACE FUNCTION public.coaching_nudges_touch()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS coaching_nudges_touch ON public.coaching_nudges;
CREATE TRIGGER coaching_nudges_touch
  BEFORE UPDATE ON public.coaching_nudges
  FOR EACH ROW EXECUTE FUNCTION public.coaching_nudges_touch();

ALTER TABLE public.coaching_nudges ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.coaching_nudges FROM anon, authenticated;
GRANT SELECT, UPDATE ON public.coaching_nudges TO authenticated;
GRANT ALL ON public.coaching_nudges TO service_role;

DROP POLICY IF EXISTS coaching_nudges_leitura_da_empresa ON public.coaching_nudges;
CREATE POLICY coaching_nudges_leitura_da_empresa
  ON public.coaching_nudges
  FOR SELECT
  TO authenticated
  USING (public.user_in_company(auth.uid(), company_id));

-- Gestor e admin marcam o nudge como resolvido (dispensado/tratado). Nao ha
-- INSERT nem DELETE por usuario: quem cria e a edge, que roda com service_role.
DROP POLICY IF EXISTS coaching_nudges_resolver ON public.coaching_nudges;
CREATE POLICY coaching_nudges_resolver
  ON public.coaching_nudges
  FOR UPDATE
  TO authenticated
  USING (
    public.user_in_company(auth.uid(), company_id)
    AND EXISTS (
      SELECT 1
      FROM public.user_roles ur
      WHERE ur.user_id = auth.uid()
        AND lower(ur.role::text) IN ('admin', 'manager')
    )
  )
  WITH CHECK (public.user_in_company(auth.uid(), company_id));
