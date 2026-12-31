-- Isolamento multiempresa nos catalogos e nas tabelas lidas pelo painel de
-- conformidade.
--
-- Causa (medida em producao em 2026-12-03, jgnmwvzephsozsqmcpzb):
--   * `dlp_classifiers`, `geo_blocks`, `geo_blocking_settings`, `badges` e
--     `achievements` tinham SELECT `USING (true)` para `authenticated` -- resquicio
--     de 20261126120000_habilitar_rls_policies_inertes.sql, cujo comentario
--     admitia "SELECT vai para authenticated sem filtro (igual ao estado
--     atual)". Qualquer usuario autenticado lia o catalogo inteiro.
--   * Nenhuma delas tem `company_id`: sao catalogo global (os classificadores BR
--     e o catalogo MITRE valem para todas as empresas; `badges`/`achievements`
--     sao o catalogo de gamificacao).
--   * `data_retention_policies`, `geo_blocking_settings`, `security_policies` e
--     `settings_audit_log` liberavam escrita para `has_role(auth.uid(),'admin')`,
--     que no banco e **global**: o admin de uma empresa podia gravar politica de
--     retencao com `company_id` de OUTRA empresa, publicar regra de conformidade
--     para todo mundo e mexer no geobloqueio de outro tenant. Mesma classe de
--     bug das PRs #452, #453 e #456.
--
-- Efeito no negocio:
--   * o catalogo global continua legivel por todo usuario autenticado do produto
--     (o app e single-tenant por empresa, e o classificador nao e dado pessoal);
--   * quem administra passa a ser o admin **daquela** empresa
--     (`is_company_admin()`), nao o admin de qualquer empresa;
--   * `anon` continua sem acesso em todas elas (nada muda para ele).
--
-- Idempotente: pode rodar de novo sem erro.

-- ---------------------------------------------------------------------------
-- 0. Admin da propria empresa.
--    `has_role(uid,'admin')` e global por desenho (user_roles nao tem tenant).
--    Esta funcao e o que faltava: admin do tenant A nao administra o tenant B.
--    A checagem via `user_companies` roda como dona da funcao (SECURITY DEFINER,
--    search_path fixo) e nao consulta a propria tabela alvo, entao nao ha
--    recursao de policy.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_company_admin(_company_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_companies uc
    WHERE uc.user_id = auth.uid()
      AND uc.company_id = _company_id
      AND public.has_role(auth.uid(), 'admin'::public.app_role)
  );
$function$;

REVOKE EXECUTE ON FUNCTION public.is_company_admin(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.is_company_admin(uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.is_company_admin(uuid) TO authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 1. data_retention_policies -- escrita por empresa.
--    Leitura (`retention_select_company`) ja estava correta: global + a propria
--    empresa. A escrita era global; agora o escopo global (`company_id IS NULL`)
--    continua exclusivo do admin global do banco (service_role), e o admin da
--    empresa so grava a linha dela.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS retention_admin_write ON public.data_retention_policies;

DROP POLICY IF EXISTS data_retention_policies_select_tenant ON public.data_retention_policies;
CREATE POLICY data_retention_policies_select_tenant
  ON public.data_retention_policies FOR SELECT
  TO authenticated
  USING ((company_id IS NULL) OR public.user_in_company(auth.uid(), company_id));

DROP POLICY IF EXISTS data_retention_policies_insert_company_admin ON public.data_retention_policies;
CREATE POLICY data_retention_policies_insert_company_admin
  ON public.data_retention_policies FOR INSERT
  TO authenticated
  WITH CHECK ((company_id IS NOT NULL) AND public.is_company_admin(company_id));

DROP POLICY IF EXISTS data_retention_policies_update_company_admin ON public.data_retention_policies;
CREATE POLICY data_retention_policies_update_company_admin
  ON public.data_retention_policies FOR UPDATE
  TO authenticated
  USING ((company_id IS NOT NULL) AND public.is_company_admin(company_id))
  WITH CHECK ((company_id IS NOT NULL) AND public.is_company_admin(company_id));

DROP POLICY IF EXISTS data_retention_policies_delete_company_admin ON public.data_retention_policies;
CREATE POLICY data_retention_policies_delete_company_admin
  ON public.data_retention_policies FOR DELETE
  TO authenticated
  USING ((company_id IS NOT NULL) AND public.is_company_admin(company_id));

-- ---------------------------------------------------------------------------
-- 2. geo_blocking_settings -- uma linha por configuracao GLOBAL de geobloqueio
--    (sem company_id). Antes qualquer admin do produto, de qualquer empresa,
--    ligava/desligava para todos. Agora so admin que tem linha ativa em
--    `user_companies` (o admin de tenant de verdade) le e escreve; usuario comum
--    perde a leitura, que so era consumida pelo painel de admin.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS geo_blocking_settings_select_auth ON public.geo_blocking_settings;

DROP POLICY IF EXISTS geo_blocking_settings_select_company_admin ON public.geo_blocking_settings;
CREATE POLICY geo_blocking_settings_select_company_admin
  ON public.geo_blocking_settings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_companies uc
      WHERE uc.user_id = auth.uid()
        AND public.has_role(auth.uid(), 'admin'::public.app_role)
    )
  );

