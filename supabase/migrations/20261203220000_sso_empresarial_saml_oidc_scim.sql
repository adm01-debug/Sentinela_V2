-- ============================================================================
-- SSO empresarial: registro de provedores de identidade (SAML 2.0 / OIDC) e
-- provisionamento SCIM 2.0 por empresa.
--
-- Estado encontrado (banco de producao, 03/12):
--
-- 1. `docs/guides/SSO_SETUP.md` e `docs/ROADMAP_2026.md` prometem "Settings >
--    Security > SSO > Add Provider", entity ID, ACS URL e certificado do IdP.
--    Nao existe nenhuma tabela, edge function ou tela: grep por saml/scim/oidc
--    no codigo so acha o texto do plano comercial em `BillingSettingsPage`.
--
-- 2. `profiles` tem apenas id/email/full_name. Sem `external_id` e sem
--    `provisioned_by` nao existe JIT provisioning (criar o usuario no primeiro
--    login federado) nem como o SCIM reconhecer o usuario no proximo push do IdP
--    -- o que faria o IdP recriar o usuario a cada ciclo de sincronizacao.
--
-- 3. `user_companies.role` e texto livre. O IdP manda grupos (ex.: "Sentinela
--    Admins") e alguem precisa traduzir grupo -> papel. Sem tabela de mapeamento
--    o admin refaz o trabalho manualmente a cada entrada/saida de funcionario.
--
-- Esta migration cria o modelo de dados. A autenticacao federada em si e
-- resolvida pelo Supabase Auth (o navegador fala com o IdP via
-- `/auth/v1/sso`); aqui ficam o cadastro por empresa, os tokens SCIM e a
-- trilha. Tudo entra atras de `has_role(admin)` + `user_in_company`, e o token
-- SCIM e guardado apenas como hash (o valor cru aparece uma unica vez).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Provedores de identidade por empresa.
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.sso_identity_providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name text NOT NULL,
  protocol text NOT NULL,
  -- SAML 2.0
  entity_id text,
  acs_url text,
  idp_metadata_url text,
  idp_metadata_xml text,
  idp_certificate text,
  -- OIDC
  issuer_url text,
  client_id text,
  client_secret_ref text,
  scopes text NOT NULL DEFAULT 'openid email profile',
  -- Comportamento
  domains text[] NOT NULL DEFAULT '{}'::text[],
  default_role text NOT NULL DEFAULT 'user',
  auto_provision boolean NOT NULL DEFAULT true,
  default_company_role text,
  attribute_mapping jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.sso_identity_providers'::regclass
      AND conname = 'sso_identity_providers_protocol_check'
  ) THEN
    ALTER TABLE public.sso_identity_providers
      ADD CONSTRAINT sso_identity_providers_protocol_check
      CHECK (protocol IN ('saml', 'oidc'));
  END IF;
END $$;

COMMENT ON TABLE public.sso_identity_providers IS
  'Provedor de identidade (SAML 2.0 ou OIDC) configurado por empresa para login federado.';
COMMENT ON COLUMN public.sso_identity_providers.entity_id IS
  'Entity ID / SP identifier enviado ao IdP no SAML AuthnRequest.';
COMMENT ON COLUMN public.sso_identity_providers.acs_url IS
  'Assertion Consumer Service URL que o IdP usa para devolver a assercao.';
COMMENT ON COLUMN public.sso_identity_providers.client_secret_ref IS
  'Referencia ao segredo do cliente OIDC guardado em secret do Supabase (nunca o valor).';
COMMENT ON COLUMN public.sso_identity_providers.domains IS
  'Dominios de e-mail roteados para este IdP (ex.: {cliente.com.br}).';
COMMENT ON COLUMN public.sso_identity_providers.attribute_mapping IS
  'Mapa claim/atributo do IdP -> campo do Sentinela (email, full_name, department, company_role).';

CREATE INDEX IF NOT EXISTS idx_sso_identity_providers_company
  ON public.sso_identity_providers (company_id, is_active);

