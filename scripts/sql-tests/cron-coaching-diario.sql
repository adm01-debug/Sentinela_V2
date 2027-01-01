-- Agendamento diario do Coaching. O pg_cron nao existe em Postgres descartavel:
-- usa um duble de `cron`, aplica a migration de verdade (duas vezes) e executa o
-- comando agendado contra um `net.http_post` que anota cada pedido.
\set ON_ERROR_STOP on
\set QUIET on

create schema cron;
create table cron.job (jobid serial primary key, jobname text, schedule text, command text);
create function cron.schedule(n text, s text, c text) returns int language sql as
  $$ insert into cron.job (jobname, schedule, command) values (n, s, c) returning jobid $$;
create function cron.unschedule(n text) returns boolean language sql as
  $$ delete from cron.job where jobname = n; select true $$;

create table public.cron_secrets (
  name text primary key,
  secret text not null default replace(gen_random_uuid()::text, '-', '')
);
insert into public.cron_secrets (name, secret) values ('public-apikey', 'chave-publica-de-teste');

create table public.companies (id int primary key, is_active boolean not null);
insert into public.companies values (1, true), (2, false), (3, true);

create table public.pedidos (url text, headers jsonb, body jsonb);
create or replace function net.http_post(url text, headers jsonb, timeout_milliseconds int, body jsonb)
returns bigint language sql as
  $$ insert into public.pedidos values (url, headers, body); select 1::bigint $$;

\i supabase/migrations/20270102090000_cron_coaching_diario.sql
select secret as segredo_antes from public.cron_secrets where name = 'coaching-nudge' \gset
\i supabase/migrations/20270102090000_cron_coaching_diario.sql

select command as comando from cron.job where jobname = 'coaching-nudge-daily' \gset
:comando ;

select set_config('teste.segredo', :'segredo_antes', false) \g /dev/null

do $$
declare v_segredo text;
begin
  select secret into v_segredo from public.cron_secrets where name = 'coaching-nudge';
  assert v_segredo = current_setting('teste.segredo'), 'reaplicar trocou o segredo';
  assert (select count(*) from cron.job) = 1, 'esperava um unico job';
  assert (select position(v_segredo in command) from cron.job) = 0, 'segredo literal no comando';
  assert (select array_agg((body->>'company_id')::int order by 1) from public.pedidos) = array[1, 3],
    'esperava um pedido por empresa ativa';
  assert (select bool_and(headers->>'x-cron-secret' = v_segredo
                          and headers->>'apikey' = 'chave-publica-de-teste') from public.pedidos),
    'pedido sem as credenciais do cofre';
  raise notice 'OK: um pedido por empresa ativa, com segredo do cofre';
end
$$;
