-- Desfaz 20270102140000_e236_sync_diaria_dados_mestres.sql
--
-- 1. Tira a chave `origem_id` de employees (o indice unico cai junto) e o
--    indice unico parcial da execucao unica em `fonte_sync_runs`.
--    Nenhum dado e apagado: os vinculos `employees.origem_id` apenas deixam de
--    existir e o um funcionario cadastrado a mao nao e tocado.
-- 2. Os tres jobs de sync foram trocados para rodar uma vez ao dia. A volta
--    NAO mexe nos horarios: voltar para "a cada 6 horas" e mudanca de agenda,
--    nao correcao. Se precisar, o agendamento anterior esta descrito aqui e
--    pode ser reaplicado com cron.alter_job(job_id => ..., schedule => ...):
--      sync-singu-every-6h        =>  '17 */6 * * *'
--      sync-dp-every-6h           =>  '22 */6 * * *'
--      sync-promo-gifts-every-6h  =>  '27 */6 * * *'
ALTER TABLE public.employees DROP COLUMN IF EXISTS origem_id;
DROP INDEX IF EXISTS public.fonte_sync_runs_uma_em_andamento;
