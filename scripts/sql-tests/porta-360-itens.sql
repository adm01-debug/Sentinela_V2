-- E318: o que o coletor do Promo 360 exige de cada item da porta indicadores-360:
-- referencia_abrir e endereco https de uma tela que existe, e o recorte nao leva
-- `setor` (no 360 e o setor do cadastro do DP; valor do Sentinela ali e recusado
-- com chave_nao_casa). Tabelas so com as colunas que a porta le.

\set ON_ERROR_STOP on
\set QUIET on

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
end $$;

\i supabase/migrations/20261230010000_porta_indicadores_360_sentinela.sql
\i supabase/migrations/20261230100000_porta_indicadores_360_chave_do_promo_360.sql
\i supabase/migrations/20261230120000_vigia_indicadores_360.sql
\i supabase/migrations/20270101010000_recusa_chave_360_devolvida.sql
\i supabase/migrations/20270104090000_indicadores_360_itens_aceitos.sql

create table if not exists public.devices (is_active boolean, last_seen timestamptz);
create table if not exists public.security_violations (
  id int, severity text, status text, violation_type text, policy_name text,
  read boolean, created_at timestamptz, resolved_at timestamptz);
create table if not exists public.violation_actions (violation_id int, created_at timestamptz);
create table if not exists public.violation_disputes (status text, created_at timestamptz, resolved_at timestamptz);
create table if not exists public.file_transfers (direction text, verdict text, occurred_at timestamptz);
create table if not exists public.dsar_requests (status text, created_at timestamptz);

insert into public.devices values (true, now()), (true, now() - interval '3 days'), (false, now());
insert into public.security_violations values
  (1, 'high', 'open', 'usb', 'Regra A', false, now(), null),
  (2, 'low', 'open', 'site', 'Regra B', false, now(), null),
  (3, 'low', 'resolved', 'site', 'Regra B', true, now(), now());
insert into public.violation_actions values (3, now());
insert into public.violation_disputes values ('pending', now(), null), ('approved', now(), now());
insert into public.file_transfers values ('out', 'blocked', now());
insert into public.dsar_requests values ('pending', now());
insert into public.indicadores_360_chaves (nome, chave_hash)
values ('teste-itens', encode(extensions.digest('chave-boa', 'sha256'), 'hex'));

-- A estreia (05/01/2027) e recuada so neste banco descartavel, para haver item.
do $$ begin
  execute replace(pg_get_functiondef('public.indicadores_360_sentinela(text)'::regprocedure),
    'DATE ''2027-01-05''', 'DATE ''2020-01-01''');
end $$;

do $$
declare
  v_itens jsonb := public.indicadores_360_sentinela('chave-boa')->'itens';
  v_ruim  jsonb;
begin
  select jsonb_agg(i) into v_ruim from jsonb_array_elements(v_itens) i
   where coalesce(i->>'referencia_abrir', '') !~
     '^https://sentinela-v2\.vercel\.app/(devices|violations|admin/file-transfers|admin/dispute-metrics|admin/dsar)$';
  if v_ruim is not null then
    raise exception 'referencia_abrir fora do contrato: %', v_ruim;
  end if;
  if exists (select 1 from jsonb_array_elements(v_itens) i where i->'recorte'->>'setor' is not null) then
    raise exception 'item com setor: %', v_itens;
  end if;
  if (select (i->>'valor')::int from jsonb_array_elements(v_itens) i where i->>'codigo' = 'P11.F2.I01') is distinct from 2
     or (select (i->>'valor')::int from jsonb_array_elements(v_itens) i where i->>'codigo' = 'P11.F2.I02') is distinct from 3 then
    raise exception 'total de violacoes errado: %', v_itens;
  end if;
  if exists (select 1 from jsonb_array_elements(v_itens) i where i->>'codigo' in ('P11.F2.I04', 'P11.F3.I06')) then
    raise exception 'indicador sem chave no contrato foi enviado: %', v_itens;
  end if;
  raise notice 'ok   % itens, todos com endereco https e sem setor', jsonb_array_length(v_itens);
end $$;
