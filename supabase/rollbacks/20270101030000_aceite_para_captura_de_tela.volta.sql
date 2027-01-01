-- Desfaz 20270101030000_aceite_para_captura_de_tela.sql
-- Ordem: colunas de screen_captures (que referenciam o aceite) -> tabelas ->
-- funcoes (que dependem das tabelas).
alter table public.screen_captures drop column if exists consent_id;
alter table public.screen_captures drop column if exists policy_version;
drop function if exists public.revogar_aceite_captura(uuid);
drop function if exists public.aceite_captura_vigente(uuid);
drop table if exists public.monitoring_policy_consents;
drop table if exists public.monitoring_policies;
