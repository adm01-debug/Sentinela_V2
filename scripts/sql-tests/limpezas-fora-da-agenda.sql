-- Tira da agenda as rotinas de limpeza automatica do Sentinela (TAREFA do
-- coordenador, mural 15/12 11:55; quadro LIMPEZAS-AUTOMATICAS.md, secao B).
--
-- O pg_cron nao existe em Postgres descartavel, entao o teste cria um dublê
-- fiel do schema `cron` (job + unschedule por jobid e por jobname + schedule)
-- e semeia a agenda com os jobs reais de producao (medidos em 21/12/2026).
-- Depois aplica a migration de verdade e confere o comportamento:
--   * saem SO os dois jobs que chamam expire-recordings e data-retention-enforcer;
--   * os outros 10 jobs da agenda ficam intocados;
--   * job com nome parecido apontando para outra funcao fica;
--   * job com outro nome chamando a funcao alvo sai (o alvo e o endpoint);
--   * reaplicar nao falha nem mexe em mais ninguem.
\set ON_ERROR_STOP on
\set QUIET on

create schema cron;

create table cron.job (
  jobid bigint primary key,
  schedule text not null,
  command text not null,
  nodename text not null default 'localhost',
  nodeport integer not null default 5432,
  database text not null default current_database(),
  username text not null default current_user,
  active boolean not null default true,
  jobname text
);

create function cron.unschedule(p_jobid bigint) returns boolean
language plpgsql as $$
declare v_n integer;
begin
  delete from cron.job where jobid = p_jobid;
  get diagnostics v_n = row_count;
  return v_n > 0;
end $$;

create function cron.unschedule(p_jobname text) returns boolean
language plpgsql as $$
declare v_n integer;
begin
  delete from cron.job where jobname = p_jobname;
  get diagnostics v_n = row_count;
  return v_n > 0;
end $$;

create function cron.schedule(p_jobname text, p_schedule text, p_command text) returns bigint
language plpgsql as $$
declare v_id bigint;
begin
  select coalesce(max(jobid), 0) + 1 into v_id from cron.job;
  insert into cron.job (jobid, jobname, schedule, command) values (v_id, p_jobname, p_schedule, p_command);
  return v_id;
end $$;

-- Agenda real de producao (cron.job, 21/12/2026): ids, nomes e endpoints.
insert into cron.job (jobid, jobname, schedule, command) values
  (1,  'cleanup-edge-function-logs-daily', '0 3 * * *',    $c$SELECT public.cleanup_old_edge_function_logs();$c$),
  (31, 'cleanup-slack-dlq-daily',          '10 3 * * *',   $c$SELECT public.cleanup_slack_dlq_old_items();$c$),
  (32, 'escalate-dispute-sla-every-15min', '*/15 * * * *', $c$select net.http_post(url:='https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/escalate-dispute-sla', headers:=jsonb_build_object('Content-Type','application/json','apikey',(select secret from public.cron_secrets where name='public-apikey'),'x-cron-secret',(select secret from public.cron_secrets where name='escalate-dispute-sla')), timeout_milliseconds:=30000, body:='{"trigger":"cron"}'::jsonb);$c$),
  (33, 'expire-recordings-hourly',         '5,35 * * * *', $c$SELECT net.http_post(url:='https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/expire-recordings',headers:=jsonb_build_object('x-cron-secret',(select secret from public.cron_secrets where name='expire-recordings'),'Content-Type','application/json','apikey',(select secret from public.cron_secrets where name='public-apikey')),timeout_milliseconds:=30000, body:=jsonb_build_object('time',now()));$c$),
  (34, 'slack-mttr-monitor-hourly',        '20 * * * *',   $c$SELECT net.http_post(url:='https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/slack-mttr-monitor');$c$),
  (35, 'slack-weekly-digest-monday',       '0 9 * * 1',    $c$SELECT net.http_post(url:='https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/slack-weekly-digest');$c$),
  (36, 'behavioral-baseline-builder-daily', '12 4 * * *',  $c$select net.http_post(url:='https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/behavioral-baseline-builder');$c$),
  (37, 'siem-forwarder-every-5min',        '2-59/5 * * * *', $c$select net.http_post(url:='https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/siem-forwarder');$c$),
  (38, 'data-retention-enforcer-daily',    '40 3 * * *',   $c$select net.http_post(url:='https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/data-retention-enforcer', headers:=jsonb_build_object('Content-Type','application/json','apikey',(select secret from public.cron_secrets where name='public-apikey'),'x-cron-secret',(select secret from public.cron_secrets where name='data-retention-enforcer')), timeout_milliseconds:=120000, body:='{"trigger":"cron"}'::jsonb);$c$),
  (43, 'sync-singu-every-6h',              '17 */6 * * *', $c$select net.http_post(url:='https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/sync-fonte-externa', body:='{"fonte":"singu"}'::jsonb);$c$),
  (44, 'sync-dp-every-6h',                 '22 */6 * * *', $c$select net.http_post(url:='https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/sync-fonte-externa', body:='{"fonte":"departamento_pessoal"}'::jsonb);$c$),
  (45, 'sync-promo-gifts-every-6h',        '27 */6 * * *', $c$select net.http_post(url:='https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/sync-fonte-externa', body:='{"fonte":"promo_gifts"}'::jsonb);$c$);

