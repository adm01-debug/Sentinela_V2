-- Agenda a sincronizacao das fontes externas (Singu, Departamento Pessoal,
-- Promo Gifts).
--
-- Por que: a 20261207020000 criou as tabelas de espelho e a edge function
-- `sync-fonte-externa` existe, mas o gate `requireCronOrServiceRole` FALHA
-- FECHADO: sem linha em `cron_secrets` com name = 'sync-fonte-externa', toda
-- chamada devolve 401 e o espelho fica vazio para sempre. A funcao tambem nao
-- tinha job em `cron.job`, ou seja, nada a disparava.
--
-- A cada 6 horas. As fontes mudam devagar (cadastro de empresas, colaboradores,
-- catalogo) e cada execucao pagina a fonte inteira; 6h mantem o espelho fresco
-- sem consumir cota das APIs de origem.
-- Minuto 17 para nao cair junto com os jobs de :00/:02/:05/:15/:20/:35.

insert into public.cron_secrets (name) values ('sync-fonte-externa')
on conflict (name) do nothing;

do $cron$
declare
  v_jobname text := 'sync-fonte-externa-every-6h';
  v_fn      text := 'sync-fonte-externa';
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

  -- A anon key nao entra no repo: e reaproveitada de um job que ja existe em
  -- producao (mesma tecnica da 20261123220000 e da 20261202030000).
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
    raise exception
      'nenhum job existente em cron.job com apikey para reaproveitar: agende % pelo painel',
      v_jobname;
  end if;

  v_cmd := format(
    'select net.http_post(url:=%L, headers:=jsonb_build_object(''Content-Type'',''application/json'',''apikey'',%L,''Authorization'',%L,''x-cron-secret'',%L), timeout_milliseconds:=120000, body:=%L::jsonb);',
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
  perform cron.schedule(v_jobname, '17 */6 * * *', v_cmd);
  raise notice 'job % agendado (17 */6 * * *)', v_jobname;
end
$cron$;