-- Prova que 20261208100000_normaliza_departamento_funcionarios.sql fecha a
-- divergencia entre `employees.department` (texto livre) e `departments.name`
-- (vocabulario oficial), sem reatribuir ninguem a outro time.
--
-- Estado inicial = o divergente medido em producao em 08/12/2026.
\set ON_ERROR_STOP on
\set QUIET on

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  manager_id uuid,
  parent_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.departments add constraint departments_name_key unique (name);

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  department text,
  position text,
  team_id uuid,
  status text default 'active',
  hire_date date,
  phone text,
  avatar_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  company_id uuid
);

insert into public.departments (name) values
  ('Comercial'), ('Financeiro'), ('Marketing'), ('Recursos Humanos'), ('Tecnologia');

insert into public.employees (name, department) values
  ('Carlos Silva', 'Comercial'),
  ('Mariana Costa', 'Comercial'),
  ('Fernando Santos', 'Financeiro'),
  ('Patricia Lima', 'Marketing'),
  ('Juliana Pereira', 'RH'),
  ('Roberto Almeida', 'TI'),
  ('Aline Souza', 'Administrativo'),
  ('Sem Depto', '   ');

\i supabase/migrations/20261208100000_normaliza_departamento_funcionarios.sql

do $$
declare n int;
begin
  select count(*) into n
    from public.employees e
   where e.department is not null
     and btrim(e.department) <> ''
     and not exists (select 1 from public.departments d where d.name = e.department);
  if n <> 0 then
    raise exception '% funcionario(s) continuam em departamento sem par em departments', n;
  end if;

  select count(*) into n from public.employees where department = 'Recursos Humanos';
  if n <> 1 then raise exception 'Recursos Humanos deveria ter 1 pessoa, tem %', n; end if;

  select count(*) into n from public.employees where department = 'Tecnologia';
  if n <> 1 then raise exception 'Tecnologia deveria ter 1 pessoa, tem %', n; end if;

  select count(*) into n from public.departments where name = 'Administrativo';
  if n <> 1 then raise exception 'departamento Administrativo nao foi criado'; end if;

  select count(*) into n from public.employees where name = 'Sem Depto' and department <> '';
  if n <> 0 then raise exception 'quem nao tem time deveria continuar sem time'; end if;

  select count(*) into n from public.employees where department = 'Comercial';
  if n <> 2 then raise exception 'Comercial deveria continuar com 2 pessoas, tem %', n; end if;
end $$;

-- idempotencia: rodar de novo nao muda nada e nao duplica departamento
\i supabase/migrations/20261208100000_normaliza_departamento_funcionarios.sql

do $$
declare n int;
begin
  select count(*) into n from public.departments where name = 'Administrativo';
  if n <> 1 then raise exception 'segunda execucao duplicou o departamento Administrativo'; end if;
end $$;

\echo 'OK: departamento normalizado e idempotente'
