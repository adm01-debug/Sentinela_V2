-- E039: leitura das bases espelho so para administrador.
--
-- Estado ANTES: as cinco policies *_select_auth sao USING (true) para
-- authenticated (20261207020000_sincronizacao_fontes_externas.sql:211-229), ou
-- seja, um usuario comum le empresas, contatos, colaboradores e produtos.
-- Apos a migration 20270102090000_espelhos_leitura_admin.sql, so quem tem
-- user_roles.role = 'admin' le; usuario sem papel le 0 linhas; anon e barrado
-- pelo grant; escrita continua negada para authenticated (sem policy e sem grant).
\set ON_ERROR_STOP on
\set QUIET on

create schema if not exists auth;

create table auth.users (id uuid primary key);

create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  unique (user_id, role)
);

-- Copia fiel da funcao vigente (20251217201405_2f2ce61b:27-40).
create function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('teste.uid', true), '')::uuid
$$;

grant usage on schema public to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant execute on function public.has_role(uuid, public.app_role) to authenticated;

create table public.empresas_espelho (
  id uuid primary key default gen_random_uuid(),
  razao_social text not null
);
create table public.contatos_empresa_espelho (
  id uuid primary key default gen_random_uuid(),
  nome text not null
);
create table public.colaboradores_espelho (
  id uuid primary key default gen_random_uuid(),
  nome text not null
);
create table public.produtos_espelho (
  id uuid primary key default gen_random_uuid(),
  nome text not null
);
create table public.produto_tecnicas_espelho (
  id uuid primary key default gen_random_uuid(),
  tecnica text not null
);

alter table public.empresas_espelho enable row level security;
alter table public.contatos_empresa_espelho enable row level security;
alter table public.colaboradores_espelho enable row level security;
alter table public.produtos_espelho enable row level security;
alter table public.produto_tecnicas_espelho enable row level security;

-- Estado ANTES (20261207020000:211-229).
create policy "empresas_espelho_select_auth" on public.empresas_espelho for select to authenticated using (true);
create policy "contatos_espelho_select_auth" on public.contatos_empresa_espelho for select to authenticated using (true);
create policy "colaboradores_espelho_select_auth" on public.colaboradores_espelho for select to authenticated using (true);
create policy "produtos_espelho_select_auth" on public.produtos_espelho for select to authenticated using (true);
create policy "produto_tecnicas_espelho_select_auth" on public.produto_tecnicas_espelho for select to authenticated using (true);

grant select on public.empresas_espelho, public.contatos_empresa_espelho, public.colaboradores_espelho,
  public.produtos_espelho, public.produto_tecnicas_espelho to authenticated;

insert into auth.users values
  ('aaaaaaaa-0000-0000-0000-000000000001'),
  ('bbbbbbbb-0000-0000-0000-000000000002');
insert into public.user_roles (user_id, role) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'admin'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'user');
insert into public.empresas_espelho (razao_social) values ('Cliente sigiloso Ltda');
insert into public.contatos_empresa_espelho (nome) values ('Fulano de Tal');
insert into public.colaboradores_espelho (nome) values ('Colaborador Um');
insert into public.produtos_espelho (nome) values ('Caneca');
insert into public.produto_tecnicas_espelho (tecnica) values ('Laser');

-- ANTES: o usuario comum le tudo (defeito).
set role authenticated;
select set_config('teste.uid', 'bbbbbbbb-0000-0000-0000-000000000002', false);
do $antes$
declare
  v_total int;
begin
  select (select count(*) from public.empresas_espelho)
       + (select count(*) from public.contatos_empresa_espelho)
       + (select count(*) from public.colaboradores_espelho)
       + (select count(*) from public.produtos_espelho)
       + (select count(*) from public.produto_tecnicas_espelho) into v_total;
  if v_total <> 5 then
    raise exception 'ANTES: usuario comum deveria ler as 5 linhas dos espelhos, leu %', v_total;
  end if;
end
$antes$;
reset role;

-- Aplica a correcao.
\i supabase/migrations/20270102090000_espelhos_leitura_admin.sql
\i supabase/migrations/20270102090000_espelhos_leitura_admin.sql

-- DEPOIS: usuario comum le 0 nas tres bases de pessoas/empresas e 0 nos catalogos.
set role authenticated;
select set_config('teste.uid', 'bbbbbbbb-0000-0000-0000-000000000002', false);
do $comum$
declare
  v_total int;
begin
  select (select count(*) from public.empresas_espelho)
       + (select count(*) from public.contatos_empresa_espelho)
       + (select count(*) from public.colaboradores_espelho)
       + (select count(*) from public.produtos_espelho)
       + (select count(*) from public.produto_tecnicas_espelho) into v_total;
  if v_total <> 0 then
    raise exception 'DEPOIS: usuario comum deveria ler 0 nas bases espelho, leu %', v_total;
  end if;
  begin
    insert into public.empresas_espelho (razao_social) values ('intruso');
    raise exception 'DEPOIS: usuario comum nao deveria gravar no espelho';
  exception when insufficient_privilege then null;
  end;
end
$comum$;

-- DEPOIS: administrador le as 5 linhas.
select set_config('teste.uid', 'aaaaaaaa-0000-0000-0000-000000000001', false);
do $admin$
declare
  v_total int;
begin
  select (select count(*) from public.empresas_espelho)
       + (select count(*) from public.contatos_empresa_espelho)
       + (select count(*) from public.colaboradores_espelho)
       + (select count(*) from public.produtos_espelho)
       + (select count(*) from public.produto_tecnicas_espelho) into v_total;
  if v_total <> 5 then
    raise exception 'DEPOIS: admin deveria ler as 5 linhas dos espelhos, leu %', v_total;
  end if;
end
$admin$;
reset role;

-- DEPOIS: anon nao tem grant de leitura.
do $anon$
begin
  if has_table_privilege('anon', 'public.empresas_espelho', 'SELECT') then
    raise exception 'DEPOIS: anon nao deveria ter SELECT nos espelhos';
  end if;
end
$anon$;

-- Estado das policies: as cinco saem de USING (true).
do $policies$
declare
  v_maus int;
begin
  select count(*) into v_maus
    from pg_policies
   where schemaname = 'public'
     and tablename in ('empresas_espelho', 'contatos_empresa_espelho', 'colaboradores_espelho',
                       'produtos_espelho', 'produto_tecnicas_espelho')
     and cmd = 'SELECT'
     and coalesce(qual, '') not like '%has_role%';
  if v_maus <> 0 then
    raise exception 'DEPOIS: sobraram % policies de leitura sem has_role nos espelhos', v_maus;
  end if;
  if (select count(*) from pg_policies where schemaname = 'public'
       and tablename in ('empresas_espelho', 'contatos_empresa_espelho', 'colaboradores_espelho',
                         'produtos_espelho', 'produto_tecnicas_espelho') and cmd = 'SELECT') <> 5 then
    raise exception 'DEPOIS: deveriam existir exatamente 5 policies de leitura nos espelhos';
  end if;
end
$policies$;

\echo 'espelhos-leitura.sql: OK'
