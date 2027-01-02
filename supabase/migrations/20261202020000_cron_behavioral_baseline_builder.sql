-- Agenda o builder de baseline comportamental (UEBA).
--
-- Por que: `risk-score-calculator` faz `if (baselines.length === 0 || ...) return null`
-- quando `behavioral_baselines` esta vazia — e ela estava, porque a funcao que
-- a alimenta (`behavioral-baseline-builder`) foi removida na #305 por nao ter
-- chamador. Nao tinha chamador porque faltava exatamente este job. Resultado:
-- `user_risk_scores` nunca recebia linha, o alerta de delta >2 sigma nunca
-- disparava e as telas /admin/ueba* e /admin/mitre ficavam permanentemente
-- vazias. A funcao volta no mesmo PR que este agendamento.
--
-- Diario as 04:12 UTC: depois do cleanup das 03:00/03:10 e antes do digest das
-- 09:00, e fora dos slots :05/:20/:35 dos crons horarios — nenhuma colisao.
-- A janela do baseline e de 30 dias, entao rodar uma vez por dia basta.

-- Segredo proprio da funcao (o gate `requireCronOrServiceRole` le daqui).
insert into public.cron_secrets (name) values ('behavioral-baseline-builder')
on conflict (name) do nothing;

do $cron$
declare
  v_jobname text := 'behavioral-baseline-builder-daily';
  v_fn      text := 'behavioral-baseline-builder';
  v_secret  text;
  v_apikey  text;
  v_cmd     text;
begin
  -- Preview/branch sem pg_cron: sem o schema cron nao ha job para ler nem
  -- (re)agendar. Em producao a extensao existe e o bloco roda normalmente.
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise notice 'pg_cron ausente neste ambiente: cron nao agendado';
    return;
  end if;

  select secret into v_secret from public.cron_secrets where name = v_fn;
  if v_secret is null then
    raise exception 'segredo ausente para %', v_fn;
  end if;

  -- A anon key nao pode entrar no repo: e reaproveitada de um job que ja existe
  -- em producao. Mesma tecnica da migration 20261123220000.
  select coalesce(
           substring(command from '''apikey''\s*,\s*''([^'']+)'''),
           substring(command from '''apikey''\s*:\s*''([^'']+)'''),
           substring(command from 'Bearer ([A-Za-z0-9_\.\-]+)')
         )
    into v_apikey
    from cron.job
   where command like '%/functions/v1/%'
     and coalesce(
           substring(command from '''apikey''\s*,\s*''([^'']+)'''),
           substring(command from '''apikey''\s*:\s*''([^'']+)'''),
           substring(command from 'Bearer ([A-Za-z0-9_\.\-]+)')
         ) is not null
   order by jobid
   limit 1;

  -- Ambiente novo/CI nao tem job anterior de onde copiar a chave; o cofre

  -- (20261123220000_cron_secrets_auth_jobs.sql) e a fonte correta.

  if v_apikey is null then

    select secret into v_apikey from public.cron_secrets where name = 'public-apikey';

  end if;


  if v_apikey is null then
    -- Sem job de referencia nao da para montar a chamada sem escrever a chave
    -- aqui. Falhar e o certo: job com apikey errada responde 401 em silencio a
    -- cada execucao, e foi assim que o cron do SLA caiu na #268.
    raise exception
      'nenhum job existente em cron.job com apikey para reaproveitar: agende % pelo painel',
      v_jobname;
  end if;

  v_cmd := format(
    'select net.http_post(url:=%L, headers:=jsonb_build_object(''Content-Type'',''application/json'',''apikey'',%L,''Authorization'',%L,''x-cron-secret'',%L), timeout_milliseconds:=60000, body:=%L::jsonb);',
    'https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/' || v_fn,
    v_apikey,
    'Bearer ' || v_apikey,
    v_secret,
    '{"trigger":"cron"}'
  );

  -- Reaplicavel: o deploy roda `supabase db push --include-all`.
  if exists (select 1 from cron.job where jobname = v_jobname) then
    perform cron.unschedule(v_jobname);
  end if;
  perform cron.schedule(v_jobname, '12 4 * * *', v_cmd);
  raise notice 'job % agendado (12 4 * * *)', v_jobname;
end
$cron$;