-- Um mesmo dominio nao pode apontar para dois IdPs: o roteamento no login
-- (descobrir qual IdP atender cliente.com.br) ficaria ambiguo.
CREATE TABLE IF NOT EXISTS public.sso_provider_domains (
  domain text PRIMARY KEY,
  provider_id uuid NOT NULL REFERENCES public.sso_identity_providers(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT sso_provider_domains_lowercase CHECK (domain = lower(domain))
);

COMMENT ON TABLE public.sso_provider_domains IS
  'Dominio de e-mail -> IdP. A PK garante que um dominio nao aponte para dois IdPs.';

CREATE INDEX IF NOT EXISTS idx_sso_provider_domains_company
  ON public.sso_provider_domains (company_id);

-- `domains` no provedor e a lista declarada pelo admin; a tabela normalizada
-- acima e a fonte que o login consulta. Mantem as duas em sincronia.
CREATE OR REPLACE FUNCTION public.sso_sync_provider_domains()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.sso_provider_domains WHERE provider_id = NEW.id;

  IF NEW.is_active THEN
    BEGIN
      INSERT INTO public.sso_provider_domains (domain, provider_id, company_id)
      SELECT DISTINCT lower(trim(d)), NEW.id, NEW.company_id
      FROM unnest(NEW.domains) AS d
      WHERE d IS NOT NULL AND length(trim(d)) > 0;
    EXCEPTION WHEN unique_violation THEN
      RAISE EXCEPTION 'dominio ja vinculado a outro provedor de SSO ativo'
        USING ERRCODE = '23505';
    END;
  END IF;

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_sso_sync_provider_domains ON public.sso_identity_providers;
CREATE TRIGGER trg_sso_sync_provider_domains
  AFTER INSERT OR UPDATE OF domains, is_active, company_id ON public.sso_identity_providers
  FOR EACH ROW EXECUTE FUNCTION public.sso_sync_provider_domains();

-- ---------------------------------------------------------------------------
-- 2. Tokens de provisionamento SCIM 2.0.
--
-- O IdP (Okta, Azure AD) chama `/functions/v1/scim-v2/Users` com
-- `Authorization: Bearer <token>`. O token identifica a empresa: sem ele o
-- endpoint nao sabe em qual tenant criar o usuario. Guardar o token em claro
-- permitiria que um vazamento de banco read-only provisionasse usuarios, entao
-- so o SHA-256 fica na tabela e o valor cru e exibido uma vez na criacao.
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.scim_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  label text NOT NULL,
  token_hash text NOT NULL UNIQUE,
  token_prefix text NOT NULL,
  scopes text[] NOT NULL DEFAULT ARRAY['users', 'groups']::text[],
  created_by uuid,
  last_used_at timestamptz,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.scim_tokens IS
  'Token Bearer para o endpoint SCIM 2.0. Apenas o SHA-256 e guardado; o valor cru aparece uma vez.';
COMMENT ON COLUMN public.scim_tokens.token_prefix IS
  'Primeiros caracteres do token, para o admin identificar qual token revogar.';

CREATE INDEX IF NOT EXISTS idx_scim_tokens_company
  ON public.scim_tokens (company_id) WHERE revoked_at IS NULL;

-- ---------------------------------------------------------------------------
-- 3. Mapeamento grupo do IdP -> papel no Sentinela.
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.sso_group_role_mappings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES public.sso_identity_providers(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  idp_group text NOT NULL,
  app_role public.app_role NOT NULL DEFAULT 'user',
  company_role text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider_id, idp_group)
);

COMMENT ON TABLE public.sso_group_role_mappings IS
  'Traduz grupo do IdP (claim groups / SCIM Group) em papel do Sentinela no login e no push do SCIM.';

-- ---------------------------------------------------------------------------
-- 4. Identidade externa no perfil: JIT provisioning e reuso pelo SCIM.
-- ---------------------------------------------------------------------------

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS external_id text,
  ADD COLUMN IF NOT EXISTS idp_id uuid REFERENCES public.sso_identity_providers(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS provisioned_by text NOT NULL DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS department text,
  ADD COLUMN IF NOT EXISTS last_sso_login_at timestamptz,
  ADD COLUMN IF NOT EXISTS deprovisioned_at timestamptz;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.profiles'::regclass
      AND conname = 'profiles_provisioned_by_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_provisioned_by_check
      CHECK (provisioned_by IN ('manual', 'saml', 'oidc', 'scim'));
  END IF;
END $$;

COMMENT ON COLUMN public.profiles.external_id IS
  'ID do usuario no IdP. Chave de idempotencia do SCIM: sem ela o IdP recria o usuario a cada sync.';
COMMENT ON COLUMN public.profiles.provisioned_by IS
  'Origem do cadastro: manual, saml/oidc (JIT no primeiro login) ou scim (push do IdP).';
COMMENT ON COLUMN public.profiles.deprovisioned_at IS
  'Preenchido quando o IdP desativa o usuario (SCIM active=false). Preserva o historico em vez de apagar.';

CREATE UNIQUE INDEX IF NOT EXISTS uq_profiles_idp_external_id
  ON public.profiles (idp_id, external_id)
  WHERE external_id IS NOT NULL AND idp_id IS NOT NULL;

-- ---------------------------------------------------------------------------
-- 5. RLS. Leitura/escrita so pelo admin da propria empresa; tokens SCIM e
--    segredos de IdP nunca chegam ao cliente autenticado comum.
-- ---------------------------------------------------------------------------

ALTER TABLE public.sso_identity_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scim_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sso_group_role_mappings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage company SSO providers" ON public.sso_identity_providers;
CREATE POLICY "Admins manage company SSO providers"
  ON public.sso_identity_providers
  FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id));

DROP POLICY IF EXISTS "Admins view company SCIM tokens" ON public.scim_tokens;
CREATE POLICY "Admins view company SCIM tokens"
  ON public.scim_tokens
  FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id));

DROP POLICY IF EXISTS "Admins manage company SSO group mappings" ON public.sso_group_role_mappings;
CREATE POLICY "Admins manage company SSO group mappings"
  ON public.sso_group_role_mappings
  FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.sso_identity_providers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sso_group_role_mappings TO authenticated;
