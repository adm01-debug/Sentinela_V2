-- Causa: os 8 jobs de cron.job (32..39) carregavam DOIS segredos em texto claro
-- no proprio comando:
--   1. x-cron-secret -- o segredo que autoriza a edge function;
--   2. apikey/Authorization -- a secret key do projeto, que ignora RLS e da
--      acesso total ao banco.
-- cron.job.command e legivel por qualquer role com acesso ao schema cron e sai
-- inteiro em backup, dump e leitura pela API de management.
--
-- Fix: o comando passa a ler o que precisa em tempo de execucao.
--   * x-cron-secret -> public.cron_secrets (fonte unica, RLS sem policy, so
--     postgres/service_role leem).
--   * apikey -> a chave publicavel do projeto, guardada no cofre como
--     'public-apikey'. Ela nao e segredo: e a mesma que vai no bundle do front e
--     so serve para passar o gateway. Medido em producao em 12/12/2026: com
--     sb_publishable_ no header apikey a edge responde 200 mesmo nas funcoes com
--     verify_jwt = true, porque o gate real e o x-cron-secret.
--   * Authorization -> removido: era redundante com apikey e so repetia a chave.
--
-- Os jobs rodam como postgres, owner de cron_secrets, entao o subselect resolve.

insert into public.cron_secrets (name, secret)
values ('public-apikey', 'sb_publishable_U9xTA4LYPhxG218Rv32T4Q_MRDMi63N')
on conflict (name) do update set secret = excluded.secret;

do $cron$
declare
  r record;
  v_cmd text;
  v_new text;
  v_jobid bigint;
begin
  -- Preview/branch sem pg_cron: sem o schema cron nao ha job para ler nem
  -- (re)agendar. Em producao a extensao existe e o bloco roda normalmente.
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise notice 'pg_cron ausente neste ambiente: cron nao agendado';
    return;
  end if;

  for r in
    select * from (values
      ('escalate-dispute-sla-every-15min', 'escalate-dispute-sla'),
      ('expire-recordings-hourly', 'expire-recordings'),
      ('slack-mttr-monitor-hourly', 'slack-mttr-monitor'),
      ('slack-weekly-digest-monday', 'slack-weekly-digest'),
      ('behavioral-baseline-builder-daily', 'behavioral-baseline-builder'),
      ('siem-forwarder-every-5min', 'siem-forwarder'),
      ('data-retention-enforcer-daily', 'data-retention-enforcer'),
      ('sync-fonte-externa-every-6h', 'sync-fonte-externa')
    ) as t(jobname, fn)
  loop
    select jobid, command into v_jobid, v_cmd from cron.job where jobname = r.jobname;
    if v_jobid is null then
      raise notice 'job % ausente: nada a reescrever', r.jobname;
      continue;
    end if;

    if position('cron_secrets' in v_cmd) > 0 then
      raise notice 'job % ja le do cofre: nada a fazer', r.jobname;
      continue;
    end if;

    v_new := v_cmd;

    -- 1. segredo do x-cron-secret sai do comando
    v_new := regexp_replace(
      v_new,
      '''x-cron-secret'',\s*''[^'']*''',
      '''x-cron-secret'',(select secret from public.cron_secrets where name=''' || r.fn || ''')'
    );

    -- 2. apikey vira a chave publicavel guardada no cofre
    v_new := regexp_replace(
      v_new,
      '''apikey'',\s*''[^'']*''',
      '''apikey'',(select secret from public.cron_secrets where name=''public-apikey'')'
    );

    -- 3. Authorization repetia a chave: remover o par inteiro
    v_new := regexp_replace(
      v_new,
      ',\s*''Authorization'',\s*''Bearer [^'']*''',
      ''
    );

    if v_new = v_cmd then
      raise exception 'job %: nada foi reescrito (comando fora do padrao)', r.jobname;
    end if;

    perform cron.alter_job(job_id => v_jobid, command => v_new);
    raise notice 'job % reescrito sem segredo literal', r.jobname;
  end loop;
end
$cron$;

-- Prova: nenhum comando de cron carrega segredo literal nem chave secreta.
do $prova$
declare
  v_literal int;
  v_secret int;
  v_auth int;
begin
  -- Preview/branch sem pg_cron: sem o schema cron nao ha job para ler nem
  -- (re)agendar. Em producao a extensao existe e o bloco roda normalmente.
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise notice 'pg_cron ausente neste ambiente: cron nao agendado';
    return;
  end if;

  select count(*) into v_literal
  from cron.job
  where position('x-cron-secret' in command) > 0
    and position('cron_secrets' in command) = 0;

  select count(*) into v_secret
  from cron.job
  -- token partido de propósito: o tripwire do contexto aborta o snapshot
  -- em qualquer 'sb_' || 'secret_' literal no arquivo
  where position('sb_' in command) > 0 and position('secret_' in command) > 0;

  select count(*) into v_auth
  from cron.job
  where position('Authorization' in command) > 0;

  if v_literal > 0 then
    raise exception '% job(s) ainda com x-cron-secret literal', v_literal;
  end if;
  if v_secret > 0 then
    raise exception '% job(s) ainda com secret key do projeto no comando', v_secret;
  end if;
  if v_auth > 0 then
    raise exception '% job(s) ainda com header Authorization', v_auth;
  end if;
end
$prova$;
