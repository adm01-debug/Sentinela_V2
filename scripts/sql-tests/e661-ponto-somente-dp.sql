-- Prova da E661 (20270103120000): ponto passa a ser do DP, Sentinela so le.
-- Monta o minimo das 4 tabelas (mesmas colunas/policies da 20260315203611 e
-- 20260715185405), aplica a migration de verdade, testa bloqueio de toda
-- gravacao pelo app (direta, repetida e concorrente), leitura e historico
-- intactos, service_role preservado (agent-collector), volta e reaplicacao.
-- Nao toca em producao: roda no Postgres descartavel de scripts/sql-tests/run.sh.
\set ON_ERROR_STOP on

create schema if not exists auth;
create table auth.users (id uuid primary key);

do $$ begin
  create type public.app_role as enum ('admin', 'user');
exception when duplicate_object then null;
end $$;

create or replace function auth.uid() returns uuid
  language sql stable
as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;

create or replace function public.has_role(_user uuid, _role public.app_role)
  returns boolean language sql stable security definer set search_path = ''
as $$ select false $$;

create or replace function public.get_user_company_id(_user uuid) returns uuid
  language sql stable security definer set search_path = ''
as $$ select null::uuid $$;

grant usage on schema auth to authenticated, anon, service_role;
grant execute on function auth.uid() to authenticated, anon, service_role;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, anon, service_role;
grant execute on function public.get_user_company_id(uuid) to authenticated, anon, service_role;
grant usage on schema public to authenticated, anon, service_role;

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  name text,
  company_id uuid
);

create table public.time_entries (
  id uuid not null default gen_random_uuid() primary key,
  employee_id uuid not null references public.employees(id) on delete cascade,
  clock_in timestamptz not null default now(),
  clock_out timestamptz,
  duration_minutes numeric,
  break_minutes numeric default 0,
  notes text,
  is_manual boolean default false,
  status text not null default 'active',
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.employee_status (
  id uuid not null default gen_random_uuid() primary key,
  employee_id uuid not null references public.employees(id) on delete cascade unique,
  status text not null default 'offline',
  current_task text,
  current_project text,
  last_activity_at timestamptz default now(),
  clock_in_at timestamptz,
  total_today_minutes numeric default 0,
  idle_minutes numeric default 0,
  updated_at timestamptz not null default now()
);

create table public.timesheets (
  id uuid not null default gen_random_uuid() primary key,
  employee_id uuid not null references public.employees(id) on delete cascade,
  period_type text not null default 'weekly',
  period_start date not null,
  period_end date not null,
  total_hours numeric default 0,
  regular_hours numeric default 0,
  overtime_hours numeric default 0,
  break_hours numeric default 0,
  status text not null default 'pending',
  approved_by uuid,
  approved_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (employee_id, period_start, period_end)
);

create table public.attendance_records (
  id uuid not null default gen_random_uuid() primary key,
  employee_id uuid not null references public.employees(id) on delete cascade,
  date date not null,
  scheduled_start time,
  scheduled_end time,
  actual_start timestamptz,
  actual_end timestamptz,
  status text not null default 'present',
  late_minutes integer default 0,
  early_departure_minutes integer default 0,
  overtime_minutes integer default 0,
  total_worked_minutes integer default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (employee_id, date)
);

alter table public.time_entries enable row level security;
alter table public.employee_status enable row level security;
alter table public.timesheets enable row level security;
alter table public.attendance_records enable row level security;

-- Policies de leitura por empresa (20260715185405)
create policy "View time_entries in own company" on public.time_entries for select to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role) or exists (select 1 from public.employees e where e.id = time_entries.employee_id and e.company_id = public.get_user_company_id(auth.uid())));
create policy "View employee_status in own company" on public.employee_status for select to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role) or exists (select 1 from public.employees e where e.id = employee_status.employee_id and e.company_id = public.get_user_company_id(auth.uid())));
create policy "View timesheets in own company" on public.timesheets for select to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role) or exists (select 1 from public.employees e where e.id = timesheets.employee_id and e.company_id = public.get_user_company_id(auth.uid())));
create policy "View attendance in own company" on public.attendance_records for select to authenticated
  using (public.has_role(auth.uid(), 'admin'::public.app_role) or exists (select 1 from public.employees e where e.id = attendance_records.employee_id and e.company_id = public.get_user_company_id(auth.uid())));

