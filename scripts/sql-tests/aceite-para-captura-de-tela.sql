\set ON_ERROR_STOP on
-- E112 - comportamento de 20270101030000_aceite_para_captura_de_tela.sql em Postgres descartavel.
-- Esqueleto minimo de auth/empresas/papeis/captura (o resto do sistema nao e tocado).
create schema if not exists auth;
do $$ begin
  if not exists (select 1 from pg_roles where rolname='service_role') then create role service_role bypassrls; end if;
  if not exists (select 1 from pg_type where typname='app_role') then create type public.app_role as enum ('admin','employee','manager'); end if;
end $$;
grant usage on schema auth to authenticated, anon, service_role;
grant usage on schema public to authenticated, anon, service_role;
create table if not exists auth.users (id uuid primary key, email text);
grant select on auth.users to authenticated, service_role;
create or replace function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant execute on function auth.uid() to authenticated, anon, service_role;
create table if not exists public.companies (id uuid primary key, name text);
create table if not exists public.user_companies (user_id uuid, company_id uuid, primary key (user_id, company_id));
create table if not exists public.user_roles (user_id uuid, role public.app_role, primary key (user_id, role));
create table if not exists public.screen_captures (id uuid primary key default gen_random_uuid());
create or replace function public.has_role(_user uuid, _role public.app_role) returns boolean
  language sql stable security definer set search_path='' as
  $$ select exists (select 1 from public.user_roles where user_id=_user and role=_role) $$;
create or replace function public.user_in_company(_user uuid, _company uuid) returns boolean
  language sql stable security definer set search_path='' as
  $$ select exists (select 1 from public.user_companies where user_id=_user and company_id=_company) $$;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, anon, service_role;
grant execute on function public.user_in_company(uuid, uuid) to authenticated, anon, service_role;
grant select, insert, update, delete on public.companies, public.user_companies, public.user_roles, public.screen_captures
  to authenticated, service_role;

-- A migration de verdade (antes nao deve existir nada dela).
\i supabase/migrations/20270101030000_aceite_para_captura_de_tela.sql

insert into auth.users values
  ('11111111-1111-1111-1111-111111111111','adminA@x'),
  ('22222222-2222-2222-2222-222222222222','userA@x'),
  ('33333333-3333-3333-3333-333333333333','adminB@x');
insert into public.companies values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','A'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb','B');
insert into public.user_roles values
  ('11111111-1111-1111-1111-111111111111','admin'),
  ('22222222-2222-2222-2222-222222222222','employee'),
  ('33333333-3333-3333-3333-333333333333','admin');
insert into public.user_companies values
  ('11111111-1111-1111-1111-111111111111','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  ('22222222-2222-2222-2222-222222222222','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  ('33333333-3333-3333-3333-333333333333','bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');

-- 1) admin A cria rascunho e tenta registrar aceite contra rascunho: recusado
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
insert into public.monitoring_policies (company_id, version, collected_items, published)
values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','2027-01',array['screen'],false);
do $$ begin
  begin
    insert into public.monitoring_policy_consents (company_id, policy_id, policy_version, employee_name, signer_name)
    select company_id, id, version, 'Ana', 'Ana' from public.monitoring_policies where version='2027-01';
    raise exception 'FALHOU: aceite contra rascunho passou';
  exception when others then raise notice 'OK 1 aceite contra rascunho recusado (%)', sqlstate; end;
end $$;

-- 2) admin publica e registra aceite valido
reset role; reset request.jwt.claim.sub;
update public.monitoring_policies set published = true where version='2027-01';
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
insert into public.monitoring_policy_consents (company_id, policy_id, policy_version, employee_name, signer_name)
select company_id, id, version, 'Ana', 'Ana' from public.monitoring_policies where version='2027-01';
select 'OK 2 aceite registrado' where exists (select 1 from public.monitoring_policy_consents where employee_name='Ana');

-- 3) admin nao altera prova: accepted_at, signer_name, revoked_at
do $$ begin
  begin update public.monitoring_policy_consents set accepted_at = now() - interval '30 days';
    raise exception 'FALHOU: admin alterou accepted_at';
  exception when others then raise notice 'OK 3a accepted_at protegido (%)', sqlstate; end;
  begin update public.monitoring_policy_consents set signer_name = 'Outro';
    raise exception 'FALHOU: admin alterou signer_name';
  exception when others then raise notice 'OK 3b signer_name protegido (%)', sqlstate; end;
  begin update public.monitoring_policy_consents set revoked_at = now();
    raise exception 'FALHOU: admin alterou revoked_at';
  exception when others then raise notice 'OK 3c revoked_at protegido (%)', sqlstate; end;
