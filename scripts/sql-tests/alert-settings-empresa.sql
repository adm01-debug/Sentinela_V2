-- Comportamento de alert_notification_settings depois do escopo por empresa.
--
-- Prova o defeito que a migration corrige: com UNIQUE(setting_type) existe UMA
-- linha no banco inteiro, e as 4 policies sao has_role(uid,'admin') puro — o
-- admin da empresa A le e sobrescreve a lista de destinatarios que a empresa B
-- usa para receber alerta de violacao.
\set ON_ERROR_STOP on
\set QUIET on

-- ---------------------------------------------------------------------------
-- Fixture: espelha producao no que a migration toca.
-- ---------------------------------------------------------------------------
create schema if not exists auth;
create table auth.users (
  id uuid primary key,
  raw_user_meta_data jsonb not null default '{}'::jsonb
);

create type public.app_role as enum ('admin', 'manager', 'employee', 'viewer');

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.user_companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  company_id uuid not null references public.companies(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, company_id)
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

-- auth.uid() de verdade le o JWT; aqui le um GUC, para o teste trocar de
-- usuario sem precisar de GoTrue.
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('teste.uid', true), '')::uuid
$$;

create function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles r
                  where r.user_id = _user_id and r.role = _role)
$$;

-- Copia fiel de 20261122020000_fix_tenant_rpcs_and_permission_seed.sql:34-46.
create function public.get_user_company_id(_user_id uuid)
returns uuid language sql stable security definer set search_path to 'public', 'auth' as $$
  select coalesce(
    (select uc.company_id from public.user_companies uc
      where uc.user_id = _user_id order by uc.created_at limit 1),
    (select (u.raw_user_meta_data ->> 'company_id')::uuid from auth.users u where u.id = _user_id)
  );
$$;

-- Copia fiel de 20261122020000:15-32.
create function public.user_in_company(_user_id uuid, _company_id uuid)
returns boolean language sql stable security definer set search_path to 'public', 'auth' as $$
  select (_user_id is not null) and (
    exists (select 1 from public.user_companies uc
             where uc.user_id = _user_id and uc.company_id = _company_id)
    or exists (select 1 from auth.users u
                where u.id = _user_id
                  and (u.raw_user_meta_data ->> 'company_id')::uuid = _company_id)
  );
$$;

-- Estado ANTES, como 20251218181011_cb0774eb-dc82-4592-b023-eed1681f9360.sql:2-43.
create table public.alert_notification_settings (
  id uuid primary key default gen_random_uuid(),
  setting_type text not null default 'violation_alerts',
  recipient_emails text[] not null default '{}',
  notify_critical boolean not null default true,
  notify_high boolean not null default true,
  notify_medium boolean not null default false,
  notify_low boolean not null default false,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  unique (setting_type)
);
alter table public.alert_notification_settings enable row level security;
create policy "Admins can view alert settings" on public.alert_notification_settings
  for select using (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "Admins can update alert settings" on public.alert_notification_settings
  for update using (public.has_role(auth.uid(), 'admin'::public.app_role));
create policy "Admins can insert alert settings" on public.alert_notification_settings
  for insert with check (public.has_role(auth.uid(), 'admin'::public.app_role));

-- Policy que o repo NAO conhece: 24 das 388 policies vivas nao estao em
-- migration nenhuma. A migration tem de remove-la tambem, senao o furo fica.
create policy "legado sem migration" on public.alert_notification_settings
  for select using (true);

grant select, insert, update, delete on public.alert_notification_settings to authenticated;

-- Dados: duas empresas, um admin em cada, um admin sem empresa (plataforma).
insert into public.companies (id, name) values
  ('11111111-1111-1111-1111-111111111111', 'Empresa A'),
  ('22222222-2222-2222-2222-222222222222', 'Empresa B');
insert into auth.users (id) values
  ('aaaaaaaa-0000-0000-0000-000000000001'),
  ('bbbbbbbb-0000-0000-0000-000000000002'),
  ('cccccccc-0000-0000-0000-000000000003');
insert into public.user_companies (user_id, company_id) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222');
insert into public.user_roles (user_id, role) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'admin'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'admin'),
  ('cccccccc-0000-0000-0000-000000000003', 'admin');