-- Policies de escrita que as 20260315203611 deixaram (12)
create policy "Admins can insert time_entries" on public.time_entries for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update time_entries" on public.time_entries for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete time_entries" on public.time_entries for delete to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can insert employee_status" on public.employee_status for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update employee_status" on public.employee_status for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete employee_status" on public.employee_status for delete to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can insert timesheets" on public.timesheets for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update timesheets" on public.timesheets for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete timesheets" on public.timesheets for delete to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can insert attendance" on public.attendance_records for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update attendance" on public.attendance_records for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete attendance" on public.attendance_records for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

grant select, insert, update, delete on public.time_entries, public.employee_status, public.timesheets, public.attendance_records to authenticated, anon, service_role;
grant select, insert, update, delete on public.employees to authenticated, anon, service_role;

-- A partir daqui e a migration de verdade; depois a volta.
\i supabase/migrations/20270103120000_e661_ponto_somente_dp.sql

-- 1) Nenhuma gravacao pelo app: privilegios e policies de escrita removeram.
select '1 as 4 tabelas sem escrita para authenticated/anon' where not exists (
  select 1 from (values
    ('time_entries'), ('employee_status'), ('timesheets'), ('attendance_records')
  ) as t(nome)
  where has_table_privilege('authenticated', 'public.' || t.nome, 'INSERT')
     or has_table_privilege('authenticated', 'public.' || t.nome, 'UPDATE')
     or has_table_privilege('authenticated', 'public.' || t.nome, 'DELETE')
     or has_table_privilege('authenticated', 'public.' || t.nome, 'TRUNCATE')
     or has_table_privilege('anon', 'public.' || t.nome, 'INSERT')
     or has_table_privilege('anon', 'public.' || t.nome, 'UPDATE')
     or has_table_privilege('anon', 'public.' || t.nome, 'DELETE')
);
select '1b leitura continua (select para authenticated e service_role)' where
  has_table_privilege('authenticated', 'public.time_entries', 'SELECT') and
  has_table_privilege('authenticated', 'public.employee_status', 'SELECT') and
  has_table_privilege('authenticated', 'public.timesheets', 'SELECT') and
  has_table_privilege('authenticated', 'public.attendance_records', 'SELECT') and
  has_table_privilege('service_role', 'public.time_entries', 'SELECT') and
  has_table_privilege('service_role', 'public.attendance_records', 'SELECT');
select '1c service_role mantem escrita (agent-collector/telemetria)' where
  has_table_privilege('service_role', 'public.time_entries', 'INSERT') and
  has_table_privilege('service_role', 'public.time_entries', 'UPDATE') and
  has_table_privilege('service_role', 'public.timesheets', 'INSERT') and
  has_table_privilege('service_role', 'public.attendance_records', 'INSERT') and
  has_table_privilege('service_role', 'public.attendance_records', 'UPDATE') and
  has_table_privilege('service_role', 'public.employee_status', 'INSERT');
select '1d 12 policies de escrita removidas e as 4 de leitura ficaram' where not exists (
  select 1 from pg_policies
  where schemaname = 'public'
    and tablename in ('time_entries', 'employee_status', 'timesheets', 'attendance_records')
    and cmd <> 'SELECT'
) and (
  select count(*) from pg_policies
  where schemaname = 'public'
    and tablename in ('time_entries', 'employee_status', 'timesheets', 'attendance_records')
    and cmd = 'SELECT'
) = 4;

