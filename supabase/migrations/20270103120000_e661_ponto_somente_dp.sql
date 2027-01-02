-- ============================================================
-- E661 - Ponto agora e do Departamento Pessoal (DP): Sentinela vira historico
-- ============================================================
-- Os dois sistemas registravam ponto (Sentinela: time_entries, employee_status,
-- timesheets e attendance_records; DP V3: /ponto). O dono unico passou a ser o
-- DP. Aqui o Sentinela para de aceitar gravacao de ponto pelo app:
--
--   * REVOKE de INSERT/UPDATE/DELETE/TRUNCATE para authenticated e anon nas
--     4 tabelas (leitura continua);
--   * DROP das 12 policies de escrita (admins) e de eventuais policies de
--     escrita de anon/usuario; as de leitura nao sao tocadas;
--   * trigger BEFORE que recusa qualquer gravacao das roles do app, com
--     resposta clara de que o registro de ponto e feito no DP.
--
-- service_role (edge functions) e o dono do banco continuam com acesso:
--   * agent-collector grava `attendance_records` como telemetria de jornada
--     (login/logout do agente); isso e monitoramento, nao registro de ponto;
--   * delete-user-data nao apaga estas tabelas (RETIDAS_POR_LEI).
--
-- Nenhuma linha e apagada. Historico e datas ficam como estao.

DO $migration$
DECLARE
  v_tabela text;
  v_policy record;
BEGIN
  FOREACH v_tabela IN ARRAY ARRAY[
    'time_entries', 'employee_status', 'timesheets', 'attendance_records'
  ]
  LOOP
    EXECUTE format('REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.%I FROM authenticated, anon', v_tabela);

    FOR v_policy IN
      SELECT policyname
      FROM pg_policies
      WHERE schemaname = 'public'
        AND tablename = v_tabela
        AND cmd <> 'SELECT'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', v_policy.policyname, v_tabela);
    END LOOP;
  END LOOP;
END
$migration$;

-- Recusa clara para quem tenta gravar pelo app (authenticated/anon), mesmo que
-- algum GRANT padrao do projeto devolva a escrita depois. service_role e o
-- dono do banco passam (monitoramento do agente).
CREATE OR REPLACE FUNCTION public.ponto_somente_dp()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  -- current_user = role efetivo da instrucao (authenticated/anon no app;
  -- service_role mesmo com SET ROLE nos testes e nas edges).
  IF current_user IN ('authenticated', 'anon') THEN
    RAISE EXCEPTION 'O registro de ponto agora e feito no Departamento Pessoal (DP). O Sentinela mantem apenas o historico, somente leitura.'
      USING ERRCODE = '42501';
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

REVOKE ALL ON FUNCTION public.ponto_somente_dp() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ponto_somente_dp() TO authenticated, anon, service_role;

DO $migration$
DECLARE
  v_tabela text;
BEGIN
  FOREACH v_tabela IN ARRAY ARRAY[
    'time_entries', 'employee_status', 'timesheets', 'attendance_records'
  ]
  LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_trigger t
      JOIN pg_class c ON c.oid = t.tgrelid
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public'
        AND c.relname = v_tabela
        AND t.tgname = 'trg_ponto_somente_dp'
        AND NOT t.tgisinternal
    ) THEN
      EXECUTE format(
        'CREATE TRIGGER trg_ponto_somente_dp BEFORE INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.ponto_somente_dp()',
        v_tabela
      );
    END IF;
    EXECUTE format(
      'COMMENT ON TABLE public.%I IS %L',
      v_tabela,
      'Historico, somente leitura desde a E661: o registro de ponto e feito no Departamento Pessoal (DP). Escrita so por service_role/banco.'
    );
  END LOOP;
END
$migration$;
