# Tabelas

> ⚠️ Seção `tables` não pôde ser atualizada nesta coleta (ver errors.md); mostrando a versão anterior.

Um arquivo por tabela em `tables/<schema>/<tabela>.md` (colunas, constraints, índices, RLS/policies, triggers, grants). Métricas de volume em `stats.md`.

| tabela | tipo | RLS | policies | colunas | realtime | comentário |
|---|---|---|---|---|---|---|
| [public._arquivo_gamification_leaderboard](tables/public/arquivo_gamification_leaderboard.md) | table | sim | 0 | 8 | não |  |
| [public._arquivo_productivity_metrics](tables/public/arquivo_productivity_metrics.md) | table | sim | 0 | 8 | não |  |
| [public.achievements](tables/public/achievements.md) | table | sim | 1 | 9 | não |  |
| [public.activity_logs](tables/public/activity_logs.md) | table | sim | 1 | 11 | não | OBSOLETA: segunda trilha de auditoria criada em 20260102000000, nunca ligada (nenhum CREATE TRIGGER usa auto_log_activity e nenhum consumidor vivo le). A trilha oficial e audit_logs, com triggers em employees/teams/violation_rules/work_schedules/geofences/webhooks/user_roles e tela em AuditLogPage. Mantida apenas com os dados historicos; escrita restrita a service_role. |
| [public.agent_keys](tables/public/agent_keys.md) | table | sim | 5 | 10 | não |  |
| [public.ai_analysis_reports](tables/public/ai_analysis_reports.md) | table | sim | 3 | 12 | não |  |
| [public.alert_notification_settings](tables/public/alert_notification_settings.md) | table | sim | 2 | 12 | não |  |
| [public.app_categories](tables/public/app_categories.md) | table | sim | 4 | 9 | não |  |
| [public.app_config](tables/public/app_config.md) | table | sim | 2 | 15 | não |  |
| [public.application_rules](tables/public/application_rules.md) | table | sim | 4 | 6 | não |  |
| [public.attendance_records](tables/public/attendance_records.md) | table | sim | 4 | 15 | não |  |
| [public.audit_logs](tables/public/audit_logs.md) | table | sim | 3 | 23 | não |  |
| [public.backup_probes](tables/public/backup_probes.md) | table | sim | 2 | 8 | não |  |
| [public.badges](tables/public/badges.md) | table | sim | 2 | 9 | não |  |
| [public.behavioral_baselines](tables/public/behavioral_baselines.md) | table | sim | 2 | 17 | não |  |
| [public.benchmark_settings](tables/public/benchmark_settings.md) | table | sim | 2 | 4 | não |  |
| [public.blocked_ips](tables/public/blocked_ips.md) | table | sim | 4 | 10 | sim |  |
| [public.click_logs](tables/public/click_logs.md) | table | sim | 2 | 13 | sim |  |
| [public.click_logs_partitioned](tables/public/click_logs_partitioned.md) | partitioned | sim | 2 | 12 | não |  |
| [public.click_logs_partitioned_2025_12](tables/public/click_logs_partitioned_2025_12.md) | table (partição) | sim | 2 | 12 | não |  |
| [public.click_logs_partitioned_2026_01](tables/public/click_logs_partitioned_2026_01.md) | table (partição) | sim | 2 | 12 | não |  |
| [public.click_logs_partitioned_2026_02](tables/public/click_logs_partitioned_2026_02.md) | table (partição) | sim | 2 | 12 | não |  |
| [public.click_logs_partitioned_2026_03](tables/public/click_logs_partitioned_2026_03.md) | table (partição) | sim | 2 | 12 | não |  |
| [public.click_logs_partitioned_2026_04](tables/public/click_logs_partitioned_2026_04.md) | table (partição) | sim | 1 | 12 | não |  |
| [public.click_logs_partitioned_2026_05](tables/public/click_logs_partitioned_2026_05.md) | table (partição) | sim | 1 | 12 | não |  |
| [public.click_logs_partitioned_2026_06](tables/public/click_logs_partitioned_2026_06.md) | table (partição) | sim | 2 | 12 | não |  |
| [public.click_logs_partitioned_2026_07](tables/public/click_logs_partitioned_2026_07.md) | table (partição) | sim | 2 | 12 | não |  |
| [public.click_logs_partitioned_2026_08](tables/public/click_logs_partitioned_2026_08.md) | table (partição) | sim | 2 | 12 | não |  |
| [public.click_logs_partitioned_2026_09](tables/public/click_logs_partitioned_2026_09.md) | table (partição) | sim | 2 | 12 | não |  |
| [public.click_logs_partitioned_2026_10](tables/public/click_logs_partitioned_2026_10.md) | table (partição) | sim | 2 | 12 | não |  |
| [public.click_logs_partitioned_2026_11](tables/public/click_logs_partitioned_2026_11.md) | table (partição) | sim | 2 | 12 | não |  |
| [public.click_logs_partitioned_2026_12](tables/public/click_logs_partitioned_2026_12.md) | table (partição) | sim | 2 | 12 | não |  |
| [public.click_logs_partitioned_2027_01](tables/public/click_logs_partitioned_2027_01.md) | table (partição) | sim | 0 | 12 | não |  |
| [public.click_logs_partitioned_2027_02](tables/public/click_logs_partitioned_2027_02.md) | table (partição) | sim | 0 | 12 | não |  |
| [public.click_logs_partitioned_2027_03](tables/public/click_logs_partitioned_2027_03.md) | table (partição) | sim | 0 | 12 | não |  |
| [public.click_logs_partitioned_2027_04](tables/public/click_logs_partitioned_2027_04.md) | table (partição) | sim | 0 | 12 | não |  |
| [public.click_logs_partitioned_2027_05](tables/public/click_logs_partitioned_2027_05.md) | table (partição) | sim | 0 | 12 | não |  |
| [public.click_logs_partitioned_2027_06](tables/public/click_logs_partitioned_2027_06.md) | table (partição) | sim | 0 | 12 | não |  |
| [public.colaboradores_espelho](tables/public/colaboradores_espelho.md) | table | sim | 1 | 17 | não | Espelho somente-leitura de colaboradores (Departamento_Pessoal_V3). CPF sempre mascarado. |
| [public.companies](tables/public/companies.md) | table | sim | 4 | 10 | não |  |
| [public.company_rate_limit_overrides](tables/public/company_rate_limit_overrides.md) | table | sim | 2 | 7 | não |  |
| [public.company_region_history](tables/public/company_region_history.md) | table | sim | 1 | 7 | não | Trilha de auditoria de troca de regiao — exigencia de "data residency auditavel". |
| [public.company_regions](tables/public/company_regions.md) | table | sim | 2 | 9 | não | Onde os binarios da empresa ficam. Sem linhas, a empresa usa a regiao padrao (`is_default`). |
| [public.compliance_controls](tables/public/compliance_controls.md) | table | sim | 1 | 10 | não | Catalogo global de controles por norma. `check_key` liga o controle a medicao automatica do app. |
| [public.compliance_evidence](tables/public/compliance_evidence.md) | table | sim | 4 | 11 | não | Situacao de cada controle NA EMPRESA. Escrita pelo admin da propria empresa. |
| [public.compliance_frameworks](tables/public/compliance_frameworks.md) | table | sim | 1 | 11 | não | Catalogo global de normas (SOC 2, ISO 27001, LGPD, ...). Sem tenant por desenho. |
| [public.contatos_empresa_espelho](tables/public/contatos_empresa_espelho.md) | table | sim | 1 | 18 | não |  |
| [public.cost_rates](tables/public/cost_rates.md) | table | sim | 2 | 7 | não | Preco por unidade de cada categoria de custo. `company_id` NULL = preco global. |
| [public.cron_secrets](tables/public/cron_secrets.md) | table | sim | 0 | 3 | não | Segredos de cron: RLS ligada sem policy. Acesso somente por service_role. |
| [public.dashboard_layouts](tables/public/dashboard_layouts.md) | table | sim | 1 | 5 | não |  |
| [public.data_regions](tables/public/data_regions.md) | table | sim | 1 | 6 | não | Regioes de residencia de dados oferecidas. `storage_endpoint` NULL significa o bucket do projeto atual. |
| [public.data_retention_policies](tables/public/data_retention_policies.md) | table | sim | 5 | 8 | não | Retencao por tipo de dado. recordings = 7 dias: gravacao continua de tela do agente de desktop. |
| [public.departments](tables/public/departments.md) | table | sim | 4 | 7 | não |  |
| [public.devices](tables/public/devices.md) | table | sim | 5 | 15 | não |  |
| [public.dlp_classifiers](tables/public/dlp_classifiers.md) | table | sim | 2 | 13 | não |  |
| [public.dlp_fingerprints](tables/public/dlp_fingerprints.md) | table | sim | 2 | 12 | não |  |
| [public.dlp_incidents](tables/public/dlp_incidents.md) | table | sim | 2 | 18 | não |  |
| [public.dlp_policies](tables/public/dlp_policies.md) | table | sim | 2 | 14 | não |  |
| [public.dlp_redaction_log](tables/public/dlp_redaction_log.md) | table | sim | 2 | 9 | não |  |
| [public.dr_drills](tables/public/dr_drills.md) | table | sim | 2 | 18 | não |  |
| [public.dr_objectives](tables/public/dr_objectives.md) | table | sim | 2 | 9 | não |  |
| [public.dsar_requests](tables/public/dsar_requests.md) | table | sim | 4 | 16 | não | Pedidos do titular dos dados (LGPD art. 18). due_at nasce com o prazo legal de 15 dias; a triagem e do admin em /admin/dsar. |
| [public.edge_function_logs](tables/public/edge_function_logs.md) | table | sim | 1 | 12 | não |  |
| [public.employee_badges](tables/public/employee_badges.md) | table | sim | 4 | 6 | não |  |
| [public.employee_devices](tables/public/employee_devices.md) | table | sim | 4 | 7 | não |  |
| [public.employee_geofences](tables/public/employee_geofences.md) | table | sim | 2 | 5 | não |  |
| [public.employee_locations](tables/public/employee_locations.md) | table | sim | 2 | 7 | não |  |
| [public.employee_points](tables/public/employee_points.md) | table | sim | 4 | 10 | não |  |
| [public.employee_schedules](tables/public/employee_schedules.md) | table | sim | 4 | 7 | não |  |
| [public.employee_status](tables/public/employee_status.md) | table | sim | 4 | 10 | sim |  |
| [public.employees](tables/public/employees.md) | table | sim | 5 | 15 | não |  |
| [public.empresas_espelho](tables/public/empresas_espelho.md) | table | sim | 1 | 21 | não | Espelho somente-leitura de companies (Singu_V2). Fonte da verdade permanece no Singu; nunca editar aqui. |
| [public.entity_versions](tables/public/entity_versions.md) | table | sim | 2 | 8 | não |  |
| [public.error_reports](tables/public/error_reports.md) | table | sim | 2 | 10 | não |  |
| [public.evidence_export_items](tables/public/evidence_export_items.md) | table | sim | 1 | 6 | não |  |
| [public.evidence_exports](tables/public/evidence_exports.md) | table | sim | 1 | 19 | não |  |
| [public.feature_flags](tables/public/feature_flags.md) | table | sim | 2 | 8 | não |  |
| [public.file_transfers](tables/public/file_transfers.md) | table | sim | 4 | 27 | não |  |
| [public.finops_monthly_snapshots](tables/public/finops_monthly_snapshots.md) | table | sim | 1 | 14 | não | Fechamento mensal do custo por empresa, para tendencia. O valor ao vivo vem de compute_company_finops. |
| [public.focus_settings](tables/public/focus_settings.md) | table | sim | 2 | 5 | não |  |
| [public.fonte_sync_runs](tables/public/fonte_sync_runs.md) | table | sim | 1 | 12 | não |  |
| [public.geo_blocking_settings](tables/public/geo_blocking_settings.md) | table | sim | 5 | 9 | não |  |
| [public.geo_blocks](tables/public/geo_blocks.md) | table | sim | 7 | 11 | não |  |
| [public.geofence_events](tables/public/geofence_events.md) | table | sim | 4 | 8 | não |  |
| [public.geofence_states](tables/public/geofence_states.md) | table | sim | 3 | 5 | não |  |
| [public.geofence_violations](tables/public/geofence_violations.md) | table | sim | 3 | 11 | sim |  |
| [public.geofences](tables/public/geofences.md) | table | sim | 2 | 18 | não |  |
| [public.incident_mitre_mapping](tables/public/incident_mitre_mapping.md) | table | sim | 2 | 8 | não |  |
| [public.internet_access_rules](tables/public/internet_access_rules.md) | table | sim | 2 | 11 | não |  |
| [public.internet_access_settings](tables/public/internet_access_settings.md) | table | sim | 2 | 14 | não |  |
| [public.keystroke_details](tables/public/keystroke_details.md) | table | sim | 2 | 11 | sim |  |
| [public.keystroke_logs](tables/public/keystroke_logs.md) | table | sim | 2 | 10 | não |  |
| [public.keystroke_logs_partitioned](tables/public/keystroke_logs_partitioned.md) | partitioned | sim | 2 | 9 | não |  |
| [public.keystroke_logs_partitioned_2025_12](tables/public/keystroke_logs_partitioned_2025_12.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.keystroke_logs_partitioned_2026_01](tables/public/keystroke_logs_partitioned_2026_01.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.keystroke_logs_partitioned_2026_02](tables/public/keystroke_logs_partitioned_2026_02.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.keystroke_logs_partitioned_2026_03](tables/public/keystroke_logs_partitioned_2026_03.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.keystroke_logs_partitioned_2026_04](tables/public/keystroke_logs_partitioned_2026_04.md) | table (partição) | sim | 1 | 9 | não |  |
| [public.keystroke_logs_partitioned_2026_05](tables/public/keystroke_logs_partitioned_2026_05.md) | table (partição) | sim | 1 | 9 | não |  |
| [public.keystroke_logs_partitioned_2026_06](tables/public/keystroke_logs_partitioned_2026_06.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.keystroke_logs_partitioned_2026_07](tables/public/keystroke_logs_partitioned_2026_07.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.keystroke_logs_partitioned_2026_08](tables/public/keystroke_logs_partitioned_2026_08.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.keystroke_logs_partitioned_2026_09](tables/public/keystroke_logs_partitioned_2026_09.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.keystroke_logs_partitioned_2026_10](tables/public/keystroke_logs_partitioned_2026_10.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.keystroke_logs_partitioned_2026_11](tables/public/keystroke_logs_partitioned_2026_11.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.keystroke_logs_partitioned_2026_12](tables/public/keystroke_logs_partitioned_2026_12.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.keystroke_logs_partitioned_2027_01](tables/public/keystroke_logs_partitioned_2027_01.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.keystroke_logs_partitioned_2027_02](tables/public/keystroke_logs_partitioned_2027_02.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.keystroke_logs_partitioned_2027_03](tables/public/keystroke_logs_partitioned_2027_03.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.keystroke_logs_partitioned_2027_04](tables/public/keystroke_logs_partitioned_2027_04.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.keystroke_logs_partitioned_2027_05](tables/public/keystroke_logs_partitioned_2027_05.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.keystroke_logs_partitioned_2027_06](tables/public/keystroke_logs_partitioned_2027_06.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.live_view_audit](tables/public/live_view_audit.md) | table | sim | 2 | 6 | não |  |
| [public.live_view_sessions](tables/public/live_view_sessions.md) | table | sim | 3 | 17 | sim |  |
| [public.login_security_events](tables/public/login_security_events.md) | table | sim | 2 | 9 | não |  |
| [public.message_templates](tables/public/message_templates.md) | table | sim | 4 | 13 | não |  |
| [public.mitre_techniques](tables/public/mitre_techniques.md) | table | sim | 2 | 8 | não |  |
| [public.mobile_activity_logs](tables/public/mobile_activity_logs.md) | table | sim | 2 | 11 | sim |  |
| [public.mobile_activity_logs_partitioned](tables/public/mobile_activity_logs_partitioned.md) | partitioned | sim | 2 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2025_12](tables/public/mobile_activity_logs_partitioned_2025_12.md) | table (partição) | sim | 2 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2026_01](tables/public/mobile_activity_logs_partitioned_2026_01.md) | table (partição) | sim | 2 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2026_02](tables/public/mobile_activity_logs_partitioned_2026_02.md) | table (partição) | sim | 2 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2026_03](tables/public/mobile_activity_logs_partitioned_2026_03.md) | table (partição) | sim | 2 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2026_04](tables/public/mobile_activity_logs_partitioned_2026_04.md) | table (partição) | sim | 1 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2026_05](tables/public/mobile_activity_logs_partitioned_2026_05.md) | table (partição) | sim | 1 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2026_06](tables/public/mobile_activity_logs_partitioned_2026_06.md) | table (partição) | sim | 2 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2026_07](tables/public/mobile_activity_logs_partitioned_2026_07.md) | table (partição) | sim | 2 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2026_08](tables/public/mobile_activity_logs_partitioned_2026_08.md) | table (partição) | sim | 2 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2026_09](tables/public/mobile_activity_logs_partitioned_2026_09.md) | table (partição) | sim | 2 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2026_10](tables/public/mobile_activity_logs_partitioned_2026_10.md) | table (partição) | sim | 2 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2026_11](tables/public/mobile_activity_logs_partitioned_2026_11.md) | table (partição) | sim | 2 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2026_12](tables/public/mobile_activity_logs_partitioned_2026_12.md) | table (partição) | sim | 0 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2027_01](tables/public/mobile_activity_logs_partitioned_2027_01.md) | table (partição) | sim | 0 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2027_02](tables/public/mobile_activity_logs_partitioned_2027_02.md) | table (partição) | sim | 0 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2027_03](tables/public/mobile_activity_logs_partitioned_2027_03.md) | table (partição) | sim | 0 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2027_04](tables/public/mobile_activity_logs_partitioned_2027_04.md) | table (partição) | sim | 0 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2027_05](tables/public/mobile_activity_logs_partitioned_2027_05.md) | table (partição) | sim | 0 | 11 | não |  |
| [public.mobile_activity_logs_partitioned_2027_06](tables/public/mobile_activity_logs_partitioned_2027_06.md) | table (partição) | sim | 0 | 11 | não |  |
| [public.mobile_devices](tables/public/mobile_devices.md) | table | sim | 3 | 15 | sim |  |
| [public.monitoring_settings](tables/public/monitoring_settings.md) | table | sim | 3 | 7 | não |  |
| [public.overtime_requests](tables/public/overtime_requests.md) | table | sim | 4 | 10 | sim |  |
| [public.password_reset_requests](tables/public/password_reset_requests.md) | table | sim | 4 | 12 | não |  |
| [public.permissions](tables/public/permissions.md) | table | sim | 2 | 6 | não |  |
| [public.plan_change_requests](tables/public/plan_change_requests.md) | table | sim | 4 | 12 | não | Solicitacoes de mudanca de plano criadas em /settings/billing e triadas pelo admin. |
| [public.plan_rate_limits](tables/public/plan_rate_limits.md) | table | sim | 2 | 6 | não |  |
| [public.points_history](tables/public/points_history.md) | table | sim | 4 | 6 | não |  |
| [public.policy_acknowledgments](tables/public/policy_acknowledgments.md) | table | sim | 4 | 12 | não |  |
| [public.policy_exemptions](tables/public/policy_exemptions.md) | table | sim | 5 | 6 | não |  |
| [public.process_mining_settings](tables/public/process_mining_settings.md) | table | sim | 2 | 4 | não |  |
| [public.product_feedback](tables/public/product_feedback.md) | table | sim | 3 | 9 | não | Feedback de produto enviado pelo usuario (menu da conta). Somente insercao. |
| [public.productivity_logs](tables/public/productivity_logs.md) | table | sim | 2 | 10 | não |  |
| [public.productivity_logs_partitioned](tables/public/productivity_logs_partitioned.md) | partitioned | sim | 2 | 9 | não |  |
| [public.productivity_logs_partitioned_2025_12](tables/public/productivity_logs_partitioned_2025_12.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.productivity_logs_partitioned_2026_01](tables/public/productivity_logs_partitioned_2026_01.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.productivity_logs_partitioned_2026_02](tables/public/productivity_logs_partitioned_2026_02.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.productivity_logs_partitioned_2026_03](tables/public/productivity_logs_partitioned_2026_03.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.productivity_logs_partitioned_2026_04](tables/public/productivity_logs_partitioned_2026_04.md) | table (partição) | sim | 1 | 9 | não |  |
| [public.productivity_logs_partitioned_2026_05](tables/public/productivity_logs_partitioned_2026_05.md) | table (partição) | sim | 1 | 9 | não |  |
| [public.productivity_logs_partitioned_2026_06](tables/public/productivity_logs_partitioned_2026_06.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.productivity_logs_partitioned_2026_07](tables/public/productivity_logs_partitioned_2026_07.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.productivity_logs_partitioned_2026_08](tables/public/productivity_logs_partitioned_2026_08.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.productivity_logs_partitioned_2026_09](tables/public/productivity_logs_partitioned_2026_09.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.productivity_logs_partitioned_2026_10](tables/public/productivity_logs_partitioned_2026_10.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.productivity_logs_partitioned_2026_11](tables/public/productivity_logs_partitioned_2026_11.md) | table (partição) | sim | 2 | 9 | não |  |
| [public.productivity_logs_partitioned_2026_12](tables/public/productivity_logs_partitioned_2026_12.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.productivity_logs_partitioned_2027_01](tables/public/productivity_logs_partitioned_2027_01.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.productivity_logs_partitioned_2027_02](tables/public/productivity_logs_partitioned_2027_02.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.productivity_logs_partitioned_2027_03](tables/public/productivity_logs_partitioned_2027_03.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.productivity_logs_partitioned_2027_04](tables/public/productivity_logs_partitioned_2027_04.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.productivity_logs_partitioned_2027_05](tables/public/productivity_logs_partitioned_2027_05.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.productivity_logs_partitioned_2027_06](tables/public/productivity_logs_partitioned_2027_06.md) | table (partição) | sim | 0 | 9 | não |  |
| [public.produto_tecnicas_espelho](tables/public/produto_tecnicas_espelho.md) | table | sim | 1 | 12 | não |  |
| [public.produtos_espelho](tables/public/produtos_espelho.md) | table | sim | 1 | 12 | não | Espelho somente-leitura do catalogo de produtos (Promo_Gifts_V4), com tecnicas de personalizacao. |
| [public.profiles](tables/public/profiles.md) | table | sim | 3 | 11 | não |  |
| [public.projects](tables/public/projects.md) | table | sim | 4 | 13 | não |  |
| [public.push_subscriptions](tables/public/push_subscriptions.md) | table | sim | 4 | 7 | não |  |
| [public.query_telemetry](tables/public/query_telemetry.md) | table | sim | 3 | 13 | não |  |
| [public.rate_limit_alerts](tables/public/rate_limit_alerts.md) | table | sim | 1 | 7 | não |  |
| [public.rate_limit_buckets](tables/public/rate_limit_buckets.md) | table | sim | 0 | 6 | não |  |
| [public.rate_limit_logs](tables/public/rate_limit_logs.md) | table | sim | 2 | 7 | sim |  |
| [public.rate_limit_settings](tables/public/rate_limit_settings.md) | table | sim | 2 | 9 | não |  |
| [public.rate_limit_violations](tables/public/rate_limit_violations.md) | table | sim | 1 | 9 | sim |  |
| [public.recording_chunks](tables/public/recording_chunks.md) | table | sim | 2 | 13 | não |  |
| [public.recording_sessions](tables/public/recording_sessions.md) | table | sim | 2 | 19 | não |  |
| [public.report_logs](tables/public/report_logs.md) | table | sim | 1 | 8 | não |  |
| [public.report_signatures](tables/public/report_signatures.md) | table | sim | 2 | 10 | não |  |
| [public.reports](tables/public/reports.md) | table | sim | 2 | 9 | não |  |
| [public.risk_score_factors](tables/public/risk_score_factors.md) | table | sim | 2 | 9 | não |  |
| [public.role_permissions](tables/public/role_permissions.md) | table | sim | 2 | 4 | não |  |
| [public.roles](tables/public/roles.md) | table | sim | 2 | 6 | não |  |
| [public.saved_filters](tables/public/saved_filters.md) | table | sim | 1 | 8 | não |  |
| [public.scheduled_reports](tables/public/scheduled_reports.md) | table | sim | 1 | 13 | não |  |
| [public.scim_tokens](tables/public/scim_tokens.md) | table | sim | 1 | 11 | não | Token Bearer para o endpoint SCIM 2.0. Apenas o SHA-256 e guardado; o valor cru aparece uma vez. |
| [public.screen_captures](tables/public/screen_captures.md) | table | sim | 4 | 22 | não |  |
| [public.security_policies](tables/public/security_policies.md) | table | sim | 4 | 8 | não |  |
| [public.security_violations](tables/public/security_violations.md) | table | sim | 6 | 28 | sim |  |
| [public.sensitive_keywords](tables/public/sensitive_keywords.md) | table | sim | 2 | 5 | não |  |
| [public.session_recordings](tables/public/session_recordings.md) | table | sim | 3 | 10 | sim |  |
| [public.settings_audit_log](tables/public/settings_audit_log.md) | table | sim | 1 | 10 | não |  |
| [public.siem_connectors](tables/public/siem_connectors.md) | table | sim | 1 | 20 | não |  |
| [public.siem_delivery_log](tables/public/siem_delivery_log.md) | table | sim | 2 | 11 | não |  |
| [public.siem_event_outbox](tables/public/siem_event_outbox.md) | table | sim | 2 | 13 | não |  |
| [public.slack_delivery_events](tables/public/slack_delivery_events.md) | table | sim | 2 | 11 | não |  |
| [public.slack_integrations](tables/public/slack_integrations.md) | table | sim | 2 | 17 | não |  |
| [public.slack_notification_dlq](tables/public/slack_notification_dlq.md) | table | sim | 3 | 16 | não |  |
| [public.sso_group_role_mappings](tables/public/sso_group_role_mappings.md) | table | sim | 1 | 7 | não | Traduz grupo do IdP (claim groups / SCIM Group) em papel do Sentinela no login e no push do SCIM. |
| [public.sso_identity_providers](tables/public/sso_identity_providers.md) | table | sim | 1 | 22 | não | Provedor de identidade (SAML 2.0 ou OIDC) configurado por empresa para login federado. |
| [public.sso_provider_domains](tables/public/sso_provider_domains.md) | table | sim | 1 | 4 | não | Dominios de e-mail por IdP. RLS habilitada; leitura so pelo admin da propria empresa. |
| [public.station_block_logs](tables/public/station_block_logs.md) | table | sim | 2 | 7 | não |  |
| [public.subscriptions](tables/public/subscriptions.md) | table | sim | 2 | 11 | não |  |
| [public.sync_logs](tables/public/sync_logs.md) | table | sim | 1 | 8 | não |  |
| [public.tasks](tables/public/tasks.md) | table | sim | 4 | 13 | não |  |
| [public.team_members](tables/public/team_members.md) | table | sim | 4 | 5 | não |  |
| [public.teams](tables/public/teams.md) | table | sim | 5 | 10 | não |  |
| [public.time_entries](tables/public/time_entries.md) | table | sim | 4 | 14 | não |  |
| [public.timesheets](tables/public/timesheets.md) | table | sim | 4 | 15 | não |  |
| [public.user_companies](tables/public/user_companies.md) | table | sim | 3 | 5 | não |  |
| [public.user_known_devices](tables/public/user_known_devices.md) | table | sim | 4 | 13 | não |  |
| [public.user_risk_scores](tables/public/user_risk_scores.md) | table | sim | 2 | 14 | sim |  |
| [public.user_roles](tables/public/user_roles.md) | table | sim | 4 | 4 | não |  |
| [public.user_sessions](tables/public/user_sessions.md) | table | sim | 4 | 8 | não |  |
| [public.violation_actions](tables/public/violation_actions.md) | table | sim | 2 | 8 | não |  |
| [public.violation_comments](tables/public/violation_comments.md) | table | sim | 4 | 12 | não |  |
| [public.violation_disputes](tables/public/violation_disputes.md) | table | sim | 3 | 18 | não |  |
| [public.violation_rules](tables/public/violation_rules.md) | table | sim | 5 | 12 | não |  |
| [public.webauthn_challenges](tables/public/webauthn_challenges.md) | table | sim | 2 | 6 | não |  |
| [public.webauthn_credentials](tables/public/webauthn_credentials.md) | table | sim | 5 | 10 | não |  |
| [public.webhook_logs](tables/public/webhook_logs.md) | table | sim | 2 | 11 | não |  |
| [public.webhooks](tables/public/webhooks.md) | table | sim | 5 | 16 | não |  |
| [public.whatsapp_config](tables/public/whatsapp_config.md) | table | sim | 3 | 12 | não |  |
| [public.whatsapp_message_logs](tables/public/whatsapp_message_logs.md) | table | sim | 3 | 9 | não |  |
| [public.whatsapp_notification_settings](tables/public/whatsapp_notification_settings.md) | table | sim | 3 | 11 | não |  |
| [public.whatsapp_templates](tables/public/whatsapp_templates.md) | table | sim | 2 | 9 | não |  |
| [public.whitelisted_ips](tables/public/whitelisted_ips.md) | table | sim | 4 | 10 | não |  |
| [public.work_schedules](tables/public/work_schedules.md) | table | sim | 5 | 15 | não |  |
