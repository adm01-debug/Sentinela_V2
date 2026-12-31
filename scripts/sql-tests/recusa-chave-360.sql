-- Recusa de chave na porta indicadores-360 tem de aparecer na vigilia (E318).
--
-- Prova o defeito medido em producao em 30/12: a porta respondia 42501 e a
-- recusa NAO entrava em `indicadores_360_leituras` (contador parado em 1 depois
-- de duas recusas), porque o RAISE desfazia o proprio registro. Sem a linha,
-- `falhas_24h` fica em 0 e "consumidor com a chave errada" passa despercebido --
-- que e o proposito da E318.
--
-- A correcao (mural 8696): a porta nao lanca, DEVOLVE `credencial_ok: false` e
-- grava a linha na mesma transacao; a edge function publicada vira 401.
-- Sem dblink, sem segunda conexao, sem segredo de banco.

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
-- E319: a correcao vive em mudanca NOVA (a 20261230120000 ja esta aplicada
-- em producao e nao se edita). Aplicar a mudanca nova por cima e o que
-- producao faz ao subir.
\i supabase/migrations/20270101010000_recusa_chave_360_devolvida.sql

do $$
declare
  v_antes  bigint;
  v_depois bigint;
  v_saida  jsonb;
begin
  select count(*) into v_antes from public.indicadores_360_leituras;

  -- Nao lanca: devolve a recusa.
  v_saida := public.indicadores_360_sentinela('chave-que-nao-existe');

  if (v_saida->>'credencial_ok') is distinct from 'false' then
    raise exception 'a porta nao marcou credencial_ok=false: %', v_saida;
  end if;
  if v_saida->>'erro' <> 'credencial_recusada' then
    raise exception 'recusa sem codigo: %', v_saida;
  end if;
  if v_saida ? 'itens' then
    raise exception 'recusa nao pode devolver indicadores: %', v_saida;
  end if;

  select count(*) into v_depois from public.indicadores_360_leituras;
  if v_depois <> v_antes + 1 then
    raise exception 'recusa NAO foi gravada: antes % depois %', v_antes, v_depois;
  end if;
  if not exists (
    select 1 from public.indicadores_360_leituras
     where ok = false and erro = 'chave_invalida' and consumidor is null
  ) then
    raise exception 'linha de recusa nao tem ok=false/erro=chave_invalida';
  end if;

  -- A recusa entra na conta da vigilia: e isso que acende o alerta.
  if (public.indicadores_360_vigia()->>'falhas_24h')::int < 1 then
    raise exception 'recusa nao apareceu em falhas_24h';
  end if;

  -- A recusa NAO pode derrubar a leitura de quem tem chave boa.
  insert into public.indicadores_360_chaves (nome, empresa_id, chave_hash)
  values ('teste-do-registro', null, encode(extensions.digest('chave-boa', 'sha256'), 'hex'));
  v_saida := public.indicadores_360_sentinela('chave-boa');
  if not (v_saida ? 'itens') then
    raise exception 'chave valida nao devolveu itens: %', v_saida;
  end if;
  if v_saida ? 'credencial_ok' then
    raise exception 'contrato da chave valida mudou: %', v_saida;
  end if;

  select count(*) into v_depois from public.indicadores_360_leituras where ok;
  if v_depois <> 1 then
    raise exception 'leitura valida nao foi gravada: %', v_depois;
  end if;

  raise notice 'ok   recusa devolvida e gravada; chave valida continua lendo';

  -- A vigilia nao pode depender de conexao extra: nada de dblink, nada de
  -- segredo de banco para isso. A recusa e um INSERT na mesma transacao.

  raise notice 'TODOS OS CASOS PASSARAM';
end $$;
