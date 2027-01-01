-- Volta da 20270102090000_cron_coaching_diario.sql
-- Desagenda o job diario e remove o segredo que a migration criou no cofre.
-- A edge `coaching-nudge` e os testes em scripts/sql-tests nao sao tocados.
\set ON_ERROR_STOP on

do $cron$
begin
  if exists (select 1 from cron.job where jobname = 'coaching-nudge-daily') then
    perform cron.unschedule('coaching-nudge-daily');
  end if;
end
$cron$;

delete from public.cron_secrets where name = 'coaching-nudge';
