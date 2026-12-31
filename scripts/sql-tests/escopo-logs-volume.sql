-- Comportamento das 4 tabelas de coleta depois do escopo por empresa.
--
-- Prova o defeito que a migration corrige: as 9 policies vivas destas tabelas
-- sao `has_role(auth.uid(),'admin')` puro e `user_roles` nao tem empresa, logo
-- o admin de qualquer empresa le teclas digitadas, cliques, produtividade e
-- capturas de tela de TODAS as empresas.
\set ON_ERROR_STOP on
\set QUIET on

-- ---------------------------------------------------------------------------
-- Fixture: espelha producao no que a migration toca.
-- ---------------------------------------------------------------------------
create schema if not exists auth;
create table auth.users (
  id uuid primary key,
  raw_user_meta_data jsonb not null default '{}'::jsonb
);
create type public.app_role as enum ('admin', 'manager', 'employee', 'viewer');

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  is_active boolean not null default true
);
create table public.user_companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  company_id uuid not null references public.companies(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, company_id)
);
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  unique (user_id, role)
);
-- `employees.name` sem indice e sem UNIQUE, como em 20251218135239:4.
create table public.employees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company_id uuid references public.companies(id) on delete cascade,
  status text not null default 'active'
);

create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('teste.uid', true), '')::uuid
$$;
create function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles r
                  where r.user_id = _user_id and r.role = _role)
$$;
-- Copia fiel de 20261122020000:34-46.
create function public.get_user_company_id(_user_id uuid)
returns uuid language sql stable security definer set search_path to 'public', 'auth' as $$
  select coalesce(
    (select uc.company_id from public.user_companies uc
      where uc.user_id = _user_id order by uc.created_at limit 1),
    (select (u.raw_user_meta_data ->> 'company_id')::uuid from auth.users u where u.id = _user_id)
  );
$$;
-- Copia fiel de 20261122020000:15-32.
create function public.user_in_company(_user_id uuid, _company_id uuid)
returns boolean language sql stable security definer set search_path to 'public', 'auth' as $$
  select (_user_id is not null) and (
    exists (select 1 from public.user_companies uc
             where uc.user_id = _user_id and uc.company_id = _company_id)
    or exists (select 1 from auth.users u
                where u.id = _user_id
                  and (u.raw_user_meta_data ->> 'company_id')::uuid = _company_id)
  );
$$;
-- Copia fiel de 20261125200000:7-35 — a migration sob teste a REUSA, nao a cria.
create function public.preenche_company_id_do_funcionario()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare v_empresa uuid;
begin
  if new.company_id is not null then return new; end if;
  if new.employee_name is null or new.employee_name = '' then return new; end if;
  select min(e.company_id::text)::uuid into v_empresa
    from public.employees e
   where e.name = new.employee_name and e.company_id is not null
  having count(distinct e.company_id) = 1;
  new.company_id := v_empresa;
  return new;
end $$;

