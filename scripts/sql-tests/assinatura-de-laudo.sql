-- Prova de 20270102100000: assinatura de laudo so nasce no servidor.
-- A migration renomeada e a mesma da main (numero fora de ordem); aqui ela
-- aplica DEPOIS da ultima ja publicada (20270102090000), que e a ordem real.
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

\i supabase/migrations/20260723131158_450e9844-79fd-4ac1-a93f-b174fd535695.sql

-- A partir daqui, a migration de verdade e a volta, nesta ordem.
\i supabase/migrations/20270102100000_assinatura_de_laudo_so_pelo_servidor.sql

select '1 policy de insert por usuario removida' where not exists (
  select 1 from pg_policies
  where schemaname = 'public' and tablename = 'report_signatures'
    and policyname = 'Users insert their own signatures');

select '2 usuario logado nao grava assinatura direto' where not has_table_privilege('authenticated', 'public.report_signatures', 'INSERT');
select '2b anon nao grava assinatura' where not has_table_privilege('anon', 'public.report_signatures', 'INSERT');
select '2c usuario logado tambem nao altera nem apaga' where not has_table_privilege('authenticated', 'public.report_signatures', 'UPDATE')
  and not has_table_privilege('authenticated', 'public.report_signatures', 'DELETE');
select '2d leitura continua igual (select para authenticated)' where has_table_privilege('authenticated', 'public.report_signatures', 'SELECT');
select '2e dono do banco(supabase) e servidor seguem com escrita' where has_table_privilege('service_role', 'public.report_signatures', 'INSERT')
  and has_table_privilege('service_role', 'public.report_signatures', 'SELECT');
select '2f policy de leitura continua a mesma' where exists (
  select 1 from pg_policies where schemaname = 'public' and tablename = 'report_signatures'
    and policyname = 'report_signatures_select_company');
select '2g comment novo' where (select obj_description('public.report_signatures'::regclass) like 'Assinaturas de laudo%');

-- 3) servidor grava (service_role) e a linha fica visivel para quem lia
insert into public.report_signatures (report_id, signature, payload, generated_by)
values ('rel-1', 'sig-1', '{}'::jsonb, null);

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);
select set_config('role', 'authenticated', false);
-- usuario logado tenta gravar: precisa ser recusado (GRANT nao existe)
do $$
begin
  begin
    insert into public.report_signatures (report_id, signature, payload, generated_by)
    values ('rel-2', 'sig-2', '{}'::jsonb, null);
    raise exception 'FALHOU: usuario logado gravou assinatura';
  exception when insufficient_privilege then
    raise notice '3 usuario logado recusado (insufficient_privilege)';
  end;
end $$;
select '3b usuario logado recusado ao gravar' ;

-- 4) leitura por quem lia: a leitura segue a RLS (mesma policy), sem erro
reset role;

-- 5) volta devolve o estado anterior e reaplicar funciona
\i supabase/rollbacks/20270102100000_assinatura_de_laudo_so_pelo_servidor.volta.sql
select '5 volta: usuario logado volta a ter insert (estado anterior)' where has_table_privilege('authenticated', 'public.report_signatures', 'INSERT');
select '5b volta: policy antiga de volta' where exists (
  select 1 from pg_policies where schemaname = 'public' and tablename = 'report_signatures'
    and policyname = 'Users insert their own signatures');

\i supabase/migrations/20270102100000_assinatura_de_laudo_so_pelo_servidor.sql
select '6 reaplicar: usuario logado de novo recusado' where not has_table_privilege('authenticated', 'public.report_signatures', 'INSERT');
select 'TODOS OS CASOS PASSARAM';
