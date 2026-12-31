-- Revoga EXECUTE de anon (e de PUBLIC) nas RPCs SECURITY DEFINER que nao tem
-- guarda interna e nao fazem parte de nenhum fluxo pre-login.
--
-- Causa raiz: desde o Postgres 15 o GRANT EXECUTE nasce implicito para PUBLIC
-- em toda funcao nova, e PUBLIC inclui anon. Como estas funcoes sao SECURITY
-- DEFINER (ignoram RLS) e recebem o company_id por parametro, qualquer pessoa
-- com a anon key (publica no bundle do front) lia dados de outra empresa via
-- POST /rest/v1/rpc/<funcao>: benchmark, process mining, ROI, plano, evidencias,
-- metricas de backup/DR. Cinco delas ainda escrevem (record_backup_probe,
-- consume_rate_limit, log_rate_limit_violation, sso_sync_provider_domains,
-- audit_logs_seal), o que permitia injetar dado falso ou queimar cota alheia.
--
-- Medido em producao (13/12/2026): 28 funcoes SECURITY DEFINER com anon no ACL;
-- 23 delas sem auth.uid()/has_role() no corpo; 27 delas herdaram tambem o grant
-- implicito de PUBLIC (representado por `=X/postgres` no proacl).
--
-- Continuacao da 20261121170000_revoke_exec_sql_and_anon_rpc_hardening.sql, que
-- fechou 7 funcoes e deixou estas de fora.
--
-- `resolve_sso_provider(_email text)` fica de fora de proposito: o SsoLoginButton
-- a chama antes do login para descobrir o provedor do dominio.
--
-- `authenticated` e `service_role` mantem EXECUTE explicitamente (ja constam no
-- ACL de todas as 27), entao nenhuma tela logada nem edge function perde acesso.

revoke execute on function public.audit_logs_seal() from public, anon;
revoke execute on function public.backup_health() from public, anon;
revoke execute on function public.benchmark_sector_series(uuid, date, date) from public, anon;
revoke execute on function public.benchmark_sectors(uuid, date, date) from public, anon;
revoke execute on function public.benchmark_settings_for(uuid) from public, anon;
revoke execute on function public.company_plan(uuid) from public, anon;
revoke execute on function public.consume_rate_limit(text, text, uuid, integer, integer) from public, anon;
revoke execute on function public.create_evidence_export(text, text, bigint, bigint, uuid, text, text, text) from public, anon;
revoke execute on function public.dr_drill_status() from public, anon;
revoke execute on function public.dr_fill_metrics() from public, anon;
revoke execute on function public.evidence_manifest_for(uuid) from public, anon;
revoke execute on function public.focus_blocks_for_day(text, date, uuid) from public, anon;
revoke execute on function public.focus_daily_summary(date, uuid) from public, anon;
revoke execute on function public.focus_thresholds(uuid) from public, anon;
revoke execute on function public.log_company_region_change() from public, anon;
revoke execute on function public.log_rate_limit_violation(text, text, uuid, integer, integer, integer, text) from public, anon;
revoke execute on function public.preenche_company_id_do_criador() from public, anon;
revoke execute on function public.preenche_company_id_do_funcionario() from public, anon;
revoke execute on function public.process_funnel(uuid, date, date) from public, anon;
revoke execute on function public.process_incident_paths(uuid, date, date) from public, anon;
revoke execute on function public.process_mining_settings_for(uuid) from public, anon;
revoke execute on function public.process_risk_alerts(uuid, date, date) from public, anon;
revoke execute on function public.process_roi(uuid, date, date) from public, anon;
revoke execute on function public.record_backup_probe(text, timestamp with time zone, boolean, bigint, jsonb) from public, anon;
revoke execute on function public.resolve_rate_limit(uuid, text) from public, anon;
revoke execute on function public.sso_sync_provider_domains() from public, anon;
revoke execute on function public.verify_evidence_export(uuid) from public, anon;
