-- ---------------------------------------------------------------------------
-- Corrige public.sso_provider_domains, criada em 20261203220000 sem RLS.
--
-- A migration original concedeu SELECT a authenticated mas nunca executou
-- ENABLE ROW LEVEL SECURITY nem criou policy. Com o GRANT no lugar e RLS
-- desligado, qualquer usuario autenticado lia os dominios de TODAS as
-- empresas -- mapa do tenant inteiro. O acesso legitimo nao depende de RLS
-- aqui: resolve_sso_provider e SECURITY DEFINER (executa como owner) e o
-- painel le por service_role. Portanto habilitar RLS e fail-safe.
-- ---------------------------------------------------------------------------

ALTER TABLE public.sso_provider_domains ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins view company SSO domains" ON public.sso_provider_domains;
CREATE POLICY "Admins view company SSO domains"
  ON public.sso_provider_domains
  FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id));

-- Escrita so acontece pelo sync trigger e pela RPC, ambos sob o owner.
REVOKE INSERT, UPDATE, DELETE ON public.sso_provider_domains FROM authenticated;
GRANT ALL ON public.sso_provider_domains TO service_role;

COMMENT ON TABLE public.sso_provider_domains IS
  'Dominios de e-mail por IdP. RLS habilitada; leitura so pelo admin da propria empresa.';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'sso_provider_domains'
  ) THEN
    RAISE EXCEPTION 'sso_provider_domains sem policy';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_class
    WHERE oid = 'public.sso_provider_domains'::regclass AND relrowsecurity
  ) THEN
    RAISE EXCEPTION 'sso_provider_domains sem RLS';
  END IF;
END $$;