-- Estado ANTES: as 4 tabelas como no repo, SEM company_id (a coluna existe no
-- banco vivo mas em migration nenhuma — a migration sob teste e o baseline dela).
create table public.keystroke_logs (
  id uuid primary key default gen_random_uuid(),
  employee_name text not null, device text, app_name text,
  keystrokes_count integer not null default 0,
  active_time_seconds integer not null default 0,
  idle_time_seconds integer not null default 0,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table public.click_logs (
  id uuid primary key default gen_random_uuid(),
  employee_name text not null, device text, app_name text, window_title text,
  click_type text not null default 'left',
  x_position integer, y_position integer, target_element text, url text,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create table public.productivity_logs (
  id uuid primary key default gen_random_uuid(),
  employee_name text not null, device text,
  productive_time_seconds integer not null default 0,
  unproductive_time_seconds integer not null default 0,
  neutral_time_seconds integer not null default 0,
  apps_used jsonb default '[]'::jsonb,
  recorded_date date not null default current_date,
  created_at timestamptz not null default now()
);
create table public.screen_captures (
  id uuid primary key default gen_random_uuid(),
  employee_name text not null, device text,
  capture_url text not null, app_name text, window_title text,
  extracted_text text, ocr_processed_at timestamptz,
  captured_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- As 9 policies vivas, como nas migrations de origem.
alter table public.keystroke_logs enable row level security;
create policy "Admins can view keystroke logs" on public.keystroke_logs
  for select using (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "Admins can insert keystroke logs" on public.keystroke_logs
  for insert with check (public.has_role(auth.uid(), 'admin'::public.app_role));
alter table public.click_logs enable row level security;
create policy "Admins can view click logs" on public.click_logs
  for select using (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "Admins can insert click logs" on public.click_logs
  for insert with check (public.has_role(auth.uid(), 'admin'::public.app_role));
alter table public.productivity_logs enable row level security;
create policy "Admins can view productivity logs" on public.productivity_logs
  for select using (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "Admins can insert productivity logs" on public.productivity_logs
  for insert with check (public.has_role(auth.uid(), 'admin'::public.app_role));
alter table public.screen_captures enable row level security;
create policy "Admins can view screen captures" on public.screen_captures
  for select using (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "Admins can insert screen captures" on public.screen_captures
  for insert with check (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "Admins can delete screen captures" on public.screen_captures
  for delete using (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "Admins can update screen captures" on public.screen_captures
  for update using (public.has_role(auth.uid(), 'admin'::public.app_role));
-- Policy que o repo NAO conhece (24 das 388 vivas estao nessa situacao).
create policy "legado sem migration" on public.screen_captures
  for select using (true);

grant select, insert, update, delete
  on public.keystroke_logs, public.click_logs, public.productivity_logs, public.screen_captures
  to authenticated;

-- Dados.
insert into public.companies (id, name) values
  ('11111111-1111-1111-1111-111111111111', 'Empresa A'),
  ('22222222-2222-2222-2222-222222222222', 'Empresa B');
insert into auth.users (id) values
  ('aaaaaaaa-0000-0000-0000-000000000001'),
  ('bbbbbbbb-0000-0000-0000-000000000002'),
  ('cccccccc-0000-0000-0000-000000000003');
insert into public.user_companies (user_id, company_id) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222');
insert into public.user_roles (user_id, role) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'admin'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'admin'),
  ('cccccccc-0000-0000-0000-000000000003', 'admin');
insert into public.employees (name, company_id) values
  ('Ana da Empresa A', '11111111-1111-1111-1111-111111111111'),
  ('Bruno da Empresa B', '22222222-2222-2222-2222-222222222222'),
  -- Homonimo entre empresas: a empresa do dado NAO da para determinar.
  ('Carlos Homonimo', '11111111-1111-1111-1111-111111111111'),
  ('Carlos Homonimo', '22222222-2222-2222-2222-222222222222');

-- Linhas antigas, sem company_id (a coluna nem existe ainda nesta fixture).
insert into public.keystroke_logs (employee_name, keystrokes_count) values
  ('Ana da Empresa A', 412), ('Bruno da Empresa B', 88), ('Carlos Homonimo', 7);
insert into public.click_logs (employee_name) values
  ('Ana da Empresa A'), ('Bruno da Empresa B');
insert into public.productivity_logs (employee_name, productive_time_seconds) values
  ('Ana da Empresa A', 3600), ('Bruno da Empresa B', 1800);
insert into public.screen_captures (employee_name, capture_url) values
  ('Ana da Empresa A', 'a/1.jpg'), ('Bruno da Empresa B', 'b/1.jpg');

-- ---------------------------------------------------------------------------
-- Reproduz o defeito ANTES da migration.
-- ---------------------------------------------------------------------------
do $antes$
declare v_n int;
begin
  set local role authenticated;
  perform set_config('teste.uid', 'bbbbbbbb-0000-0000-0000-000000000002', true);

  select count(*) into v_n from public.keystroke_logs where employee_name = 'Ana da Empresa A';
  assert v_n = 1, 'ANTES: o admin da B deveria ver a digitacao da A';
  raise notice 'ok   ANTES: admin da empresa B le a DIGITACAO de funcionario da empresa A';

  select count(*) into v_n from public.screen_captures where employee_name = 'Ana da Empresa A';
  assert v_n = 1, 'ANTES: o admin da B deveria ver a captura da A';
  raise notice 'ok   ANTES: admin da empresa B le as CAPTURAS DE TELA de funcionario da empresa A';

  delete from public.screen_captures where employee_name = 'Ana da Empresa A';
  get diagnostics v_n = row_count;
  assert v_n = 1, 'ANTES: o admin da B deveria conseguir APAGAR a captura da A';
  raise notice 'ok   ANTES: admin da empresa B APAGA a captura de tela da empresa A';
  reset role;
end $antes$;

-- Devolve a captura apagada, para o estado nao mentir depois.
insert into public.screen_captures (employee_name, capture_url)
  values ('Ana da Empresa A', 'a/1.jpg');

-- ---------------------------------------------------------------------------
-- Migration (duas vezes: tem de ser idempotente).
-- ---------------------------------------------------------------------------
\i supabase/migrations/20261202100000_escopo_empresa_logs_volume.sql
\i supabase/migrations/20261202100000_escopo_empresa_logs_volume.sql

-- ---------------------------------------------------------------------------
-- Comportamento DEPOIS.
-- ---------------------------------------------------------------------------
do $t$
declare
  v_n int;
  v_empresa uuid;
  v_tabela text;
begin
  -- Baseline da coluna, FK e indices.
  foreach v_tabela in array array['keystroke_logs','click_logs','productivity_logs','screen_captures']
  loop
    assert exists (select 1 from information_schema.columns
                    where table_schema = 'public' and table_name = v_tabela
                      and column_name = 'company_id'),
      format('%s sem company_id', v_tabela);
    assert exists (select 1 from pg_constraint
                    where conrelid = format('public.%I', v_tabela)::regclass
                      and conname = format('%s_company_id_fkey', v_tabela)),
      format('%s sem FK de empresa', v_tabela);
  end loop;
  raise notice 'ok   company_id virou coluna versionada nas 4, com FK para companies';

  select count(*) into v_n from pg_indexes where schemaname = 'public' and indexname in
    ('idx_keystroke_logs_empresa_data','idx_click_logs_empresa_data',
     'idx_productivity_logs_empresa_data','idx_screen_captures_empresa_data',
     'idx_employees_name');
  assert v_n = 5, format('indices faltando: %s de 5', v_n);
  raise notice 'ok   os 4 indices de (empresa, tempo) e o de employees.name existem';

  -- Backfill: nome inequivoco ganhou empresa; homonimo ficou NULL.
  select company_id into v_empresa from public.keystroke_logs
   where employee_name = 'Ana da Empresa A';
  assert v_empresa = '11111111-1111-1111-1111-111111111111',
    format('backfill nao resolveu o nome inequivoco: %s', v_empresa);
  select company_id into v_empresa from public.keystroke_logs
   where employee_name = 'Carlos Homonimo';
  assert v_empresa is null, 'nome homonimo entre empresas nao pode ser atribuido no escuro';
  raise notice 'ok   backfill resolveu o nome inequivoco e deixou o homonimo sem empresa';

  -- A policy legada, que o repo nao conhecia, saiu.
  assert not exists (
    select 1 from pg_policy p join pg_class c on c.oid = p.polrelid
     where c.relname = 'screen_captures' and pg_get_expr(p.polqual, p.polrelid) = 'true'),
    'sobrou a policy USING (true) que nao estava em migration';
  raise notice 'ok   policy legada sem migration foi removida';

  -- Nenhuma capacidade NOVA: as tres tabelas sem UPDATE/DELETE continuam sem.
  foreach v_tabela in array array['keystroke_logs','click_logs','productivity_logs']
  loop
    select count(*) into v_n from pg_policy p join pg_class c on c.oid = p.polrelid
     where c.relname = v_tabela and p.polcmd in ('w', 'd');
    assert v_n = 0, format('%s ganhou policy de UPDATE/DELETE que nao tinha', v_tabela);
  end loop;
  select count(*) into v_n from pg_policy p join pg_class c on c.oid = p.polrelid
   where c.relname = 'screen_captures';
  assert v_n = 4, format('screen_captures deveria ter 4 policies, tem %s', v_n);
  raise notice 'ok   nenhuma capacidade nova: UPDATE/DELETE so em screen_captures, que ja os tinha';

  -- Toda policy agora e restrita a `authenticated` (antes nao havia clausula TO,
  -- entao valiam para qualquer papel, inclusive anon).
  assert not exists (
    select 1 from pg_policy p join pg_class c on c.oid = p.polrelid
     where c.relname in ('keystroke_logs','click_logs','productivity_logs','screen_captures')
       and p.polroles = '{0}'),
    'sobrou policy sem clausula TO (valeria para anon)';
  raise notice 'ok   as policies passaram a valer so para authenticated';

  -- ---------------------------------------------------------------------
  -- O furo fechado.
  -- ---------------------------------------------------------------------
  set local role authenticated;
  perform set_config('teste.uid', 'bbbbbbbb-0000-0000-0000-000000000002', true);

  select count(*) into v_n from public.keystroke_logs where employee_name = 'Ana da Empresa A';
  assert v_n = 0, format('admin da B ainda ve %s linha(s) de digitacao da A', v_n);
  select count(*) into v_n from public.click_logs where employee_name = 'Ana da Empresa A';
  assert v_n = 0, 'admin da B ainda ve os cliques da A';
  select count(*) into v_n from public.productivity_logs where employee_name = 'Ana da Empresa A';
  assert v_n = 0, 'admin da B ainda ve a produtividade da A';
  select count(*) into v_n from public.screen_captures where employee_name = 'Ana da Empresa A';
  assert v_n = 0, 'admin da B ainda ve as capturas de tela da A';
  raise notice 'ok   DEPOIS: admin da empresa B nao le mais nada da empresa A nas 4 tabelas';

  delete from public.screen_captures where employee_name = 'Ana da Empresa A';
  get diagnostics v_n = row_count;
  assert v_n = 0, 'admin da B ainda apaga captura da A';
  raise notice 'ok   DEPOIS: admin da empresa B nao apaga mais captura da empresa A';

  -- E continua vendo o que e dele.
  select count(*) into v_n from public.keystroke_logs where employee_name = 'Bruno da Empresa B';
  assert v_n = 1, 'admin da B perdeu acesso ao dado da propria empresa';
  raise notice 'ok   DEPOIS: admin da empresa B continua vendo o dado da propria empresa';

  -- Linha de empresa indeterminada segue visivel: esconde-la faria dado
  -- desaparecer da tela, e e o comportamento de hoje.
  select count(*) into v_n from public.keystroke_logs where employee_name = 'Carlos Homonimo';
  assert v_n = 1, 'linha sem empresa deixou de aparecer e isso sumiria com dado';
  raise notice 'ok   DEPOIS: linha de empresa indeterminada continua visivel (sem regressao)';
  reset role;

  -- Trigger: escrita nova nasce com empresa sem o chamador mandar o campo.
  insert into public.keystroke_logs (employee_name, keystrokes_count)
    values ('Bruno da Empresa B', 1);
  select company_id into v_empresa from public.keystroke_logs
   where employee_name = 'Bruno da Empresa B' and keystrokes_count = 1;
  assert v_empresa = '22222222-2222-2222-2222-222222222222',
    format('trigger nao preencheu a empresa: %s', v_empresa);
  insert into public.screen_captures (employee_name, capture_url)
    values ('Ana da Empresa A', 'a/2.jpg');
  select company_id into v_empresa from public.screen_captures where capture_url = 'a/2.jpg';
  assert v_empresa = '11111111-1111-1111-1111-111111111111', 'trigger nao ligou em screen_captures';
  raise notice 'ok   DEPOIS: INSERT sem company_id nasce com a empresa do funcionario';

  -- Quem manda company_id explicito (o agent-collector) nao e sobrescrito.
  insert into public.click_logs (employee_name, company_id)
    values ('Carlos Homonimo', '22222222-2222-2222-2222-222222222222');
  select company_id into v_empresa from public.click_logs where employee_name = 'Carlos Homonimo';
  assert v_empresa = '22222222-2222-2222-2222-222222222222',
    'o trigger sobrescreveu a empresa que o chamador informou';
  raise notice 'ok   DEPOIS: company_id informado pelo agent-collector e preservado';

  raise notice '%', 'TODOS OS CASOS PASSARAM';
end $t$;