GRANT SELECT ON public.scim_tokens TO authenticated;
GRANT SELECT ON public.sso_provider_domains TO authenticated;
GRANT ALL ON public.sso_identity_providers TO service_role;
GRANT ALL ON public.scim_tokens TO service_role;
GRANT ALL ON public.sso_group_role_mappings TO service_role;

-- ---------------------------------------------------------------------------
-- 6. RPCs.
-- ---------------------------------------------------------------------------

-- Cria o token SCIM e devolve o valor cru UMA vez. SECURITY DEFINER porque o
-- hash e a insercao nao devem depender de policy de escrita no cliente.
CREATE OR REPLACE FUNCTION public.create_scim_token(
  _company_id uuid,
  _label text,
  _expires_at timestamptz DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_raw     text;
  v_prefix  text;
  v_id      uuid;
BEGIN
  IF NOT (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), _company_id)) THEN
    RAISE EXCEPTION 'Somente o admin da empresa cria token SCIM.' USING ERRCODE = 'insufficient_privilege';
  END IF;

  v_raw := 'scim_' || replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  v_prefix := left(v_raw, 12);

  INSERT INTO public.scim_tokens (company_id, label, token_hash, token_prefix, created_by, expires_at)
  VALUES (
    _company_id,
    coalesce(nullif(btrim(_label), ''), 'SCIM'),
    encode(sha256(convert_to(v_raw, 'UTF8')), 'hex'),
    v_prefix,
    auth.uid(),
    _expires_at
  )
  RETURNING id INTO v_id;

  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, entity_name, module, description, severity)
  VALUES (auth.uid(), 'scim_token_created', 'scim_token', v_id::text,
          coalesce(nullif(btrim(_label), ''), 'SCIM'), 'sso',
          'Token SCIM 2.0 criado (prefixo ' || v_prefix || ').', 'warning');

  RETURN jsonb_build_object('id', v_id, 'token', v_raw, 'prefix', v_prefix);
END;
$function$;

REVOKE ALL ON FUNCTION public.create_scim_token(uuid, text, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_scim_token(uuid, text, timestamptz) TO authenticated;

-- Revogar e logico: mantem a trilha de "quem revogou quando".
CREATE OR REPLACE FUNCTION public.revoke_scim_token(_token_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_company uuid;
BEGIN
  SELECT company_id INTO v_company FROM public.scim_tokens WHERE id = _token_id;
  IF v_company IS NULL THEN
    RAISE EXCEPTION 'Token SCIM inexistente.' USING ERRCODE = 'no_data_found';
  END IF;
  IF NOT (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), v_company)) THEN
    RAISE EXCEPTION 'Somente o admin da empresa revoga token SCIM.' USING ERRCODE = 'insufficient_privilege';
  END IF;

  UPDATE public.scim_tokens SET revoked_at = now() WHERE id = _token_id AND revoked_at IS NULL;

  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, module, description, severity)
  VALUES (auth.uid(), 'scim_token_revoked', 'scim_token', _token_id::text, 'sso',
          'Token SCIM 2.0 revogado.', 'warning');
END;
$function$;

REVOKE ALL ON FUNCTION public.revoke_scim_token(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.revoke_scim_token(uuid) TO authenticated;

-- Descobre o IdP pelo dominio do e-mail (login federado / "Entrar com SSO").
-- SECURITY DEFINER + anon: precisa rodar antes do login existir. Nao devolve
-- segredo nem dados de usuario, so o necessario para montar o redirect.
CREATE OR REPLACE FUNCTION public.resolve_sso_provider(_email text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_domain text;
  v_row    public.sso_identity_providers;
BEGIN
  v_domain := lower(split_part(coalesce(_email, ''), '@', 2));
  IF v_domain = '' THEN
    RETURN NULL;
  END IF;

  SELECT p.* INTO v_row
  FROM public.sso_provider_domains d
  JOIN public.sso_identity_providers p ON p.id = d.provider_id
  WHERE d.domain = v_domain
    AND p.is_active
  LIMIT 1;

  IF v_row.id IS NULL THEN
    RETURN NULL;
  END IF;

  RETURN jsonb_build_object(
    'provider_id', v_row.id,
    'name', v_row.name,
    'protocol', v_row.protocol,
    'company_id', v_row.company_id,
    'issuer_url', v_row.issuer_url,
    'client_id', v_row.client_id,
    'scopes', v_row.scopes
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.resolve_sso_provider(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.resolve_sso_provider(text) TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 7. Verificacao.
-- ---------------------------------------------------------------------------

DO $$
DECLARE
  faltando text;
BEGIN
  SELECT string_agg(t, ', ') INTO faltando
  FROM unnest(ARRAY['sso_identity_providers', 'scim_tokens', 'sso_group_role_mappings']) AS t
  WHERE NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = t
  );

  IF faltando IS NOT NULL THEN
    RAISE EXCEPTION 'tabelas ausentes: %', faltando;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'external_id'
  ) THEN
    RAISE EXCEPTION 'profiles.external_id ausente';
  END IF;
END $$;