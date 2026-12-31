-- =============================================
-- ANON SEM ESCRITA NAS TABELAS DE TELEMETRIA E CONFIG
-- =============================================
-- `anon` (qualquer requisicao com a chave publica do projeto, sem login) tinha
-- INSERT/UPDATE/DELETE/TRUNCATE em 60 tabelas e views publicas: as tabelas
-- particionadas de keystroke/click/productivity/mobile_activity, as views
-- all_*_logs, rate_limit_buckets, sso_*, scim_tokens, evidence_exports, etc.
--
-- Hoje o RLS segura (nenhuma dessas tabelas tem policy concedendo anon), mas o
-- grant e a segunda barreira: uma policy criada sem clausula `TO` volta a abrir
-- a escrita. Medido no banco: `pg_policies` so tem anon em
-- password_reset_requests e policy_acknowledgments, e essas duas ficam de fora
-- do revoke de proposito.
--
-- Leitura de `anon` nao muda: o front anonimo continua lendo o que as policies
-- de SELECT permitem.

DO $$
DECLARE
  v_item record;
  v_preservar text[] := ARRAY['password_reset_requests', 'policy_acknowledgments'];
BEGIN
  FOR v_item IN
    SELECT c.relname
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relkind IN ('r', 'p', 'v', 'm')
      AND c.relname <> ALL (v_preservar)
      AND has_table_privilege('anon', c.oid, 'INSERT, UPDATE, DELETE, TRUNCATE')
  LOOP
    EXECUTE format('REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.%I FROM anon', v_item.relname);
  END LOOP;
END $$;

-- Particoes criadas depois desta migration herdam o grant do DEFAULT PRIVILEGES
-- de `postgres`. O cron `create_monthly_partition` cria as particoes como
-- `postgres`, entao o default privilege tambem precisa perder a escrita de anon,
-- senao `*_partitioned_2027_xx` volta aberta no mes seguinte.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLES FROM anon;
-- =============================================
-- DEVOLVE A ESCRITA QUE O ANON PRECISA DE VERDADE
-- =============================================
-- Duas telas publicas gravam sem login, e as policies existem para isso, mas o
-- GRANT nunca foi dado -- medido: INSERT como `anon` dava
-- "permission denied for table password_reset_requests". O RLS autoriza, o grant
-- barra antes. Sao as duas unicas policies do banco com `anon` no role.
GRANT INSERT ON public.password_reset_requests TO anon;
GRANT INSERT ON public.policy_acknowledgments TO anon;