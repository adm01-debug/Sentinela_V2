-- E040 (D13, caminho seguro): o papel de administrador passa a ter UMA grafia
-- no banco, 'admin'.
--
-- Causa: o enum app_role guarda 'admin' e 'Admin' (20251218210000 trouxe os
-- valores de producao). As regras do banco usam 'admin' (364 citacoes contra 3
-- de 'Admin' no retrato de policies) e a funcao has_role compara o valor direto,
-- sem normalizar caixa -- quem foi gravado com 'Admin' nao e reconhecido como
-- administrador. As 3 policies que citam 'Admin' (profiles_select_escopo,
-- rate_limit_alerts_admin_read, sensitive_keywords_admin_write) passam a usar o
-- mesmo predicado das outras.
--
-- Escopo: converte as linhas de user_roles, refaz get_user_permissions e
-- has_permission comparando lower(ur.role::text) com lower(roles.name) e troca a
-- grafia nas 3 policies. NAO mexe em valores do enum app_role (o Postgres nao
-- permite remover sem recriar) nem no que cada papel pode fazer.
--
-- Rollback (anotar antes de aplicar):
--   select * from public.user_roles where role = 'Admin';  -- deve ser 0 depois
--   As linhas convertidas sao: update public.user_roles set role = 'Admin'
--   where id in (<ids anotados>); e recriar as 3 policies e as 2 funcoes com as
--   definicoes antigas (copiadas de
--   20261122020000_fix_tenant_rpcs_and_permission_seed.sql e
--   20261127130000_policies_departments_e_profiles.sql).

-- 1) Estado anterior (fica no log da migration).
DO $$
DECLARE
  v_linhas_antigas bigint;
BEGIN
  SELECT count(*) INTO v_linhas_antigas FROM public.user_roles WHERE role::text = 'Admin';
  RAISE NOTICE 'E040 estado anterior: % linha(s) de user_roles com role = Admin', v_linhas_antigas;
END $$;

-- 2) Converte 'Admin' -> 'admin'. Quem ja tem 'admin' fica com 1 linha so
--    (a UNIQUE (user_id, role) impediria as duas; apaga a antiga antes).
BEGIN;

DELETE FROM public.user_roles ur
 WHERE ur.role::text = 'Admin'
   AND EXISTS (
     SELECT 1 FROM public.user_roles outro
      WHERE outro.user_id = ur.user_id
        AND outro.role::text = 'admin'
   );

UPDATE public.user_roles
   SET role = 'admin'
 WHERE role::text = 'Admin';

COMMIT;

-- 3) get_user_permissions: compara a caixa baixa dos dois lados (roles.name e
--    'Admin'/'User'; user_roles.role gravado em qualquer das grafias).
CREATE OR REPLACE FUNCTION public.get_user_permissions(_user_id uuid)
RETURNS text[]
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT COALESCE(array_agg(DISTINCT p.name), ARRAY[]::text[])
  FROM public.user_roles ur
  JOIN public.roles r ON lower(r.name) = lower(ur.role::text)
  JOIN public.role_permissions rp ON rp.role_id = r.id
  JOIN public.permissions p ON p.id = rp.permission_id
  WHERE ur.user_id = _user_id;
$function$;

-- 4) has_permission: mesma normalizacao (a correcao de 20261122 baixava so
--    roles.name; linha gravada 'Admin' continuava sem casar).
CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _permission text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON lower(r.name) = lower(ur.role::text)
    JOIN public.role_permissions rp ON rp.role_id = r.id
    JOIN public.permissions p ON p.id = rp.permission_id
    WHERE ur.user_id = _user_id
      AND p.name = _permission
  ) OR public.has_role(_user_id, 'admin');
$function$;

REVOKE EXECUTE ON FUNCTION public.get_user_permissions(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.has_permission(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_user_permissions(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_permission(uuid, text) TO authenticated, service_role;

-- 5) As 3 policies que citam 'Admin' passam a usar has_role, o mesmo predicado
--    do resto do banco (sem lista de grafias para manter).
DROP POLICY IF EXISTS "profiles_select_escopo" ON public.profiles;
CREATE POLICY "profiles_select_escopo"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id
    OR (
      public.has_role(auth.uid(), 'admin')
      AND public.get_user_company_id(id) IS NOT NULL
      AND public.get_user_company_id(id) = public.get_user_company_id(auth.uid())
    )
  );

DROP POLICY IF EXISTS "rate_limit_alerts_admin_read" ON public.rate_limit_alerts;
CREATE POLICY "rate_limit_alerts_admin_read" ON public.rate_limit_alerts
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "sensitive_keywords_admin_write" ON public.sensitive_keywords;
CREATE POLICY "sensitive_keywords_admin_write" ON public.sensitive_keywords
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
