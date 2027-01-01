# Métricas (voláteis — mudam sem alteração de schema)

Valores aproximados de propósito, para não gerar commits a cada coleta. Fora de `snapshot.json`; o bruto está em `stats.json`.

## Banco

| métrica | valor |
|---|---|
| tamanho | 125.5 MB |
| schema public | 84.1 MB |


## Tabelas (ordenadas por tamanho)

| tabela | linhas (~) | total | heap | índices | linhas mortas (~) | seq scans (~) | idx scans (~) | último autovacuum |
|---|---|---|---|---|---|---|---|---|
| public.empresas_espelho | ~58.3k | 51.7 MB | 33.8 MB | 17.9 MB | 0 | 5 | ~582.9k | 2027-01-01 |
| public.contatos_empresa_espelho | ~21.6k | 11.4 MB | 7.0 MB | 4.4 MB | 0 | 5 | ~205.7k | 2027-01-01 |
| public.produtos_espelho | ~8.7k | 5.1 MB | 3.4 MB | 1.7 MB | 0 | ~10 | ~86.8k | 2027-01-01 |
| public.edge_function_logs | ~9.5k | 4.9 MB | 3.2 MB | 1.7 MB | 0 | 8 | 1 |  |
| public.produto_tecnicas_espelho | ~3.8k | 2.2 MB | 1.2 MB | 976.0 KB | 0 | ~20 | ~38.3k | 2027-01-01 |
| public.slack_delivery_events | ~500 | 1.2 MB | 560.0 KB | 600.0 KB | 0 | 5 | 0 |  |
| public.whatsapp_message_logs | ~480 | 160.0 KB | 80.0 KB | 40.0 KB | 0 | 2 | 0 |  |
| public.recording_sessions | 0 | 152.0 KB | 8.0 KB | 136.0 KB | 8 | ~10 | 0 |  |
| public.security_violations | ~20 | 152.0 KB | 8.0 KB | 136.0 KB | 1 | ~40 | ~20 |  |
| public.fonte_sync_runs | ~200 | 144.0 KB | 56.0 KB | 56.0 KB | ~10 | 2 | ~30 |  |
| public.file_transfers | 0 | 128.0 KB | 8.0 KB | 112.0 KB | ~10 | ~20 | 0 |  |
| public.audit_logs | 3 | 120.0 KB | 8.0 KB | 104.0 KB | 0 | 8 | 0 |  |
| public.slack_integrations | 3 | 112.0 KB | 16.0 KB | 64.0 KB | ~40 | 6 | 0 |  |
| public.compliance_controls | ~30 | 104.0 KB | 24.0 KB | 48.0 KB | ~30 | 4 | 0 |  |
| public.devices | 6 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~10 | 1 |  |
| public.employees | 8 | 96.0 KB | 8.0 KB | 80.0 KB | 3 | ~20 | 0 |  |
| public.entity_versions | 2 | 96.0 KB | 8.0 KB | 80.0 KB | 3 | 6 | 0 |  |
| public.error_reports | ~10 | 96.0 KB | 16.0 KB | 48.0 KB | 0 | 3 | 0 |  |
| public.recording_chunks | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 2 | 7 | 0 |  |
| public.screen_captures | 0 | 96.0 KB | 0 B | 88.0 KB | 0 | ~10 | 0 |  |
| public.time_entries | ~40 | 96.0 KB | 8.0 KB | 80.0 KB | ~30 | 8 | 0 |  |
| public.timesheets | 6 | 96.0 KB | 8.0 KB | 80.0 KB | ~20 | 6 | 0 |  |
| public.attendance_records | ~30 | 80.0 KB | 8.0 KB | 64.0 KB | ~20 | 5 | 0 |  |
| public.compliance_evidence | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 3 | 7 | 0 |  |
| public.tasks | ~10 | 80.0 KB | 8.0 KB | 64.0 KB | 1 | 6 | 0 |  |
| public.user_companies | 2 | 80.0 KB | 8.0 KB | 64.0 KB | 3 | 5 | 0 |  |
| public.violation_disputes | 0 | 80.0 KB | 0 B | 72.0 KB | 0 | ~260 | 0 |  |
| public.slack_notification_dlq | 0 | 72.0 KB | 0 B | 48.0 KB | 0 | ~70 | 0 |  |
| public.activity_logs | 0 | 64.0 KB | 0 B | 56.0 KB | 0 | ~10 | 0 |  |
| public.agent_keys | 5 | 64.0 KB | 8.0 KB | 48.0 KB | 3 | 5 | 0 |  |
| public.ai_analysis_reports | ~20 | 64.0 KB | 16.0 KB | 16.0 KB | 1 | 2 | 0 |  |
| public.alert_notification_settings | 1 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 4 | 0 |  |
| public.colaboradores_espelho | ~20 | 64.0 KB | 8.0 KB | 48.0 KB | ~20 | 3 | ~160 |  |
| public.data_retention_policies | 2 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | 4 | 0 |  |
| public.employee_status | 6 | 64.0 KB | 8.0 KB | 48.0 KB | 6 | 4 | 0 |  |
| public.geo_blocks | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | 4 | 0 |  |
| public.geofence_violations | ~10 | 64.0 KB | 8.0 KB | 48.0 KB | ~30 | 5 | 0 |  |
| public.mobile_devices | 3 | 64.0 KB | 8.0 KB | 48.0 KB | 8 | 4 | 0 |  |
| public.monitoring_settings | 4 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 4 | 0 |  |
| public.password_reset_requests | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 7 | 3 | 0 |  |
| public.permissions | ~30 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | 3 | 0 |  |
| public.points_history | 7 | 64.0 KB | 8.0 KB | 48.0 KB | 7 | 4 | 0 |  |
| public.projects | 4 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | 4 | 0 |  |
| public.push_subscriptions | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | 4 | 0 |  |
| public.reports | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 6 | 4 | 0 |  |
| public.session_recordings | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 6 | 3 | 0 |  |
| public.employee_geofences | ~20 | 56.0 KB | 8.0 KB | 48.0 KB | 0 | 6 | 0 |  |
| public.employee_points | 7 | 56.0 KB | 8.0 KB | 48.0 KB | 7 | 4 | 0 |  |
| public.policy_acknowledgments | 0 | 56.0 KB | 8.0 KB | 40.0 KB | 8 | 5 | 0 |  |
| public.subscriptions | 0 | 56.0 KB | 8.0 KB | 40.0 KB | 1 | 5 | 0 |  |
| public.achievements | ~10 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 2 | 0 |  |
| public.app_config | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 1 | 4 | 0 |  |
| public.click_logs | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~30 | 0 |  |
| public.collaboration_events | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 6 | 0 |  |
| public.companies | 1 | 48.0 KB | 8.0 KB | 32.0 KB | 8 | 3 | 0 |  |
| public.compliance_frameworks | 5 | 48.0 KB | 8.0 KB | 32.0 KB | ~20 | 2 | 0 |  |
| public.cost_rates | 5 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 3 | 0 |  |
| public.departments | 8 | 48.0 KB | 8.0 KB | 32.0 KB | ~10 | 3 | 0 |  |
| public.dlp_classifiers | ~10 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 2 | 0 |  |
| public.dlp_policies | 3 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 4 | 0 |  |
| public.dr_objectives | 5 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 2 | 0 |  |
| public.edr_deteccoes | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 7 | 0 |  |
| public.geofence_states | 5 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 2 | 0 |  |
| public.geofences | 5 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 4 | 0 |  |
| public.indicadores_360_chaves | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~10 | ~20 |  |
| public.indicadores_360_leituras | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 1 | ~40 | ~70 |  |
| public.internet_access_settings | 5 | 48.0 KB | 8.0 KB | 32.0 KB | 2 | 3 | 0 |  |
| public.live_view_sessions | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 8 | 0 |  |
| public.login_security_events | ~10 | 48.0 KB | 8.0 KB | 32.0 KB | ~10 | 4 | 0 |  |
| public.productivity_logs | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 5 | 0 |  |
| public.rate_limit_buckets | 1 | 48.0 KB | 8.0 KB | 32.0 KB | ~10 | 2 | 0 |  |
| public.rate_limit_settings | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 8 | 3 | 0 |  |
| public.report_logs | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 4 | 4 | 0 |  |
| public.report_signatures | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 8 | 0 |  |
| public.risk_score_factors | 8 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 2 | 0 |  |
| public.roles | 4 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 4 | 4 |  |
| public.saved_filters | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 1 | 2 | 1 |  |
| public.scheduled_reports | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 4 | 4 | 0 |  |
| public.sensitive_keywords | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 2 | 2 | 0 |  |
| public.sync_logs | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 1 | 3 | 0 |  |
| public.team_members | ~30 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 3 | 0 |  |
| public.teams | 7 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 6 | 0 |  |
| public.user_sessions | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 3 | 3 | 0 |  |
| public.webhooks | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 6 | 0 |  |
| public.whatsapp_templates | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 3 | 2 | 0 |  |
| public.work_schedules | 2 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | 3 | 0 |  |
| public.app_categories | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 6 | 0 |  |
| public.behavioral_baselines | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 6 | 0 |  |
| public.coaching_nudges | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~10 | 0 |  |
| public.dsar_requests | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 8 | 0 |  |
| public.employee_schedules | 7 | 40.0 KB | 8.0 KB | 32.0 KB | ~10 | 4 | 0 |  |
| public.forensic_case_events | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 7 | 0 |  |
| public.forensic_cases | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 8 | 0 |  |
| public.keystroke_logs | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~30 | 0 |  |
| public.monitoring_policies | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 7 | 0 |  |
| public.monitoring_policy_consents | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 6 | 1 |  |
| public.profiles | 2 | 40.0 KB | 8.0 KB | 24.0 KB | ~20 | 5 | 0 |  |
| public.query_telemetry | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 4 | 0 |  |
| public.role_permissions | ~60 | 40.0 KB | 8.0 KB | 32.0 KB | 0 | 6 | 0 |  |
| public.siem_event_outbox | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 5 | 0 |  |
| public.user_risk_scores | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 6 | 0 |  |
| public.user_roles | 4 | 40.0 KB | 8.0 KB | 32.0 KB | ~20 | 7 | 1 |  |
| public.webauthn_credentials | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 5 | 0 |  |
| public.application_rules | ~20 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 1 | 0 |  |
| public.attrition_risk_snapshots | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 5 | 0 |  |
| public.badges | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 1 | 1 | 0 |  |
| public.company_rate_limit_overrides | 0 | 32.0 KB | 8.0 KB | 16.0 KB | ~10 | 2 | 0 |  |
| public.company_regions | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 5 | 0 |  |
| public.cron_secrets | 9 | 32.0 KB | 8.0 KB | 16.0 KB | 1 | ~3.2k | 1 |  |
| public.data_regions | 3 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 1 | 0 |  |
| public.dlp_incidents | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~30 | 0 |  |
| public.edr_consoles | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 4 | 0 |  |
| public.employee_badges | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 5 | 0 |  |
| public.employee_devices | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 5 | 0 |  |
| public.employee_locations | 1 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 1 | 0 |  |
| public.geofence_events | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 3 | 0 |  |
| public.incident_mitre_mapping | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 5 | 0 |  |
| public.keystroke_details | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 3 | 0 |  |
| public.live_view_audit | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 5 | 0 |  |
| public.message_templates | 5 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 2 | 0 |  |
| public.mitre_techniques | 5 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 1 | 0 |  |
| public.plan_change_requests | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 6 | 0 |  |
| public.plan_rate_limits | ~40 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 1 | 0 |  |
| public.product_feedback | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 5 | 0 |  |
| public.rate_limit_logs | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 3 | 0 |  |
| public.scim_tokens | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 4 | 0 |  |
| public.security_policies | 8 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 2 | 0 |  |
| public.settings_audit_log | ~10 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 1 | 0 |  |
| public.siem_connectors | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~740 | 0 |  |
| public.siem_delivery_log | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 4 | 0 |  |
| public.violation_comments | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 5 | 0 |  |
| public.webhook_logs | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 4 | 0 |  |
| public.whatsapp_config | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 2 | 1 | 0 |  |
| public.whatsapp_notification_settings | 8 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | 2 | 0 |  |
| public.whitelisted_ips | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 4 | 0 |  |
| public.backup_probes | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 2 | 0 |  |
| public.blocked_ips | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 3 | 0 |  |
| public.collaboration_connectors | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 3 | 0 |  |
| public.dashboard_layouts | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 2 | 0 |  |
| public.dlp_fingerprints | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 3 | 0 |  |
| public.dlp_redaction_log | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 4 | 0 |  |
| public.dr_drills | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 3 | 0 |  |
| public.edr_acoes | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 4 | 0 |  |
| public.evidence_exports | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 3 | 0 |  |
| public.feature_flags | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 3 | 0 |  |
| public.forensic_case_activity | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 5 | 0 |  |
| public.internet_access_rules | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 3 | 0 |  |
| public.policy_exemptions | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 3 | 0 |  |
| public.rate_limit_alerts | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 2 | 0 |  |
| public.rate_limit_violations | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 3 | 0 |  |
| public.sso_group_role_mappings | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 4 | 0 |  |
| public.sso_identity_providers | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 4 | 0 |  |
| public.sso_provider_domains | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 4 | 0 |  |
| public.user_known_devices | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 3 | 0 |  |
| public.violation_actions | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 5 | 0 |  |
| public.webauthn_challenges | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 3 | 0 |  |
| public._arquivo_gamification_leaderboard | 7 | 16.0 KB | 8.0 KB | 0 B | 0 | 0 |  |  |
| public.company_region_history | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 2 | 0 |  |
| public.evidence_export_items | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 2 | 0 |  |
| public.finops_monthly_snapshots | 0 | 16.0 KB | 0 B | 16.0 KB | 0 | 3 | 0 |  |
| public.geo_blocking_settings | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 1 | 0 |  |
| public.mobile_activity_logs | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 2 | 0 |  |
| public.overtime_requests | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 2 | 0 |  |
| public.station_block_logs | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 1 | 0 |  |
| public.threat_intel_settings | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 2 | 0 |  |
| public.violation_rules | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 5 | 0 |  |
| public.benchmark_settings | 0 | 8.0 KB | 0 B | 8.0 KB | 0 | 2 | 0 |  |
| public.collaboration_settings | 0 | 8.0 KB | 0 B | 8.0 KB | 0 | 2 | 0 |  |
| public.focus_settings | 0 | 8.0 KB | 0 B | 8.0 KB | 0 | 2 | 0 |  |
| public.process_mining_settings | 0 | 8.0 KB | 0 B | 8.0 KB | 0 | 2 | 0 |  |
| public._arquivo_productivity_metrics | 0 | 0 B | 0 B | 0 B | 0 | 0 |  |  |