-- geo_blocks -- lista de paises/regioes bloqueadas, tambem global. Leitura
-- publica nao tem consumidor: o unico leitor e `useGeoBlocking` (painel de admin).
DROP POLICY IF EXISTS geo_blocks_select_auth ON public.geo_blocks;

DROP POLICY IF EXISTS geo_blocks_select_company_admin ON public.geo_blocks;
CREATE POLICY geo_blocks_select_company_admin
  ON public.geo_blocks FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_companies uc
      WHERE uc.user_id = auth.uid()
        AND public.has_role(auth.uid(), 'admin'::public.app_role)
    )
  );

-- ---------------------------------------------------------------------------
-- 3. security_policies -- regra de conformidade publicada para a empresa.
--    Leitura e escrita so admin (ja era); a escrita passa a exigir que o admin
--    seja da empresa da linha. A leitura do FUNCIONARIO (PolicyAcknowledgmentDialog
--    e usePolicies) precisa continuar: quem tem de aceitar a politica precisa
--    le-la. Por isso SELECT ganha o escopo da propria empresa.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can insert policies" ON public.security_policies;
DROP POLICY IF EXISTS security_policies_insert_company_admin ON public.security_policies;
CREATE POLICY security_policies_insert_company_admin
  ON public.security_policies FOR INSERT
  TO authenticated
  WITH CHECK (
    (company_id IS NULL AND public.has_role(auth.uid(), 'admin'::public.app_role))
    OR public.is_company_admin(company_id)
  );

DROP POLICY IF EXISTS "Admins can update policies" ON public.security_policies;
DROP POLICY IF EXISTS security_policies_update_company_admin ON public.security_policies;
CREATE POLICY security_policies_update_company_admin
  ON public.security_policies FOR UPDATE
  TO authenticated
  USING (
    (company_id IS NULL AND public.has_role(auth.uid(), 'admin'::public.app_role))
    OR public.is_company_admin(company_id)
  )
  WITH CHECK (
    (company_id IS NULL AND public.has_role(auth.uid(), 'admin'::public.app_role))
    OR public.is_company_admin(company_id)
  );

