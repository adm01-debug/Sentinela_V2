-- Case management colaborativo (gap P0/linha 43 de GAP_ANALYSIS_ENTERPRISE).
--
-- Estado encontrado: `security_violations` guarda o EVENTO (o que aconteceu) e
-- `violation_comments`/`violation_actions` guardam o que foi feito com ele. Nao
-- existe nada que agrupe eventos de origens diferentes (violacao de politica,
-- incidente DLP, captura de tela suspeita, alteracao de configuracao) num
-- unico caso com dono, prazo e conclusao. Sem isso o juridico le evento por
-- evento e nunca consegue provar que um incidente foi tratado do inicio ao fim.
--
-- O caso e a unidade de trabalho do analista: agrupa N eventos, tem dono
-- (`owner_user_id`), prazo (`due_at`), estado (`status`) e conclusao
-- (`resolution` + `closed_at` + `closed_by`). O vinculo com o evento e a tabela
-- `forensic_case_events`, que aponta para a fonte por `source` + `source_id`
-- (uuid ou texto) sem criar FK polimorfica inviavel.
--
-- Escopo: `company_id` obrigatorio e policies por empresa. A trilha
-- (`forensic_case_activity`) e append-only: o historico do caso nao pode ser
-- reescrito por quem for corrigir o caso.