-- ANTES: a agenda tem os dois alvos e mais 10 jobs.
do $t$
declare v_n integer;
begin
  select count(*) into v_n from cron.job
   where command ~ '/functions/v1/(expire-recordings|data-retention-enforcer)';
  assert v_n = 2, format('a fixture deveria ter 2 jobs alvo, tem %s', v_n);
  select count(*) into v_n from cron.job;
  assert v_n = 12, format('a agenda de producao tem 12 jobs, a fixture tem %s', v_n);
  raise notice 'ok   ANTES: 2 jobs de retencao na agenda e 10 outros jobs';
end
$t$;

-- DEPOIS: a migration que esta em teste.
\ir ../../supabase/migrations/20261221120000_limpezas_automaticas_fora_da_agenda.sql

do $t$
declare v_n integer;
begin
  -- 1. Saem os dois jobs que chamam as funcoes de retencao, seja qual for o nome.
  select count(*) into v_n from cron.job where jobid in (33, 38);
  assert v_n = 0, format('os jobs 33 e 38 deveriam ter saido da agenda, sobraram %s', v_n);
  select count(*) into v_n from cron.job
   where command ~ '/functions/v1/(expire-recordings|data-retention-enforcer)([^a-z0-9-]|$)';
  assert v_n = 0, format('nenhum job pode chamar as rotinas de retencao, sobraram %s', v_n);
  raise notice 'ok   DEPOIS: expire-recordings-hourly e data-retention-enforcer-daily sairam da agenda';

  -- 2. Os outros 10 jobs ficam, com id, nome, agenda e comando intactos.
  select count(*) into v_n from cron.job;
  assert v_n = 10, format('a agenda deveria manter 10 jobs, tem %s', v_n);
  select count(*) into v_n from cron.job where jobid in (1, 31, 32, 34, 35, 36, 37, 43, 44, 45);
  assert v_n = 10, format('os 10 jobs que nao sao alvo deveriam estar todos la, achei %s', v_n);
  select count(*) into v_n from cron.job
   where jobid = 44 and jobname = 'sync-dp-every-6h' and schedule = '22 */6 * * *'
     and command like '%/functions/v1/sync-fonte-externa%';
  assert v_n = 1, 'o job sync-dp-every-6h deveria ficar exatamente igual';
  raise notice 'ok   DEPOIS: os outros 10 jobs da agenda ficaram intactos';

  -- 3. Job com nome parecido apontando para outra funcao: fica.
  insert into cron.job (jobid, jobname, schedule, command) values
    (90, 'data-retention-enforcer-daily', '40 3 * * *',
     $c$select net.http_post(url:='https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/data-retention-enforcer-relatorio');$c$),
    (91, 'rotina-renomeada', '0 5 * * *',
     $c$select net.http_post(url:='https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/expire-recordings', headers:='{}'::jsonb);$c$);
end
$t$;

-- Reaplicar a migration: o job 91 sai (endpoint alvo, nome diferente), o 90
-- fica (nome igual, endpoint diferente) e nada mais muda.
\ir ../../supabase/migrations/20261221120000_limpezas_automaticas_fora_da_agenda.sql

do $t$
declare v_n integer;
begin
  select count(*) into v_n from cron.job where jobid = 91;
  assert v_n = 0, 'job com outro nome chamando expire-recordings deveria ter saido';
  select count(*) into v_n from cron.job where jobid = 90;
  assert v_n = 1, 'job com nome parecido apontando para outra funcao nao pode ter saido';
  select count(*) into v_n from cron.job;
  assert v_n = 11, format('a agenda deveria ter 11 jobs (10 + o preservado), tem %s', v_n);
  delete from cron.job where jobid = 90;
  raise notice 'ok   DEPOIS: o alvo e o endpoint, nao o nome do job';
end
$t$;

-- Reaplicar sem nenhum alvo na agenda: nao falha e nao mexe em ninguem.
\ir ../../supabase/migrations/20261221120000_limpezas_automaticas_fora_da_agenda.sql

do $t$
declare v_n integer;
begin
  select count(*) into v_n from cron.job;
  assert v_n = 10, format('sem alvo, a agenda deveria continuar com 10 jobs, tem %s', v_n);
  select count(*) into v_n from cron.job where jobid in (1, 31, 32, 34, 35, 36, 37, 43, 44, 45);
  assert v_n = 10, format('reaplicar nao pode derrubar job que nao e alvo, restaram %s', v_n);
  raise notice 'ok   DEPOIS: reaplicar sem alvo nao falha nem mexe em ninguem';

  raise notice '%', 'TODOS OS CASOS PASSARAM';
end
$t$;