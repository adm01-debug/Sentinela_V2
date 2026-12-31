-- Remove 2 funcoes Postgres sem nenhum chamador em todo o repositorio
-- (grep exaustivo em src/, supabase/functions/, desktop-agent/ e nas
-- proprias migrations como trigger ou RPC): ambas sao residuo morto de
-- versoes anteriores, superadas por outras funcoes ja em uso.

-- check_permission(uuid, text, text): criada em 20251219180000_granular_roles.sql,
-- substituida por get_user_permissions(uuid) (20261122020000_fix_tenant_rpcs_and_permission_seed.sql),
-- que e a funcao realmente chamada pelo front e corrigida com RLS ativo.
DROP FUNCTION IF EXISTS public.check_permission(UUID, TEXT, TEXT);

-- fn_espelhar_empresa(...): criada em 20261207020000_sincronizacao_fontes_externas.sql;
-- o proprio supabase/functions/sync-fonte-externa/index.ts comenta, em tempo
-- passado, que a primeira versao "chamava a RPC fn_espelhar_empresa" - a versao
-- atual do edge nao chama mais essa funcao, e nenhum outro lugar do repo chama.
DROP FUNCTION IF EXISTS public.fn_espelhar_empresa(UUID, TEXT, TEXT[], JSONB, TIMESTAMPTZ);
