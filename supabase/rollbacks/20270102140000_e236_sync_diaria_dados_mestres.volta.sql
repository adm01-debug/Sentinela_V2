-- Desfaz 20270102140000_e236_sync_diaria_dados_mestres.sql
--
-- 1. Remove a coluna `origem_id` de employees (o indice unico cai junto)
--    SOMENTE se ela estiver vazia. Se houver qualquer vinculo gravado com o
--    Departamento Pessoal, a coluna e o indice sao MANTIDOS: apagar apagaria
--    todos os vinculos. O indice unico parcial da execucao unica em
--    `fonte_sync_runs` e removido sempre. Nenhum funcionario e apagado.
-- 2. Os tres jobs de sync foram trocados para rodar uma vez ao dia. A volta
--    NAO mexe nos horarios: voltar para "a cada 6 horas" e mudanca de agenda,
--    nao correcao. Se precisar, o agendamento anterior esta descrito aqui e
--    pode ser reaplicado com cron.alter_job(job_id => ..., schedule => ...):
--      sync-singu-every-6h        =>  '17 */6 * * *'
--      sync-dp-every-6h           =>  '22 */6 * * *'
--      sync-promo-gifts-every-6h  =>  '27 */6 * * *'
DO $volta$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'employees' AND column_name = 'origem_id'
  ) THEN
    LOCK TABLE public.employees IN ACCESS EXCLUSIVE MODE;
    IF EXISTS (SELECT 1 FROM public.employees WHERE origem_id IS NOT NULL) THEN
      RAISE NOTICE 'origem_id tem vinculos gravados: coluna e indice mantidos';
    ELSE
      ALTER TABLE public.employees DROP COLUMN origem_id;
    END IF;
  END IF;
END
$volta$;
DROP INDEX IF EXISTS public.fonte_sync_runs_uma_em_andamento;
