# Métricas (voláteis — mudam sem alteração de schema)

Valores aproximados de propósito, para não gerar commits a cada coleta. Fora de `snapshot.json`; o bruto está em `stats.json`.

## Banco

| métrica | valor |
|---|---|
| tamanho | 124.8 MB |
| schema public | 84.5 MB |


## Tabelas (ordenadas por tamanho)

| tabela | linhas (~) | total | heap | índices | linhas mortas (~) | seq scans (~) | idx scans (~) | último autovacuum |
|---|---|---|---|---|---|---|---|---|
| public.empresas_espelho | ~58.3k | 51.7 MB | 33.8 MB | 17.9 MB | 0 | ~10 | ~2M | 2026-12-22 |
| public.contatos_empresa_espelho | ~21.5k | 11.3 MB | 6.9 MB | 4.3 MB | 0 | ~30 | ~501.8k | 2026-12-22 |
| public.produtos_espelho | ~8.6k | 5.1 MB | 3.3 MB | 1.7 MB | 0 | ~40 | ~308.1k | 2026-12-22 |
| public.edge_function_logs | ~7.4k | 3.6 MB | 2.3 MB | 1.3 MB | 0 | 8 | ~30 | 2026-12-17 |
| public.produto_tecnicas_espelho | ~3.8k | 2.2 MB | 1.2 MB | 976.0 KB | 0 | ~40 | ~137.7k | 2026-12-22 |
| public.slack_delivery_events | ~500 | 1.2 MB | 560.0 KB | 600.0 KB | 0 | 6 | 3 |  |
| public.whatsapp_message_logs | ~480 | 160.0 KB | 80.0 KB | 40.0 KB | 0 | ~10 | 0 |  |
| public.recording_sessions | 0 | 152.0 KB | 8.0 KB | 136.0 KB | 8 | ~10 | ~1.1k |  |
| public.security_violations | ~20 | 152.0 KB | 8.0 KB | 136.0 KB | 0 | ~110 | ~10 |  |
| public.file_transfers | 0 | 128.0 KB | 8.0 KB | 112.0 KB | 0 | ~560 | 0 |  |
| public.audit_logs | 0 | 120.0 KB | 8.0 KB | 104.0 KB | 0 | ~20 | 0 |  |
| public.slack_integrations | 3 | 112.0 KB | 16.0 KB | 64.0 KB | 0 | ~20 | ~580 |  |
| public.compliance_controls | ~30 | 104.0 KB | 24.0 KB | 48.0 KB | 0 | ~10 | 0 |  |
| public.devices | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~10 | 0 |  |
| public.employees | 8 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~70 | 0 |  |
| public.entity_versions | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~10 | 0 |  |
| public.error_reports | 0 | 96.0 KB | 16.0 KB | 48.0 KB | 0 | 8 | 0 |  |
| public.fonte_sync_runs | ~110 | 96.0 KB | 32.0 KB | 32.0 KB | 8 | ~40 | ~110 |  |
| public.recording_chunks | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 2 | ~10 | ~10 |  |
| public.screen_captures | 0 | 96.0 KB | 0 B | 88.0 KB | 0 | ~10 | 2 |  |
| public.time_entries | ~40 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | 9 | 0 |  |
| public.timesheets | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | 8 | 0 |  |
| public.attendance_records | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | 9 | 0 |  |
| public.compliance_evidence | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | 8 | 0 |  |
| public.tasks | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~10 | 1 |  |
| public.user_companies | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~10 | ~80 |  |
| public.violation_disputes | 0 | 80.0 KB | 0 B | 72.0 KB | 0 | ~1.1k | 0 |  |
| public.slack_notification_dlq | 0 | 72.0 KB | 0 B | 48.0 KB | 0 | ~320 | ~290 |  |
| public.activity_logs | 0 | 64.0 KB | 0 B | 56.0 KB | 0 | ~10 | 0 |  |
| public.agent_keys | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | ~20 | 9 |  |
| public.ai_analysis_reports | 0 | 64.0 KB | 16.0 KB | 16.0 KB | 0 | ~10 | 0 |  |
| public.alert_notification_settings | 1 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 8 | 0 |  |
| public.colaboradores_espelho | ~20 | 64.0 KB | 8.0 KB | 48.0 KB | ~20 | ~10 | ~560 |  |
| public.data_retention_policies | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | ~30 | ~560 |  |
| public.employee_status | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 8 | 0 |  |
| public.geo_blocks | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 6 | 0 |  |
| public.geofence_violations | ~10 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~10 | 0 |  |
| public.mobile_devices | 3 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~10 | 0 |  |
| public.monitoring_settings | 4 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~20 | 0 |  |
| public.password_reset_requests | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | 5 | 0 |  |
| public.permissions | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~10 | ~30 |  |
| public.points_history | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 7 | ~20 | ~30 |  |
| public.projects | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~10 | 0 |  |
| public.push_subscriptions | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 6 | 0 |  |
| public.reports | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 6 | 0 |  |
| public.session_recordings | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 6 | ~20 | 0 |  |
| public.employee_geofences | 0 | 56.0 KB | 8.0 KB | 48.0 KB | 0 | 8 | 0 |  |
| public.employee_points | 0 | 56.0 KB | 8.0 KB | 48.0 KB | 7 | ~20 | ~40 |  |
| public.policy_acknowledgments | 0 | 56.0 KB | 8.0 KB | 40.0 KB | 1 | ~10 | 0 |  |
| public.subscriptions | 0 | 56.0 KB | 8.0 KB | 40.0 KB | 0 | 6 | 0 |  |
| public.achievements | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 9 | 0 |  |
| public.app_config | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | 0 |  |
| public.click_logs | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~20 | ~90 |  |
| public.companies | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 6 | ~20 | ~50 |  |
| public.compliance_frameworks | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | 0 |  |
| public.cost_rates | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 8 | 0 |  |
| public.departments | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 8 | 0 |  |
| public.dlp_classifiers | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | 1 |  |
| public.dlp_policies | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 9 | 0 |  |
| public.dr_objectives | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | 1 |  |
| public.geofence_states | 5 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | 0 |  |
| public.geofences | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | 0 |  |
| public.internet_access_settings | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | 0 |  |
| public.live_view_sessions | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 6 | 0 |  |
| public.login_security_events | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | 0 |  |
| public.productivity_logs | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~10 | 2 |  |
| public.rate_limit_buckets | 0 | 48.0 KB | 8.0 KB | 32.0 KB | ~10 | ~10 | ~20 |  |
| public.rate_limit_settings | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 8 | ~10 | ~40 |  |
| public.report_logs | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 6 | 0 |  |
| public.report_signatures | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 5 | 0 |  |
| public.risk_score_factors | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | 0 |  |
| public.roles | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~20 | 0 |  |
| public.saved_filters | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 5 | 0 |  |
| public.scheduled_reports | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 8 | 0 |  |
| public.sensitive_keywords | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 6 | 0 |  |
| public.sync_logs | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 7 | 0 |  |
| public.team_members | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | 0 |  |
| public.teams | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | 0 |  |
| public.user_sessions | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 7 | 0 |  |
| public.webhooks | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 8 | 0 |  |
| public.whatsapp_templates | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 6 | 0 |  |
| public.work_schedules | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | 0 |  |
| public.app_categories | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 5 | 0 |  |
| public.behavioral_baselines | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 8 | 0 |  |
| public.dsar_requests | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~10 | 0 |  |
| public.employee_schedules | 0 | 40.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | 0 |  |
| public.keystroke_logs | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~20 | ~90 |  |
| public.profiles | 2 | 40.0 KB | 8.0 KB | 24.0 KB | 0 | ~20 | 0 |  |
| public.query_telemetry | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 6 | 0 |  |
| public.role_permissions | ~60 | 40.0 KB | 8.0 KB | 32.0 KB | 0 | ~20 | 0 |  |
| public.siem_event_outbox | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 8 | 0 |  |
| public.user_risk_scores | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 8 | 0 |  |
| public.user_roles | 0 | 40.0 KB | 8.0 KB | 32.0 KB | 0 | ~30 | ~40 |  |
| public.webauthn_credentials | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 7 | 0 |  |
| public.application_rules | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | ~10 | 0 |  |
| public.badges | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 9 | 0 |  |
| public.click_logs_partitioned_2025_12 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.click_logs_partitioned_2026_01 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.click_logs_partitioned_2026_02 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.click_logs_partitioned_2026_03 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.click_logs_partitioned_2026_04 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.click_logs_partitioned_2026_05 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.click_logs_partitioned_2026_06 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.click_logs_partitioned_2026_07 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.click_logs_partitioned_2026_08 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.click_logs_partitioned_2026_09 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.click_logs_partitioned_2026_10 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.click_logs_partitioned_2026_11 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.click_logs_partitioned_2026_12 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.click_logs_partitioned_2027_01 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.click_logs_partitioned_2027_02 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.click_logs_partitioned_2027_03 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.click_logs_partitioned_2027_04 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.click_logs_partitioned_2027_05 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.click_logs_partitioned_2027_06 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.company_rate_limit_overrides | 0 | 32.0 KB | 8.0 KB | 16.0 KB | ~10 | ~10 | ~30 |  |
| public.company_regions | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 7 | 2 |  |
| public.cron_secrets | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 1 | ~10 | ~15k |  |
| public.data_regions | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 9 | 1 |  |
| public.dlp_incidents | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~60 | ~40 |  |
| public.employee_badges | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 9 | 0 |  |
| public.employee_devices | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 9 | 0 |  |
| public.employee_locations | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 7 | 0 |  |
| public.geofence_events | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 9 | 0 |  |
| public.incident_mitre_mapping | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 9 | 0 |  |
| public.keystroke_details | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 8 | 0 |  |
| public.keystroke_logs_partitioned_2025_12 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.keystroke_logs_partitioned_2026_01 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.keystroke_logs_partitioned_2026_02 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.keystroke_logs_partitioned_2026_03 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.keystroke_logs_partitioned_2026_04 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.keystroke_logs_partitioned_2026_05 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.keystroke_logs_partitioned_2026_06 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.keystroke_logs_partitioned_2026_07 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 1 |  |
| public.keystroke_logs_partitioned_2026_08 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.keystroke_logs_partitioned_2026_09 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.keystroke_logs_partitioned_2026_10 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.keystroke_logs_partitioned_2026_11 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.keystroke_logs_partitioned_2026_12 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.keystroke_logs_partitioned_2027_01 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.keystroke_logs_partitioned_2027_02 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.keystroke_logs_partitioned_2027_03 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.keystroke_logs_partitioned_2027_04 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.keystroke_logs_partitioned_2027_05 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.keystroke_logs_partitioned_2027_06 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.live_view_audit | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 5 | 0 |  |
| public.message_templates | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 8 | 0 |  |
| public.mitre_techniques | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | ~10 | 0 |  |
| public.mobile_activity_logs_partitioned_2025_12 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_01 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_02 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_03 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_04 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_05 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_06 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_07 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_08 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_09 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_10 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_11 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_12 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2027_01 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2027_02 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2027_03 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2027_04 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2027_05 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.mobile_activity_logs_partitioned_2027_06 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.plan_change_requests | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 7 | 0 |  |
| public.plan_rate_limits | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | ~10 | ~20 |  |
| public.product_feedback | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 6 | 0 |  |
| public.productivity_logs_partitioned_2025_12 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2026_01 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2026_02 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2026_03 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2026_04 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2026_05 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2026_06 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2026_07 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2026_08 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2026_09 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2026_10 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2026_11 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2026_12 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2027_01 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2027_02 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2027_03 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2027_04 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2027_05 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.productivity_logs_partitioned_2027_06 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 0 |  |
| public.rate_limit_logs | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~10 | 0 |  |
| public.scim_tokens | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 8 | 0 |  |
| public.security_policies | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | ~10 | 0 |  |
| public.settings_audit_log | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | ~20 | 0 |  |
| public.siem_connectors | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~3.4k | 0 |  |
| public.siem_delivery_log | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 8 | 0 |  |
| public.violation_comments | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 5 | 0 |  |
| public.webhook_logs | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 8 | 0 |  |
| public.whatsapp_config | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 8 | 0 |  |
| public.whatsapp_notification_settings | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 9 | 0 |  |
| public.whitelisted_ips | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 5 | 0 |  |
| public.backup_probes | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 6 | 2 |  |
| public.blocked_ips | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 7 | 0 |  |
| public.dashboard_layouts | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 6 | 0 |  |
| public.dlp_fingerprints | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 8 | 0 |  |
| public.dlp_redaction_log | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 6 | 0 |  |
| public.dr_drills | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 7 | 2 |  |
| public.evidence_exports | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 6 | 0 |  |
| public.feature_flags | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 6 | 0 |  |
| public.internet_access_rules | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 5 | 0 |  |
| public.policy_exemptions | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 8 | 0 |  |
| public.rate_limit_alerts | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 6 | 0 |  |
| public.rate_limit_violations | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 6 | 0 |  |
| public.sso_group_role_mappings | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 7 | 0 |  |
| public.sso_identity_providers | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 7 | 0 |  |
| public.sso_provider_domains | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 6 | 1 |  |
| public.user_known_devices | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 8 | 0 |  |
| public.violation_actions | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 6 | 0 |  |
| public.webauthn_challenges | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 7 | 0 |  |
| public._arquivo_gamification_leaderboard | 0 | 16.0 KB | 8.0 KB | 0 B | 0 | ~20 |  |  |
| public.company_region_history | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 6 | 0 |  |
| public.evidence_export_items | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 5 | 0 |  |
| public.finops_monthly_snapshots | 0 | 16.0 KB | 0 B | 16.0 KB | 0 | 6 | 0 |  |
| public.geo_blocking_settings | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 6 | 0 |  |
| public.mobile_activity_logs | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | ~20 | 0 |  |
| public.overtime_requests | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 8 | 0 |  |
| public.station_block_logs | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 8 | 0 |  |
| public.violation_rules | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 8 | 0 |  |
| public.benchmark_settings | 0 | 8.0 KB | 0 B | 8.0 KB | 0 | 6 | 1 |  |
| public.focus_settings | 0 | 8.0 KB | 0 B | 8.0 KB | 0 | 6 | 0 |  |
| public.process_mining_settings | 0 | 8.0 KB | 0 B | 8.0 KB | 0 | 6 | 2 |  |
| public._arquivo_productivity_metrics | 0 | 0 B | 0 B | 0 B | 0 | 6 |  |  |
| public.click_logs_partitioned | 0 | 0 B | 0 B | 0 B | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned | 0 | 0 B | 0 B | 0 B | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned | 0 | 0 B | 0 B | 0 B | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned | 0 | 0 B | 0 B | 0 B | 0 | 0 | 0 |  |


