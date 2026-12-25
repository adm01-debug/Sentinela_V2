-- TAREFA do coordenador (mural de 15/12 11:55): limpezas automaticas que apagam
-- dado saem da agenda. O Sentinela esta no quadro
-- ~/projetos/_docs/ECOSSISTEMA-COORDENACAO/SEGURANCA/LIMPEZAS-AUTOMATICAS.md
-- (secao B, "Armadas, mas ainda sem dado para apagar"):
--
--   data-retention-enforcer-daily (03:40 UTC) -> aplica data_retention_policies
--     e apaga screen_captures, keystroke_logs, activities e security_violations
--     vencidas;
--   expire-recordings-hourly (5,35 * * * *) -> encerra recording_sessions
--     vencidas (7 dias), apaga recording_chunks e o objeto no storage, e
--     expurga file_transfers (90 dias).
--
-- Regra do dono: guardar para sempre; no maximo soft delete. As FUNCOES ficam
-- (nenhuma foi apagada): so saem da agenda. Para religar, basta cron.schedule
-- de novo com o mesmo comando.
--
-- O alvo e o endpoint que o comando chama, nao o jobname: um job com nome
-- parecido apontando para outra funcao fica intocado, e um job com outro nome
-- chamando a funcao alvo tambem sai. Reaplicar nao falha (idempotente).
DO $limpeza$
DECLARE
  v_job  record;
  v_saiu integer := 0;
BEGIN
  FOR v_job IN
    SELECT j.jobid, j.jobname
      FROM cron.job j
     WHERE j.command ~ '/functions/v1/(expire-recordings|data-retention-enforcer)([^a-z0-9-]|$)'
     ORDER BY j.jobid
  LOOP
    PERFORM cron.unschedule(v_job.jobid);
    v_saiu := v_saiu + 1;
    RAISE NOTICE 'limpezas automaticas: job % (%) saiu da agenda', v_job.jobname, v_job.jobid;
  END LOOP;

  IF v_saiu = 0 THEN
    RAISE NOTICE 'limpezas automaticas: nenhum job alvo na agenda (ja removidos)';
  END IF;
END
$limpeza$
