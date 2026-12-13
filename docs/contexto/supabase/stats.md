# Métricas (voláteis — mudam sem alteração de schema)

Valores aproximados de propósito, para não gerar commits a cada coleta. Fora de `snapshot.json`; o bruto está em `stats.json`.

## Banco

| métrica | valor |
|---|---|
| tamanho | 113.6 MB |
| schema public | 74.3 MB |


## Tabelas (ordenadas por tamanho)

| tabela | linhas (~) | total | heap | índices | linhas mortas (~) | seq scans (~) | idx scans (~) | último autovacuum |
|---|---|---|---|---|---|---|---|---|
| public.empresas_espelho | ~58.3k | 49.6 MB | 32.1 MB | 17.5 MB | ~2.8k | 1 | ~137k | 2026-12-12 |
| public.contatos_empresa_espelho | ~10.2k | 5.9 MB | 3.6 MB | 2.2 MB | 0 | 6 | ~10.4k | 2026-12-12 |
| public.produtos_espelho | ~8.5k | 5.0 MB | 3.2 MB | 1.7 MB | 0 | 1 | ~8.5k | 2026-12-12 |
| public.produto_tecnicas_espelho | ~3.8k | 2.2 MB | 1.2 MB | 976.0 KB | 0 | 1 | ~3.8k | 2026-12-12 |
| public.edge_function_logs | ~3.9k | 2.1 MB | 1.3 MB | 840.0 KB | 0 | 1 | 6 |  |
| public.slack_delivery_events | ~500 | 1.2 MB | 560.0 KB | 600.0 KB | 0 | 0 | 0 |  |
| public.whatsapp_message_logs | ~480 | 160.0 KB | 80.0 KB | 40.0 KB | 0 | 0 | 0 |  |
| public.recording_sessions | 0 | 144.0 KB | 8.0 KB | 128.0 KB | 8 | 4 | ~220 |  |
| public.security_violations | 0 | 136.0 KB | 8.0 KB | 120.0 KB | 0 | ~30 | 0 |  |
| public.file_transfers | 0 | 128.0 KB | 8.0 KB | 112.0 KB | 0 | ~110 | 0 |  |
| public.audit_logs | 0 | 120.0 KB | 8.0 KB | 104.0 KB | 0 | 1 | 0 |  |
| public.slack_integrations | 3 | 112.0 KB | 16.0 KB | 64.0 KB | 0 | 0 | ~100 |  |
| public.compliance_controls | ~30 | 104.0 KB | 24.0 KB | 48.0 KB | 0 | 0 | 0 |  |
| public.devices | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | 0 | 0 |  |
| public.employees | 8 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | 7 | 0 |  |
| public.entity_versions | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | 0 | 0 |  |
| public.error_reports | 0 | 96.0 KB | 16.0 KB | 48.0 KB | 0 | 0 | 0 |  |
| public.recording_chunks | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 2 | 2 | ~10 |  |
| public.time_entries | ~40 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | 0 | 0 |  |
| public.timesheets | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | 0 | 0 |  |
| public.attendance_records | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | 0 | 0 |  |
| public.compliance_evidence | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | 1 | 0 |  |
| public.tasks | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | 1 | 1 |  |
| public.user_companies | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | 0 | 0 |  |
| public.violation_disputes | 0 | 80.0 KB | 0 B | 72.0 KB | 0 | ~210 | 0 |  |
| public.slack_notification_dlq | 0 | 72.0 KB | 0 B | 48.0 KB | 0 | ~60 | ~50 |  |
| public.activity_logs | 0 | 64.0 KB | 0 B | 56.0 KB | 0 | 1 | 0 |  |
| public.agent_keys | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | 1 | 9 |  |
| public.ai_analysis_reports | 0 | 64.0 KB | 16.0 KB | 16.0 KB | 0 | 0 | 0 |  |
| public.alert_notification_settings | 1 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 0 | 0 |  |
| public.colaboradores_espelho | 0 | 64.0 KB | 8.0 KB | 48.0 KB | ~20 | 1 | ~20 |  |
| public.data_retention_policies | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | 6 | ~110 |  |
| public.employee_status | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 0 | 0 |  |
| public.geo_blocks | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 0 | 0 |  |
| public.geofence_violations | ~10 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 0 | 0 |  |
| public.mobile_devices | 3 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 0 | 0 |  |
| public.monitoring_settings | 4 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 0 | 0 |  |
| public.password_reset_requests | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 0 | 0 |  |
| public.permissions | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 0 | 0 |  |
| public.projects | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 2 | 0 |  |
| public.push_subscriptions | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 0 | 0 |  |
| public.reports | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 0 | 0 |  |
| public.session_recordings | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 1 | 0 |  |
| public.employee_geofences | 0 | 56.0 KB | 8.0 KB | 48.0 KB | 0 | 0 | 0 |  |
| public.screen_captures | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | 0 | 0 |  |
| public.achievements | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.app_config | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.click_logs | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 0 | ~30 |  |
| public.companies | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 1 | 7 |  |
| public.compliance_frameworks | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.cost_rates | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.departments | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.dlp_classifiers | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.dlp_policies | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.dr_objectives | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.fonte_sync_runs | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 5 | 5 | 7 |  |
| public.geofence_states | 5 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.geofences | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.internet_access_settings | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.live_view_sessions | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 1 | 0 |  |
| public.login_security_events | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.policy_acknowledgments | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.productivity_logs | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 0 | 0 |  |
| public.rate_limit_buckets | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 1 | 0 | 4 |  |
| public.report_logs | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.report_signatures | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 0 | 0 |  |
| public.risk_score_factors | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.roles | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.saved_filters | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.scheduled_reports | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.sensitive_keywords | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.subscriptions | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.sync_logs | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.team_members | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.teams | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.user_sessions | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.webhooks | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 0 | 0 |  |
| public.whatsapp_templates | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.work_schedules | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.app_categories | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 0 | 0 |  |
| public.behavioral_baselines | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 0 | 0 |  |
| public.dsar_requests | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 3 | 0 |  |
| public.employee_schedules | 0 | 40.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.keystroke_logs | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 0 | ~30 |  |
| public.profiles | 2 | 40.0 KB | 8.0 KB | 24.0 KB | 0 | 1 | 0 |  |
| public.query_telemetry | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 0 | 0 |  |
| public.role_permissions | ~60 | 40.0 KB | 8.0 KB | 32.0 KB | 0 | 0 | 0 |  |
| public.siem_event_outbox | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 0 | 0 |  |
| public.user_risk_scores | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 0 | 0 |  |
| public.user_roles | 0 | 40.0 KB | 8.0 KB | 32.0 KB | 0 | 1 | 0 |  |
| public.webauthn_credentials | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 0 | 0 |  |
| public.application_rules | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 0 | 0 |  |
| public.badges | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 0 | 0 |  |
| public.click_logs_partitioned_2025_12 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.click_logs_partitioned_2026_01 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.click_logs_partitioned_2026_02 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.click_logs_partitioned_2026_03 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.click_logs_partitioned_2026_04 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.click_logs_partitioned_2026_05 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.click_logs_partitioned_2026_06 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.click_logs_partitioned_2026_07 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.click_logs_partitioned_2026_08 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.click_logs_partitioned_2026_09 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.click_logs_partitioned_2026_10 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.click_logs_partitioned_2026_11 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.click_logs_partitioned_2026_12 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.company_regions | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.cron_secrets | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 1 | 0 | ~1.4k |  |
| public.data_regions | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 0 | 0 |  |
| public.dlp_incidents | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~30 | 0 |  |
| public.employee_badges | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.employee_devices | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 1 | 0 |  |
| public.employee_locations | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 0 | 0 |  |
| public.geofence_events | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.incident_mitre_mapping | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.keystroke_details | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned_2025_12 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned_2026_01 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned_2026_02 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned_2026_03 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned_2026_04 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned_2026_05 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned_2026_06 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned_2026_07 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned_2026_08 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned_2026_09 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned_2026_10 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned_2026_11 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.live_view_audit | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.message_templates | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 0 | 0 |  |
| public.mitre_techniques | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned_2025_12 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_01 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_02 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_03 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_04 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_05 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_06 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_07 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_08 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_09 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_10 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned_2026_11 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.plan_change_requests | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.plan_rate_limits | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 0 | 2 |  |
| public.points_history | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.product_feedback | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned_2025_12 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned_2026_01 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned_2026_02 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned_2026_03 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned_2026_04 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned_2026_05 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned_2026_06 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned_2026_07 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned_2026_08 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned_2026_09 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned_2026_10 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned_2026_11 | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.rate_limit_logs | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.scim_tokens | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 1 | 0 |  |
| public.security_policies | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 0 | 0 |  |
| public.settings_audit_log | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 1 | 0 |  |
| public.siem_connectors | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~620 | 0 |  |
| public.siem_delivery_log | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.violation_comments | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.webhook_logs | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.whatsapp_config | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 0 | 0 |  |
| public.whatsapp_notification_settings | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 0 | 0 |  |
| public.whitelisted_ips | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.backup_probes | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.blocked_ips | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.dashboard_layouts | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.dlp_fingerprints | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.dlp_redaction_log | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.dr_drills | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.employee_points | 0 | 24.0 KB | 0 B | 24.0 KB | 0 | 0 | 0 |  |
| public.evidence_exports | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.feature_flags | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.internet_access_rules | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.policy_exemptions | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.rate_limit_alerts | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.rate_limit_settings | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.rate_limit_violations | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.sso_group_role_mappings | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 1 | 0 |  |
| public.sso_identity_providers | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 1 | 0 |  |
| public.sso_provider_domains | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 1 | 0 |  |
| public.user_known_devices | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.violation_actions | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.webauthn_challenges | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public._arquivo_gamification_leaderboard | 0 | 16.0 KB | 8.0 KB | 0 B | 0 | 0 |  |  |
| public.company_rate_limit_overrides | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 0 | 2 |  |
| public.company_region_history | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 0 | 0 |  |
| public.evidence_export_items | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 0 | 0 |  |
| public.finops_monthly_snapshots | 0 | 16.0 KB | 0 B | 16.0 KB | 0 | 0 | 0 |  |
| public.geo_blocking_settings | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 0 | 0 |  |
| public.mobile_activity_logs | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 0 | 0 |  |
| public.overtime_requests | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 0 | 0 |  |
| public.station_block_logs | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 0 | 0 |  |
| public.violation_rules | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 0 | 0 |  |
| public.benchmark_settings | 0 | 8.0 KB | 0 B | 8.0 KB | 0 | 0 | 0 |  |
| public.focus_settings | 0 | 8.0 KB | 0 B | 8.0 KB | 0 | 0 | 0 |  |
| public.process_mining_settings | 0 | 8.0 KB | 0 B | 8.0 KB | 0 | 0 | 0 |  |
| public._arquivo_productivity_metrics | 0 | 0 B | 0 B | 0 B | 0 | 0 |  |  |
| public.click_logs_partitioned | 0 | 0 B | 0 B | 0 B | 0 | 0 | 0 |  |
| public.keystroke_logs_partitioned | 0 | 0 B | 0 B | 0 B | 0 | 0 | 0 |  |
| public.mobile_activity_logs_partitioned | 0 | 0 B | 0 B | 0 B | 0 | 0 | 0 |  |
| public.productivity_logs_partitioned | 0 | 0 B | 0 B | 0 B | 0 | 0 | 0 |  |


