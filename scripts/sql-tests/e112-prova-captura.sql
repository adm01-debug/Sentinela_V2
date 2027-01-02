\set ON_ERROR_STOP on
-- E112: resultado nomeado, em Postgres descartavel (nao e producao), com o codigo da main 6c0461b17.
-- Prova as respostas de public.aceite_captura_vigente(p_company_id) - a funcao que a edge
-- agent-collector consulta antes de gravar captura - e a recusa sem politica publicada,
-- sem aceite e a liberacao com os dois. O esqueleto (auth/empresas/papeis/captura) e minimo:
-- o resto do sistema nao e tocado.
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

\i supabase/migrations/20270102110000_aceite_para_captura_de_tela.sql

insert into auth.users values
  ('11111111-1111-1111-1111-111111111111','adminA@x'),
  ('22222222-2222-2222-2222-222222222222','userA@x');
insert into public.companies values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','A');
insert into public.user_roles values
  ('11111111-1111-1111-1111-111111111111','admin'),
  ('22222222-2222-2222-2222-222222222222','employee');
insert into public.user_companies values
  ('11111111-1111-1111-1111-111111111111','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  ('22222222-2222-2222-2222-222222222222','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');

-- CASO A: SEM POLITICA PUBLICADA. Empresa sem nenhuma linha em monitoring_policies.
select 'E112-A sem politica publicada -> recusada (0 linhas)' as caso,
       (select count(*) from public.aceite_captura_vigente('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')) as linhas,
       case when (select count(*) from public.aceite_captura_vigente('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')) = 0 then 'PASS' else 'FAIL' end as resultado;

-- CASO B: COM POLITICA PUBLICADA, SEM ACEITE. Admin publica a politica; ninguem aceitou.
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
insert into public.monitoring_policies (company_id, version, collected_items, published)
values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','2027-01',array['screen'],true);
reset role; reset request.jwt.claim.sub;
select 'E112-B politica publicada sem aceite -> recusada (0 linhas, consent_id nulo)' as caso,
       (select count(*) from public.aceite_captura_vigente('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')) as linhas,
       case when (select consent_id from public.aceite_captura_vigente('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')) is null then 'PASS' else 'FAIL' end as resultado;

-- CASO C: COM POLITICA PUBLICADA + ACEITE VIGENTE. Admin registra o aceite; a funcao devolve a linha.
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
insert into public.monitoring_policy_consents (company_id, policy_id, policy_version, employee_name, signer_name)
select company_id, id, version, 'Ana', 'Ana' from public.monitoring_policies where version='2027-01' and published = true;
reset role; reset request.jwt.claim.sub;
select 'E112-C politica publicada + aceite vigente -> liberada (1 linha, consent_id preenchido)' as caso,
       (select count(*) from public.aceite_captura_vigente('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')) as linhas,
       case when (select consent_id from public.aceite_captura_vigente('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')) is not null then 'PASS' else 'FAIL' end as resultado;

-- CASO D: ACEITE REVOGADO. O admin revoga o aceite; o porteiro (service_role) deixa de ver aceite vigente.
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
select public.revogar_aceite_captura((select id from public.monitoring_policy_consents where employee_name='Ana' limit 1));
reset role;
set role service_role;
select 'E112-D aceite revogado -> consent_id nulo' as caso,
       (select consent_id from public.aceite_captura_vigente('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')) as consent_id,
       case when (select consent_id from public.aceite_captura_vigente('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')) is null then 'PASS' else 'FAIL' end as resultado;
reset role;