-- 2) Historico que ja existia (gravado pelo servidor antes da mudanca): contagem e datas.
insert into public.employees (id, name, company_id) values ('00000000-0000-0000-0000-0000000000a1', 'Ana', '00000000-0000-0000-0000-0000000000c1');
-- service_role no Supabase tem BYPASSRLS; o cluster do run.sh cria sem. Aqui a
-- fixture do historico e gravada pelo dono do banco (equivale ao servidor, que
-- tem BYPASSRLS); o privilegio de escrita do service_role e conferido acima (1c).
insert into public.time_entries (id, employee_id, clock_in, clock_out, duration_minutes, status)
values ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000a1', '2026-12-01T09:00:00Z', '2026-12-01T18:00:00Z', 480, 'completed');
insert into public.employee_status (employee_id, status, clock_in_at) values ('00000000-0000-0000-0000-0000000000a1', 'online', '2026-12-01T09:00:00Z');
insert into public.timesheets (employee_id, period_start, period_end, total_hours, status) values ('00000000-0000-0000-0000-0000000000a1', '2026-12-01', '2026-12-07', 44, 'approved');
insert into public.attendance_records (employee_id, date, actual_start, status) values ('00000000-0000-0000-0000-0000000000a1', '2026-12-01', '2026-12-01T09:00:00Z', 'present');
create table e661_antes as
  select 'time_entries' as tabela, (select count(*) from public.time_entries) as qtd, (select max(clock_in::text) from public.time_entries) as maior_data
  union all select 'employee_status', (select count(*) from public.employee_status), (select max(updated_at::text) from public.employee_status)
  union all select 'timesheets', (select count(*) from public.timesheets), (select max(period_start::text) from public.timesheets)
  union all select 'attendance_records', (select count(*) from public.attendance_records), (select max(date::text) from public.attendance_records);

select '2 historico ja existia (1 linha por tabela, gravada pelo dono do banco)' where (select sum(qtd) from e661_antes) = 4;

-- 3) Usuario logado (mesmo admin, que tinha policy) e anon recusados em toda gravacao direta.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);
set role authenticated;
do $$
declare
  v_sql text;
  v_tabelas text[] := array['time_entries', 'employee_status', 'timesheets', 'attendance_records'];
  v_t text;
  v_caso text;
  v_bloco text;
  v_recusou boolean;
begin
  foreach v_t in array v_tabelas loop
    foreach v_caso in array array['insert', 'update', 'delete'] loop
      if v_caso = 'insert' and v_t = 'time_entries' then
        v_sql := 'insert into public.time_entries (employee_id) values (''00000000-0000-0000-0000-0000000000a1'')';
      elsif v_caso = 'insert' and v_t = 'employee_status' then
        v_sql := 'insert into public.employee_status (employee_id) values (''00000000-0000-0000-0000-0000000000a2'')';
      elsif v_caso = 'insert' and v_t = 'timesheets' then
        v_sql := 'insert into public.timesheets (employee_id, period_start, period_end) values (''00000000-0000-0000-0000-0000000000a1'', ''2026-12-08'', ''2026-12-14'')';
      elsif v_caso = 'insert' then
        v_sql := 'insert into public.attendance_records (employee_id, date) values (''00000000-0000-0000-0000-0000000000a1'', ''2026-12-02'')';
      elsif v_caso = 'update' and v_t = 'time_entries' then
        v_sql := 'update public.time_entries set notes = ''adulterado''';
      elsif v_caso = 'update' and v_t = 'employee_status' then
        v_sql := 'update public.employee_status set status = ''offline''';
      elsif v_caso = 'update' and v_t = 'timesheets' then
        v_sql := 'update public.timesheets set status = ''rejected''';
      elsif v_caso = 'update' then
        v_sql := 'update public.attendance_records set status = ''absent''';
      elsif v_caso = 'delete' then
        v_sql := 'delete from public.' || v_t;
      end if;
      v_recusou := false;
      begin
        execute v_sql;
      exception when insufficient_privilege then
        v_recusou := true;
      when others then
        -- qualquer outro erro tambem e recusa; a prova de que nada mudou vem abaixo.
        v_recusou := true;
      end;
      if not v_recusou then
        raise exception 'FALHOU: % % nao foi recusado', v_caso, v_t;
      end if;
    end loop;
  end loop;
  raise notice '3a 12 gravacoes pelo usuario logado recusadas (insert/update/delete x 4 tabelas)';