-- O seed global que existe em producao (20251218181011:42-43).
insert into public.alert_notification_settings (setting_type, recipient_emails)
  values ('violation_alerts', '{}');

-- ---------------------------------------------------------------------------
-- Reproduz o defeito ANTES da migration.
-- ---------------------------------------------------------------------------
do $antes$
declare
  v_erro text;
  v_n int;
begin
  -- 1. Nao cabe uma linha por empresa: a unicidade e global.
  begin
    insert into public.alert_notification_settings (setting_type, recipient_emails)
      values ('violation_alerts', '{b@b.com}');
    raise exception 'ANTES: a segunda linha do mesmo tipo deveria ter sido rejeitada';
  exception when unique_violation then
    raise notice 'ok   ANTES: UNIQUE(setting_type) impede uma linha por empresa';
  end;

  -- 2. O admin da empresa B le e ALTERA a configuracao que a A usa.
  set local role authenticated;
  perform set_config('teste.uid', 'bbbbbbbb-0000-0000-0000-000000000002', true);
  update public.alert_notification_settings
     set recipient_emails = '{gestor-da-empresa-b@b.com}'
   where setting_type = 'violation_alerts';
  get diagnostics v_n = row_count;
  assert v_n = 1, 'ANTES: o admin de outra empresa deveria conseguir sobrescrever';
  raise notice 'ok   ANTES: admin da empresa B reescreveu os destinatarios da A (% linha)', v_n;
  reset role;
end
$antes$;

-- Volta o seed ao estado original antes de aplicar a migration.
update public.alert_notification_settings set recipient_emails = '{}';

-- ---------------------------------------------------------------------------
-- Migration (duas vezes: tem de ser idempotente, o ledger nao existe e ela
-- pode ser reaplicada).
-- ---------------------------------------------------------------------------
\i supabase/migrations/20261202090000_alert_settings_por_empresa.sql
\i supabase/migrations/20261202090000_alert_settings_por_empresa.sql

-- ---------------------------------------------------------------------------
-- Comportamento DEPOIS.
-- ---------------------------------------------------------------------------
do $t$
declare
  v_n int;
  v_empresa uuid;
  v_emails text[];
