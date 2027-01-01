-- E236: sincronizacao diaria dos dados mestres.
-- O pg_cron nao existe no Postgres descartavel: usa duble de `cron`, aplica a
-- migration verdadeira duas vezes, executa os comandos agendados contra um
-- `net.http_post` que anota o pedido e desfaz com a volta verdadeira.
\set ON_ERROR_STOP on
\set QUIET on

create schema cron;
create table cron.job (jobid serial primary key, jobname text, schedule text, command text);
create function cron.schedule(n text, s text, c text) returns int language sql as
  $$ insert into cron.job (jobname, schedule, command) values (n, s, c) returning jobid $$;
create function cron.unschedule(n text) returns boolean language sql as
  $$ delete from cron.job where jobname = n; select true $$;
create function cron.alter_job(job_id bigint, schedule text default null, command text default null,
  username text default null, database text default null, enabled boolean default null)
returns void language sql as
  $$ update cron.job set schedule = coalesce(alter_job.schedule, cron.job.schedule),
       command = coalesce(alter_job.command, cron.job.command) where jobid = alter_job.job_id $$;

create table public.cron_secrets (
  name text primary key,
  secret text not null default replace(gen_random_uuid()::text, '-', '')
);
insert into public.cron_secrets (name, secret) values
  ('public-apikey', 'chave-publica-de-teste'),
  ('sync-fonte-externa', 'segredo-sync-de-teste');

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status text not null default 'active'
);

create table public.pedidos (url text, headers jsonb, timeout int, body jsonb);
create or replace function net.http_post(url text, headers jsonb, timeout_milliseconds int, body jsonb)
returns bigint language sql as
  $$ insert into public.pedidos values (url, headers, timeout_milliseconds, body); select 1::bigint $$;

-- 1a aplicacao e 2a (reaplicacao) da migration verdadeira
\i supabase/migrations/20270102140000_e236_sync_diaria_dados_mestres.sql
\i supabase/migrations/20270102140000_e236_sync_diaria_dados_mestres.sql

do $$
declare
  v_antes int;
begin
  -- employees ganhou origem_id (uuid) com indice unico total
  assert (select data_type from information_schema.columns
           where table_schema = 'public' and table_name = 'employees' and column_name = 'origem_id') = 'uuid',
    'employees.origem_id nao existe ou nao e uuid';
  assert exists (select 1 from pg_indexes
                  where schemaname = 'public' and tablename = 'employees'
                    and indexname = 'employees_origem_id_uk' and indexdef like 'CREATE UNIQUE INDEX%'),
    'indice unico employees_origem_id_uk ausente';
  -- funcionario cadastrado a mao (NULL) nao colide; o mesmo id do DP nao repete
  insert into public.employees (name) values ('Cadastro Manual A'), ('Cadastro Manual B');
  insert into public.employees (name, origem_id) values ('DP A', '11111111-1111-1111-1111-111111111111');
  begin
    insert into public.employees (name, origem_id) values ('DP A clone', '11111111-1111-1111-1111-111111111111');
    raise exception 'indice unico nao recusou origem_id repetido';
  exception when unique_violation then null;
  end;

  -- 3 jobs, diarios, corpo com a fonte, leitura do cofre
  assert (select count(*) from cron.job) = 3, 'esperava 3 jobs';
  assert (select array_agg(jobname || '=' || schedule order by jobname) from cron.job) =
    array['sync-dp-every-6h=22 8 * * *', 'sync-promo-gifts-every-6h=27 8 * * *', 'sync-singu-every-6h=17 8 * * *'],
    'horarios diarios errados';
  assert (select count(*) from cron.job where position('"fonte"' in command) > 0) = 3, 'job sem fonte no corpo';
  assert (select count(*) from cron.job
           where position('x-cron-secret' in command) > 0 and position('cron_secrets' in command) = 0) = 0,
    'segredo literal no comando';
  assert (select count(*) from cron.job where position('sb_' in command) > 0 and position('secret_' in command) > 0) = 0,
    'chave secreta literal no comando';

  -- executa os tres comandos agendados como o pg_cron faria
  for v_antes in select jobid from cron.job loop
    declare v_cmd text;
    begin
      select command into v_cmd from cron.job where jobid = v_antes;
      execute v_cmd;
    exception when others then
      raise exception 'comando do job % falhou: %', v_antes, sqlerrm;
    end;
  end loop;

  assert (select array_agg(body->>'fonte' order by body->>'fonte') from public.pedidos) =
    array['departamento_pessoal', 'promo_gifts', 'singu'], 'fonte do corpo do pedido errada';
  assert (select bool_and(url = 'https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/sync-fonte-externa') from public.pedidos),
    'url do pedido errada';
  assert (select bool_and(headers->>'x-cron-secret' = 'segredo-sync-de-teste'
                          and headers->>'apikey' = 'chave-publica-de-teste'
                          and headers->>'Content-Type' = 'application/json'
                          and timeout = 180000) from public.pedidos),
    'credenciais do cofre erradas no pedido';
  assert (select count(distinct headers->>'x-cron-secret') from public.pedidos) = 1 and
         (select count(*) from public.cron_secrets where secret = 'segredo-sync-de-teste') = 1,
    'segredo do cofre mudou na reaplicacao';
end
$$;

-- 3. volta: remove a coluna/indice e devolve os jobs a cada 6 horas
\i supabase/rollbacks/20270102140000_e236_sync_diaria_dados_mestres.volta.sql

do $$
begin
  assert not exists (select 1 from information_schema.columns
                      where table_schema = 'public' and table_name = 'employees' and column_name = 'origem_id'),
    'volta deixou employees.origem_id';
  assert not exists (select 1 from pg_indexes
                      where schemaname = 'public' and tablename = 'employees' and indexname = 'employees_origem_id_uk'),
    'volta deixou o indice';
  assert (select count(*) from public.employees) = 3, 'volta apagou funcionarios';
  -- a volta nao mexe na agenda: os jobs diarios continuam agendados
  assert (select count(*) from cron.job) = 3
     and (select count(*) from cron.job where schedule in ('17 8 * * *', '22 8 * * *', '27 8 * * *')) = 3,
    'volta nao deveria mexer na agenda';
  raise notice 'OK: E236 diaria, idempotente, com volta';
end
$$;