## Índices nunca usados (candidatos a remoção; ignore PK/UNIQUE)

| índice | tabela | tamanho |
|---|---|---|
| idx_edge_function_logs_function | public.edge_function_logs | 104.0 KB |
| empresas_espelho_cnpj_idx | public.empresas_espelho | 4.1 MB |
| empresas_espelho_papeis_idx | public.empresas_espelho | 1.4 MB |
| empresas_espelho_razao_idx | public.empresas_espelho | 4.2 MB |
| idx_slack_delivery_events_integration_created | public.slack_delivery_events | 264.0 KB |


## Storage

_nenhum_


## Auth (agregados)

| métrica | valor |
|---|---|
| usuários (~) | 2 |
| confirmados (~) | 2 |
| criados últimos 30d (~) | 0 |

| provider | usuários (~) |
|---|---|
| email | 1 |
| google | 1 |


## Consultas mais custosas (pg_stat_statements, desde o último reset)
| role | chamadas (~) | total ms (~) | média ms | query |
|---|---|---|---|---|
| postgres | ~430 | ~42.5M | 99691.85 | `SELECT table_schema AS schema, table_name AS "table", column_name AS "column", grantee, string_agg(privilege_type, $1 ORDER BY privilege_type) AS privileges FROM information_schema.column_privileges cp WHERE grantee NOT ` |
| postgres | ~420 | ~503k | 1183.58 | `SELECT jobid, runid, status, start_time, end_time, EXTRACT($1 FROM (end_time - start_time))::numeric(10,2) AS seconds, left(return_message, $2) AS return_message FROM (SELECT *, row_number() OVER (PARTITION BY jobid ORDE` |
| service_role | ~4k | ~255.7k | 64.27 | `WITH pgrst_source AS (INSERT INTO "public"."empresas_espelho"("ativo", "cnpj", "fonte", "metadata_json", "nome_fantasia", "observacoes", "origem_atualizada_em", "origem_id", "origem_user_id", "papeis", "razao_social", "s` |
| postgres | ~430 | ~109k | 255.28 | `SELECT e.extname AS name, e.extversion AS version, n.nspname AS schema, (SELECT default_version FROM pg_available_extensions a WHERE a.name = e.extname) AS available_version FROM pg_extension e JOIN pg_namespace n ON n.o` |
| postgres | ~430 | ~106.9k | 250.39 | `SELECT n.nspname AS schema, c.relname AS "table", a.attnum AS position, a.attname AS name, format_type(a.atttypid, a.atttypmod) AS type, NOT a.attnotnull AS nullable, pg_get_expr(d.adbin, d.adrelid) AS "default", NULLIF(` |
| postgres | ~430 | ~63.1k | 147.81 | `SELECT n.nspname AS schema, c.relname AS name, CASE c.relkind WHEN $1 THEN $2 WHEN $3 THEN $4 WHEN $5 THEN $6 END AS kind, c.relrowsecurity AS rls_enabled, c.relforcerowsecurity AS rls_forced, pg_get_userbyid(c.relowner)` |
| postgres | ~4k | ~52.1k | 13.01 | `select net.http_post(url:=$1, headers:=jsonb_build_object($2,$3,$4,(select secret from public.cron_secrets where name=$5),$6,(select secret from public.cron_secrets where name=$7)), timeout_milliseconds:=$8, body:=$9::js` |
| postgres | ~430 | ~45k | 105.36 | `SELECT version, name, statements FROM supabase_migrations.schema_migrations ORDER BY version -- source: POST /v1/projects/:ref/database/query -- user: scoped_pat:01bc5dd9-66f5-48eb-87a7-c94e8faddc52 -- date: 2026-12-11T0` |
| service_role | ~1k | ~44.3k | 43.69 | `WITH pgrst_source AS (INSERT INTO "public"."contatos_empresa_espelho"("aniversario", "ativo", "cargo", "email", "empresa_origem_id", "fonte", "linkedin", "nome", "observacoes", "origem_id", "papel", "sincronizado_em", "s` |
| postgres | ~430 | ~42.8k | 100.13 | `SELECT n.nspname AS schema, p.proname AS name, pg_get_function_identity_arguments(p.oid) AS args, pg_get_function_result(p.oid) AS returns, l.lanname AS language, CASE p.prokind WHEN $1 THEN $2 WHEN $3 THEN $4 WHEN $5 TH` |
| postgres | ~430 | ~37.3k | 87.27 | `SELECT n.nspname AS schema, c.relname AS name, GREATEST(c.reltuples::bigint, $1) AS est_rows, pg_total_relation_size(c.oid) AS total_bytes, pg_relation_size(c.oid) AS heap_bytes, pg_indexes_size(c.oid) AS index_bytes, s.` |
| postgres | ~430 | ~36.3k | 85.10 | `SELECT n.nspname AS schema, t.relname AS "table", ic.relname AS name, pg_get_indexdef(ix.indexrelid) AS definition, ix.indisunique AS is_unique, ix.indisprimary AS is_primary, ix.indisvalid AS is_valid, am.amname AS meth` |
| authenticator | ~40 | ~32.9k | 940.48 | `SELECT name FROM pg_timezone_names` |
| postgres | ~430 | ~32.3k | 75.70 | `SELECT n.nspname AS schema, c.relname AS "table", con.conname AS name, CASE con.contype WHEN $1 THEN $2 WHEN $3 THEN $4 WHEN $5 THEN $6 WHEN $7 THEN $8 WHEN $9 THEN $10 ELSE con.contype::text END AS type, pg_get_constrai` |
| service_role | ~4k | ~29.8k | 7.48 | `WITH pgrst_source AS (INSERT INTO "public"."edge_function_logs"("duration_ms", "function_name", "method", "payload_summary", "request_id", "status") SELECT "pgrst_body"."duration_ms", "pgrst_body"."function_name", "pgrst` |