DROP POLICY IF EXISTS security_policies_select_tenant ON public.security_policies;
CREATE POLICY security_policies_select_tenant
  ON public.security_policies FOR SELECT
  TO authenticated
  USING (
    (company_id IS NULL)
    OR public.user_in_company(auth.uid(), company_id)
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- ---------------------------------------------------------------------------
-- 4. settings_audit_log -- historico de alteracao de configuracao. Escrita e da
--    trigger (service_role); a policy de INSERT para admin existia para o front
--    e permitia forjar historico de auditoria. Sai.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can insert audit log" ON public.settings_audit_log;

-- ---------------------------------------------------------------------------
-- 5. Catalogo -- comentario explicito para nao virar "achado" de RLS de novo.
--    Estas tabelas NAO tem tenant: o SELECT `USING (true)` da
--    20261126120000 continua sendo o desenho correto, agora documentado.
-- ---------------------------------------------------------------------------
COMMENT ON POLICY achievements_select_auth ON public.achievements IS
  'Catalogo global de conquistas (sem company_id): leitura para todo autenticado por desenho.';
COMMENT ON POLICY "Authenticated users can view badges" ON public.badges IS
  'Catalogo global de medalhas (sem company_id): leitura para todo autenticado por desenho.';
COMMENT ON POLICY "Authenticated can view classifiers" ON public.dlp_classifiers IS
  'Catalogo BR de classificadores DLP (sem company_id): leitura para todo autenticado por desenho.';
COMMENT ON POLICY "Anyone authenticated can view MITRE techniques" ON public.mitre_techniques IS
  'Catalogo MITRE ATT&CK (sem company_id): leitura para todo autenticado por desenho.';
COMMENT ON POLICY "Anyone authenticated can view risk factors" ON public.risk_score_factors IS
  'Pesos do motor de risco (sem company_id): leitura para todo autenticado por desenho.';
COMMENT ON POLICY "Authenticated users can view permissions" ON public.permissions IS
  'Catalogo de permissoes do RBAC (sem company_id): leitura para todo autenticado por desenho.';
COMMENT ON POLICY "Authenticated users can view roles" ON public.roles IS
  'Catalogo de papeis do RBAC (sem company_id): leitura para todo autenticado por desenho.';
COMMENT ON POLICY "Authenticated users can view role_permissions" ON public.role_permissions IS
  'Ligacao papel x permissao do RBAC (sem company_id): leitura para todo autenticado por desenho.';
-- ---------------------------------------------------------------------------
-- 6. `anon` nao tem escrita em tabela nenhuma.
--    Medido em producao: em 153 tabelas de `public` o papel `anon` tem INSERT
--    (vem do default privilege `anon=arwdDxtm` do role postgres, nao de uma
--    migration). Hoje quem segura e a policy -- as duas unicas policies de
--    INSERT para `anon` sao `password_reset_requests` e `policy_acknowledgments`,
--    ambas por token/confirmacao do funcionario --, mas qualquer policy nova
--    criada sem `TO` (default PUBLIC) reabre a escrita para quem nem esta logado.
--    Revogar o privilegio remove a segunda linha de defesa sem mudar o que o
--    app faz hoje (o front nunca escreve sem sessao).
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT c.oid::regclass AS tabela
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relkind = 'r'
      AND has_table_privilege('anon', c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE')
  LOOP
    EXECUTE format(
      'REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE %s FROM anon', r.tabela);
  END LOOP;
END $$;

-- ---------------------------------------------------------------------------
-- 7. Tabelas de log com RLS ligada e ZERO policy (negam tudo, inclusive para
--    admin) -- `activity_logs` (0 linhas) e a view `activities` que le dela.
--    Se ficar assim, telemetria de atividade fica invisivel no painel. A view
--    `activities` tambem estava sem `security_invoker`, ou seja, lia com os
--    privilegios do dono e furava o RLS de `activity_logs` (o Postgres 15+
--    emite WARN `security_definer_view` no linter do Supabase).
--    `cron_secrets` e `_arquivo_*` continuam sem policy de proposito: sao dados
--    de infraestrutura, so service_role.
-- ---------------------------------------------------------------------------
ALTER VIEW public.activities SET (security_invoker = true);

DROP POLICY IF EXISTS activity_logs_select_tenant ON public.activity_logs;
CREATE POLICY activity_logs_select_tenant
  ON public.activity_logs FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR user_id = auth.uid()
    OR (
      public.get_user_company_id(user_id) IS NOT NULL
      AND public.get_user_company_id(user_id) = public.get_user_company_id(auth.uid())
    )
  );

COMMENT ON TABLE public.cron_secrets IS
  'Segredos de cron: RLS ligada sem policy. Acesso somente por service_role.';
