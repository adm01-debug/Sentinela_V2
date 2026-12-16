-- Reaplicavel: `supabase db push --include-all` roda esta migration num banco
-- onde ela ja pode ter sido aplicada a mao durante o diagnostico (o registro em
-- supabase_migrations.schema_migrations nao existe nos dois casos). DROP ... IF
-- EXISTS antes de CREATE e o padrao exigido pelo deploy (.github/workflows/deploy.yml).

-- =============================================
-- OVERRIDE DE RATE LIMIT POR EMPRESA NA TELA
-- =============================================
-- `company_rate_limit_overrides` e o nivel mais alto da resolucao do teto
-- (resolve_rate_limit), mas ate agora so dava para criar por SQL: a policy
-- exigia `has_role(admin)` E `user_in_company`, e um admin global nao pertence
-- a empresa que precisa ser configurada.
--
-- A tela /admin/rate-limit passa a editar este nivel. O admin global gerencia
-- qualquer empresa; o usuario comum continua apenas enxergando o override da
-- propria empresa.

ALTER TABLE public.company_rate_limit_overrides ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.company_rate_limit_overrides FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.company_rate_limit_overrides TO authenticated;

DROP POLICY IF EXISTS company_rate_limit_overrides_admin ON public.company_rate_limit_overrides;
CREATE POLICY company_rate_limit_overrides_admin
  ON public.company_rate_limit_overrides
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS company_rate_limit_overrides_membro_leitura ON public.company_rate_limit_overrides;
CREATE POLICY company_rate_limit_overrides_membro_leitura
  ON public.company_rate_limit_overrides
  FOR SELECT
  TO authenticated
  USING (public.user_in_company(auth.uid(), company_id));