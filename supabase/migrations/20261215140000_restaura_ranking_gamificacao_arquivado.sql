-- =============================================
-- RESTAURA O RANKING DE GAMIFICACAO ARQUIVADO
-- =============================================
-- `_arquivo_gamification_leaderboard` tem os unicos 7 registros de ranking que
-- o sistema ja produziu (pontos, nivel e badges, atualizados em 2026-08-11) e
-- ficou sem DDL no repo. No lugar dela nunca foi criada uma tabela viva, entao
-- `GamificationPage` (que le `employee_points`, ver
-- `src/hooks/useGamificationPage.ts:37`) mostra o ranking vazio desde entao.
--
-- Esta migration devolve pontos e nivel para o modelo vivo e registra a origem
-- em `points_history`. Nao mexe nos badges: os valores do arquivo (`star`,
-- `trophy`, `flame`...) sao icones, nao `badges.id`, e `badges` esta vazia --
-- inventar nome/descricao ali seria criar modelo novo, nao restaurar.
--
-- Idempotente: ON CONFLICT (employee_id) em `employee_points` e NOT EXISTS em
-- `points_history`, entao reaplicar nao soma pontos duas vezes.

DO $$
DECLARE
  v_pontos int := 0;
  v_hist int := 0;
BEGIN
  IF to_regclass('public._arquivo_gamification_leaderboard') IS NULL THEN
    RAISE NOTICE 'leaderboard arquivado ausente; nada a restaurar';
    RETURN;
  END IF;

  INSERT INTO public.employee_points (employee_id, total_points, level, last_activity_date)
  SELECT l.employee_id, l.points, l.level, l.updated_at::date
  FROM public._arquivo_gamification_leaderboard l
  JOIN public.employees e ON e.id = l.employee_id
  ON CONFLICT (employee_id) DO NOTHING;
  GET DIAGNOSTICS v_pontos = ROW_COUNT;

  INSERT INTO public.points_history (employee_id, points, action_type, description, created_at)
  SELECT l.employee_id,
         l.points,
         'migracao_leaderboard',
         'Pontos restaurados do ranking arquivado, ultima atualizacao em ' || l.updated_at::date,
         l.updated_at
  FROM public._arquivo_gamification_leaderboard l
  JOIN public.employee_points p ON p.employee_id = l.employee_id
  WHERE p.total_points = l.points
    AND NOT EXISTS (
      SELECT 1 FROM public.points_history h
      WHERE h.employee_id = l.employee_id
        AND h.action_type = 'migracao_leaderboard'
    );
  GET DIAGNOSTICS v_hist = ROW_COUNT;

  RAISE NOTICE 'restaurados: % em employee_points, % em points_history', v_pontos, v_hist;
END $$;