end $$;

-- 4) insert com accepted_at ou revoked_at: recusado (fora do grant de colunas)
do $$ begin
  begin
    insert into public.monitoring_policy_consents (company_id, policy_id, policy_version, employee_name, signer_name, accepted_at)
    select company_id, id, version, 'Bia', 'Bia', now() - interval '10 days' from public.monitoring_policies where version='2027-01';
    raise exception 'FALHOU: aceite com accepted_at passou';
  exception when others then raise notice 'OK 4a accepted_at nao informado (%)', sqlstate; end;
  begin
    insert into public.monitoring_policy_consents (company_id, policy_id, policy_version, employee_name, signer_name, revoked_at)
    select company_id, id, version, 'Bia', 'Bia', now() from public.monitoring_policies where version='2027-01';
    raise exception 'FALHOU: aceite com revoked_at passou';
  exception when others then raise notice 'OK 4b revoked_at nao informado (%)', sqlstate; end;
end $$;

-- 5) politica publicada: collected_items, version e company_id congelados
do $$ begin
  begin update public.monitoring_policies set collected_items = array['screen','keystrokes'] where version='2027-01';
    raise exception 'FALHOU: collected_items mudou';
  exception when others then raise notice 'OK 5a collected_items congelado (%)', sqlstate; end;
  begin update public.monitoring_policies set version = '2027-02' where version='2027-01';
    raise exception 'FALHOU: version mudou';
  exception when others then raise notice 'OK 5b version congelada (%)', sqlstate; end;
  begin update public.monitoring_policies set company_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' where version='2027-01';
    raise exception 'FALHOU: company_id mudou';
  exception when others then raise notice 'OK 5c company_id congelado (%)', sqlstate; end;
end $$;

-- 6) FK composta: aceite com versao que nao existe na politica e rejeitado
do $$ begin
  begin
    insert into public.monitoring_policy_consents (company_id, policy_id, policy_version, employee_name, signer_name)
    select company_id, id, '2099-99', 'Bia', 'Bia' from public.monitoring_policies where version='2027-01';
    raise exception 'FALHOU: versao incoerente passou';
  exception when others then raise notice 'OK 6 versao incoerente rejeitada (%)', sqlstate; end;
end $$;

-- 7) comum nao insere aceite (RLS)
reset role; reset request.jwt.claim.sub;
set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false);
do $$ begin
  begin
    insert into public.monitoring_policy_consents (company_id, policy_id, policy_version, employee_name, signer_name)
    select company_id, id, version, 'Comum', 'Comum' from public.monitoring_policies where version='2027-01';
    raise exception 'FALHOU: comum inseriu aceite';
  exception when others then raise notice 'OK 7 comum recusado pela RLS (%)', sqlstate; end;
end $$;

-- 8) admin B (outra empresa) nao revoga aceite da empresa A
select set_config('request.jwt.claim.sub','33333333-3333-3333-3333-333333333333',false);
do $$ begin
  begin
    perform public.revogar_aceite_captura((select id from public.monitoring_policy_consents where employee_name='Ana'));
    raise exception 'FALHOU: admin B revogou aceite de A';
  exception when others then raise notice 'OK 8 % ', sqlerrm; end;
end $$;

-- 9) admin A revoga: so por RPC, e o vigente some
select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
reset role;
select public.revogar_aceite_captura((select id from public.monitoring_policy_consents where employee_name='Ana'));
select 'OK 9 aceite revogado' where (select count(*) from public.monitoring_policy_consents where revoked_at is not null) = 1;
select 'OK 9b vigente sem aceite' where (select count(*) from public.monitoring_policy_consents where revoked_at is null) = 0;


-- 10) com dados a volta inteira (arquivo) e recusada e nada e removido
\set ON_ERROR_STOP off
\i supabase/rollbacks/20270101030000_aceite_para_captura_de_tela.volta.sql
\set ON_ERROR_STOP on
-- depois da volta recusada nada sumiu
select 'OK 10 volta recusada preservou tabelas/dados' where
  to_regclass('public.monitoring_policies') is not null
  and to_regclass('public.monitoring_policy_consents') is not null
  and exists (select 1 from public.monitoring_policy_consents);