## Conexões
| usuário | estado | n |
|---|---|---|
| authenticator | idle | 2 |
| pgbouncer | idle | 2 |
| postgres | active | 1 |
| postgres | idle | 2 |
| supabase_admin | idle | 3 |
| supabase_admin |  | 1 |
| supabase_storage_admin | idle | 1 |


## Saúde dos serviços
```json
[
  {
    "healthy": true,
    "info": {
      "description": "GoTrue is a user registration and authentication API",
      "name": "GoTrue",
      "version": "v2.200.0"
    },
    "name": "auth",
    "status": "ACTIVE_HEALTHY"
  },
  {
    "healthy": true,
    "name": "db",
    "status": "ACTIVE_HEALTHY"
  },
  {
    "healthy": true,
    "name": "pooler",
    "status": "ACTIVE_HEALTHY"
  },
  {
    "healthy": true,
    "info": {
      "connected_cluster": 0,
      "db_connected": false,
      "healthy": true,
      "node": "realtime@2600:1f18:67fc:ac01:936:aabc:a6a0:87b2",
      "region": "us-east-1",
      "replication_connected": false
    },
    "name": "realtime",
    "status": "ACTIVE_HEALTHY"
  },
  {
    "healthy": true,
    "info": {
      "db_schema": "public,graphql_public"
    },
    "name": "rest",
    "status": "ACTIVE_HEALTHY"
  },
  {
    "healthy": true,
    "name": "storage",
    "status": "ACTIVE_HEALTHY"
  }
]
```
