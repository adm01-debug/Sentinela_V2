# Grants

> ⚠️ Seção `grants` não pôde ser atualizada nesta coleta (ver errors.md); mostrando a versão anterior.


Roles da API: `anon` (sem login), `authenticated` (logado), `service_role` (bypass RLS). Grants de sistema (postgres, supabase_*) omitidos.

## Tabelas e views

| objeto | role | privilégios |
|---|---|---|
| public._arquivo_gamification_leaderboard | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public._arquivo_productivity_metrics | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.achievements | anon | SELECT |
| public.achievements | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.achievements | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.activities | authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.activities | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.activity_logs | anon | SELECT |
| public.activity_logs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.activity_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.agent_keys | anon | SELECT |
| public.agent_keys | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.agent_keys | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.ai_analysis_reports | anon | SELECT |
| public.ai_analysis_reports | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.ai_analysis_reports | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.alert_notification_settings | anon | SELECT |
| public.alert_notification_settings | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.alert_notification_settings | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.all_click_logs | anon | REFERENCES, SELECT, TRIGGER |
| public.all_click_logs | authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.all_click_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.all_keystroke_logs | anon | REFERENCES, SELECT, TRIGGER |
| public.all_keystroke_logs | authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.all_keystroke_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.all_mobile_activity_logs | anon | REFERENCES, SELECT, TRIGGER |
| public.all_mobile_activity_logs | authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.all_mobile_activity_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.all_productivity_logs | anon | REFERENCES, SELECT, TRIGGER |
| public.all_productivity_logs | authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.all_productivity_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.app_categories | anon | SELECT |
| public.app_categories | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.app_categories | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.app_config | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.app_config | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.application_rules | anon | SELECT |
| public.application_rules | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.application_rules | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.attendance_records | anon | SELECT |
| public.attendance_records | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.attendance_records | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.audit_logs | anon | SELECT |
| public.audit_logs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.audit_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.backup_probes | anon | SELECT |
| public.backup_probes | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.backup_probes | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.badges | anon | SELECT |
| public.badges | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.badges | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.behavioral_baselines | anon | SELECT |
| public.behavioral_baselines | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.behavioral_baselines | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.benchmark_settings | anon | SELECT |
| public.benchmark_settings | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.benchmark_settings | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.blocked_ips | anon | SELECT |
| public.blocked_ips | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.blocked_ips | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs | anon | SELECT |
| public.click_logs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned | anon | SELECT |
| public.click_logs_partitioned | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2025_12 | anon | SELECT |
| public.click_logs_partitioned_2025_12 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2025_12 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2026_01 | anon | SELECT |
| public.click_logs_partitioned_2026_01 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2026_01 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2026_02 | anon | SELECT |
| public.click_logs_partitioned_2026_02 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2026_02 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2026_03 | anon | SELECT |
| public.click_logs_partitioned_2026_03 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2026_03 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2026_04 | anon | SELECT |
| public.click_logs_partitioned_2026_04 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2026_04 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2026_05 | anon | SELECT |
| public.click_logs_partitioned_2026_05 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2026_05 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2026_06 | anon | SELECT |
| public.click_logs_partitioned_2026_06 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2026_06 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2026_07 | anon | SELECT |
| public.click_logs_partitioned_2026_07 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2026_07 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2026_08 | anon | SELECT |
| public.click_logs_partitioned_2026_08 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2026_08 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2026_09 | anon | SELECT |
| public.click_logs_partitioned_2026_09 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2026_09 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2026_10 | anon | SELECT |
| public.click_logs_partitioned_2026_10 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2026_10 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2026_11 | anon | SELECT |
| public.click_logs_partitioned_2026_11 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2026_11 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2026_12 | anon | SELECT |
| public.click_logs_partitioned_2026_12 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2026_12 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2027_01 | anon | SELECT |
| public.click_logs_partitioned_2027_01 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2027_01 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2027_02 | anon | SELECT |
| public.click_logs_partitioned_2027_02 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2027_02 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2027_03 | anon | SELECT |
| public.click_logs_partitioned_2027_03 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2027_03 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2027_04 | anon | SELECT |
| public.click_logs_partitioned_2027_04 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2027_04 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2027_05 | anon | SELECT |
| public.click_logs_partitioned_2027_05 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2027_05 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.click_logs_partitioned_2027_06 | anon | SELECT |
| public.click_logs_partitioned_2027_06 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.click_logs_partitioned_2027_06 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.colaboradores_espelho | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.colaboradores_espelho | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.companies | anon | SELECT |
| public.companies | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.companies | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.company_rate_limit_overrides | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.company_rate_limit_overrides | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.company_region_history | anon | SELECT |
| public.company_region_history | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.company_region_history | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.company_regions | anon | SELECT |
| public.company_regions | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.company_regions | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.compliance_controls | authenticated | SELECT |
| public.compliance_controls | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.compliance_evidence | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.compliance_evidence | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.compliance_frameworks | authenticated | SELECT |
| public.compliance_frameworks | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.contatos_empresa_espelho | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.contatos_empresa_espelho | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.cost_rates | anon | SELECT |
| public.cost_rates | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.cost_rates | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.cron_secrets | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.dashboard_layouts | anon | SELECT |
| public.dashboard_layouts | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.dashboard_layouts | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.data_regions | anon | SELECT |
| public.data_regions | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.data_regions | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.data_retention_policies | anon | SELECT |
| public.data_retention_policies | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.data_retention_policies | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.departments | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.departments | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.devices | anon | SELECT |
| public.devices | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.devices | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.dlp_classifiers | anon | SELECT |
| public.dlp_classifiers | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.dlp_classifiers | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.dlp_fingerprints | anon | SELECT |
| public.dlp_fingerprints | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.dlp_fingerprints | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.dlp_incidents | anon | SELECT |
| public.dlp_incidents | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.dlp_incidents | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.dlp_policies | anon | SELECT |
| public.dlp_policies | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.dlp_policies | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.dlp_redaction_log | anon | SELECT |
| public.dlp_redaction_log | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.dlp_redaction_log | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.dr_drills | anon | SELECT |
| public.dr_drills | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.dr_drills | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.dr_objectives | anon | SELECT |
| public.dr_objectives | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.dr_objectives | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.dsar_requests | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.dsar_requests | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.edge_function_logs | anon | SELECT |
| public.edge_function_logs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.edge_function_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.employee_badges | anon | SELECT |
| public.employee_badges | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.employee_badges | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.employee_devices | anon | SELECT |
| public.employee_devices | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.employee_devices | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.employee_geofences | anon | SELECT |
| public.employee_geofences | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.employee_geofences | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.employee_locations | anon | SELECT |
| public.employee_locations | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.employee_locations | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.employee_points | anon | SELECT |
| public.employee_points | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.employee_points | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.employee_schedules | anon | SELECT |
| public.employee_schedules | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.employee_schedules | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.employee_status | anon | SELECT |
| public.employee_status | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.employee_status | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.employees | anon | SELECT |
| public.employees | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.employees | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.empresas_espelho | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.empresas_espelho | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.entity_versions | authenticated | INSERT, SELECT |
| public.entity_versions | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.error_reports | anon | SELECT |
| public.error_reports | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.error_reports | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.evidence_export_items | anon | SELECT |
| public.evidence_export_items | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.evidence_export_items | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.evidence_exports | anon | SELECT |
| public.evidence_exports | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.evidence_exports | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.feature_flags | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.feature_flags | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.file_transfers | anon | SELECT |
| public.file_transfers | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.file_transfers | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.finops_monthly_snapshots | anon | SELECT |
| public.finops_monthly_snapshots | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.finops_monthly_snapshots | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.focus_settings | anon | SELECT |
| public.focus_settings | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.focus_settings | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.fonte_sync_runs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.fonte_sync_runs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.geo_blocking_settings | anon | SELECT |
| public.geo_blocking_settings | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.geo_blocking_settings | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.geo_blocks | anon | SELECT |
| public.geo_blocks | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.geo_blocks | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.geofence_events | anon | SELECT |
| public.geofence_events | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.geofence_events | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.geofence_states | anon | SELECT |
| public.geofence_states | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.geofence_states | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.geofence_violations | anon | SELECT |
| public.geofence_violations | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.geofence_violations | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.geofences | anon | SELECT |
| public.geofences | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.geofences | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.incident_mitre_mapping | anon | SELECT |
| public.incident_mitre_mapping | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.incident_mitre_mapping | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.internet_access_rules | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.internet_access_rules | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.internet_access_settings | anon | SELECT |
| public.internet_access_settings | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.internet_access_settings | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_details | anon | SELECT |
| public.keystroke_details | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_details | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs | anon | SELECT |
| public.keystroke_logs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned | anon | SELECT |
| public.keystroke_logs_partitioned | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2025_12 | anon | SELECT |
| public.keystroke_logs_partitioned_2025_12 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2025_12 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2026_01 | anon | SELECT |
| public.keystroke_logs_partitioned_2026_01 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2026_01 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2026_02 | anon | SELECT |
| public.keystroke_logs_partitioned_2026_02 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2026_02 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2026_03 | anon | SELECT |
| public.keystroke_logs_partitioned_2026_03 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2026_03 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2026_04 | anon | SELECT |
| public.keystroke_logs_partitioned_2026_04 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2026_04 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2026_05 | anon | SELECT |
| public.keystroke_logs_partitioned_2026_05 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2026_05 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2026_06 | anon | SELECT |
| public.keystroke_logs_partitioned_2026_06 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2026_06 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2026_07 | anon | SELECT |
| public.keystroke_logs_partitioned_2026_07 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2026_07 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2026_08 | anon | SELECT |
| public.keystroke_logs_partitioned_2026_08 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2026_08 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2026_09 | anon | SELECT |
| public.keystroke_logs_partitioned_2026_09 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2026_09 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2026_10 | anon | SELECT |
| public.keystroke_logs_partitioned_2026_10 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2026_10 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2026_11 | anon | SELECT |
| public.keystroke_logs_partitioned_2026_11 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2026_11 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2026_12 | anon | SELECT |
| public.keystroke_logs_partitioned_2026_12 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2026_12 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2027_01 | anon | SELECT |
| public.keystroke_logs_partitioned_2027_01 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2027_01 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2027_02 | anon | SELECT |
| public.keystroke_logs_partitioned_2027_02 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2027_02 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2027_03 | anon | SELECT |
| public.keystroke_logs_partitioned_2027_03 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2027_03 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2027_04 | anon | SELECT |
| public.keystroke_logs_partitioned_2027_04 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2027_04 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2027_05 | anon | SELECT |
| public.keystroke_logs_partitioned_2027_05 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2027_05 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.keystroke_logs_partitioned_2027_06 | anon | SELECT |
| public.keystroke_logs_partitioned_2027_06 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.keystroke_logs_partitioned_2027_06 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.live_view_audit | anon | SELECT |
| public.live_view_audit | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.live_view_audit | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.live_view_sessions | anon | SELECT |
| public.live_view_sessions | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.live_view_sessions | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.login_security_events | anon | SELECT |
| public.login_security_events | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.login_security_events | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.message_templates | anon | SELECT |
| public.message_templates | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.message_templates | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mitre_techniques | anon | SELECT |
| public.mitre_techniques | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mitre_techniques | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs | anon | SELECT |
| public.mobile_activity_logs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned | anon | SELECT |
| public.mobile_activity_logs_partitioned | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2025_12 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2025_12 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2025_12 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2026_01 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2026_01 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2026_01 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2026_02 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2026_02 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2026_02 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2026_03 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2026_03 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2026_03 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2026_04 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2026_04 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2026_04 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2026_05 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2026_05 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2026_05 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2026_06 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2026_06 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2026_06 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2026_07 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2026_07 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2026_07 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2026_08 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2026_08 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2026_08 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2026_09 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2026_09 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2026_09 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2026_10 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2026_10 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2026_10 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2026_11 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2026_11 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2026_11 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2026_12 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2026_12 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2026_12 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2027_01 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2027_01 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2027_01 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2027_02 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2027_02 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2027_02 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2027_03 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2027_03 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2027_03 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2027_04 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2027_04 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2027_04 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2027_05 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2027_05 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2027_05 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_activity_logs_partitioned_2027_06 | anon | SELECT |
| public.mobile_activity_logs_partitioned_2027_06 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_activity_logs_partitioned_2027_06 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.mobile_devices | anon | SELECT |
| public.mobile_devices | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.mobile_devices | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.monitoring_settings | anon | SELECT |
| public.monitoring_settings | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.monitoring_settings | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.overtime_requests | anon | SELECT |
| public.overtime_requests | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.overtime_requests | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.password_reset_requests | anon | INSERT, SELECT |
| public.password_reset_requests | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.password_reset_requests | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.permissions | anon | SELECT |
| public.permissions | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.permissions | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.plan_change_requests | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.plan_change_requests | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.plan_rate_limits | anon | SELECT |
| public.plan_rate_limits | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.plan_rate_limits | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.points_history | anon | SELECT |
| public.points_history | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.points_history | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.policy_acknowledgments | anon | INSERT, SELECT |
| public.policy_acknowledgments | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.policy_acknowledgments | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.policy_exemptions | anon | SELECT |
| public.policy_exemptions | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.policy_exemptions | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.process_mining_settings | anon | SELECT |
| public.process_mining_settings | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.process_mining_settings | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.product_feedback | anon | SELECT |
| public.product_feedback | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.product_feedback | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs | anon | SELECT |
| public.productivity_logs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned | anon | SELECT |
| public.productivity_logs_partitioned | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2025_12 | anon | SELECT |
| public.productivity_logs_partitioned_2025_12 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2025_12 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2026_01 | anon | SELECT |
| public.productivity_logs_partitioned_2026_01 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2026_01 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2026_02 | anon | SELECT |
| public.productivity_logs_partitioned_2026_02 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2026_02 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2026_03 | anon | SELECT |
| public.productivity_logs_partitioned_2026_03 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2026_03 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2026_04 | anon | SELECT |
| public.productivity_logs_partitioned_2026_04 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2026_04 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2026_05 | anon | SELECT |
| public.productivity_logs_partitioned_2026_05 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2026_05 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2026_06 | anon | SELECT |
| public.productivity_logs_partitioned_2026_06 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2026_06 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2026_07 | anon | SELECT |
| public.productivity_logs_partitioned_2026_07 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2026_07 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2026_08 | anon | SELECT |
| public.productivity_logs_partitioned_2026_08 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2026_08 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2026_09 | anon | SELECT |
| public.productivity_logs_partitioned_2026_09 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2026_09 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2026_10 | anon | SELECT |
| public.productivity_logs_partitioned_2026_10 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2026_10 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2026_11 | anon | SELECT |
| public.productivity_logs_partitioned_2026_11 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2026_11 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2026_12 | anon | SELECT |
| public.productivity_logs_partitioned_2026_12 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2026_12 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2027_01 | anon | SELECT |
| public.productivity_logs_partitioned_2027_01 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2027_01 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2027_02 | anon | SELECT |
| public.productivity_logs_partitioned_2027_02 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2027_02 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2027_03 | anon | SELECT |
| public.productivity_logs_partitioned_2027_03 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2027_03 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2027_04 | anon | SELECT |
| public.productivity_logs_partitioned_2027_04 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2027_04 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2027_05 | anon | SELECT |
| public.productivity_logs_partitioned_2027_05 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2027_05 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.productivity_logs_partitioned_2027_06 | anon | SELECT |
| public.productivity_logs_partitioned_2027_06 | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.productivity_logs_partitioned_2027_06 | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.produto_tecnicas_espelho | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.produto_tecnicas_espelho | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.produtos_espelho | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.produtos_espelho | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.profiles | anon | SELECT |
| public.profiles | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.profiles | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.projects | anon | SELECT |
| public.projects | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.projects | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.push_subscriptions | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.push_subscriptions | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.query_telemetry | anon | SELECT |
| public.query_telemetry | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.query_telemetry | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.rate_limit_alerts | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.rate_limit_alerts | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.rate_limit_buckets | anon | SELECT |
| public.rate_limit_buckets | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.rate_limit_buckets | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.rate_limit_logs | anon | SELECT |
| public.rate_limit_logs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.rate_limit_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.rate_limit_settings | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.rate_limit_settings | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.rate_limit_violations | anon | SELECT |
| public.rate_limit_violations | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.rate_limit_violations | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.recording_chunks | anon | SELECT |
| public.recording_chunks | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.recording_chunks | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.recording_sessions | anon | SELECT |
| public.recording_sessions | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.recording_sessions | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.report_logs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.report_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.report_signatures | anon | SELECT |
| public.report_signatures | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.report_signatures | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.reports | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.reports | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.risk_score_factors | anon | SELECT |
| public.risk_score_factors | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.risk_score_factors | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.role_permissions | anon | SELECT |
| public.role_permissions | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.role_permissions | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.roles | anon | SELECT |
| public.roles | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.roles | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.saved_filters | anon | SELECT |
| public.saved_filters | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.saved_filters | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.scheduled_reports | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.scheduled_reports | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.scim_tokens | anon | SELECT |
| public.scim_tokens | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.scim_tokens | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.screen_captures | anon | SELECT |
| public.screen_captures | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.screen_captures | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.security_policies | anon | SELECT |
| public.security_policies | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.security_policies | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.security_violations | anon | SELECT |
| public.security_violations | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.security_violations | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.sensitive_keywords | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.sensitive_keywords | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.session_recordings | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.session_recordings | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.settings_audit_log | anon | SELECT |
| public.settings_audit_log | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.settings_audit_log | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.siem_connectors | anon | SELECT |
| public.siem_connectors | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.siem_connectors | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.siem_delivery_log | anon | SELECT |
| public.siem_delivery_log | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.siem_delivery_log | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.siem_event_outbox | anon | SELECT |
| public.siem_event_outbox | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.siem_event_outbox | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.slack_delivery_events | anon | SELECT |
| public.slack_delivery_events | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.slack_delivery_events | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.slack_integrations | anon | SELECT |
| public.slack_integrations | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.slack_integrations | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.slack_notification_dlq | anon | SELECT |
| public.slack_notification_dlq | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.slack_notification_dlq | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.slack_webhook_mttr | anon | REFERENCES, SELECT, TRIGGER |
| public.slack_webhook_mttr | authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.slack_webhook_mttr | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.sso_group_role_mappings | anon | SELECT |
| public.sso_group_role_mappings | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.sso_group_role_mappings | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.sso_identity_providers | anon | SELECT |
| public.sso_identity_providers | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.sso_identity_providers | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.sso_provider_domains | anon | SELECT |
| public.sso_provider_domains | authenticated | SELECT |
| public.sso_provider_domains | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.station_block_logs | anon | SELECT |
| public.station_block_logs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.station_block_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.subscriptions | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.subscriptions | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.sync_logs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.sync_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.tasks | anon | SELECT |
| public.tasks | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.tasks | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.team_members | anon | SELECT |
| public.team_members | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.team_members | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.teams | anon | SELECT |
| public.teams | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.teams | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.time_entries | anon | SELECT |
| public.time_entries | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.time_entries | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.timesheets | anon | SELECT |
| public.timesheets | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.timesheets | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.user_companies | anon | SELECT |
| public.user_companies | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.user_companies | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.user_known_devices | anon | SELECT |
| public.user_known_devices | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.user_known_devices | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.user_risk_scores | anon | SELECT |
| public.user_risk_scores | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.user_risk_scores | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.user_roles | anon | SELECT |
| public.user_roles | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.user_roles | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.user_sessions | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.user_sessions | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.violation_actions | anon | SELECT |
| public.violation_actions | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.violation_actions | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.violation_comments | anon | SELECT |
| public.violation_comments | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.violation_comments | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.violation_disputes | anon | SELECT |
| public.violation_disputes | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.violation_disputes | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.violation_rules | anon | SELECT |
| public.violation_rules | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.violation_rules | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.violations | authenticated | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.violations | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.webauthn_challenges | anon | SELECT |
| public.webauthn_challenges | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.webauthn_challenges | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.webauthn_credentials | anon | SELECT |
| public.webauthn_credentials | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.webauthn_credentials | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.webhook_logs | anon | SELECT |
| public.webhook_logs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.webhook_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.webhooks | anon | SELECT |
| public.webhooks | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.webhooks | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.whatsapp_config | anon | SELECT |
| public.whatsapp_config | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.whatsapp_config | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.whatsapp_message_logs | anon | SELECT |
| public.whatsapp_message_logs | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.whatsapp_message_logs | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.whatsapp_notification_settings | anon | SELECT |
| public.whatsapp_notification_settings | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.whatsapp_notification_settings | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.whatsapp_templates | anon | SELECT |
| public.whatsapp_templates | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.whatsapp_templates | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.whitelisted_ips | anon | SELECT |
| public.whitelisted_ips | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.whitelisted_ips | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| public.work_schedules | anon | SELECT |
| public.work_schedules | authenticated | DELETE, INSERT, SELECT, UPDATE |
| public.work_schedules | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| storage.bucket_lifecycle_states | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| storage.buckets | anon | DELETE, INSERT, SELECT, UPDATE |
| storage.buckets | authenticated | DELETE, INSERT, SELECT, UPDATE |
| storage.buckets | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| storage.buckets_analytics | anon | DELETE, INSERT, SELECT, UPDATE |
| storage.buckets_analytics | authenticated | DELETE, INSERT, SELECT, UPDATE |
| storage.buckets_analytics | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| storage.buckets_vectors | anon | SELECT |
| storage.buckets_vectors | authenticated | SELECT |
| storage.buckets_vectors | service_role | SELECT |
| storage.lifecycle_abandoned_artifacts | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| storage.objects | anon | DELETE, INSERT, SELECT, UPDATE |
| storage.objects | authenticated | DELETE, INSERT, SELECT, UPDATE |
| storage.objects | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| storage.s3_multipart_uploads | anon | SELECT |
| storage.s3_multipart_uploads | authenticated | SELECT |
| storage.s3_multipart_uploads | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| storage.s3_multipart_uploads_parts | anon | SELECT |
| storage.s3_multipart_uploads_parts | authenticated | SELECT |
| storage.s3_multipart_uploads_parts | service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| storage.vector_indexes | anon | SELECT |
| storage.vector_indexes | authenticated | SELECT |
| storage.vector_indexes | service_role | SELECT |


