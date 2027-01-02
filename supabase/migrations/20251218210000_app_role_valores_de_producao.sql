-- O enum public.app_role foi criado no repo apenas com ('admin','user'), mas o
-- banco em producao ja operava com quatro valores em CamelCase. Faltando-os,
-- qualquer policy ou ALTER TYPE que cite 'Admin'/'Analyst'/'Manager'/'User'
-- aborta a migration inteira (era o que derrubava 20251219180000 em diante).
-- Idempotente: em producao os valores ja existem e o comando nao altera nada.
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'Admin';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'Analyst';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'Manager';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'User';

-- 'super_admin' nunca existiu no enum de producao (app_role = admin, user, Admin,
-- Analyst, Manager, User); o 20251219180000 usa o valor numa policy e por isso a
-- migration abortava inteira. Aqui o valor passa a existir, que e o que aquela
-- migration esperava criar (user_role_type tambem nasce com 'super_admin').
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'super_admin';

-- Recuperado da PR #614 (commit 3bfd8e65f), que entrou na main so com o documento. Vive aqui, e nao
-- em arquivo novo (20251218200000_policies_basicas_de_producao.sql), porque o `db push` sem --include-all recusa versao fora de ordem.
-- Esta migration ja esta registrada em producao e nao roda de novo la: so vale para ambiente novo.

-- Policies de producao que migrations posteriores citam por nome:
--   * achievements_select_auth  -> 20261203190000_isolamento_multitenant_catalogos_e_compliance.sql:181 (COMMENT ON POLICY)
--   * Admins can insert/view acknowledgments -> 20261122090000_fix_anon_public_insert_policies.sql:29-33 (ALTER POLICY)
-- Sem DDL no repo elas so existiam no banco. Aqui ficam na data em que as tabelas
-- ja existem (20251218000000) e antes de qualquer consumidor.
--
-- O restante das policies das mesmas tabelas (que dependem de get_user_company_id/
-- user_in_company, criadas em 20261122020000) esta em
-- 20261213200000_policies_dos_objetos_de_producao.sql.

DROP POLICY IF EXISTS achievements_select_auth ON public.achievements;
CREATE POLICY achievements_select_auth ON public.achievements
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Admins can insert acknowledgments" ON public.policy_acknowledgments;
CREATE POLICY "Admins can insert acknowledgments" ON public.policy_acknowledgments
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Admins can view acknowledgments" ON public.policy_acknowledgments;
CREATE POLICY "Admins can view acknowledgments" ON public.policy_acknowledgments
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'::public.app_role));
