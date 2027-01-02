-- O job `sync-fonte-externa-every-6h` NUNCA sincronizou nada.
--
-- Por que: a edge function `sync-fonte-externa` exige `fonte` no corpo
-- (`singu`, `departamento_pessoal` ou `promo_gifts`) e responde
-- 400 {"error":"fonte invalida"} sem ela; a 20261207030000 agendou o job com
-- body {"trigger":"cron"}, ou seja, sem `fonte`. O `cron.job_run_details`
-- mostrava `succeeded` porque o pg_cron so enfileira o `net.http_post`; o
-- resultado real ficava em `fonte_sync_runs`, cujo ultimo sucesso era
-- 2026-12-08. Medido em 2026-12-12: 400 em toda execucao do job.
--
-- Tambem troca um disparo unico por tres jobs escalonados (minutos 17, 22 e
-- 27): o Singu pagina 59.346 empresas e, disparado em paralelo com as outras
-- duas fontes, ja estourou o statement timeout da origem.
--
-- Cada job le o segredo do cofre `public.cron_secrets` (padrao da
-- 20261212233000: nenhum segredo literal no comando do cron).

do $cron$
declare
  v_apikey text;
  v_secret text;
  v_cmd    text;
  v_url    text := 'https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/sync-fonte-externa';
  v_jobs   text[] := array[
    'sync-singu-every-6h|singu|17 */6 * * *',
    'sync-dp-every-6h|departamento_pessoal|22 */6 * * *',
    'sync-promo-gifts-every-6h|promo_gifts|27 */6 * * *'
  ];
  v_parte  text[];
  i        int;
begin
  -- Preview/branch sem pg_cron: sem o schema cron nao ha job para ler nem
  -- (re)agendar. Em producao a extensao existe e o bloco roda normalmente.
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise notice 'pg_cron ausente neste ambiente: cron nao agendado';
    return;
  end if;

  select secret into v_apikey from public.cron_secrets where name = 'public-apikey';
  select secret into v_secret from public.cron_secrets where name = 'sync-fonte-externa';
  if v_apikey is null then
    raise exception 'cofre sem a chave publicavel public-apikey';
  end if;
  if v_secret is null then
    raise exception 'cofre sem o segredo sync-fonte-externa';
  end if;

  -- job antigo: corpo sem `fonte`, 400 em toda execucao
  if exists (select 1 from cron.job where jobname = 'sync-fonte-externa-every-6h') then
    perform cron.unschedule('sync-fonte-externa-every-6h');
    raise notice 'job sync-fonte-externa-every-6h removido (corpo sem fonte)';
  end if;

  for i in 1 .. array_length(v_jobs, 1) loop
    v_parte := string_to_array(v_jobs[i], '|');
    v_cmd := format(
      'select net.http_post(url:=%L, headers:=jsonb_build_object(''Content-Type'',''application/json'',''apikey'',(select secret from public.cron_secrets where name=''public-apikey''),''x-cron-secret'',(select secret from public.cron_secrets where name=''sync-fonte-externa'')), timeout_milliseconds:=180000, body:=%L::jsonb);',
      v_url,
      '{"fonte":"' || v_parte[2] || '"}'
    );

    -- Reaplicavel: o deploy roda `supabase db push --include-all`.
    if exists (select 1 from cron.job where jobname = v_parte[1]) then
      perform cron.unschedule(v_parte[1]);
    end if;
    perform cron.schedule(v_parte[1], v_parte[3], v_cmd);
    raise notice 'job % agendado (%): fonte %', v_parte[1], v_parte[3], v_parte[2];
  end loop;
end
$cron$;

-- Prova: existem 3 jobs, cada um com `fonte` no corpo, lendo o cofre, e o job
-- antigo (sem fonte) nao voltou.
do $prova$
declare
  v_jobs      int;
  v_sem_fonte int;
  v_literal   int;
begin
  -- Preview/branch sem pg_cron: sem o schema cron nao ha job para ler nem
  -- (re)agendar. Em producao a extensao existe e o bloco roda normalmente.
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise notice 'pg_cron ausente neste ambiente: cron nao agendado';
    return;
  end if;

  select count(*) into v_jobs
  from cron.job
  where jobname in ('sync-singu-every-6h', 'sync-dp-every-6h', 'sync-promo-gifts-every-6h');

  if v_jobs <> 3 then
    raise exception 'esperava 3 jobs de sync por fonte, achei %', v_jobs;
  end if;

  select count(*) into v_sem_fonte
  from cron.job
  where jobname in ('sync-singu-every-6h', 'sync-dp-every-6h', 'sync-promo-gifts-every-6h')
    and position('"fonte"' in command) = 0;

  if v_sem_fonte > 0 then
    raise exception '% job(s) de sync sem fonte no corpo', v_sem_fonte;
  end if;

  -- Escopo: os jobs de sync por fonte que este arquivo gerencia. Os jobs legados
  -- (behavioral-baseline-builder, siem-forwarder, data-retention-enforcer) nasceram
  -- com o cabecalho literal em 20261202020000/030000/060000 e sao reescritos para
  -- ler o cofre em 20261212233000_cron_secrets_fora_do_job.sql, que roda depois.
  -- A prova global (todos os jobs) fica la; aqui a prova e sobre o que este arquivo
  -- acabou de criar.
  select count(*) into v_literal
  from cron.job
  where jobname like 'sync-%'
    and position('x-cron-secret' in command) > 0
    and position('cron_secrets' in command) = 0;

  if v_literal > 0 then
    raise exception '% job(s) com x-cron-secret literal', v_literal;
  end if;

  if exists (select 1 from cron.job where jobname = 'sync-fonte-externa-every-6h') then
    raise exception 'job antigo sem fonte continua agendado';
  end if;
end
$prova$;