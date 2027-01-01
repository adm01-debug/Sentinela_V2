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

-- Ledger real resumido: colunas e constraints que o indice parcial referencia.
create table public.fonte_sync_runs (
  id uuid primary key default gen_random_uuid(),
  fonte text not null check (fonte in ('singu', 'departamento_pessoal', 'promo_gifts')),
  entidade text not null,
  iniciado_em timestamptz not null default now(),
  finalizado_em timestamptz,
  status text not null default 'em_andamento'
    check (status in ('em_andamento', 'sucesso', 'parcial', 'falha'))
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

  -- execucao unica por fonte: um `em_andamento` por fonte; outro status convive
  assert exists (select 1 from pg_indexes
                  where schemaname = 'public' and indexname = 'fonte_sync_runs_uma_em_andamento'
                    and indexdef like '%UNIQUE INDEX%' and indexdef like '%WHERE%em_andamento%'),
    'indice unico parcial da execucao unica ausente';
  insert into public.fonte_sync_runs (fonte, entidade, status) values ('singu', 'execucao', 'em_andamento');
  begin
    insert into public.fonte_sync_runs (fonte, entidade, status) values ('singu', 'execucao', 'em_andamento');
    raise exception 'indice parcial nao recusou segunda execucao em andamento da mesma fonte';
  exception when unique_violation then null;
  end;
  insert into public.fonte_sync_runs (fonte, entidade, status) values ('departamento_pessoal', 'execucao', 'em_andamento');
  insert into public.fonte_sync_runs (fonte, entidade, status) values ('singu', 'execucao', 'sucesso');
  insert into public.fonte_sync_runs (fonte, entidade, status) values ('singu', 'execucao', 'falha');
  assert (select count(*) from public.fonte_sync_runs where status = 'em_andamento') = 2,
    'indice parcial nao deixou os em andamento por fonte';
  assert (select count(*) from public.fonte_sync_runs where fonte = 'singu' and status <> 'em_andamento') = 2,
    'indice parcial bloqueou runs finalizados';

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

-- 3. volta com vinculos gravados: a coluna origem_id e o indice unico sao
--    MANTIDOS, os vinculos sobrevivem e o indice da execucao unica some.
\i supabase/rollbacks/20270102140000_e236_sync_diaria_dados_mestres.volta.sql

do $$
begin
  assert exists (select 1 from information_schema.columns
                  where table_schema = 'public' and table_name = 'employees' and column_name = 'origem_id'),
    'volta apagou employees.origem_id com vinculos gravados';
  assert exists (select 1 from pg_indexes
                  where schemaname = 'public' and tablename = 'employees' and indexname = 'employees_origem_id_uk'),
    'volta apagou o indice unico de origem_id com vinculos gravados';
  assert (select count(*) from public.employees where origem_id is not null) = 1
     and (select origem_id::text from public.employees where name = 'DP A') = '11111111-1111-1111-1111-111111111111',
    'volta perdeu vinculos de origem_id';
  assert (select count(*) from public.employees) = 3, 'volta apagou funcionarios';
  assert not exists (select 1 from pg_indexes
                      where schemaname = 'public' and indexname = 'fonte_sync_runs_uma_em_andamento'),
    'volta deixou o indice da execucao unica com vinculos gravados';
  -- sem o indice, um segundo em_andamento volta a ser aceito (o controle so existia no indice)
  insert into public.fonte_sync_runs (fonte, entidade, status) values ('singu', 'execucao', 'em_andamento');
  -- a volta nao mexe na agenda: os jobs diarios continuam agendados
  assert (select count(*) from cron.job) = 3
     and (select count(*) from cron.job where schedule in ('17 8 * * *', '22 8 * * *', '27 8 * * *')) = 3,
    'volta nao deveria mexer na agenda';
  raise notice 'OK: E236 volta preserva vinculos de origem_id';
end
$$;

-- 4. volta com a coluna vazia: fecha a execucao que a volta soltou, reaplica,
--    limpa os vinculos e desfaz de novo.
--    Sem vinculo gravado, a coluna e o indice unico sao removidos, sem apagar
--    funcionario; o indice da execucao unica continua removido.
update public.fonte_sync_runs set status = 'sucesso' where status = 'em_andamento';
\i supabase/migrations/20270102140000_e236_sync_diaria_dados_mestres.sql
update public.employees set origem_id = null;
\i supabase/rollbacks/20270102140000_e236_sync_diaria_dados_mestres.volta.sql

do $$
begin
  assert not exists (select 1 from information_schema.columns
                      where table_schema = 'public' and table_name = 'employees' and column_name = 'origem_id'),
    'volta deixou employees.origem_id vazio';
  assert not exists (select 1 from pg_indexes
                      where schemaname = 'public' and tablename = 'employees' and indexname = 'employees_origem_id_uk'),
    'volta deixou o indice employees_origem_id_uk';
  assert (select count(*) from public.employees) = 3, 'volta apagou funcionarios';
  assert not exists (select 1 from pg_indexes
                      where schemaname = 'public' and indexname = 'fonte_sync_runs_uma_em_andamento'),
    'volta deixou o indice da execucao unica';
  raise notice 'OK: E236 diaria, idempotente, com volta';
end
$$;
