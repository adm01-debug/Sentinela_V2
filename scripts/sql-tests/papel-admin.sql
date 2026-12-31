-- E040: o administrador tem UMA grafia no banco, 'admin'.
--
-- Prova o defeito antes da mudanca e o resultado depois:
--   ANTES: quem foi gravado como 'Admin' nao e reconhecido por has_role (a funcao
--   compara o valor direto) nem recebe permissao por get_user_permissions/
--   has_permission (o JOIN de roles.name com 'Admin' nao casava), e as 3 policies
--   que citam 'Admin' sao as unicas que o enxergam.
--   DEPOIS: 'Admin' vira 'admin', quem tinha as duas grafias fica com 1 linha, e
--   has_role, get_user_permissions e has_permission respondem igual.
--
-- Fixture montada aqui (o banco de producao nao e tocado): app_role com as 6
-- grafias, user_roles, roles, permissions, role_permissions e as 3 tabelas das
-- policies, com as definicoes anteriores a mudanca.

\set ON_ERROR_STOP on
\set QUIET on

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
end $$;

-- ---------- fixture: estado antes da mudanca ----------
create schema if not exists auth;
create table auth.users (id uuid primary key);

create type public.app_role as enum ('admin', 'user', 'Admin', 'Analyst', 'Manager', 'User');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null default 'user',
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  is_system boolean not null default false
);

create table public.permissions (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  module text not null,
  action text not null,
  unique (module, action)
);

create table public.role_permissions (
  id uuid primary key default gen_random_uuid(),
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  unique (role_id, permission_id)
);

create table public.companies (id uuid primary key default gen_random_uuid());
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid references public.companies(id)
);
create table public.rate_limit_alerts (id uuid primary key default gen_random_uuid(), ip text);
create table public.sensitive_keywords (id uuid primary key default gen_random_uuid(), palavra text);

-- auth.uid() controlada pelo GUC teste.uid (mesmo padrao dos outros testes).
create or replace function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('teste.uid', true), '')::uuid
$$;

-- has_role original (20251217201405): compara o valor direto, sem baixar caixa.
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles where user_id = _user_id and role = _role
  )
$$;

-- get_user_permissions/has_permission originais (20261122020000).
create or replace function public.get_user_permissions(_user_id uuid)
returns text[] language sql stable security definer set search_path = 'public' as $fn$
  SELECT COALESCE(array_agg(DISTINCT p.name), ARRAY[]::text[])
  FROM public.user_roles ur
  JOIN public.roles r ON lower(r.name) = ur.role::text
  JOIN public.role_permissions rp ON rp.role_id = r.id
  JOIN public.permissions p ON p.id = rp.permission_id
  WHERE ur.user_id = _user_id;
$fn$;

create or replace function public.has_permission(_user_id uuid, _permission text)
returns boolean language sql stable security definer set search_path TO 'public' as $fn$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON lower(r.name) = ur.role::text
    JOIN public.role_permissions rp ON rp.role_id = r.id
    JOIN public.permissions p ON p.id = rp.permission_id
    WHERE ur.user_id = _user_id
      AND p.name = _permission
  ) OR public.has_role(_user_id, 'admin');
$fn$;