## Colunas (grants parciais)

_nenhum_


## Sequences (roles da API)

_nenhum_


## Default privileges (aplicam-se a objetos NOVOS)

| schema | owner | tipo | ACL |
|---|---|---|---|
| auth | supabase_auth_admin | functions | postgres=X/supabase_auth_admin, dashboard_user=X/supabase_auth_admin |
| auth | supabase_auth_admin | sequences | postgres=rwU/supabase_auth_admin, dashboard_user=rwU/supabase_auth_admin |
| auth | supabase_auth_admin | tables | postgres=arwdDxtm/supabase_auth_admin, dashboard_user=arwdDxtm/supabase_auth_admin |
| cron | supabase_admin | functions | postgres=X*/supabase_admin |
| cron | supabase_admin | sequences | postgres=r*w*U*/supabase_admin |
| cron | supabase_admin | tables | postgres=a*r*w*d*D*x*t*m*/supabase_admin |
| extensions | supabase_admin | functions | postgres=X*/supabase_admin |
| extensions | supabase_admin | sequences | postgres=r*w*U*/supabase_admin |
| extensions | supabase_admin | tables | postgres=a*r*w*d*D*x*t*m*/supabase_admin |
| graphql | supabase_admin | functions | postgres=X/supabase_admin, anon=X/supabase_admin, authenticated=X/supabase_admin, service_role=X/supabase_admin |
| graphql | supabase_admin | sequences | postgres=rwU/supabase_admin, anon=rwU/supabase_admin, authenticated=rwU/supabase_admin, service_role=rwU/supabase_admin |
| graphql | supabase_admin | tables | postgres=arwdDxtm/supabase_admin, anon=arwdDxtm/supabase_admin, authenticated=arwdDxtm/supabase_admin, service_role=arwdDxtm/supabase_admin |
| graphql_public | supabase_admin | functions | postgres=X/supabase_admin, anon=X/supabase_admin, authenticated=X/supabase_admin, service_role=X/supabase_admin |
| graphql_public | supabase_admin | sequences | postgres=rwU/supabase_admin, anon=rwU/supabase_admin, authenticated=rwU/supabase_admin, service_role=rwU/supabase_admin |
| graphql_public | supabase_admin | tables | postgres=arwdDxtm/supabase_admin, anon=arwdDxtm/supabase_admin, authenticated=arwdDxtm/supabase_admin, service_role=arwdDxtm/supabase_admin |
| public | postgres | functions | postgres=X/postgres, anon=X/postgres, authenticated=X/postgres, service_role=X/postgres |
| public | postgres | sequences | postgres=rwU/postgres, anon=rwU/postgres, authenticated=rwU/postgres, service_role=rwU/postgres |
| public | postgres | tables | postgres=arwdDxtm/postgres, anon=rm/postgres, authenticated=arwdm/postgres, service_role=arwdDxtm/postgres |
| public | supabase_admin | functions | postgres=X/supabase_admin, anon=X/supabase_admin, authenticated=X/supabase_admin, service_role=X/supabase_admin |
| public | supabase_admin | sequences | postgres=rwU/supabase_admin, anon=rwU/supabase_admin, authenticated=rwU/supabase_admin, service_role=rwU/supabase_admin |
| public | supabase_admin | tables | postgres=arwdDxtm/supabase_admin, anon=arwdDxtm/supabase_admin, authenticated=arwdDxtm/supabase_admin, service_role=arwdDxtm/supabase_admin |
| realtime | supabase_admin | functions | postgres=X/supabase_admin, dashboard_user=X/supabase_admin |
| realtime | supabase_admin | sequences | postgres=rwU/supabase_admin, dashboard_user=rwU/supabase_admin |
| realtime | supabase_admin | tables | postgres=a*r*wdDxtm/supabase_admin, dashboard_user=arwdDxtm/supabase_admin |
| storage | postgres | functions | postgres=X/postgres, anon=X/postgres, authenticated=X/postgres, service_role=X/postgres |
| storage | postgres | sequences | postgres=rwU/postgres, anon=rwU/postgres, authenticated=rwU/postgres, service_role=rwU/postgres |
| storage | postgres | tables | postgres=arwdDxtm/postgres, anon=arwdDxtm/postgres, authenticated=arwdDxtm/postgres, service_role=arwdDxtm/postgres |
