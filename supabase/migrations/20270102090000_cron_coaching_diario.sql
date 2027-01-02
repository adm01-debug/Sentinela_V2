-- Gera os avisos do Coaching uma vez por dia. Nada chamava a `coaching-nudge`
-- (nem botao, nem agendamento), entao a tela ficava vazia.
--
-- Um pedido por empresa ativa: com credencial de servidor a edge exige
-- `company_id`. 08:47 UTC = 05:47 em Brasilia, antes do expediente.
-- O segredo nasce no cofre `public.cron_secrets` (valor gerado pelo default).

insert into public.cron_secrets (name)
values ('coaching-nudge')
on conflict (name) do nothing;

do $cron$
begin
  -- Reaplicavel.
  if exists (select 1 from cron.job where jobname = 'coaching-nudge-daily') then
    perform cron.unschedule('coaching-nudge-daily');
  end if;

  perform cron.schedule(
    'coaching-nudge-daily',
    '47 8 * * *',
    $cmd$
    select net.http_post(
      url := 'https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/coaching-nudge',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'apikey', (select secret from public.cron_secrets where name = 'public-apikey'),
        'x-cron-secret', (select secret from public.cron_secrets where name = 'coaching-nudge')
      ),
      timeout_milliseconds := 180000,
      body := jsonb_build_object('company_id', c.id)
    )
    from public.companies c
    where c.is_active;
    $cmd$
  );
end
$cron$;
