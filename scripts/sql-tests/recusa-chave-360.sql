-- Recusa de chave na porta indicadores-360 tem de aparecer na vigilia (E318).
--
-- Prova o defeito medido em producao em 30/12: a porta respondia 42501 e a
-- recusa NAO entrava em `indicadores_360_leituras` (contador parado em 1 depois
-- de duas recusas), porque a migracao chamava dblink_exec com o nome de conexao
-- 'vigia360-receita', que nao existe. Sem a linha, `falhas_24h` fica em 0 e
-- `consome com a chave errada` passa despercebido -- que e o proposito da E318.
--
-- A receita da conexao e simulada aqui com uma senha qualquer: o teste prova o
-- que importa, que a recusa e gravada fora da transacao que o RAISE desfaz.
\set ON_ERROR_STOP on
\set QUIET on

create schema if not exists extensions;
-- pgcrypto no esquema extensions, como no Supabase.
create extension if not exists pgcrypto with schema extensions;
-- papeis do Supabase: o run.sh ja cria no cluster; aqui cobrimos o ensaio avulso.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
end $$;

\i supabase/migrations/20261230010000_porta_indicadores_360_sentinela.sql
\i supabase/migrations/20261230100000_porta_indicadores_360_chave_do_promo_360.sql
\i supabase/migrations/20261230120000_vigia_indicadores_360.sql

-- A receita: a migracao tenta fechar sozinha e, sem a GUC da conexao, apenas
-- avisa. Aqui ela entra como entraria em producao.
insert into public.cron_secrets (name, secret)
values ('indicadores-360-registro', repeat('a', 64))
on conflict (name) do update set secret = excluded.secret;

do $$
declare
  v_antes bigint;
  v_depois bigint;
  v_erro text;
begin
  select count(*) into v_antes from public.indicadores_360_leituras;

  begin
    perform public.indicadores_360_sentinela('chave-que-nao-existe');
    raise exception 'a porta ACEITOU uma chave errada';
  exception when sqlstate '42501' then
    v_erro := sqlerrm;
  end;

  select count(*) into v_depois from public.indicadores_360_leituras;

  if v_erro is null or v_erro not like 'chave invalida%' then
    raise exception 'recusa mudou de mensagem: %', v_erro;
  end if;

  if v_depois <> v_antes + 1 then
    raise exception 'recusa NAO foi gravada: antes % depois %', v_antes, v_depois;
  end if;

  if not exists (
    select 1 from public.indicadores_360_leituras
     where ok = false and erro = 'chave_invalida'
  ) then
    raise exception 'linha de recusa nao tem ok=false/erro=chave_invalida';
  end if;

  -- Sem a receita a porta continua respondendo 42501; so nao registra.
  delete from public.cron_secrets where name = 'indicadores-360-registro';
  select count(*) into v_antes from public.indicadores_360_leituras;
  begin
    perform public.indicadores_360_sentinela('outra-chave-errada');
    raise exception 'a porta ACEITOU uma chave errada sem receita';
  exception when sqlstate '42501' then
    null;
  end;
  select count(*) into v_depois from public.indicadores_360_leituras;
  if v_depois <> v_antes then
    raise exception 'sem receita a recusa foi gravada (% -> %)', v_antes, v_depois;
  end if;

  raise notice 'recusa de chave: respondida, gravada e contada';
end $$;

-- Em producao a receita 'indicadores-360-registro' nao existe (o bloco de
-- fechamento da migration desiste sem a GUC supabase.dbl_link_password). A
-- vigia nao pode depender disso: cai para 'promo360-chave', ja entregue.
do $$
declare
  v_antes bigint;
  v_depois bigint;
begin
  delete from public.cron_secrets where name in ('indicadores-360-registro', 'promo360-chave');
  insert into public.cron_secrets (name, secret) values ('promo360-chave', repeat('b', 64));
  select count(*) into v_antes from public.indicadores_360_leituras;

  begin
    perform public.indicadores_360_sentinela('chave-errada-sem-receita-propria');
  exception when sqlstate '42501' then
    null;
  end;

  select count(*) into v_depois from public.indicadores_360_leituras;
  if v_depois <> v_antes + 1 then
    raise exception 'sem a receita propria a recusa nao foi gravada pela promo360-chave (% -> %)',
      v_antes, v_depois;
  end if;

  delete from public.cron_secrets where name = 'promo360-chave';
  raise notice 'recusa de chave: gravada pela receita de reserva';
end $$;
