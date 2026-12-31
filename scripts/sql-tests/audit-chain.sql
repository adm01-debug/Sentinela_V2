-- Comportamento de public.audit_logs: append-only + cadeia de hash SHA-256.
--
-- Roda num banco descartavel (scripts/sql-tests/run.sh). Cada caso falha o
-- script inteiro via `assert`, entao a saida util e a ultima linha.
\set ON_ERROR_STOP on
\set QUIET on

-- Esqueleto minimo da tabela real (migration 20251219190000), sem a FK para
-- auth.users nem as policies, que exigem o ambiente Supabase.
create table public.audit_logs (
  id uuid not null default gen_random_uuid() primary key,
  user_id uuid, user_email text, user_role text,
  action text not null, entity_type text not null, entity_id text, entity_name text,
  old_values jsonb, new_values jsonb, changes jsonb,
  ip_address inet, user_agent text, request_id text,
  module text, description text, severity text default 'info',
  created_at timestamp with time zone not null default now()
);

-- Dubles do ambiente Supabase, para a guarda de papel poder ser exercitada.
create schema if not exists auth;
create table if not exists public.papel_do_teste (uid uuid, admin boolean);
create or replace function auth.uid() returns uuid language sql stable as $$
  select uid from public.papel_do_teste limit 1
$$;
create or replace function public.has_role(_user_id uuid, _role text) returns boolean
language sql stable as $$
  select coalesce((select admin from public.papel_do_teste limit 1), false)
$$;

\i supabase/migrations/20261202050000_audit_logs_worm_hash_chain.sql
\i supabase/migrations/20261202070000_verify_audit_chain_admin_e_resumo.sql
-- Reaplicacao: o deploy roda `supabase db push --include-all`.
\i supabase/migrations/20261202050000_audit_logs_worm_hash_chain.sql
\i supabase/migrations/20261202070000_verify_audit_chain_admin_e_resumo.sql

\set QUIET off
create or replace function pg_temp.esperar_erro(_sql text, _caso text) returns void
language plpgsql as $$
begin
  begin
    execute _sql;
  exception when others then
    raise notice 'ok   %  (recusado: %)', _caso, left(sqlerrm, 60);
    return;
  end;
  raise exception 'FALHOU: % deveria ter sido recusado', _caso;
end;
$$;

do $t$
declare
  v_id    uuid;
  v_n     int;
  v_red   int;
  v_sel   int;
  v_txt   text;
  v_bool  boolean;
