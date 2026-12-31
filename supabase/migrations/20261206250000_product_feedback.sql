-- ===========================================================================
-- Feedback de produto enviado pelo usuario a partir do menu da conta.
--
-- Ate 261206 o componente `src/components/ui/Feedback.tsx` (StarRating,
-- EmojiRating, FeedbackForm, FeedbackDialog) existia e nao era usado em
-- lugar nenhum: a opcao "Ajuda" do menu do usuario (`header.help`) nao tinha
-- handler. Nao havia tabela para receber a resposta. Este arquivo cria a
-- tabela e as policies; o hook `src/hooks/useFeedback.ts` faz o insert e o
-- `Header.tsx` abre o formulario.
--
-- Semantica:
--   * rating 1..5 (obrigatorio) — nota geral.
--   * category  — de onde veio o feedback ('geral', 'bug', 'sugestao').
--   * message   — texto livre, opcional (o usuario pode so dar a nota).
--   * page_path — rota em que o usuario estava; ajuda a reproduzir o problema.
--   * user_agent — navegador; ajuda a reproduzir problema de render.
-- O autor le os proprios registros; admin da empresa le todos os da empresa.
-- Ninguem atualiza nem apaga: feedback e registro historico.
-- ===========================================================================

CREATE TABLE IF NOT EXISTS public.product_feedback (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id  uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating      smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  category    text NOT NULL DEFAULT 'geral'
              CHECK (category IN ('geral', 'bug', 'sugestao', 'elogio')),
  message     text CHECK (message IS NULL OR char_length(message) <= 4000),
  page_path   text CHECK (page_path IS NULL OR char_length(page_path) <= 500),
  user_agent  text CHECK (user_agent IS NULL OR char_length(user_agent) <= 500),
  created_at  timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.product_feedback IS
  'Feedback de produto enviado pelo usuario (menu da conta). Somente insercao.';

CREATE INDEX IF NOT EXISTS idx_product_feedback_company_created
  ON public.product_feedback (company_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_product_feedback_user_created
  ON public.product_feedback (user_id, created_at DESC);

ALTER TABLE public.product_feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "product_feedback_insert_own" ON public.product_feedback;
CREATE POLICY "product_feedback_insert_own" ON public.product_feedback
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND public.user_in_company(auth.uid(), company_id)
  );

DROP POLICY IF EXISTS "product_feedback_select_own" ON public.product_feedback;
CREATE POLICY "product_feedback_select_own" ON public.product_feedback
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "product_feedback_select_admin" ON public.product_feedback;
CREATE POLICY "product_feedback_select_admin" ON public.product_feedback
  FOR SELECT TO authenticated
  USING (
    public.user_in_company(auth.uid(), company_id)
    AND public.has_role(auth.uid(), 'admin'::app_role)
  );

GRANT SELECT, INSERT ON public.product_feedback TO authenticated;
GRANT ALL ON public.product_feedback TO service_role;
