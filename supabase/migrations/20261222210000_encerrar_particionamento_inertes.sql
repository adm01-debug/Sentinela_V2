-- ============================================================
-- Encerra o particionamento inerte (decisão do dono, 22/12/2026)
--
-- Medição em produção (docs/pendencias/2026-12-21-particionamento-medicao.md):
--   4 tabelas pai, 76 partições mensais (2025-12 a 2027-07), 4 views de união,
--   98 policies e 1 função — 0 linha inserida em qualquer partição
--   (pg_stat_user_tables: n_tup_ins = 0).
--   Nenhum código de src/ ou supabase/functions lê as views `all_*` nem
--   escreve nas tabelas `_partitioned`; nenhum job do pg_cron chama
--   create_monthly_partition().
--
-- A escrita e a leitura continuam nas tabelas originais (click_logs,
-- keystroke_logs, mobile_activity_logs, productivity_logs). O desenho
-- completo permanece no histórico do git, pronto para ser refeito quando
-- houver volume que justifique particionar.
--
-- Reversível sem perda: nada aqui contém dado. Idempotente.
-- ============================================================

BEGIN;

-- 1. Views de união (dependem dos pais, caem primeiro)
DROP VIEW IF EXISTS public.all_click_logs;
DROP VIEW IF EXISTS public.all_keystroke_logs;
DROP VIEW IF EXISTS public.all_productivity_logs;
DROP VIEW IF EXISTS public.all_mobile_activity_logs;

-- 2. Construtor de partições
DROP FUNCTION IF EXISTS public.create_monthly_partition(text, date);

-- 3. Tabelas pai (CASCADE remove as 76 partições; policies e grants caem junto)
DROP TABLE IF EXISTS public.click_logs_partitioned CASCADE;
DROP TABLE IF EXISTS public.keystroke_logs_partitioned CASCADE;
DROP TABLE IF EXISTS public.mobile_activity_logs_partitioned CASCADE;
DROP TABLE IF EXISTS public.productivity_logs_partitioned CASCADE;

COMMIT;