begin
  insert into public.audit_logs (action, entity_type, entity_name, user_email, user_agent, ip_address, module)
  values ('create','employee','Fulano','a@b.com','Mozilla','10.0.0.1','rh'),
         ('update','employee','Fulano','a@b.com','Mozilla','10.0.0.1','rh'),
         ('delete','employee','Fulano','c@d.com','Chrome','10.0.0.2','rh');

  -- 1) selo preenchido e sequencial
  select count(*) into v_n from public.audit_logs
   where chain_seq is not null and length(record_hash) = 64 and length(prev_hash) = 64;
  assert v_n = 3, 'selo nao preenchido nas 3 linhas';
  raise notice 'ok   selo SHA-256 preenchido e chain_seq atribuido';

  -- 2) primeiro elo ancora em zeros
  select prev_hash = repeat('0',64) into v_bool from public.audit_logs where chain_seq = 1;
  assert v_bool, 'primeiro elo nao ancora em zeros';
  raise notice 'ok   primeiro elo ancora em 64 zeros';

  -- 3) prev_hash do elo N e o record_hash do N-1
  select count(*) into v_n from public.audit_logs a
    join public.audit_logs b on b.chain_seq = a.chain_seq - 1
   where a.prev_hash <> b.record_hash;
  assert v_n = 0, 'encadeamento quebrado no insert';
  raise notice 'ok   cada elo aponta para o record_hash do anterior';

  -- 4) cadeia intacta: verify devolve zero linhas
  select count(*) into v_n from public.verify_audit_chain();
  assert v_n = 0, 'verify acusou problema em cadeia intacta';
  raise notice 'ok   verify_audit_chain() vazio em cadeia intacta';

  -- 5..8) append-only
  perform pg_temp.esperar_erro('delete from public.audit_logs where chain_seq = 2', 'DELETE');
  perform pg_temp.esperar_erro($$update public.audit_logs set description='adulterado' where chain_seq=2$$, 'UPDATE de conteudo');
  perform pg_temp.esperar_erro($$update public.audit_logs set record_hash=repeat('f',64) where chain_seq=2$$, 'UPDATE do record_hash');
  perform pg_temp.esperar_erro($$update public.audit_logs set user_email=null where chain_seq=2$$, 'UPDATE solto de PII');

  -- 9) nada mudou
  select count(*) into v_n from public.audit_logs;
  assert v_n = 3, 'quantidade de linhas mudou apesar das recusas';
  select count(*) into v_n from public.verify_audit_chain();
  assert v_n = 0, 'cadeia ficou inconsistente apos as tentativas';
  raise notice 'ok   nada mudou depois das 4 tentativas';

  -- 10) redacao de PII limpa os 3 campos e se registra na trilha
  select id into v_id from public.audit_logs where chain_seq = 2;
  perform public.redact_audit_log_pii(v_id, 'solicitacao do titular #42');
  select count(*) into v_n from public.audit_logs
   where chain_seq = 2 and user_email is null and user_agent is null and ip_address is null
     and redacted_at is not null and redaction_reason = 'solicitacao do titular #42';
  assert v_n = 1, 'redacao nao limpou a PII nem marcou o registro';
  select count(*) into v_n from public.audit_logs
   where chain_seq = 4 and entity_type = 'audit_logs' and module = 'compliance';
  assert v_n = 1, 'a propria redacao nao entrou na trilha';
  raise notice 'ok   redacao limpa PII, marca o registro e se audita';

  -- 11) o elo redigido e reportado como nao reconferivel, sem quebra de cadeia
  select problema into v_txt from public.verify_audit_chain() where chain_seq = 2;
  assert v_txt like 'redigido em%', 'elo redigido nao foi reportado como tal';
  select count(*) into v_n from public.verify_audit_chain() where problema not like 'redigido em%';
  assert v_n = 0, 'redacao quebrou a cadeia';
  raise notice 'ok   elo redigido reportado sem acusar quebra de cadeia';

  -- 12..13) guardas da redacao
  perform pg_temp.esperar_erro(format('select public.redact_audit_log_pii(%L, %L)', (select id from public.audit_logs where chain_seq=3), '   '), 'redacao sem motivo');
  perform pg_temp.esperar_erro(format('select public.redact_audit_log_pii(%L, %L)', v_id, 'de novo'), 'redacao repetida');

  -- 14) ADULTERACAO por dentro (trigger desativado) TEM de ser detectada
  alter table public.audit_logs disable trigger trg_audit_logs_worm_update;
  update public.audit_logs set description = 'adulterado por dentro' where chain_seq = 3;
  alter table public.audit_logs enable trigger trg_audit_logs_worm_update;
  select count(*) into v_n from public.verify_audit_chain()
   where chain_seq = 3 and problema = 'record_hash nao corresponde ao conteudo';
  assert v_n = 1, 'adulteracao com trigger desativado passou sem deteccao';
  raise notice 'ok   adulteracao com trigger desativado e DETECTADA';

  -- 15) REMOCAO por dentro TEM de aparecer como elo faltando
  alter table public.audit_logs disable trigger trg_audit_logs_worm_delete;
  delete from public.audit_logs where chain_seq = 3;
  alter table public.audit_logs enable trigger trg_audit_logs_worm_delete;
  select count(*) into v_n from public.verify_audit_chain() where problema like 'elo faltando%';
  assert v_n = 1, 'remocao de linha passou sem deteccao';
  raise notice 'ok   remocao de linha e DETECTADA como elo faltando';

  -- 16) escopo por intervalo
  select count(*) into v_n from public.verify_audit_chain(1, 1);
  assert v_n = 0, 'intervalo nao esta sendo respeitado';
  raise notice 'ok   verify_audit_chain(de, ate) respeita o intervalo';

  -- 17) a cadeia continua a partir do ultimo elo existente
  insert into public.audit_logs (action, entity_type) values ('view','test');
  select max(chain_seq) into v_n from public.audit_logs;
  assert v_n = 5, format('chain_seq nao continuou: %s', v_n);
  raise notice 'ok   novo insert continua a cadeia apos remocao';

  -- 18) resumo da cadeia: o que a tela de conformidade consome
  select problemas, redigidos, selados into v_n, v_red, v_sel from public.audit_chain_status();
  assert v_red = 1, format('deveria contar 1 redigido, contou %s', v_red);
  assert v_n >= 1, 'o resumo deveria contar os problemas reais da cadeia adulterada';
  assert v_sel >= 1, 'o resumo deveria contar os registros selados';
  raise notice 'ok   audit_chain_status separa problema real de registro redigido';

  -- 19) GUARDA DE PAPEL: usuario logado sem admin nao le a trilha
  insert into public.papel_do_teste (uid, admin) values ('11111111-1111-1111-1111-111111111111', false);
  perform pg_temp.esperar_erro('select * from public.verify_audit_chain()', 'verify sem papel de admin');
  perform pg_temp.esperar_erro('select * from public.audit_chain_status()', 'resumo sem papel de admin');

  -- 20) admin volta a ler
  update public.papel_do_teste set admin = true;
  select count(*) into v_n from public.verify_audit_chain();
  assert v_n >= 1, 'admin deveria conseguir ler a verificacao';
  raise notice 'ok   admin le a trilha; usuario comum recebe erro de permissao';

  raise notice '%', 'TODOS OS CASOS PASSARAM';
end
$t$;