begin
  -- A policy legada, que o repo nao conhecia, tem de ter saido.
  select count(*) into v_n from pg_policy
   where polrelid = 'public.alert_notification_settings'::regclass;
  assert v_n = 2, format('esperado 2 policies, encontrado %s', v_n);
  assert not exists (
    select 1 from pg_policy
     where polrelid = 'public.alert_notification_settings'::regclass
       and pg_get_expr(polqual, polrelid) = 'true'),
    'sobrou policy USING (true)';
  raise notice 'ok   policies antigas removidas, inclusive a que nao estava em migration';

  -- Unicidade: por (empresa, tipo), com no maximo UMA global por tipo.
  assert not exists (
    select 1 from pg_constraint c
     where c.conrelid = 'public.alert_notification_settings'::regclass and c.contype = 'u'),
    'a unicidade global nao foi removida';
  assert exists (
    select 1 from pg_indexes
     where schemaname = 'public'
       and indexname = 'alert_notification_settings_empresa_tipo_uniq'),
    'indice unico por empresa nao existe';
  raise notice 'ok   unicidade agora e (company_id, setting_type)';

  -- Cada empresa pode ter a sua linha do mesmo tipo.
  insert into public.alert_notification_settings (setting_type, recipient_emails, company_id)
    values ('violation_alerts', '{a@a.com}', '11111111-1111-1111-1111-111111111111'),
           ('violation_alerts', '{b@b.com}', '22222222-2222-2222-2222-222222222222');
  raise notice 'ok   duas empresas com a sua propria lista do mesmo tipo';

  -- E continua havendo no maximo UMA global por tipo (NULLS NOT DISTINCT).
  begin
    insert into public.alert_notification_settings (setting_type, recipient_emails)
      values ('violation_alerts', '{x@x.com}');
    raise exception 'uma segunda linha GLOBAL do mesmo tipo deveria ser rejeitada';
  exception when unique_violation then
    raise notice 'ok   NULLS NOT DISTINCT impede duas linhas globais do mesmo tipo';
  end;

  -- ON CONFLICT (company_id, setting_type): e o que o PostgREST manda no
  -- upsert do card de fallback do Slack. Sem indice inferivel daria 42P10.
  insert into public.alert_notification_settings (setting_type, recipient_emails, company_id)
    values ('slack_fallback', '{a@a.com}', '11111111-1111-1111-1111-111111111111')
    on conflict (company_id, setting_type) do update set recipient_emails = excluded.recipient_emails;
  insert into public.alert_notification_settings (setting_type, recipient_emails, company_id)
    values ('slack_fallback', '{novo-a@a.com}', '11111111-1111-1111-1111-111111111111')
    on conflict (company_id, setting_type) do update set recipient_emails = excluded.recipient_emails;
  select recipient_emails into v_emails from public.alert_notification_settings
   where setting_type = 'slack_fallback'
     and company_id = '11111111-1111-1111-1111-111111111111';
  assert v_emails = '{novo-a@a.com}', format('upsert nao atualizou: %s', v_emails);
  raise notice 'ok   upsert com onConflict (company_id,setting_type) atualiza em vez de estourar 42P10';

  -- ---------------------------------------------------------------------
  -- RLS: o furo fechado.
  -- ---------------------------------------------------------------------
  set local role authenticated;

  -- Admin da empresa A: ve a sua linha + a global, nunca a da B.
  perform set_config('teste.uid', 'aaaaaaaa-0000-0000-0000-000000000001', true);
  select count(*) into v_n from public.alert_notification_settings
   where company_id = '22222222-2222-2222-2222-222222222222';
  assert v_n = 0, format('admin da A ainda ve %s linha(s) da B', v_n);
  raise notice 'ok   DEPOIS: admin da empresa A nao ve mais a configuracao da B';

  select count(*) into v_n from public.alert_notification_settings
   where company_id = '11111111-1111-1111-1111-111111111111';
  assert v_n = 2, format('admin da A deveria ver as suas 2 linhas, viu %s', v_n);
  select count(*) into v_n from public.alert_notification_settings where company_id is null;
  assert v_n = 1, 'a linha global tem de continuar legivel por todo admin';
  raise notice 'ok   DEPOIS: a propria empresa e a linha global continuam legiveis';

  -- Escrita cruzada: nao altera nada (0 linhas, sem erro — e o que a RLS faz).
  update public.alert_notification_settings
     set recipient_emails = '{invasor@a.com}'
   where company_id = '22222222-2222-2222-2222-222222222222';
  get diagnostics v_n = row_count;
  assert v_n = 0, format('admin da A reescreveu %s linha(s) da B', v_n);
  raise notice 'ok   DEPOIS: admin da empresa A nao reescreve mais a configuracao da B';

  -- Nem a linha global, que e o padrao de todas as empresas.
  update public.alert_notification_settings
     set recipient_emails = '{invasor@a.com}' where company_id is null;
  get diagnostics v_n = row_count;
  assert v_n = 0, 'admin com empresa nao deve reescrever a linha global';
  raise notice 'ok   DEPOIS: admin de empresa nao reescreve a linha global';

  -- Trigger: INSERT do front nao manda company_id e a linha nasce na empresa
  -- de quem escreveu (useAlertSettings.ts:48-50 continua funcionando).
  insert into public.alert_notification_settings (setting_type, recipient_emails)
    values ('email', '{a@a.com}');
  select company_id into v_empresa from public.alert_notification_settings
   where setting_type = 'email';
  assert v_empresa = '11111111-1111-1111-1111-111111111111',
    format('trigger nao preencheu a empresa do chamador: %s', v_empresa);
  raise notice 'ok   DEPOIS: INSERT sem company_id nasce na empresa de quem escreve';

  -- Admin sem empresa vinculada = operador da plataforma: mexe na linha global.
  perform set_config('teste.uid', 'cccccccc-0000-0000-0000-000000000003', true);
  update public.alert_notification_settings
     set recipient_emails = '{plataforma@sentinela.app}' where company_id is null;
  get diagnostics v_n = row_count;
  assert v_n = 1, 'admin sem empresa deveria poder manter a linha global';
  raise notice 'ok   DEPOIS: admin sem empresa (plataforma) ainda mantem a linha global';

  reset role;
  raise notice '%', 'TODOS OS CASOS PASSARAM';
end
$t$;
