-- Comportamento da FK de whatsapp_message_logs apos a migration de retencao.
--
-- Prova o defeito que a migration corrige: com ON DELETE NO ACTION (o default
-- herdado de 20251219152952:53), apagar uma violacao antiga FALHA sempre que ela
-- gerou mensagem de WhatsApp — e e exatamente isso que o expurgo por retencao
-- tentaria fazer em producao, onde o canal WhatsApp tem trafego real.
\set ON_ERROR_STOP on
\set QUIET on

create table public.security_violations (
  id uuid not null default gen_random_uuid() primary key,
  company_id uuid,
  employee_name text,
  severity text,
  created_at timestamptz not null default now()
);

-- Reproduz o estado ANTES: FK sem clausula ON DELETE.
create table public.whatsapp_message_logs (
  id uuid not null default gen_random_uuid() primary key,
  recipient_number text not null,
  message_type text not null default 'alert',
  message_content text not null,
  status text not null default 'pending',
  violation_id uuid references public.security_violations(id),
  created_at timestamptz not null default now()
);

create table public.screen_captures (
  id uuid primary key default gen_random_uuid(), company_id uuid,
  captured_at timestamptz not null default now()
);
create table public.keystroke_logs (
  id uuid primary key default gen_random_uuid(), company_id uuid,
  recorded_at timestamptz not null default now()
);
-- Em producao `activities` NAO e tabela: e view auto-atualizavel sobre
-- activity_logs (types.ts gera Insert/Update para ela). A fixture anterior a
-- criava como tabela e por isso o teste passava enquanto o deploy real
-- quebrava com SQLSTATE 42809.
create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  activity_type text not null,
  description text not null,
  entity_id uuid not null default gen_random_uuid(),
  entity_type text not null,
  user_id uuid,
  created_at timestamptz not null default now()
);
create view public.activities as
  select id, activity_type, description, entity_id, entity_type,
         user_id as employee_id, created_at, 0::numeric as productivity_score
    from public.activity_logs;
create table public.data_retention_policies (
  id uuid primary key default gen_random_uuid(), company_id uuid,
  data_type text not null, retention_days integer not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- pg_cron e pg_net nao existem num Postgres cru. Os dublês abaixo deixam a
-- parte 3 da migration rodar sem erro; o que este arquivo PROVA e a parte 1
-- (a FK) e a parte 2 (os indices), que sao as de risco de comportamento.
create schema if not exists cron;
create table cron.job (jobid bigserial primary key, jobname text, command text);
insert into cron.job (jobname, command) values
  ('exemplo', 'select net.http_post(url:=''https://x/functions/v1/y'', headers:=jsonb_build_object(''apikey'',''chave-de-referencia''), body:=''{}''::jsonb);');
create or replace function cron.schedule(text, text, text) returns bigint language sql as $$ select 1::bigint $$;
create or replace function cron.unschedule(text) returns boolean language sql as $$ select true $$;
create table public.cron_secrets (
  name text primary key,
  secret text not null default replace(gen_random_uuid()::text, '-', '')
);

\set QUIET off
do $t$
declare v_id uuid;
begin
  insert into public.security_violations (employee_name, severity) values ('Fulano','high') returning id into v_id;
  insert into public.whatsapp_message_logs (recipient_number, message_content, violation_id)
  values ('+5511999999999', 'alerta', v_id);

  begin
    delete from public.security_violations where id = v_id;
    raise exception 'FALHOU: o delete deveria ter sido recusado pela FK NO ACTION';
  exception when foreign_key_violation then
    raise notice 'ok   defeito confirmado ANTES: DELETE recusado pela FK sem ON DELETE';
  end;
end
$t$;

\set QUIET on
\i supabase/migrations/20261202060000_retencao_fk_e_cron.sql
-- Reaplicacao: o deploy roda `supabase db push --include-all`.
\i supabase/migrations/20261202060000_retencao_fk_e_cron.sql
\set QUIET off

do $t$
declare v_id uuid; v_n int; v_tipo char;
begin
  select con.confdeltype into v_tipo
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
   where rel.relname = 'whatsapp_message_logs' and con.contype = 'f';
  assert v_tipo = 'n', format('FK deveria ser SET NULL (n), e %s', v_tipo);
  raise notice 'ok   FK recriada com ON DELETE SET NULL';

  select id into v_id from public.security_violations limit 1;
  delete from public.security_violations where id = v_id;
  raise notice 'ok   DEPOIS da migration o expurgo da violacao passa';

  select count(*) into v_n from public.whatsapp_message_logs where violation_id is null;
  assert v_n = 1, 'o log da mensagem deveria sobreviver com vinculo nulo';
  raise notice 'ok   o log do WhatsApp sobrevive: prova de notificacao preservada';

  select count(*) into v_n from pg_indexes
   where schemaname = 'public' and indexname in
     ('screen_captures_captured_at_idx','keystroke_logs_recorded_at_idx','activity_logs_created_at_idx');
  assert v_n = 3, format('indices de expurgo faltando: %s de 3', v_n);
  raise notice 'ok   os 3 indices que o expurgo usa existem (o de activities vai para a tabela base)';

  assert (select relkind from pg_class where oid = 'public.activities'::regclass) = 'v',
    'a fixture deve manter activities como VIEW, como em producao';
  assert not exists (select 1 from pg_indexes
                      where schemaname = 'public' and indexname = 'activities_created_at_idx'),
    'nao deve existir indice com nome da view';
  raise notice 'ok   nenhum indice foi tentado sobre a view';

  delete from public.activities where created_at < now() - interval '1 day';
  raise notice 'ok   DELETE pela view activities funciona (view auto-atualizavel)';

  select count(*) into v_n from public.cron_secrets where name = 'data-retention-enforcer';
  assert v_n = 1, 'segredo do cron nao foi criado';
  raise notice 'ok   segredo do cron criado (e reaplicar nao duplica)';

  raise notice '%', 'TODOS OS CASOS PASSARAM';
end
$t$;