end $$;
select count(*) as qtd_time_entries_visiveis_pelo_usuario from public.time_entries;
reset role;

-- 3b) Mesmo que um GRANT padrao devolva a escrita, o trigger recusa com resposta clara.
grant insert, update, delete on public.time_entries, public.employee_status, public.timesheets, public.attendance_records to authenticated;
create policy "e661_teste_forca" on public.time_entries for insert to authenticated with check (true);
set role authenticated;
do $$
declare
  v_msg text;
begin
  begin
    insert into public.time_entries (employee_id) values ('00000000-0000-0000-0000-0000000000a1');
    raise exception 'FALHOU: insert passou pelo trigger';
  exception when insufficient_privilege then
    get stacked diagnostics v_msg = message_text;
    if v_msg not ilike '%Departamento Pessoal%' then
      raise exception 'FALHOU: mensagem sem orientacao ao DP: %', v_msg;
    end if;
    raise notice '3b trigger recusa com mensagem clara: %', v_msg;
  end;
end $$;
reset role;
revoke insert, update, delete on public.time_entries, public.employee_status, public.timesheets, public.attendance_records from authenticated;
drop policy if exists "e661_teste_forca" on public.time_entries;

-- 3c) Chamada repetida (mesmo usuario, 3 tentativas) e em duas sessoes paralelas:
-- o app nao grava nada; contagem e datas do historico ficam iguais.
set role authenticated;
do $$
declare
  i int;
begin
  for i in 1..3 loop
    begin
      insert into public.time_entries (employee_id, notes) values ('00000000-0000-0000-0000-0000000000a1', 'repetida');
      raise exception 'FALHOU: tentativa % de insert repetido passou', i;
    exception when insufficient_privilege then
      null;
    end;
    begin
      update public.timesheets set status = 'rejected';
      raise exception 'FALHOU: tentativa % de update passou', i;
    exception when insufficient_privilege then
      null;
    end;
  end loop;
end $$;
reset role;

-- 3d) Duas sessoes ao mesmo tempo: ficam paradas no mesmo cadeado e sao soltas juntas.
create extension if not exists dblink;
do $$
declare
  v_conn text := format('dbname=%L host=%L port=%s user=%L', current_database(),
    split_part(current_setting('unix_socket_directories'), ',', 1), current_setting('port'), current_user);
  v_sessoes text[] := array['e661_a', 'e661_b'];
  v_s text;
  v_msg text;
begin
  perform pg_advisory_lock(661);
  foreach v_s in array v_sessoes loop
    perform dblink_connect(v_s, v_conn);
    perform dblink_exec(v_s, 'set role authenticated');
    perform dblink_send_query(v_s, 'select pg_advisory_lock_shared(661); '
      || 'insert into public.time_entries (employee_id, notes) '
      || 'values (''00000000-0000-0000-0000-0000000000a1'', ''simultanea'')');
  end loop;
  for i in 1..200 loop
    exit when (select count(*) from pg_locks where locktype = 'advisory' and objid = 661 and not granted) = 2;
    perform pg_sleep(0.05);
  end loop;
  if (select count(*) from pg_locks where locktype = 'advisory' and objid = 661 and not granted) <> 2 then
    raise exception 'FALHOU: as duas sessoes nao ficaram em paralelo';
  end if;
  perform pg_advisory_unlock(661);
  foreach v_s in array v_sessoes loop
    perform * from dblink_get_result(v_s, false) as r(x text); -- resultado do cadeado
    perform * from dblink_get_result(v_s, false) as r(x text); -- resultado do insert
    v_msg := dblink_error_message(v_s);
    if v_msg = 'OK' or position('time_entries' in v_msg) = 0 then
      raise exception 'FALHOU: gravacao simultanea nao foi recusada (%: %)', v_s, v_msg;
    end if;
    perform dblink_disconnect(v_s);
  end loop;
  raise notice '3d duas gravacoes simultaneas recusadas';
