-- Recuperado da PR #614 (commit 3bfd8e65f), que entrou na main so com o documento. Vive aqui, e nao
-- em arquivo novo (20251220141000_particoes_mensais_logs.sql), porque o `db push` sem --include-all recusa versao fora de ordem.
-- Esta migration ja esta registrada em producao e nao roda de novo la: so vale para ambiente novo.

-- Particoes mensais das tabelas *_partitioned que existem em producao e nao
-- tinham DDL nenhum no repo.
--
-- CAUSA: 20251220140944_850f4eef... cria os 4 pais e so as partições do mes
-- corrente + 3 meses, calculadas com CURRENT_DATE. As partições seguintes foram
-- criadas em producao pelo cron create_monthly_partition e ficaram fora do
-- versionamento. Num ambiente novo a partir de 2026-03 as migrations que
-- referenciam as partições (20260306010457, 20260715180708) quebram com
--   ERROR: relation "public.click_logs_partitioned_2026_04" does not exist
--
-- Cobre o intervalo que existe em producao (2025-12 a 2026-12). Idempotente:
-- CREATE TABLE IF NOT EXISTS ... PARTITION OF nao recria o que ja existe.

DO $particoes$
DECLARE
  v_mes DATE := DATE '2025-12-01';
  v_fim DATE := DATE '2027-01-01';
  v_tabela TEXT;
  v_nome TEXT;
BEGIN
  WHILE v_mes < v_fim LOOP
    FOREACH v_tabela IN ARRAY ARRAY[
      'click_logs_partitioned',
      'keystroke_logs_partitioned',
      'mobile_activity_logs_partitioned',
      'productivity_logs_partitioned'
    ] LOOP
      v_nome := v_tabela || '_' || to_char(v_mes, 'YYYY_MM');
      IF to_regclass('public.' || v_nome) IS NULL THEN
        EXECUTE format(
          'CREATE TABLE public.%I PARTITION OF public.%I FOR VALUES FROM (%L) TO (%L)',
          v_nome, v_tabela, v_mes, (v_mes + INTERVAL '1 month')::date
        );
      END IF;
    END LOOP;
    v_mes := (v_mes + INTERVAL '1 month')::date;
  END LOOP;
END $particoes$;

-- ============================================================
-- FIX SECURITY ISSUES: RLS on partitions and SECURITY INVOKER views
-- ============================================================

-- 1. Enable RLS on all partition tables
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN 
    SELECT tablename FROM pg_tables 
    WHERE schemaname = 'public' 
    AND (
      tablename LIKE 'keystroke_logs_partitioned_%'
      OR tablename LIKE 'click_logs_partitioned_%'
      OR tablename LIKE 'productivity_logs_partitioned_%'
      OR tablename LIKE 'mobile_activity_logs_partitioned_%'
    )
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', r.tablename);
  END LOOP;
END;
$$;

-- 2. Drop and recreate views with SECURITY INVOKER (default, no SECURITY DEFINER)
DROP VIEW IF EXISTS public.all_keystroke_logs;
DROP VIEW IF EXISTS public.all_click_logs;
DROP VIEW IF EXISTS public.all_productivity_logs;
DROP VIEW IF EXISTS public.all_mobile_activity_logs;

CREATE VIEW public.all_keystroke_logs 
WITH (security_invoker = true)
AS
SELECT id, employee_name, keystrokes_count, active_time_seconds, idle_time_seconds, 
       app_name, device, recorded_at, created_at
FROM public.keystroke_logs
UNION ALL
SELECT id, employee_name, keystrokes_count, active_time_seconds, idle_time_seconds, 
       app_name, device, recorded_at, created_at
FROM public.keystroke_logs_partitioned;

CREATE VIEW public.all_click_logs 
WITH (security_invoker = true)
AS
SELECT id, employee_name, click_type, x_position, y_position, target_element,
       url, window_title, app_name, device, recorded_at, created_at
FROM public.click_logs
UNION ALL
SELECT id, employee_name, click_type, x_position, y_position, target_element,
       url, window_title, app_name, device, recorded_at, created_at
FROM public.click_logs_partitioned;

CREATE VIEW public.all_productivity_logs 
WITH (security_invoker = true)
AS
SELECT id, employee_name, productive_time_seconds, unproductive_time_seconds, 
       neutral_time_seconds, apps_used, device, recorded_date, created_at
FROM public.productivity_logs
UNION ALL
SELECT id, employee_name, productive_time_seconds, unproductive_time_seconds, 
       neutral_time_seconds, apps_used, device, recorded_date, created_at
FROM public.productivity_logs_partitioned;

CREATE VIEW public.all_mobile_activity_logs 
WITH (security_invoker = true)
AS
SELECT id, employee_name, activity_type, app_name, duration_seconds,
       latitude, longitude, device_id, metadata, recorded_at, created_at
FROM public.mobile_activity_logs
UNION ALL
SELECT id, employee_name, activity_type, app_name, duration_seconds,
       latitude, longitude, device_id, metadata, recorded_at, created_at
FROM public.mobile_activity_logs_partitioned;