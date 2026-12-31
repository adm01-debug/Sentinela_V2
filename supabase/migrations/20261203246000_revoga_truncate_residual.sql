-- ---------------------------------------------------------------------------
-- Reaplica a revogacao de TRUNCATE depois que tabelas legadas voltaram ao
-- padrao do Supabase.
--
-- A migration 20261203245000 revogou TRUNCATE de anon/authenticated em todo o
-- schema public e ajustou ALTER DEFAULT PRIVILEGES. Depois disso, sete tabelas
-- (`activities`, `all_click_logs`, `all_keystroke_logs`,
-- `all_mobile_activity_logs`, `all_productivity_logs`, `slack_webhook_mttr`,
-- `violations`) reapareceram com `arwdDxtm` completo para anon/authenticated.
-- Nenhuma migration do repositorio cria essas tabelas: elas sao legadas, criadas
-- fora do versionamento, e foram recriadas depois da primeira revogacao.
--
-- Esta migration e idempotente e serve de rede de seguranca: varre o schema,
-- revoga TRUNCATE/REFERENCES/TRIGGER das roles de API e falha se sobrar
-- qualquer exposicao. SELECT/INSERT/UPDATE/DELETE e RLS nao sao tocados.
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
      AND c.relkind IN ('r', 'p', 'f')
      AND (has_table_privilege('anon', c.oid, 'TRUNCATE')
        OR has_table_privilege('authenticated', c.oid, 'TRUNCATE')
        OR has_table_privilege('anon', c.oid, 'REFERENCES')
        OR has_table_privilege('authenticated', c.oid, 'REFERENCES')
        OR has_table_privilege('anon', c.oid, 'TRIGGER')
        OR has_table_privilege('authenticated', c.oid, 'TRIGGER'))
  LOOP
    EXECUTE format('REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLE %s FROM anon, authenticated',
                   r.tabela);
    v_revogadas := v_revogadas + 1;
  END LOOP;
  RAISE NOTICE 'tabelas corrigidas: %', v_revogadas;
END $$;

-- Tabelas criadas depois nao herdam o problema, para cada role que cria objetos
-- em public (postgres, supabase_admin e a role de migration do pooler).
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT DISTINCT pg_get_userbyid(c.relowner) AS dono
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p')
  LOOP
    EXECUTE format(
      'ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public '
      'REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLES FROM anon, authenticated',
      r.dono);
  END LOOP;
END $$;

DO $$
DECLARE
  v_anon int;
  v_auth int;
BEGIN
  SELECT count(*) INTO v_anon
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind IN ('r','p')
    AND (has_table_privilege('anon', c.oid, 'TRUNCATE')
      OR has_table_privilege('anon', c.oid, 'REFERENCES')
      OR has_table_privilege('anon', c.oid, 'TRIGGER'));

  SELECT count(*) INTO v_auth
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind IN ('r','p')
    AND (has_table_privilege('authenticated', c.oid, 'TRUNCATE')
      OR has_table_privilege('authenticated', c.oid, 'REFERENCES')
      OR has_table_privilege('authenticated', c.oid, 'TRIGGER'));

  IF v_anon > 0 OR v_auth > 0 THEN
    RAISE EXCEPTION 'TRUNCATE/REFERENCES/TRIGGER ainda exposto: anon=%, authenticated=%', v_anon, v_auth;
  END IF;
END $$;