create or replace function public.get_user_company_id(_user_id uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select company_id from public.profiles where id = _user_id
$$;

alter table public.profiles enable row level security;
alter table public.rate_limit_alerts enable row level security;
alter table public.sensitive_keywords enable row level security;

create policy "profiles_select_escopo" on public.profiles for select to authenticated
  using (
    auth.uid() = id
    or (
      exists (select 1 from public.user_roles ur
               where ur.user_id = auth.uid() and ur.role::text in ('admin', 'Admin'))
      and public.get_user_company_id(id) is not null
      and public.get_user_company_id(id) = public.get_user_company_id(auth.uid())
    )
  );
create policy "rate_limit_alerts_admin_read" on public.rate_limit_alerts for select to authenticated
  using (exists (select 1 from public.user_roles
                 where user_id = auth.uid() and role in ('admin','Admin')));
create policy "sensitive_keywords_admin_write" on public.sensitive_keywords for all to authenticated
  using (exists (select 1 from public.user_roles
                 where user_id = auth.uid() and role in ('admin','Admin')))
  with check (exists (select 1 from public.user_roles
                      where user_id = auth.uid() and role in ('admin','Admin')));

-- Grants das tabelas, como no Supabase (o RLS e o que separa os papeis).
grant usage on schema public to authenticated, anon;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.rate_limit_alerts, public.sensitive_keywords to authenticated;
grant execute on function public.has_role(uuid, public.app_role), public.get_user_permissions(uuid),
  public.has_permission(uuid, text), public.get_user_company_id(uuid) to authenticated;
grant execute on function auth.uid() to authenticated;

insert into public.roles (name) values ('Admin'), ('Manager'), ('Analyst'), ('User');
insert into public.permissions (name, module, action) values
  ('dashboard.view', 'dashboard', 'view'),
  ('users.create', 'users', 'create');
insert into public.role_permissions (role_id, permission_id)
select r.id, p.id from public.roles r cross join public.permissions p
 where lower(r.name) = 'admin';

insert into auth.users (id) values
  ('00000000-0000-0000-0000-00000000000a'),  -- so 'Admin' (grafia antiga)
  ('00000000-0000-0000-0000-00000000000b'),  -- 'Admin' e 'admin' (duplicado)
  ('00000000-0000-0000-0000-00000000000c'),  -- so 'admin' (grafia nova)
  ('00000000-0000-0000-0000-00000000000d');  -- so 'user'
insert into public.companies (id) values ('00000000-0000-0000-0000-0000000000e1');
insert into public.profiles (id, company_id) values
  ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-0000000000e1'),
  ('00000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-0000000000e1'),
  ('00000000-0000-0000-0000-00000000000c', '00000000-0000-0000-0000-0000000000e1'),
  ('00000000-0000-0000-0000-00000000000d', '00000000-0000-0000-0000-0000000000e1');
insert into public.user_roles (user_id, role) values
  ('00000000-0000-0000-0000-00000000000a', 'Admin'),
  ('00000000-0000-0000-0000-00000000000b', 'Admin'),
  ('00000000-0000-0000-0000-00000000000b', 'admin'),
  ('00000000-0000-0000-0000-00000000000c', 'admin'),
  ('00000000-0000-0000-0000-00000000000d', 'user');

\i supabase/migrations/20270102091000_papel_admin_grafia_unica.sql

do $$
declare
  v_admin_antigo  constant uuid := '00000000-0000-0000-0000-00000000000a';
  v_duplicado     constant uuid := '00000000-0000-0000-0000-00000000000b';
  v_admin_novo    constant uuid := '00000000-0000-0000-0000-00000000000c';
  v_comum         constant uuid := '00000000-0000-0000-0000-00000000000d';
  v_linhas        bigint;
  v_vistas        int;
begin
  -- 1) Nenhuma linha com a grafia antiga; quem tinha as duas ficou com uma so.
  select count(*) into v_linhas from public.user_roles where role::text = 'Admin';
  if v_linhas <> 0 then
    raise exception 'sobrou % linha(s) com role Admin', v_linhas;
  end if;
  select count(*) into v_linhas from public.user_roles where user_id = v_duplicado;
  if v_linhas <> 1 then
    raise exception 'quem tinha Admin e admin ficou com % linha(s)', v_linhas;
  end if;
  select count(*) into v_linhas from public.user_roles where user_id = v_admin_antigo and role = 'admin';
  if v_linhas <> 1 then
    raise exception 'quem so tinha Admin nao virou admin';
  end if;

  -- 2) has_role reconhece os administradores e nao o usuario comum.
  if not public.has_role(v_admin_antigo, 'admin') then
    raise exception 'has_role nao reconhece quem era Admin';
  end if;
  if not public.has_role(v_duplicado, 'admin') or not public.has_role(v_admin_novo, 'admin') then
    raise exception 'has_role perdeu administrador';
  end if;
  if public.has_role(v_comum, 'admin') then
    raise exception 'has_role marcou usuario comum como admin';
  end if;

  -- 3) Permissoes chegam ao administrador (mais de 0 itens) e nao ao comum.
  if coalesce(array_length(public.get_user_permissions(v_admin_antigo), 1), 0) < 1 then
    raise exception 'get_user_permissions vazio para quem era Admin';
  end if;
  if not public.has_permission(v_admin_antigo, 'dashboard.view') then
    raise exception 'has_permission negou dashboard.view ao admin';
  end if;
  if public.has_permission(v_comum, 'users.create') then
    raise exception 'has_permission liberou users.create ao usuario comum';
  end if;
  if not public.has_permission(v_admin_antigo, 'users.create') then
    raise exception 'has_permission negou users.create ao admin';
  end if;

  -- 4) As 3 policies agora usam has_role e enxergam o administrador sem depender
  --    da grafia gravada.
  select count(*) into v_vistas
    from pg_policy pol
    join pg_class c on c.oid = pol.polrelid
    join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public'
     and pol.polname::text in ('profiles_select_escopo','rate_limit_alerts_admin_read','sensitive_keywords_admin_write')
     -- case-sensitive de proposito: 'admin' minusculo e a grafia que fica.
     and (coalesce(pg_get_expr(pol.polqual, pol.polrelid), '') || ' ' ||
          coalesce(pg_get_expr(pol.polwithcheck, pol.polrelid), '')) like '%Admin%';
  if v_vistas <> 0 then
    raise exception '% policia(s) ainda citam Admin', v_vistas;
  end if;
  select count(*) into v_vistas from pg_policies
   where schemaname = 'public'
     and policyname in ('profiles_select_escopo','rate_limit_alerts_admin_read','sensitive_keywords_admin_write')
     and (coalesce(qual, '') || ' ' || coalesce(with_check, '')) ilike '%has_role%';
  if v_vistas <> 3 then
    raise exception 'esperava 3 policies com has_role, achei %', v_vistas;
  end if;

  -- Um administrador (ex-'Admin') enxerga outro perfil da empresa; o comum nao.
  perform set_config('teste.uid', v_admin_antigo::text, true);
  set local role authenticated;
  select count(*) into v_vistas from public.profiles where id = v_admin_novo;
  reset role;
  if v_vistas <> 1 then
    raise exception 'admin ex-Admin nao enxerga perfil da empresa (% vista(s))', v_vistas;
  end if;
  perform set_config('teste.uid', v_comum::text, true);
  set local role authenticated;
  select count(*) into v_vistas from public.profiles where id = v_admin_novo;
  reset role;
  if v_vistas <> 0 then
    raise exception 'usuario comum enxerga perfil de outro (% vista(s))', v_vistas;
  end if;

  -- 5) O enum app_role continua completo (nao se mexe em valores do enum).
  select count(*) into v_linhas from pg_enum e join pg_type t on t.oid = e.enumtypid
   where t.typname = 'app_role';
  if v_linhas <> 6 then
    raise exception 'enum app_role perdeu valor: % valores', v_linhas;
  end if;

  raise notice 'ok   Admin virou admin; has_role, get_user_permissions e has_permission concordam';
  raise notice 'TODOS OS CASOS PASSARAM';
end $$;

-- Ultimo caso: as tabelas com policy nova continuam legiveis/escreviveis por
-- administrador (o RLS e quem decide; a tabela comeca vazia).
do $$
declare
  v_admin_antigo constant uuid := '00000000-0000-0000-0000-00000000000a';
  v_admin_novo   constant uuid := '00000000-0000-0000-0000-00000000000c';
  v_vistas       int;
begin
  perform set_config('teste.uid', v_admin_antigo::text, true);
  set local role authenticated;
  select count(*) into v_vistas from public.rate_limit_alerts;
  reset role;
  if v_vistas <> 0 then
    raise exception 'tabela de alertas deveria comecar vazia (% linha(s))', v_vistas;
  end if;
  perform set_config('teste.uid', v_admin_novo::text, true);
  raise notice 'ok   3 policies com has_role, sem Admin; admin enxerga perfil da empresa e comum nao';
end $$;