## Índices nunca usados (candidatos a remoção; ignore PK/UNIQUE)

| índice | tabela | tamanho |
|---|---|---|
| contatos_empresa_empresa_idx | public.contatos_empresa_espelho | 480.0 KB |
| idx_contatos_espelho_empresa | public.contatos_empresa_espelho | 368.0 KB |
| idx_edge_function_logs_function | public.edge_function_logs | 72.0 KB |
| idx_edge_logs_function_created | public.edge_function_logs | 336.0 KB |
| empresas_espelho_cnpj_idx | public.empresas_espelho | 4.0 MB |
| empresas_espelho_papeis_idx | public.empresas_espelho | 1.2 MB |
| empresas_espelho_razao_idx | public.empresas_espelho | 4.1 MB |
| idx_slack_delivery_events_created | public.slack_delivery_events | 168.0 KB |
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
| postgres | ~20 | ~1.6M | 87551.26 | `SELECT table_schema AS schema, table_name AS "table", column_name AS "column", grantee, string_agg(privilege_type, $1 ORDER BY privilege_type) AS privileges FROM information_schema.column_privileges cp WHERE grantee NOT ` |
| authenticator | 9 | ~14.9k | 1659.36 | `SELECT name FROM pg_timezone_names` |
| postgres | ~20 | ~13.7k | 856.81 | `SELECT jobid, runid, status, start_time, end_time, EXTRACT($1 FROM (end_time - start_time))::numeric(10,2) AS seconds, left(return_message, $2) AS return_message FROM (SELECT *, row_number() OVER (PARTITION BY jobid ORDE` |
| service_role | ~230 | ~7.8k | 33.17 | `WITH pgrst_source AS (INSERT INTO "public"."empresas_espelho"("ativo", "cnpj", "fonte", "metadata_json", "nome_fantasia", "observacoes", "origem_atualizada_em", "origem_id", "origem_user_id", "papeis", "razao_social", "s` |
| postgres | ~720 | ~7k | 9.64 | `select net.http_post(url:=$1, headers:=jsonb_build_object($2,$3,$4,$5,$6,$7,$8,$9), timeout_milliseconds:=$10, body:=$11::jsonb)` |
| authenticator | 9 | ~6.1k | 676.25 | `WITH -- Recursively get the base types of domains base_types AS ( WITH RECURSIVE recurse AS ( SELECT oid, typbasetype, typnamespace AS base_namespace, COALESCE(NULLIF(typbasetype, $2), oid) AS base_type FROM pg_type UNIO` |
| postgres | ~20 | ~5.3k | 295.40 | `SELECT e.extname AS name, e.extversion AS version, n.nspname AS schema, (SELECT default_version FROM pg_available_extensions a WHERE a.name = e.extname) AS available_version FROM pg_extension e JOIN pg_namespace n ON n.o` |
| postgres | ~20 | ~3.6k | 201.54 | `SELECT n.nspname AS schema, c.relname AS "table", a.attnum AS position, a.attname AS name, format_type(a.atttypid, a.atttypmod) AS type, NOT a.attnotnull AS nullable, pg_get_expr(d.adbin, d.adrelid) AS "default", NULLIF(` |
| service_role | ~740 | ~2.9k | 3.98 | `WITH pgrst_source AS (INSERT INTO "public"."edge_function_logs"("duration_ms", "function_name", "method", "payload_summary", "request_id", "status") SELECT "pgrst_body"."duration_ms", "pgrst_body"."function_name", "pgrst` |
| postgres | ~20 | ~1.8k | 99.56 | `SELECT n.nspname AS schema, c.relname AS name, CASE c.relkind WHEN $1 THEN $2 WHEN $3 THEN $4 WHEN $5 THEN $6 END AS kind, c.relrowsecurity AS rls_enabled, c.relforcerowsecurity AS rls_forced, pg_get_userbyid(c.relowner)` |
| postgres | ~160 | ~1.7k | 10.43 | `select net.http_post(url:=$1, headers:=jsonb_build_object($2,$3,$4,(select secret from public.cron_secrets where name=$5),$6,(select secret from public.cron_secrets where name=$7)), timeout_milliseconds:=$8, body:=$9::js` |
| postgres | ~20 | ~1.3k | 74.66 | `SELECT n.nspname AS schema, c.relname AS name, GREATEST(c.reltuples::bigint, $1) AS est_rows, pg_total_relation_size(c.oid) AS total_bytes, pg_relation_size(c.oid) AS heap_bytes, pg_indexes_size(c.oid) AS index_bytes, s.` |
| authenticator | 9 | ~1.3k | 146.62 | `WITH -- Recursively get the base types of domains base_types AS ( WITH RECURSIVE recurse AS ( SELECT oid, typbasetype, typnamespace AS base_namespace, COALESCE(NULLIF(typbasetype, $3), oid) AS base_type FROM pg_type UNIO` |
| postgres | ~20 | ~1.3k | 71.32 | `SELECT n.nspname AS schema, p.proname AS name, pg_get_function_identity_arguments(p.oid) AS args, pg_get_function_result(p.oid) AS returns, l.lanname AS language, CASE p.prokind WHEN $1 THEN $2 WHEN $3 THEN $4 WHEN $5 TH` |
| pgbouncer | ~40 | ~1.3k | 30.23 | `SELECT t.oid, t.typname, t.typsend, t.typreceive, t.typoutput, t.typinput, coalesce(d.typelem, t.typelem), coalesce(r.rngsubtype, $1), ARRAY ( SELECT a.atttypid FROM pg_attribute AS a WHERE a.attrelid = t.typrelid AND a.` |


## Conexões
| usuário | estado | n |
|---|---|---|
| authenticator | idle | 5 |
| pgbouncer | idle | 1 |
| postgres | active | 1 |
| supabase_admin | idle | 3 |
| supabase_admin |  | 1 |


## Saúde dos serviços
```json
[
  {
    "healthy": true,
    "info": {
      "description": "GoTrue is a user registration and authentication API",
      "name": "GoTrue",
      "version": "v2.199.0"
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
      "node": "realtime@2600:1f1c:c90:ad01:c517:ee97:7288:20bb",
      "region": "us-west-1",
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
