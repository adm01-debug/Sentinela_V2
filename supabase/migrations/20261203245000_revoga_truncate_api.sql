-- ---------------------------------------------------------------------------
-- Revoga TRUNCATE de anon e authenticated nas tabelas de public.
--
-- RLS NAO cobre TRUNCATE: truncar esvazia a tabela independente de policy.
-- Hoje anon (nao autenticado) e authenticated possuem TRUNCATE em praticamente
-- todo o schema public, entao qualquer requisicao anonima com a anon key
-- consegue esvaziar tabelas inteiras -- destruicao de dados em massa sem
-- precisar de login.
--
-- O Supabase nao deveria conceder TRUNCATE as roles de API; as migrations que
-- fazem isso certo (compliance_*, departamentos, entity_versions) revogam
-- explicitamente. Aqui a correcao varre o schema e revoga o que foi concedido
-- fora do padrao, sem tocar em SELECT/INSERT/UPDATE/DELETE (as policies ja
-- governam esses) nem em RLS.
--
-- Escrita de aplicacao continua intacta: service_role mantem TRUNCATE, e
-- nenhum fluxo da aplicacao trunca tabelas por role de usuario.
-- ---------------------------------------------------------------------------

DO $$
DECLARE
  r record;
  v_revogadas int := 0;
BEGIN
  FOR r IN
    SELECT c.oid::regclass AS tabela
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relkind IN ('r', 'p')
      AND (has_table_privilege('anon', c.oid, 'TRUNCATE')
        OR has_table_privilege('authenticated', c.oid, 'TRUNCATE'))
  LOOP
    EXECUTE format('REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLE %s FROM anon, authenticated',
                   r.tabela);
    v_revogadas := v_revogadas + 1;
  END LOOP;
  RAISE NOTICE 'tabelas corrigidas: %', v_revogadas;
END $$;

-- Garante que tabelas criadas depois nao herdem o problema.
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLES FROM authenticated;

DO $$
DECLARE
  v_anon int;
  v_auth int;
BEGIN
  SELECT count(*) INTO v_anon
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind IN ('r','p')
    AND has_table_privilege('anon', c.oid, 'TRUNCATE');

  SELECT count(*) INTO v_auth
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind IN ('r','p')
    AND has_table_privilege('authenticated', c.oid, 'TRUNCATE');

  IF v_anon > 0 OR v_auth > 0 THEN
    RAISE EXCEPTION 'TRUNCATE ainda exposto: anon=%, authenticated=%', v_anon, v_auth;
  END IF;
END $$;