end $$;

drop table if exists e661_depois;
create table e661_depois as
  select 'time_entries' as tabela, (select count(*) from public.time_entries) as qtd, (select max(clock_in::text) from public.time_entries) as maior_data
  union all select 'employee_status', (select count(*) from public.employee_status), (select max(updated_at::text) from public.employee_status)
  union all select 'timesheets', (select count(*) from public.timesheets), (select max(period_start::text) from public.timesheets)
  union all select 'attendance_records', (select count(*) from public.attendance_records), (select max(date::text) from public.attendance_records);

do $$
begin
  if exists (
    select 1 from e661_antes a join e661_depois d using (tabela)
    where a.qtd <> d.qtd or a.maior_data is distinct from d.maior_data
  ) then
    raise exception 'FALHOU: recusas mudaram contagem ou datas do historico';
  end if;
  raise notice '3c/3d contagem e datas do historico iguais apos as recusas';
end $$;

-- 4) Leitura do historico: o usuario da mesma empresa ve todas as linhas com as datas
-- originais; o de outra empresa nao ve nenhuma.
update public.employees set company_id = '00000000-0000-0000-0000-0000000000c1';
create or replace function public.get_user_company_id(_user uuid) returns uuid
  language sql stable security definer set search_path = ''
as $$ select case when _user = '00000000-0000-0000-0000-000000000001'::uuid
  then '00000000-0000-0000-0000-0000000000c1'::uuid end $$;
set role authenticated;
do $$
begin
  if (select count(*) from public.time_entries) <> 1
    or (select count(*) from public.employee_status) <> 1
    or (select count(*) from public.timesheets) <> 1
    or (select count(*) from public.attendance_records) <> 1
    or not exists (select 1 from public.time_entries where clock_in = '2026-12-01T09:00:00Z'::timestamptz)
    or not exists (select 1 from public.timesheets where period_start = '2026-12-01')
    or not exists (select 1 from public.attendance_records where date = '2026-12-01') then
    raise exception 'FALHOU: usuario da empresa nao le o historico como foi gravado';
  end if;
  raise notice '4 usuario da empresa continua lendo o historico';

  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', false);
  if (select count(*) from public.time_entries)
    + (select count(*) from public.employee_status)
    + (select count(*) from public.timesheets)
    + (select count(*) from public.attendance_records) <> 0 then
    raise exception 'FALHOU: usuario de outra empresa leu o historico';
  end if;
  raise notice '4b usuario de outra empresa nao ve o historico';
end $$;
reset role;

-- 5) Volta devolve o estado anterior e reaplicar bloqueia de novo.
\i supabase/rollbacks/20270103120000_e661_ponto_somente_dp.volta.sql
select '5 volta: authenticated tem escrita de novo e policies voltam (12)' where
  has_table_privilege('authenticated', 'public.time_entries', 'INSERT')
  and has_table_privilege('authenticated', 'public.attendance_records', 'DELETE')
  and (select count(*) from pg_policies where schemaname = 'public'
       and tablename in ('time_entries', 'employee_status', 'timesheets', 'attendance_records')
       and cmd <> 'SELECT') = 12
  and not exists (select 1 from pg_trigger where tgname = 'trg_ponto_somente_dp');

\i supabase/migrations/20270103120000_e661_ponto_somente_dp.sql
select '6 reaplicar: bloqueio de volta' where
  not has_table_privilege('authenticated', 'public.time_entries', 'INSERT')
  and not has_table_privilege('anon', 'public.time_entries', 'INSERT')
  and exists (select 1 from pg_trigger where tgname = 'trg_ponto_somente_dp' and tgrelid = 'public.time_entries'::regclass);

select 'TODOS OS CASOS PASSARAM';



