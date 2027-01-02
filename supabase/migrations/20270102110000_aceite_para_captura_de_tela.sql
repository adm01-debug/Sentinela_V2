-- E112: aceite de captura de tela com prova (quem, quando, versao da politica)
-- e trava no servidor. A empresa publica a politica (`monitoring_policies`)
-- listando o que o agente coleta; o colaborador aceita uma versao; revogar
-- arquiva o aceite sem apagar historico. O aceite e da empresa inteira: a
-- estacao (agent_keys) nao carrega vinculo de funcionario em todas as contas.
create table if not exists public.monitoring_policies (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id),
  version text not null,
  collected_items text[] not null default '{}',
  published boolean not null default false,
  published_at timestamptz,
  published_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, version),
  -- alvo da FK do aceite: prova, empresa e versao sao da mesma politica.
  unique (id, company_id, version),
  constraint monitoring_policies_version_nao_vazia check (length(btrim(version)) > 0)
);

alter table public.monitoring_policies enable row level security;

create policy "monitoring_policies_select_empresa" on public.monitoring_policies
  for select to authenticated
  using (user_in_company(auth.uid(), company_id));

create policy "monitoring_policies_admin_write" on public.monitoring_policies
  for all to authenticated
  using (has_role(auth.uid(), 'admin'::app_role) and user_in_company(auth.uid(), company_id))
  with check (has_role(auth.uid(), 'admin'::app_role) and user_in_company(auth.uid(), company_id));

grant select, insert, update, delete on public.monitoring_policies to authenticated;
grant all on public.monitoring_policies to service_role;

create index if not exists monitoring_policies_empresa_idx on public.monitoring_policies (company_id, published_at desc nulls last);

create table if not exists public.monitoring_policy_consents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id),
  policy_id uuid not null,
  policy_version text not null,
  employee_name text not null check (length(btrim(employee_name)) > 0),
  signer_name text not null check (length(btrim(signer_name)) > 0),
  actor_user_id uuid references auth.users (id),
  terms_hash text,
  accepted_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  -- A prova (quem, quando, versao) tem de ser da politica do aceite.
  constraint monitoring_policy_consents_politica_fk
    foreign key (policy_id, company_id, policy_version)
    references public.monitoring_policies (id, company_id, version)
);

create index if not exists monitoring_policy_consents_empresa_idx on public.monitoring_policy_consents (company_id, accepted_at desc);
create index if not exists monitoring_policy_consents_vigente_idx on public.monitoring_policy_consents (company_id, policy_version) where revoked_at is null;

-- Um unico aceite vigente por empresa e versao: dois aceites simultaneos nao
-- geram erro nem duplicam (o insert do agente usa ON CONFLICT DO NOTHING).
create unique index if not exists monitoring_policy_consents_um_vigente
  on public.monitoring_policy_consents (company_id, policy_version)
  where revoked_at is null;

alter table public.monitoring_policy_consents enable row level security;

create policy "monitoring_policy_consents_select_empresa" on public.monitoring_policy_consents
  for select to authenticated
  using (has_role(auth.uid(), 'admin'::app_role) and user_in_company(auth.uid(), company_id));

-- Admin da empresa registra aceite; nunca altera nem apaga (historico
-- preservado). A revogacao e so por revogar_aceite_captura (security definer).
-- Para quem a estacao e (company_id) chega pelo insert da edge com service_role,
-- que nao passa pela RLS.
-- So registra aceite para politica publicada da propria empresa: sem isso um
-- admin gravaria aceite contra rascunho ou versao nunca publicada.
create policy "monitoring_policy_consents_admin_insert" on public.monitoring_policy_consents
  for insert to authenticated
  with check (
    has_role(auth.uid(), 'admin'::app_role)
    and user_in_company(auth.uid(), company_id)
    and exists (
      select 1 from public.monitoring_policies p
      where p.id = policy_id and p.company_id = monitoring_policy_consents.company_id
        and p.version = policy_version and p.published)
    and (actor_user_id is null or actor_user_id = auth.uid())
  );

-- O cliente so informa as colunas da prova; accepted_at, revoked_at e
-- revoked_by sao sempre do banco.
revoke all on public.monitoring_policy_consents from anon, authenticated;
grant select on public.monitoring_policy_consents to authenticated;
grant insert (company_id, policy_id, policy_version, employee_name, signer_name, actor_user_id, terms_hash)
  on public.monitoring_policy_consents to authenticated;
grant all on public.monitoring_policy_consents to service_role;

-- O que o funcionario aceitou nao muda por baixo: version, collected_items e
-- company_id ficam congelados depois de publicada ou de existir aceite. Mudar
-- o conteudo exige versao nova.
create or replace function public.monitoring_policies_protege_conteudo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (new.version is distinct from old.version
      or new.collected_items is distinct from old.collected_items
      or new.company_id is distinct from old.company_id)
     and (old.published or exists (
       select 1 from public.monitoring_policy_consents c where c.policy_id = old.id)) then
    raise exception 'politica publicada ou aceita nao pode mudar conteudo; publique uma versao nova'
      using errcode = '23514';
  end if;
  return new;
end;
$$;

drop trigger if exists monitoring_policies_protege_conteudo on public.monitoring_policies;
create trigger monitoring_policies_protege_conteudo
  before update on public.monitoring_policies
  for each row execute function public.monitoring_policies_protege_conteudo();

-- Revogacao: arquiva o aceite vigente (sem apagar).
create or replace function public.revogar_aceite_captura(p_consent_id uuid)
returns public.monitoring_policy_consents
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_linha public.monitoring_policy_consents;
begin
  update public.monitoring_policy_consents c
     set revoked_at = now(), revoked_by = auth.uid()
   where c.id = p_consent_id
     and c.revoked_at is null
     and public.has_role(auth.uid(), 'admin'::public.app_role)
     and public.user_in_company(auth.uid(), c.company_id)
  returning c.* into v_linha;
  if v_linha.id is not null then
    return v_linha;
  end if;
  raise exception 'consentimento nao encontrado ou sem permissao' using errcode = '42883';
end;
$$;

revoke all on function public.revogar_aceite_captura(uuid) from public;
grant execute on function public.revogar_aceite_captura(uuid) to authenticated;

-- Porteiro do servidor: devolve a politica publicada mais recente da empresa e
-- o aceite vigente dela, se houver. Quando falta politica ou aceite, os campos
-- de aceite vem nulos (o servidor distingue POLICY_NOT_PUBLISHED de
-- CONSENT_REQUIRED pelo consent_id nulo).
create or replace function public.aceite_captura_vigente(p_company_id uuid)
returns table (
  policy_id uuid,
  policy_version text,
  collected_items text[],
  consent_id uuid,
  signer_name text,
  employee_name text,
  accepted_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.version, p.collected_items, c.id, c.signer_name, c.employee_name, c.accepted_at
    from public.monitoring_policies p
    left join public.monitoring_policy_consents c
      on c.policy_id = p.id
     and c.company_id = p.company_id
     and c.policy_version = p.version
     and c.revoked_at is null
   where p.company_id = p_company_id
     and p.published = true
   order by p.published_at desc nulls last, p.created_at desc
   limit 1;
$$;

revoke all on function public.aceite_captura_vigente(uuid) from public, anon, authenticated;
grant execute on function public.aceite_captura_vigente(uuid) to service_role;

-- A captura passa a guardar qual aceite a autorizou (quem, quando, versao).
alter table public.screen_captures
  add column if not exists consent_id uuid references public.monitoring_policy_consents (id),
  add column if not exists policy_version text;
