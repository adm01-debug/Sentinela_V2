-- Desfaz 20270101030000_aceite_para_captura_de_tela.sql
-- Recusa rodar com dados: aceites, revogacoes, politicas e o vinculo da
-- captura com o aceite nao podem ser recriados. Com dados, exporte e decida
-- a remocao a mao.
do $$
begin
  if to_regclass('public.monitoring_policy_consents') is not null
     and exists (select 1 from public.monitoring_policy_consents) then
    raise exception 'volta bloqueada: monitoring_policy_consents tem linhas';
  end if;
  if to_regclass('public.monitoring_policies') is not null
     and exists (select 1 from public.monitoring_policies) then
    raise exception 'volta bloqueada: monitoring_policies tem linhas';
  end if;
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'screen_captures'
      and column_name in ('consent_id', 'policy_version'))
     and exists (
    select 1 from public.screen_captures
    where consent_id is not null or policy_version is not null) then
    raise exception 'volta bloqueada: screen_captures tem captura vinculada a aceite';
  end if;
end;
$$;
-- Ordem: colunas de screen_captures (que referenciam o aceite) -> gatilho ->
-- tabelas -> funcoes (que dependem das tabelas).
alter table public.screen_captures drop column if exists consent_id;
alter table public.screen_captures drop column if exists policy_version;
drop trigger if exists monitoring_policies_protege_conteudo on public.monitoring_policies;
drop function if exists public.monitoring_policies_protege_conteudo();
drop function if exists public.revogar_aceite_captura(uuid);
drop function if exists public.aceite_captura_vigente(uuid);
drop table if exists public.monitoring_policy_consents;
drop table if exists public.monitoring_policies;