-- ---------------------------------------------------------------------------
-- 1. Tabelas.
-- ---------------------------------------------------------------------------
create table if not exists public.forensic_cases (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null,
  summary text,
  severity text not null default 'medium'
    check (severity in ('low', 'medium', 'high', 'critical')),
  status text not null default 'open'
    check (status in ('open', 'investigating', 'pending_action', 'closed')),
  employee_name text,
  owner_user_id uuid references auth.users(id) on delete set null,
  due_at timestamptz,
  resolution text,
  closed_at timestamptz,
  closed_by uuid references auth.users(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint forensic_cases_conclusao_coerente check (
    (status = 'closed' and closed_at is not null)
    or (status <> 'closed' and closed_at is null)
  ),
  constraint forensic_cases_titulo_nao_vazio check (length(btrim(title)) > 0)
);

comment on table public.forensic_cases is
  'Caso forense: agrupa eventos de origens diferentes num incidente com dono, prazo e conclusao.';
comment on column public.forensic_cases.owner_user_id is
  'Analista responsavel pelo caso. NULL = sem dono, o caso aparece como pendente de atribuicao.';
comment on column public.forensic_cases.resolution is
  'Conclusao registrada ao fechar o caso. Obrigatoria na aplicacao (nao no banco) para nao travar casos legados.';

create table if not exists public.forensic_case_events (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  case_id uuid not null references public.forensic_cases(id) on delete cascade,
  source text not null
    check (source in ('security_violation', 'dlp_incident', 'screen_capture', 'settings_audit', 'user_session')),
  source_id text not null,
  occurred_at timestamptz,
  label text,
  added_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (case_id, source, source_id)
);

comment on table public.forensic_case_events is
  'Evento vinculado a um caso forense. `source_id` e texto porque as fontes tem chaves de tipos diferentes.';

create table if not exists public.forensic_case_activity (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  case_id uuid not null references public.forensic_cases(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  detail jsonb,
  created_at timestamptz not null default now()
);

comment on table public.forensic_case_activity is
  'Trilha append-only do caso forense: quem abriu, atribuiu, mudou prazo, fechou.';

-- ---------------------------------------------------------------------------
-- 2. Indices. As telas listam por empresa + status e ordenam por prazo/criacao.
-- ---------------------------------------------------------------------------
create index if not exists forensic_cases_empresa_status_idx
  on public.forensic_cases (company_id, status, created_at desc);

create index if not exists forensic_cases_dono_idx
  on public.forensic_cases (owner_user_id, status)
  where owner_user_id is not null;

create index if not exists forensic_cases_atrasados_idx
  on public.forensic_cases (company_id, due_at)
  where status <> 'closed' and due_at is not null;

create index if not exists forensic_case_events_caso_idx
  on public.forensic_case_events (case_id);

create index if not exists forensic_case_events_fonte_idx
  on public.forensic_case_events (company_id, source, source_id);

create index if not exists forensic_case_activity_caso_idx
  on public.forensic_case_activity (case_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 3. `updated_at` automatico.
-- ---------------------------------------------------------------------------
create or replace function public.forensic_cases_touch_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists forensic_cases_touch on public.forensic_cases;
create trigger forensic_cases_touch
  before update on public.forensic_cases
  for each row execute function public.forensic_cases_touch_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Trilha automatica: toda mudanca no caso vira linha na activity, com o que
--    mudou. Fica no banco porque nem toda alteracao passa pela tela (edge,
--    correcao manual) e a trilha precisa ser completa para valer como prova.
-- ---------------------------------------------------------------------------
create or replace function public.forensic_cases_registrar_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_action text;
  v_detail jsonb;
begin
  if tg_op = 'INSERT' then
    v_action := 'case_opened';
    v_detail := jsonb_build_object(
      'title', new.title,
      'severity', new.severity,
      'owner_user_id', new.owner_user_id,
      'due_at', new.due_at
    );
  else
    v_detail := jsonb_strip_nulls(jsonb_build_object(
      'status', case when new.status is distinct from old.status
                     then jsonb_build_object('de', old.status, 'para', new.status) end,
      'owner_user_id', case when new.owner_user_id is distinct from old.owner_user_id
                     then jsonb_build_object('de', old.owner_user_id, 'para', new.owner_user_id) end,
      'due_at', case when new.due_at is distinct from old.due_at
                     then jsonb_build_object('de', old.due_at, 'para', new.due_at) end,
      'severity', case when new.severity is distinct from old.severity
                     then jsonb_build_object('de', old.severity, 'para', new.severity) end,
      'resolution', case when new.resolution is distinct from old.resolution
                     then jsonb_build_object('de', old.resolution, 'para', new.resolution) end
    ));
    -- update sem mudanca util nao polui a trilha
    if v_detail = '{}'::jsonb then
      return new;
    end if;
    v_action := case when new.status = 'closed' and old.status <> 'closed'
                     then 'case_closed' else 'case_updated' end;
  end if;

  insert into public.forensic_case_activity (company_id, case_id, user_id, action, detail)
  values (new.company_id, new.id, auth.uid(), v_action, v_detail);

  return new;
end;
$$;

drop trigger if exists forensic_cases_activity on public.forensic_cases;
create trigger forensic_cases_activity
  after insert or update on public.forensic_cases
  for each row execute function public.forensic_cases_registrar_activity();

-- ---------------------------------------------------------------------------
-- 5. RLS. Admin da propria empresa administra o caso; o dono do caso tambem
--    (analista designado nao precisa ser admin para trabalhar o caso). A
--    activity e somente leitura para o app: quem escreve e o trigger e os
--    inserts de vinculo, ambos com company_id coerente.
-- ---------------------------------------------------------------------------
alter table public.forensic_cases enable row level security;
alter table public.forensic_case_events enable row level security;
alter table public.forensic_case_activity enable row level security;

drop policy if exists forensic_cases_select on public.forensic_cases;
create policy forensic_cases_select on public.forensic_cases
  for select to authenticated
  using (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    and public.user_in_company(auth.uid(), company_id)
  );

drop policy if exists forensic_cases_insert on public.forensic_cases;
create policy forensic_cases_insert on public.forensic_cases
  for insert to authenticated
  with check (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    and public.user_in_company(auth.uid(), company_id)
  );

drop policy if exists forensic_cases_update on public.forensic_cases;
create policy forensic_cases_update on public.forensic_cases
  for update to authenticated
  using (
    public.user_in_company(auth.uid(), company_id)
    and (
      public.has_role(auth.uid(), 'admin'::public.app_role)
      or owner_user_id = auth.uid()
    )
  )
  with check (
    public.user_in_company(auth.uid(), company_id)
    and (
      public.has_role(auth.uid(), 'admin'::public.app_role)
      or owner_user_id = auth.uid()
    )
  );

drop policy if exists forensic_cases_delete on public.forensic_cases;
create policy forensic_cases_delete on public.forensic_cases
  for delete to authenticated
  using (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    and public.user_in_company(auth.uid(), company_id)
  );

drop policy if exists forensic_case_events_select on public.forensic_case_events;
create policy forensic_case_events_select on public.forensic_case_events
  for select to authenticated
  using (public.user_in_company(auth.uid(), company_id));

drop policy if exists forensic_case_events_insert on public.forensic_case_events;
create policy forensic_case_events_insert on public.forensic_case_events
  for insert to authenticated
  with check (
    public.user_in_company(auth.uid(), company_id)
    and exists (
      select 1 from public.forensic_cases c
      where c.id = forensic_case_events.case_id
        and c.company_id = forensic_case_events.company_id
    )
  );

drop policy if exists forensic_case_events_delete on public.forensic_case_events;
create policy forensic_case_events_delete on public.forensic_case_events
  for delete to authenticated
  using (
    public.user_in_company(auth.uid(), company_id)
    and (
      public.has_role(auth.uid(), 'admin'::public.app_role)
      or exists (
        select 1 from public.forensic_cases c
        where c.id = forensic_case_events.case_id
          and c.owner_user_id = auth.uid()
      )
    )
  );

drop policy if exists forensic_case_activity_select on public.forensic_case_activity;
create policy forensic_case_activity_select on public.forensic_case_activity
  for select to authenticated
  using (public.user_in_company(auth.uid(), company_id));

-- Append-only: o app pode registrar anotacao, mas nunca reescrever a trilha.
drop policy if exists forensic_case_activity_insert on public.forensic_case_activity;
create policy forensic_case_activity_insert on public.forensic_case_activity
  for insert to authenticated
  with check (false);

revoke update, delete on public.forensic_case_activity from authenticated, anon;

-- ---------------------------------------------------------------------------
-- 6. GRANTs. Sem eles a RLS nao basta: a consulta falha antes de avaliar policy.
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on public.forensic_cases to authenticated;
grant select, insert, delete on public.forensic_case_events to authenticated;
grant select on public.forensic_case_activity to authenticated;
grant all on public.forensic_cases to service_role;
grant all on public.forensic_case_events to service_role;
grant all on public.forensic_case_activity to service_role;
revoke all on public.forensic_cases from anon;
revoke all on public.forensic_case_events from anon;
revoke all on public.forensic_case_activity from anon;

-- ---------------------------------------------------------------------------
-- 7. Verificacao (vai para o log do deploy).
-- ---------------------------------------------------------------------------
select 'forensic_cases' as tabela, count(*) as policies
from pg_policies where schemaname = 'public' and tablename = 'forensic_cases'
union all
select 'forensic_case_events', count(*)
from pg_policies where schemaname = 'public' and tablename = 'forensic_case_events'
union all
select 'forensic_case_activity', count(*)
from pg_policies where schemaname = 'public' and tablename = 'forensic_case_activity';