## Índices nunca usados (candidatos a remoção; ignore PK/UNIQUE)

| índice | tabela | tamanho |
|---|---|---|
| idx_contatos_espelho_empresa | public.contatos_empresa_espelho | 736.0 KB |
| idx_edge_function_logs_created | public.edge_function_logs | 240.0 KB |
| idx_edge_function_logs_function | public.edge_function_logs | 120.0 KB |
| idx_edge_logs_function_created | public.edge_function_logs | 768.0 KB |
| empresas_espelho_cnpj_idx | public.empresas_espelho | 4.1 MB |
| empresas_espelho_papeis_idx | public.empresas_espelho | 1.4 MB |
| empresas_espelho_razao_idx | public.empresas_espelho | 4.2 MB |
| idx_tecnicas_espelho_produto | public.produto_tecnicas_espelho | 168.0 KB |
| produtos_espelho_sku_idx | public.produtos_espelho | 472.0 KB |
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
| postgres | ~140 | ~9.2M | 67082.04 | `SELECT table_schema AS schema, table_name AS "table", column_name AS "column", grantee, string_agg(privilege_type, $1 ORDER BY privilege_type) AS privileges FROM information_schema.column_privileges cp WHERE grantee NOT ` |
| postgres | ~140 | ~235.2k | 1717.12 | `SELECT jobid, runid, status, start_time, end_time, EXTRACT($1 FROM (end_time - start_time))::numeric(10,2) AS seconds, left(return_message, $2) AS return_message FROM (SELECT *, row_number() OVER (PARTITION BY jobid ORDE` |
| service_role | ~1.2k | ~82.9k | 70.85 | `WITH pgrst_source AS (INSERT INTO "public"."empresas_espelho"("ativo", "cnpj", "fonte", "metadata_json", "nome_fantasia", "observacoes", "origem_atualizada_em", "origem_id", "origem_user_id", "papeis", "razao_social", "s` |
| postgres | ~140 | ~34.1k | 248.90 | `SELECT n.nspname AS schema, c.relname AS "table", a.attnum AS position, a.attname AS name, format_type(a.atttypid, a.atttypmod) AS type, NOT a.attnotnull AS nullable, pg_get_expr(d.adbin, d.adrelid) AS "default", NULLIF(` |
| postgres | ~140 | ~33.9k | 247.49 | `SELECT e.extname AS name, e.extversion AS version, n.nspname AS schema, (SELECT default_version FROM pg_available_extensions a WHERE a.name = e.extname) AS available_version FROM pg_extension e JOIN pg_namespace n ON n.o` |
| service_role | ~10 | ~24k | 2397.89 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_fonte" FROM json_to_record(pgrst_payload.json_data) AS _("p_fonte" text) LIMIT $4) pgrst_body , LATERAL` |
| postgres | ~1k | ~20.7k | 20.37 | `select net.http_post(url:=$1, headers:=jsonb_build_object($2,$3,$4,(select secret from public.cron_secrets where name=$5),$6,(select secret from public.cron_secrets where name=$7)), timeout_milliseconds:=$8, body:=$9::js` |
| service_role | ~420 | ~19.3k | 45.97 | `WITH pgrst_source AS (INSERT INTO "public"."contatos_empresa_espelho"("aniversario", "ativo", "cargo", "email", "empresa_origem_id", "fonte", "linkedin", "nome", "observacoes", "origem_id", "papel", "sincronizado_em", "s` |
| postgres | ~140 | ~18.3k | 133.42 | `SELECT version, name, statements FROM supabase_migrations.schema_migrations ORDER BY version -- source: POST /v1/projects/:ref/database/query -- user: pat:2696419 -- date: 2026-12-29T21:00:38.879Z` |
| postgres | ~140 | ~16.1k | 117.86 | `SELECT n.nspname AS schema, p.proname AS name, pg_get_function_identity_arguments(p.oid) AS args, pg_get_function_result(p.oid) AS returns, l.lanname AS language, CASE p.prokind WHEN $1 THEN $2 WHEN $3 THEN $4 WHEN $5 TH` |
| postgres | ~140 | ~10.4k | 76.02 | `SELECT n.nspname AS schema, c.relname AS name, GREATEST(c.reltuples::bigint, $1) AS est_rows, pg_total_relation_size(c.oid) AS total_bytes, pg_relation_size(c.oid) AS heap_bytes, pg_indexes_size(c.oid) AS index_bytes, s.` |
| postgres | ~140 | ~9k | 65.88 | `SELECT n.nspname AS schema, c.relname AS name, CASE c.relkind WHEN $1 THEN $2 WHEN $3 THEN $4 WHEN $5 THEN $6 END AS kind, c.relrowsecurity AS rls_enabled, c.relforcerowsecurity AS rls_forced, pg_get_userbyid(c.relowner)` |
| postgres | ~140 | ~8.9k | 65.26 | `SELECT n.nspname AS schema, c.relname AS "table", con.conname AS name, CASE con.contype WHEN $1 THEN $2 WHEN $3 THEN $4 WHEN $5 THEN $6 WHEN $7 THEN $8 WHEN $9 THEN $10 ELSE con.contype::text END AS type, pg_get_constrai` |
| postgres | ~140 | ~7.9k | 57.83 | `SELECT n.nspname AS schema, t.relname AS "table", ic.relname AS name, pg_get_indexdef(ix.indexrelid) AS definition, ix.indisunique AS is_unique, ix.indisprimary AS is_primary, ix.indisvalid AS is_valid, am.amname AS meth` |
| service_role | ~180 | ~7.9k | 43.78 | `WITH pgrst_source AS (INSERT INTO "public"."produtos_espelho"("ativo", "categoria", "fonte", "material", "nome", "origem_atualizada_em", "origem_id", "sincronizado_em", "sku") SELECT "pgrst_body"."ativo", "pgrst_body"."c` |


## Conexões
| usuário | estado | n |
|---|---|---|
| authenticator | idle | 1 |
| pgbouncer | idle | 1 |
| postgres | active | 1 |
| postgres | idle | 1 |
| supabase_admin | idle | 2 |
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
      "version": "v2.201.0"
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
      "node": "realtime@2600:1f18:67fc:ac00:2684:4992:295e:7e2e",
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
