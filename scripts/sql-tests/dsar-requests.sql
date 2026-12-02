-- Regras de negocio do DSAR que vivem no banco (constraints + indice unico).
--
-- Um teste de TypeScript nao prova que o banco RECUSA recusa sem justificativa
-- nem que o indice unico impede duplicar o pedido aberto. Estas garantias sao
-- de constraint: so rodando dao prova.
\set ON_ERROR_STOP on
\set QUIET on

create schema if not exists auth;
create table auth.users (id uuid primary key default gen_random_uuid());
create table public.companies (id uuid primary key default gen_random_uuid());
create table public.employees (id uuid primary key default gen_random_uuid(), name text);
create table public.papel_do_teste (uid uuid, admin boolean);
create or replace function auth.uid() returns uuid language sql stable as $$
  select uid from public.papel_do_teste limit 1
$$;
create or replace function public.has_role(_user_id uuid, _role text) returns boolean
language sql stable as $$
  select coalesce((select admin from public.papel_do_teste limit 1), false)
$$;

\i supabase/migrations/20261202080000_dsar_requests.sql
-- Reaplicacao: o deploy roda `supabase db push --include-all`.
\i supabase/migrations/20261202080000_dsar_requests.sql

\set QUIET off
create or replace function pg_temp.esperar_erro(_sql text, _caso text) returns void
language plpgsql as $$
begin
  begin
    execute _sql;
  exception when others then
    raise notice 'ok   %  (recusado: %)', _caso, left(sqlerrm, 70);
    return;
  end;
  raise exception 'FALHOU: % deveria ter sido recusado', _caso;
end;
$$;

do $t$
declare v_id uuid; v_n int; v_due timestamptz;
begin
  insert into public.dsar_requests (subject_email, request_type, details)
  values ('titular@exemplo.com', 'access', 'quero saber o que voces guardam')
  returning id, due_at into v_id, v_due;

  -- 1) prazo legal de 15 dias ja nasce no registro
  assert v_due > now() + interval '14 days' and v_due < now() + interval '16 days',
    format('due_at fora do prazo legal: %s', v_due);
  raise notice 'ok   due_at nasce com o prazo de 15 dias da LGPD';

  -- 2) indice unico: mesmo titular, mesmo tipo, pedido ainda aberto
  perform pg_temp.esperar_erro(
    $q$insert into public.dsar_requests (subject_email, request_type) values ('TITULAR@exemplo.com','access')$q$,
    'pedido duplicado do mesmo titular e tipo (case-insensitive)');

  -- 3) tipo diferente do mesmo titular e permitido
  insert into public.dsar_requests (subject_email, request_type) values ('titular@exemplo.com','erasure');
  raise notice 'ok   tipo diferente do mesmo titular e aceito';

  -- 4) recusa SEM justificativa e recusada pelo banco
  perform pg_temp.esperar_erro(
    format($q$update public.dsar_requests set status='rejected', handled_at=now() where id=%L$q$, v_id),
    'recusa sem justificativa');

  -- 5) atendimento SEM data e recusado
  perform pg_temp.esperar_erro(
    format($q$update public.dsar_requests set status='fulfilled' where id=%L$q$, v_id),
    'atendimento sem handled_at');

  -- 6) recusa com justificativa e data passa
  update public.dsar_requests
     set status='rejected', resolution_notes='titular nao comprovou identidade', handled_at=now()
   where id = v_id;
  raise notice 'ok   recusa com justificativa e data e aceita';

  -- 7) com o pedido fechado, o mesmo titular pode abrir de novo
  insert into public.dsar_requests (subject_email, request_type) values ('titular@exemplo.com','access');
  raise notice 'ok   pedido fechado libera novo pedido do mesmo tipo';

  -- 8) tipo invalido e recusado
  perform pg_temp.esperar_erro(
    $q$insert into public.dsar_requests (subject_email, request_type) values ('x@y.com','inventado')$q$,
    'request_type fora da lista do art. 18');

  -- 9) status invalido e recusado
  perform pg_temp.esperar_erro(
    $q$insert into public.dsar_requests (subject_email, request_type, status) values ('z@y.com','access','qualquer')$q$,
    'status fora da lista');

  -- 10) e-mail vazio e recusado
  perform pg_temp.esperar_erro(
    $q$insert into public.dsar_requests (subject_email, request_type) values ('','access')$q$,
    'subject_email vazio');

  -- 11) RLS esta habilitada
  select count(*) into v_n from pg_class c join pg_namespace n on n.oid=c.relnamespace
   where n.nspname='public' and c.relname='dsar_requests' and c.relrowsecurity;
  assert v_n = 1, 'RLS nao esta habilitada em dsar_requests';
  select count(*) into v_n from pg_policies where schemaname='public' and tablename='dsar_requests';
  assert v_n = 4, format('esperadas 4 policies, encontradas %s', v_n);
  raise notice 'ok   RLS habilitada com as 4 policies';

  -- 12) updated_at e tocado pelo trigger.
  --
  -- `now()` e constante dentro da transacao, entao comparar antes/depois no
  -- mesmo bloco nao prova nada. O teste envelhece o campo com o trigger
  -- desligado e confere que o UPDATE seguinte o traz de volta para now().
  alter table public.dsar_requests disable trigger trg_dsar_requests_updated_at;
  update public.dsar_requests set updated_at = now() - interval '10 days' where id = v_id;
  alter table public.dsar_requests enable trigger trg_dsar_requests_updated_at;

  select count(*) into v_n from public.dsar_requests
   where id = v_id and updated_at < now() - interval '9 days';
  assert v_n = 1, 'o campo nao ficou envelhecido: o teste nao mediria nada';

  update public.dsar_requests set resolution_notes = 'motivo revisado' where id = v_id;
  select count(*) into v_n from public.dsar_requests
   where id = v_id and updated_at >= now() - interval '1 minute';
  assert v_n = 1, 'trigger de updated_at nao disparou';
  raise notice 'ok   trigger de updated_at traz o campo de volta para agora';

  raise notice '%', 'TODOS OS CASOS PASSARAM';
end
$t$;
