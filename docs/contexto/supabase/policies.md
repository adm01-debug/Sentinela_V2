# Policies (RLS)

> ⚠️ Seção `policies` não pôde ser atualizada nesta coleta (ver errors.md); mostrando a versão anterior.


Visão consolidada (inclui `storage.objects` e `realtime.messages`); detalhes por tabela em `tables/`.

| tabela | policy | cmd | tipo | roles | USING | WITH CHECK |
|---|---|---|---|---|---|---|
| public.achievements | achievements_select_auth | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.activity_logs | activity_logs_select_tenant | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (user_id = auth.uid()) OR ((get_user_company_id(user_id) IS NOT NULL) AND (get_user_company_id(user_id) = get_user_company_id(auth.uid()))))` |  |
| public.agent_keys | Admins can delete agent keys | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.agent_keys | Admins can insert agent keys | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.agent_keys | Admins can update agent keys | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.agent_keys | Admins can view agent keys | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.agent_keys | Users can view own company agent keys | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR (company_id = get_user_company_id(auth.uid())) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.ai_analysis_reports | Admins can delete AI reports | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.ai_analysis_reports | Admins can insert AI reports | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.ai_analysis_reports | Admins can view AI reports | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.alert_notification_settings | alert_notification_settings_select_empresa | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |  |
| public.alert_notification_settings | alert_notification_settings_write_empresa | ALL | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND (user_in_company(auth.uid(), company_id) OR ((company_id IS NULL) AND (get_user_company_id(auth.uid()) IS NULL))))` | `(has_role(auth.uid(), 'admin'::app_role) AND (user_in_company(auth.uid(), company_id) OR ((company_id IS NULL) AND (get_user_company_id(auth.uid()) IS NULL))))` |
| public.app_categories | Admins delete app_categories | DELETE | PERMISSIVE | {authenticated} | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |  |
| public.app_categories | Users insert own company app_categories | INSERT | PERMISSIVE | {authenticated} |  | `user_in_company(auth.uid(), company_id)` |
| public.app_categories | Users read own company app_categories | SELECT | PERMISSIVE | {authenticated} | `user_in_company(auth.uid(), company_id)` |  |
| public.app_categories | Users update own company app_categories | UPDATE | PERMISSIVE | {authenticated} | `user_in_company(auth.uid(), company_id)` | `user_in_company(auth.uid(), company_id)` |
| public.app_config | Admins can manage app config | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.app_config | Admins can view app config | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (NOT (company_id IS DISTINCT FROM get_user_company_id(auth.uid()))))` |  |
| public.application_rules | Admins can delete app rules | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.application_rules | Admins can insert app rules | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.application_rules | Admins can update app rules | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.application_rules | Admins can view app rules | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.attendance_records | Admins can delete attendance | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.attendance_records | Admins can insert attendance | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.attendance_records | Admins can update attendance | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.attendance_records | View attendance in own company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (EXISTS ( SELECT 1    FROM employees e   WHERE ((e.id = attendance_records.employee_id) AND (e.company_id = get_user_company_id(auth.uid()))))))` |  |
| public.audit_logs | Admins can view audit logs | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.audit_logs | Service role full access on audit_logs | ALL | PERMISSIVE | {service_role} | `true` | `true` |
| public.audit_logs | Service role inserts audit logs | INSERT | PERMISSIVE | {service_role} |  | `true` |
| public.backup_probes | backup_probes_admin_insert | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.backup_probes | backup_probes_admin_read | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.badges | Admins can manage badges | ALL | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.badges | Authenticated users can view badges | SELECT | PERMISSIVE | {public} | `true` |  |
| public.behavioral_baselines | Admins manage all baselines | ALL | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.behavioral_baselines | Users view baselines in their company | SELECT | PERMISSIVE | {public} | `((company_id IS NULL) OR user_in_company(auth.uid(), company_id))` |  |
| public.benchmark_settings | benchmark_settings_admin | ALL | PERMISSIVE | {authenticated} | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| public.benchmark_settings | benchmark_settings_select | SELECT | PERMISSIVE | {authenticated} | `user_in_company(auth.uid(), company_id)` |  |
| public.blocked_ips | Admins can delete blocked IPs | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.blocked_ips | Admins can insert blocked IPs | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.blocked_ips | Admins can update blocked IPs | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.blocked_ips | Admins can view blocked IPs | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs | click_logs_insert_empresa | INSERT | PERMISSIVE | {authenticated} |  | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| public.click_logs | click_logs_select_empresa | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |  |
| public.click_logs_partitioned | Admins can insert click logs partitioned | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.click_logs_partitioned | Admins can view click logs partitioned | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs_partitioned_2025_12 | Admins can insert click_logs_partitioned_2025_12 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.click_logs_partitioned_2025_12 | Admins can view click_logs_partitioned_2025_12 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs_partitioned_2026_01 | Admins can insert click_logs_partitioned_2026_01 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.click_logs_partitioned_2026_01 | Admins can view click_logs_partitioned_2026_01 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs_partitioned_2026_02 | Admins can insert click_logs_partitioned_2026_02 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.click_logs_partitioned_2026_02 | Admins can view click_logs_partitioned_2026_02 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs_partitioned_2026_03 | Admins can insert click_logs_partitioned_2026_03 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.click_logs_partitioned_2026_03 | Admins can view click_logs_partitioned_2026_03 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs_partitioned_2026_04 | Admin access click_logs_2026_04 | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs_partitioned_2026_05 | Admin access click_logs_2026_05 | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs_partitioned_2026_06 | Admins can insert click_logs_partitioned_2026_06 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.click_logs_partitioned_2026_06 | Admins can view click_logs_partitioned_2026_06 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs_partitioned_2026_07 | Admins can insert click_logs_partitioned_2026_07 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.click_logs_partitioned_2026_07 | Admins can view click_logs_partitioned_2026_07 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs_partitioned_2026_08 | Admins can insert click_logs_partitioned_2026_08 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.click_logs_partitioned_2026_08 | Admins can view click_logs_partitioned_2026_08 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs_partitioned_2026_09 | Admins can insert click_logs_partitioned_2026_09 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.click_logs_partitioned_2026_09 | Admins can view click_logs_partitioned_2026_09 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs_partitioned_2026_10 | Admins can insert click_logs_partitioned_2026_10 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.click_logs_partitioned_2026_10 | Admins can view click_logs_partitioned_2026_10 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs_partitioned_2026_11 | Admins can insert click_logs_partitioned_2026_11 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.click_logs_partitioned_2026_11 | Admins can view click_logs_partitioned_2026_11 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.click_logs_partitioned_2026_12 | Admins can insert click_logs_partitioned_2026_12 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.click_logs_partitioned_2026_12 | Admins can view click_logs_partitioned_2026_12 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.colaboradores_espelho | colaboradores_espelho_select_auth | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.companies | Admins can delete companies | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.companies | Admins can insert companies | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.companies | Company owners can update | UPDATE | PERMISSIVE | {public} | `(EXISTS ( SELECT 1    FROM user_companies   WHERE ((user_companies.company_id = companies.id) AND (user_companies.user_id = auth.uid()) AND (user_companies.role = 'owner'::text))))` |  |
| public.companies | Users can view their companies | SELECT | PERMISSIVE | {public} | `(EXISTS ( SELECT 1    FROM user_companies   WHERE ((user_companies.company_id = companies.id) AND (user_companies.user_id = auth.uid()))))` |  |
| public.company_rate_limit_overrides | company_rate_limit_overrides_admin | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.company_rate_limit_overrides | company_rate_limit_overrides_membro_leitura | SELECT | PERMISSIVE | {authenticated} | `user_in_company(auth.uid(), company_id)` |  |
| public.company_region_history | Admin le historico de regiao | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |  |
| public.company_regions | Admin escreve regiao da empresa | ALL | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| public.company_regions | Admin le regiao da empresa | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |  |
| public.compliance_controls | compliance_controls_select_auth | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.compliance_evidence | compliance_evidence_delete_company_admin | DELETE | PERMISSIVE | {authenticated} | `is_company_admin(company_id)` |  |
| public.compliance_evidence | compliance_evidence_insert_company_admin | INSERT | PERMISSIVE | {authenticated} |  | `is_company_admin(company_id)` |
| public.compliance_evidence | compliance_evidence_select_tenant | SELECT | PERMISSIVE | {authenticated} | `user_in_company(auth.uid(), company_id)` |  |
| public.compliance_evidence | compliance_evidence_update_company_admin | UPDATE | PERMISSIVE | {authenticated} | `is_company_admin(company_id)` | `is_company_admin(company_id)` |
| public.compliance_frameworks | compliance_frameworks_select_auth | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.contatos_empresa_espelho | contatos_espelho_select_auth | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.cost_rates | Admin escreve preco da empresa | ALL | PERMISSIVE | {authenticated} | `((company_id IS NOT NULL) AND has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` | `((company_id IS NOT NULL) AND has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| public.cost_rates | Precos globais visiveis ao admin | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id)))` |  |
| public.dashboard_layouts | Users can manage their own layouts | ALL | PERMISSIVE | {authenticated} | `(user_id = auth.uid())` | `(user_id = auth.uid())` |
| public.data_regions | Regioes visiveis a qualquer autenticado | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.data_retention_policies | data_retention_policies_delete_company_admin | DELETE | PERMISSIVE | {authenticated} | `((company_id IS NOT NULL) AND is_company_admin(company_id))` |  |
| public.data_retention_policies | data_retention_policies_insert_company_admin | INSERT | PERMISSIVE | {authenticated} |  | `((company_id IS NOT NULL) AND is_company_admin(company_id))` |
| public.data_retention_policies | data_retention_policies_select_tenant | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR user_in_company(auth.uid(), company_id))` |  |
| public.data_retention_policies | data_retention_policies_update_company_admin | UPDATE | PERMISSIVE | {authenticated} | `((company_id IS NOT NULL) AND is_company_admin(company_id))` | `((company_id IS NOT NULL) AND is_company_admin(company_id))` |
| public.data_retention_policies | retention_select_company | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR user_in_company(auth.uid(), company_id))` |  |
| public.departments | departments_delete_auth | DELETE | PERMISSIVE | {authenticated} | `(get_user_company_id(auth.uid()) IS NOT NULL)` |  |
| public.departments | departments_insert_auth | INSERT | PERMISSIVE | {authenticated} |  | `(get_user_company_id(auth.uid()) IS NOT NULL)` |
| public.departments | departments_select_auth | SELECT | PERMISSIVE | {authenticated} | `(get_user_company_id(auth.uid()) IS NOT NULL)` |  |
| public.departments | departments_update_auth | UPDATE | PERMISSIVE | {authenticated} | `(get_user_company_id(auth.uid()) IS NOT NULL)` | `(get_user_company_id(auth.uid()) IS NOT NULL)` |
| public.devices | Admins can delete devices | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.devices | Admins can insert devices | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.devices | Admins can update devices | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.devices | Admins can view devices | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.devices | Users can view own company devices | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR (company_id = get_user_company_id(auth.uid())) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.dlp_classifiers | Admins can manage classifiers | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.dlp_classifiers | Authenticated can view classifiers | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.dlp_fingerprints | Admins manage company fingerprints | ALL | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| public.dlp_fingerprints | Admins view company fingerprints | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |  |
| public.dlp_incidents | Admins update company incidents | UPDATE | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| public.dlp_incidents | Admins view company incidents | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |  |
| public.dlp_policies | Admins manage company policies | ALL | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| public.dlp_policies | Admins view company policies | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |  |
| public.dlp_redaction_log | Admins view company redaction log | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |  |
| public.dlp_redaction_log | Service role can insert dlp_redaction_log | INSERT | PERMISSIVE | {service_role} |  | `true` |
| public.dr_drills | dr_drills_admin_write | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.dr_drills | dr_drills_read | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.dr_objectives | dr_objectives_admin_write | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.dr_objectives | dr_objectives_read | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.dsar_requests | Admins manage dsar requests | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.dsar_requests | Users cancel own open dsar requests | UPDATE | PERMISSIVE | {authenticated} | `((requested_by = auth.uid()) AND (status = ANY (ARRAY['pending'::text, 'in_progress'::text])))` | `((requested_by = auth.uid()) AND (status = 'cancelled'::text))` |
| public.dsar_requests | Users create own dsar requests | INSERT | PERMISSIVE | {authenticated} |  | `((requested_by = auth.uid()) AND (status = 'pending'::text) AND (handled_by IS NULL) AND (handled_at IS NULL))` |
| public.dsar_requests | Users view own dsar requests | SELECT | PERMISSIVE | {authenticated} | `((requested_by = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.edge_function_logs | Admins can view their company logs | SELECT | PERMISSIVE | {public} | `((company_id IN ( SELECT user_companies.company_id    FROM user_companies   WHERE (user_companies.user_id = auth.uid()))) OR (EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role)))))` |  |
| public.employee_badges | Admins can manage employee badges | ALL | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employee_badges | Admins can view employee badges | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employee_badges | employee_badges_select_company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (employee_id IN ( SELECT e.id    FROM employees e   WHERE (e.company_id = get_user_company_id(auth.uid())))))` |  |
| public.employee_badges | employee_badges_write_admin | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.employee_devices | Admins can delete employee devices | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employee_devices | Admins can insert employee devices | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.employee_devices | Admins can update employee devices | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employee_devices | Admins can view employee devices | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employee_geofences | Admin can manage employee_geofences | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.employee_geofences | View employee_geofences in own company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (EXISTS ( SELECT 1    FROM employees e   WHERE ((e.id = employee_geofences.employee_id) AND (e.company_id = get_user_company_id(auth.uid()))))))` |  |
| public.employee_locations | Admins can view employee_locations | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employee_locations | Service role full access on employee_locations | ALL | PERMISSIVE | {service_role} | `true` | `true` |
| public.employee_points | Admins can manage employee points | ALL | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employee_points | Admins can view employee points | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employee_points | employee_points_select_company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (employee_id IN ( SELECT e.id    FROM employees e   WHERE (e.company_id = get_user_company_id(auth.uid())))))` |  |
| public.employee_points | employee_points_write_admin | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.employee_schedules | Admins can delete employee schedules | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employee_schedules | Admins can insert employee schedules | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.employee_schedules | Admins can update employee schedules | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employee_schedules | Admins can view employee schedules | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employee_status | Admins can delete employee_status | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employee_status | Admins can insert employee_status | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.employee_status | Admins can update employee_status | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employee_status | View employee_status in own company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (EXISTS ( SELECT 1    FROM employees e   WHERE ((e.id = employee_status.employee_id) AND (e.company_id = get_user_company_id(auth.uid()))))))` |  |
| public.employees | Admins can delete employees | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employees | Admins can insert employees | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.employees | Admins can update employees | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employees | Admins can view employees | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.employees | Users can view own company employees | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR (company_id = get_user_company_id(auth.uid())) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.empresas_espelho | empresas_espelho_select_auth | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.entity_versions | Authenticated users can view versions | SELECT | PERMISSIVE | {public} | `(auth.role() = 'authenticated'::text)` |  |
| public.entity_versions | Users can create versions | INSERT | PERMISSIVE | {authenticated} |  | `(auth.uid() = changed_by)` |
| public.error_reports | Admins can view error reports | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.error_reports | Authenticated users can insert error reports | INSERT | PERMISSIVE | {authenticated} |  | `(auth.uid() IS NOT NULL)` |
| public.evidence_export_items | evidence_export_items_admin_read | SELECT | PERMISSIVE | {authenticated} | `(EXISTS ( SELECT 1    FROM evidence_exports e   WHERE ((e.id = evidence_export_items.export_id) AND has_role(auth.uid(), 'admin'::app_role) AND ((e.company_id IS NULL) OR user_in_company(auth.uid(), e.company_id)))))` |  |
| public.evidence_exports | evidence_exports_admin_read | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |  |
| public.feature_flags | Admins can manage feature flags | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.feature_flags | Authenticated can view feature flags | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR (NOT (company_id IS DISTINCT FROM get_user_company_id(auth.uid()))))` |  |
| public.file_transfers | Admins can delete file transfers | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.file_transfers | Admins can update file transfers | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.file_transfers | Company members can view file transfers | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR ((company_id IS NOT NULL) AND user_in_company(auth.uid(), company_id)))` |  |
| public.file_transfers | Service role inserts file_transfers | INSERT | PERMISSIVE | {service_role} |  | `true` |
| public.finops_monthly_snapshots | Admin le fechamento FinOps | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |  |
| public.focus_settings | focus_settings_admin_write | ALL | PERMISSIVE | {authenticated} | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| public.focus_settings | focus_settings_read | SELECT | PERMISSIVE | {authenticated} | `user_in_company(auth.uid(), company_id)` |  |
| public.fonte_sync_runs | fonte_sync_runs_select_auth | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.geo_blocking_settings | Admins can manage geo settings | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.geo_blocking_settings | Admins can view geo settings | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.geo_blocking_settings | geo_blocking_settings_insert_admin | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.geo_blocking_settings | geo_blocking_settings_select_company_admin | SELECT | PERMISSIVE | {authenticated} | `(EXISTS ( SELECT 1    FROM user_companies uc   WHERE ((uc.user_id = auth.uid()) AND has_role(auth.uid(), 'admin'::app_role))))` |  |
| public.geo_blocking_settings | geo_blocking_settings_update_admin | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.geo_blocks | Admins can delete geo blocks | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.geo_blocks | Admins can insert geo blocks | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.geo_blocks | Admins can update geo blocks | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.geo_blocks | Admins can view geo blocks | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.geo_blocks | geo_blocks_delete_admin | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.geo_blocks | geo_blocks_select_company_admin | SELECT | PERMISSIVE | {authenticated} | `(EXISTS ( SELECT 1    FROM user_companies uc   WHERE ((uc.user_id = auth.uid()) AND has_role(auth.uid(), 'admin'::app_role))))` |  |
| public.geo_blocks | geo_blocks_update_admin | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.geofence_events | Admins can view geofence_events | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.geofence_events | Escopo de empresa | SELECT | PERMISSIVE | {authenticated} | `(EXISTS ( SELECT 1    FROM geofences g   WHERE ((g.id = geofence_events.geofence_id) AND ((g.company_id IS NULL) OR COALESCE(has_role(auth.uid(), 'admin'::app_role), false) OR COALESCE(user_in_company(auth.uid(), g.company_id), false)))))` |  |
| public.geofence_events | Service role full access on geofence_events | ALL | PERMISSIVE | {service_role} | `true` | `true` |
| public.geofence_events | Service role inserts geofence_events | INSERT | PERMISSIVE | {service_role} |  | `true` |
| public.geofence_states | Admins can manage geofence_states | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.geofence_states | Escopo de empresa | SELECT | PERMISSIVE | {authenticated} | `(EXISTS ( SELECT 1    FROM geofences g   WHERE ((g.id = geofence_states.geofence_id) AND ((g.company_id IS NULL) OR COALESCE(has_role(auth.uid(), 'admin'::app_role), false) OR COALESCE(user_in_company(auth.uid(), g.company_id), false)))))` |  |
| public.geofence_states | Service role full access on geofence_states | ALL | PERMISSIVE | {service_role} | `true` | `true` |
| public.geofence_violations | Admins can insert geofence violations | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.geofence_violations | Admins can view geofence violations | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.geofence_violations | Escopo de empresa | SELECT | RESTRICTIVE | {authenticated} | `((company_id IS NULL) OR COALESCE(has_role(auth.uid(), 'admin'::app_role), false) OR COALESCE(user_in_company(auth.uid(), company_id), false))` |  |
| public.geofences | Admin can manage geofences | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.geofences | Users can view own company geofences | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR (company_id = get_user_company_id(auth.uid())) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.incident_mitre_mapping | Admins manage incident MITRE mappings | ALL | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.incident_mitre_mapping | Users view incident MITRE mappings in their company | SELECT | PERMISSIVE | {public} | `((company_id IS NULL) OR user_in_company(auth.uid(), company_id))` |  |
| public.internet_access_rules | Admins can manage internet access rules | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.internet_access_rules | Admins can view internet access rules | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.internet_access_settings | Admins can manage internet settings | ALL | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.internet_access_settings | Admins can view internet settings | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_details | Admins can insert keystroke details | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.keystroke_details | Admins can view keystroke details | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_logs | keystroke_logs_insert_empresa | INSERT | PERMISSIVE | {authenticated} |  | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| public.keystroke_logs | keystroke_logs_select_empresa | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |  |
| public.keystroke_logs_partitioned | Admins can insert keystroke logs partitioned | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.keystroke_logs_partitioned | Admins can view keystroke logs partitioned | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_logs_partitioned_2025_12 | Admins can insert keystroke_logs_partitioned_2025_12 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.keystroke_logs_partitioned_2025_12 | Admins can view keystroke_logs_partitioned_2025_12 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_logs_partitioned_2026_01 | Admins can insert keystroke_logs_partitioned_2026_01 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.keystroke_logs_partitioned_2026_01 | Admins can view keystroke_logs_partitioned_2026_01 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_logs_partitioned_2026_02 | Admins can insert keystroke_logs_partitioned_2026_02 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.keystroke_logs_partitioned_2026_02 | Admins can view keystroke_logs_partitioned_2026_02 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_logs_partitioned_2026_03 | Admins can insert keystroke_logs_partitioned_2026_03 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.keystroke_logs_partitioned_2026_03 | Admins can view keystroke_logs_partitioned_2026_03 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_logs_partitioned_2026_04 | Admin access keystroke_logs_2026_04 | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_logs_partitioned_2026_05 | Admin access keystroke_logs_2026_05 | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_logs_partitioned_2026_06 | Admins can insert keystroke_logs_partitioned_2026_06 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.keystroke_logs_partitioned_2026_06 | Admins can view keystroke_logs_partitioned_2026_06 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_logs_partitioned_2026_07 | Admins can insert keystroke_logs_partitioned_2026_07 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.keystroke_logs_partitioned_2026_07 | Admins can view keystroke_logs_partitioned_2026_07 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_logs_partitioned_2026_08 | Admins can insert keystroke_logs_partitioned_2026_08 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.keystroke_logs_partitioned_2026_08 | Admins can view keystroke_logs_partitioned_2026_08 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_logs_partitioned_2026_09 | Admins can insert keystroke_logs_partitioned_2026_09 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.keystroke_logs_partitioned_2026_09 | Admins can view keystroke_logs_partitioned_2026_09 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_logs_partitioned_2026_10 | Admins can insert keystroke_logs_partitioned_2026_10 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.keystroke_logs_partitioned_2026_10 | Admins can view keystroke_logs_partitioned_2026_10 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.keystroke_logs_partitioned_2026_11 | Admins can insert keystroke_logs_partitioned_2026_11 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.keystroke_logs_partitioned_2026_11 | Admins can view keystroke_logs_partitioned_2026_11 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.live_view_audit | Admins view audit in their company | SELECT | PERMISSIVE | {authenticated} | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |  |
| public.live_view_audit | Authenticated in company insert audit | INSERT | PERMISSIVE | {authenticated} |  | `user_in_company(auth.uid(), company_id)` |
| public.live_view_sessions | Admins create sessions in their company | INSERT | PERMISSIVE | {authenticated} |  | `((requested_by = auth.uid()) AND user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| public.live_view_sessions | Admins view sessions in their company | SELECT | PERMISSIVE | {authenticated} | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |  |
| public.live_view_sessions | Requester or admin updates session | UPDATE | PERMISSIVE | {authenticated} | `((requested_by = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` | `((requested_by = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |
| public.login_security_events | Service role can insert login events | INSERT | PERMISSIVE | {service_role} |  | `true` |
| public.login_security_events | Users can view their own login events | SELECT | PERMISSIVE | {public} | `(auth.uid() = user_id)` |  |
| public.message_templates | Admin can insert message templates | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.message_templates | Admin can update message templates | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.message_templates | Admins can view message templates | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.message_templates | Only admins can delete message templates | DELETE | PERMISSIVE | {authenticated} | `((is_default = false) AND has_role(auth.uid(), 'admin'::app_role))` |  |
| public.mitre_techniques | Admins manage MITRE techniques | ALL | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.mitre_techniques | Anyone authenticated can view MITRE techniques | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.mobile_activity_logs | Admins can insert mobile activity logs | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.mobile_activity_logs | Admins can view mobile activity logs | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_activity_logs_partitioned | Admins can insert mobile activity logs partitioned | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.mobile_activity_logs_partitioned | Admins can view mobile activity logs partitioned | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_activity_logs_partitioned_2025_12 | Admins can insert mobile_activity_logs_partitioned_2025_12 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.mobile_activity_logs_partitioned_2025_12 | Admins can view mobile_activity_logs_partitioned_2025_12 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_activity_logs_partitioned_2026_01 | Admins can insert mobile_activity_logs_partitioned_2026_01 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.mobile_activity_logs_partitioned_2026_01 | Admins can view mobile_activity_logs_partitioned_2026_01 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_activity_logs_partitioned_2026_02 | Admins can insert mobile_activity_logs_partitioned_2026_02 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.mobile_activity_logs_partitioned_2026_02 | Admins can view mobile_activity_logs_partitioned_2026_02 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_activity_logs_partitioned_2026_03 | Admins can insert mobile_activity_logs_partitioned_2026_03 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.mobile_activity_logs_partitioned_2026_03 | Admins can view mobile_activity_logs_partitioned_2026_03 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_activity_logs_partitioned_2026_04 | Admin access mobile_activity_2026_04 | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_activity_logs_partitioned_2026_05 | Admin access mobile_activity_2026_05 | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_activity_logs_partitioned_2026_06 | Admins can insert mobile_activity_logs_partitioned_2026_06 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.mobile_activity_logs_partitioned_2026_06 | Admins can view mobile_activity_logs_partitioned_2026_06 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_activity_logs_partitioned_2026_07 | Admins can insert mobile_activity_logs_partitioned_2026_07 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.mobile_activity_logs_partitioned_2026_07 | Admins can view mobile_activity_logs_partitioned_2026_07 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_activity_logs_partitioned_2026_08 | Admins can insert mobile_activity_logs_partitioned_2026_08 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.mobile_activity_logs_partitioned_2026_08 | Admins can view mobile_activity_logs_partitioned_2026_08 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_activity_logs_partitioned_2026_09 | Admins can insert mobile_activity_logs_partitioned_2026_09 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.mobile_activity_logs_partitioned_2026_09 | Admins can view mobile_activity_logs_partitioned_2026_09 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_activity_logs_partitioned_2026_10 | Admins can insert mobile_activity_logs_partitioned_2026_10 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.mobile_activity_logs_partitioned_2026_10 | Admins can view mobile_activity_logs_partitioned_2026_10 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_activity_logs_partitioned_2026_11 | Admins can insert mobile_activity_logs_partitioned_2026_11 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.mobile_activity_logs_partitioned_2026_11 | Admins can view mobile_activity_logs_partitioned_2026_11 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_devices | Admins can manage mobile devices | ALL | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_devices | Admins can view mobile devices | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.mobile_devices | Escopo de empresa | SELECT | RESTRICTIVE | {authenticated} | `((company_id IS NULL) OR COALESCE(has_role(auth.uid(), 'admin'::app_role), false) OR COALESCE(user_in_company(auth.uid(), company_id), false))` |  |
| public.monitoring_settings | Admins can insert monitoring settings | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.monitoring_settings | Admins can update monitoring settings | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.monitoring_settings | Admins can view monitoring settings | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.overtime_requests | Admins can delete overtime requests | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.overtime_requests | Admins can insert overtime requests | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.overtime_requests | Admins can update overtime requests | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.overtime_requests | Admins can view overtime requests | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.password_reset_requests | Admins can delete password reset requests | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.password_reset_requests | Admins can update password reset requests | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.password_reset_requests | Admins can view password reset requests | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.password_reset_requests | Anyone can request password reset | INSERT | PERMISSIVE | {anon,authenticated} |  | `((user_email IS NOT NULL) AND ((length(user_email) >= 3) AND (length(user_email) <= 320)) AND (user_email ~~ '%_@_%'::text))` |
| public.permissions | Admins can manage permissions | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.permissions | Authenticated users can view permissions | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.plan_change_requests | Admins can manage plan requests | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.plan_change_requests | Users can cancel own pending plan requests | UPDATE | PERMISSIVE | {authenticated} | `((user_id = auth.uid()) AND (status = 'pending'::text))` | `((user_id = auth.uid()) AND (status = 'cancelled'::text))` |
| public.plan_change_requests | Users can create own plan requests | INSERT | PERMISSIVE | {authenticated} |  | `((user_id = auth.uid()) AND (status = 'pending'::text) AND (reviewed_by IS NULL) AND (reviewed_at IS NULL))` |
| public.plan_change_requests | Users can view own plan requests | SELECT | PERMISSIVE | {authenticated} | `(user_id = auth.uid())` |  |
| public.plan_rate_limits | plan_rate_limits_admin_write | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.plan_rate_limits | plan_rate_limits_select_authenticated | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.points_history | Admins can insert points history | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.points_history | Admins can view points history | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.points_history | points_history_select_company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (employee_id IN ( SELECT e.id    FROM employees e   WHERE (e.company_id = get_user_company_id(auth.uid())))))` |  |
| public.points_history | points_history_write_admin | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.policy_acknowledgments | Admins can insert acknowledgments | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.policy_acknowledgments | Admins can view acknowledgments | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.policy_acknowledgments | Allow employee confirmations with own user_id | INSERT | PERMISSIVE | {anon,authenticated} |  | `((employee_name IS NOT NULL) AND (length(employee_name) > 0) AND ((user_id IS NULL) OR (user_id = auth.uid())))` |
| public.policy_acknowledgments | policy_acknowledgments_select_escopo | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (user_id = auth.uid()) OR (user_id IN ( SELECT uc.user_id    FROM user_companies uc   WHERE (uc.company_id = get_user_company_id(auth.uid())))))` |  |
| public.policy_exemptions | Admins can delete exemptions | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.policy_exemptions | Admins can insert exemptions | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.policy_exemptions | Admins can update exemptions | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.policy_exemptions | Admins can view exemptions | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.policy_exemptions | Users can check own exemption | SELECT | PERMISSIVE | {public} | `(employee_name = (auth.jwt() ->> 'email'::text))` |  |
| public.process_mining_settings | process_mining_settings_admin | ALL | PERMISSIVE | {authenticated} | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| public.process_mining_settings | process_mining_settings_select | SELECT | PERMISSIVE | {authenticated} | `user_in_company(auth.uid(), company_id)` |  |
| public.product_feedback | product_feedback_insert_own | INSERT | PERMISSIVE | {authenticated} |  | `((user_id = auth.uid()) AND user_in_company(auth.uid(), company_id))` |
| public.product_feedback | product_feedback_select_admin | SELECT | PERMISSIVE | {authenticated} | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |  |
| public.product_feedback | product_feedback_select_own | SELECT | PERMISSIVE | {authenticated} | `(user_id = auth.uid())` |  |
| public.productivity_logs | productivity_logs_insert_empresa | INSERT | PERMISSIVE | {authenticated} |  | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| public.productivity_logs | productivity_logs_select_empresa | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |  |
| public.productivity_logs_partitioned | Admins can insert productivity logs partitioned | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.productivity_logs_partitioned | Admins can view productivity logs partitioned | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.productivity_logs_partitioned_2025_12 | Admins can insert productivity_logs_partitioned_2025_12 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.productivity_logs_partitioned_2025_12 | Admins can view productivity_logs_partitioned_2025_12 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.productivity_logs_partitioned_2026_01 | Admins can insert productivity_logs_partitioned_2026_01 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.productivity_logs_partitioned_2026_01 | Admins can view productivity_logs_partitioned_2026_01 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.productivity_logs_partitioned_2026_02 | Admins can insert productivity_logs_partitioned_2026_02 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.productivity_logs_partitioned_2026_02 | Admins can view productivity_logs_partitioned_2026_02 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.productivity_logs_partitioned_2026_03 | Admins can insert productivity_logs_partitioned_2026_03 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.productivity_logs_partitioned_2026_03 | Admins can view productivity_logs_partitioned_2026_03 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.productivity_logs_partitioned_2026_04 | Admin access productivity_2026_04 | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.productivity_logs_partitioned_2026_05 | Admin access productivity_2026_05 | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.productivity_logs_partitioned_2026_06 | Admins can insert productivity_logs_partitioned_2026_06 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.productivity_logs_partitioned_2026_06 | Admins can view productivity_logs_partitioned_2026_06 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.productivity_logs_partitioned_2026_07 | Admins can insert productivity_logs_partitioned_2026_07 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.productivity_logs_partitioned_2026_07 | Admins can view productivity_logs_partitioned_2026_07 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.productivity_logs_partitioned_2026_08 | Admins can insert productivity_logs_partitioned_2026_08 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.productivity_logs_partitioned_2026_08 | Admins can view productivity_logs_partitioned_2026_08 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.productivity_logs_partitioned_2026_09 | Admins can insert productivity_logs_partitioned_2026_09 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.productivity_logs_partitioned_2026_09 | Admins can view productivity_logs_partitioned_2026_09 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.productivity_logs_partitioned_2026_10 | Admins can insert productivity_logs_partitioned_2026_10 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.productivity_logs_partitioned_2026_10 | Admins can view productivity_logs_partitioned_2026_10 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.productivity_logs_partitioned_2026_11 | Admins can insert productivity_logs_partitioned_2026_11 | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.productivity_logs_partitioned_2026_11 | Admins can view productivity_logs_partitioned_2026_11 | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.produto_tecnicas_espelho | produto_tecnicas_espelho_select_auth | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.produtos_espelho | produtos_espelho_select_auth | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.profiles | Users can update own profile | UPDATE | PERMISSIVE | {public} | `(auth.uid() = id)` |  |
| public.profiles | Users can view own profile | SELECT | PERMISSIVE | {public} | `(auth.uid() = id)` |  |
| public.profiles | profiles_select_escopo | SELECT | PERMISSIVE | {authenticated} | `((auth.uid() = id) OR ((EXISTS ( SELECT 1    FROM user_roles ur   WHERE ((ur.user_id = auth.uid()) AND ((ur.role)::text = ANY (ARRAY['admin'::text, 'Admin'::text]))))) AND (get_user_company_id(id) IS NOT NULL) AND (get_user_company_id(id) = get_user_company_id(auth.uid()))))` |  |
| public.projects | Admins can delete projects | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.projects | Admins can insert projects | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.projects | Admins can update projects | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.projects | View projects in own company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (company_id = get_user_company_id(auth.uid())))` |  |
| public.push_subscriptions | Users can delete own push subscriptions | DELETE | PERMISSIVE | {authenticated} | `(user_id = auth.uid())` |  |
| public.push_subscriptions | Users can insert own push subscriptions | INSERT | PERMISSIVE | {authenticated} |  | `((user_id = auth.uid()) OR (user_id IS NULL))` |
| public.push_subscriptions | Users can update own push subscriptions | UPDATE | PERMISSIVE | {authenticated} | `(user_id = auth.uid())` | `(user_id = auth.uid())` |
| public.push_subscriptions | Users can view own push subscriptions | SELECT | PERMISSIVE | {authenticated} | `(user_id = auth.uid())` |  |
| public.query_telemetry | Admins can delete telemetry | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.query_telemetry | Admins can read telemetry | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.query_telemetry | Authenticated users can insert telemetry | INSERT | PERMISSIVE | {authenticated} |  | `(auth.uid() IS NOT NULL)` |
| public.rate_limit_alerts | rate_limit_alerts_admin_read | SELECT | PERMISSIVE | {authenticated} | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = ANY (ARRAY['admin'::app_role, 'Admin'::app_role])))))` |  |
| public.rate_limit_logs | Admins can view rate limit logs | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.rate_limit_logs | Service role only | ALL | PERMISSIVE | {public} | `false` |  |
| public.rate_limit_settings | Admins can manage rate limit settings | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.rate_limit_settings | Admins can view rate limit settings | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (NOT (company_id IS DISTINCT FROM get_user_company_id(auth.uid()))))` |  |
| public.rate_limit_violations | rate_limit_violations_admin_read | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |  |
| public.recording_chunks | recording_chunks_admin_write | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.recording_chunks | recording_chunks_select_company | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR user_in_company(auth.uid(), company_id))` |  |
| public.recording_sessions | recording_sessions_admin_write | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.recording_sessions | recording_sessions_select_company | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR user_in_company(auth.uid(), company_id))` |  |
| public.report_logs | report_logs_select_admin | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.report_signatures | Users insert their own signatures | INSERT | PERMISSIVE | {authenticated} |  | `(generated_by = auth.uid())` |
| public.report_signatures | report_signatures_select_company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (company_id = get_user_company_id(auth.uid())))` |  |
| public.reports | Admins can manage reports | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.reports | Users can view own reports | SELECT | PERMISSIVE | {authenticated} | `(requested_by = auth.uid())` |  |
| public.risk_score_factors | Admins manage risk factors | ALL | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.risk_score_factors | Anyone authenticated can view risk factors | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.role_permissions | Admins can manage role_permissions | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.role_permissions | Authenticated users can view role_permissions | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.roles | Admins can manage roles | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.roles | Authenticated users can view roles | SELECT | PERMISSIVE | {authenticated} | `true` |  |
| public.saved_filters | Users manage own saved filters | ALL | PERMISSIVE | {authenticated} | `(auth.uid() = user_id)` | `(auth.uid() = user_id)` |
| public.scheduled_reports | Admins can manage scheduled reports | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.scim_tokens | Admins view company SCIM tokens | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |  |
| public.screen_captures | screen_captures_delete_empresa | DELETE | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |  |
| public.screen_captures | screen_captures_insert_empresa | INSERT | PERMISSIVE | {authenticated} |  | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| public.screen_captures | screen_captures_select_empresa | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |  |
| public.screen_captures | screen_captures_update_empresa | UPDATE | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| public.security_policies | Admins can view policies | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.security_policies | security_policies_insert_company_admin | INSERT | PERMISSIVE | {authenticated} |  | `(((company_id IS NULL) AND has_role(auth.uid(), 'admin'::app_role)) OR is_company_admin(company_id))` |
| public.security_policies | security_policies_select_tenant | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR user_in_company(auth.uid(), company_id) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.security_policies | security_policies_update_company_admin | UPDATE | PERMISSIVE | {authenticated} | `(((company_id IS NULL) AND has_role(auth.uid(), 'admin'::app_role)) OR is_company_admin(company_id))` | `(((company_id IS NULL) AND has_role(auth.uid(), 'admin'::app_role)) OR is_company_admin(company_id))` |
| public.security_violations | Admins can delete violations | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.security_violations | Admins can insert violations | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.security_violations | Admins can update violations | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.security_violations | Admins can view violations | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.security_violations | Escopo de empresa | SELECT | RESTRICTIVE | {authenticated} | `((company_id IS NULL) OR COALESCE(has_role(auth.uid(), 'admin'::app_role), false) OR COALESCE(user_in_company(auth.uid(), company_id), false))` |  |
| public.security_violations | Users can view own company violations | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR (company_id = get_user_company_id(auth.uid())) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.sensitive_keywords | sensitive_keywords_admin_write | ALL | PERMISSIVE | {authenticated} | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = ANY (ARRAY['admin'::app_role, 'Admin'::app_role])))))` | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = ANY (ARRAY['admin'::app_role, 'Admin'::app_role])))))` |
| public.sensitive_keywords | sensitive_keywords_select_admin | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.session_recordings | Admins can delete session recordings | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.session_recordings | Admins can insert session recordings | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.session_recordings | Admins can view session recordings | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.settings_audit_log | Admins can view audit log | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.siem_connectors | Admins manage SIEM connectors in their company | ALL | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| public.siem_delivery_log | Admins view delivery log in their company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |  |
| public.siem_delivery_log | Service role can insert siem_delivery_log | INSERT | PERMISSIVE | {service_role} |  | `true` |
| public.siem_event_outbox | Admins view outbox in their company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |  |
| public.siem_event_outbox | Service role can insert siem_event_outbox | INSERT | PERMISSIVE | {service_role} |  | `true` |
| public.slack_delivery_events | Admins view slack delivery events | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR ((company_id IS NOT NULL) AND user_in_company(auth.uid(), company_id)))` |  |
| public.slack_delivery_events | Service role inserts slack delivery events | INSERT | PERMISSIVE | {service_role} |  | `true` |
| public.slack_integrations | Admins manage slack integrations | ALL | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.slack_integrations | Escopo de empresa | ALL | RESTRICTIVE | {authenticated} | `((company_id IS NULL) OR COALESCE(user_in_company(auth.uid(), company_id), false))` | `((company_id IS NULL) OR COALESCE(user_in_company(auth.uid(), company_id), false))` |
| public.slack_notification_dlq | Admins can delete DLQ | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.slack_notification_dlq | Admins can update DLQ (replay) | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.slack_notification_dlq | Admins can view DLQ | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.sso_group_role_mappings | Admins manage company SSO group mappings | ALL | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| public.sso_identity_providers | Admins manage company SSO providers | ALL | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| public.sso_provider_domains | Admins view company SSO domains | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |  |
| public.station_block_logs | Admins can insert station block logs | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.station_block_logs | Admins can view station block logs | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.subscriptions | Admins can manage subscriptions | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.subscriptions | Users can view own subscription | SELECT | PERMISSIVE | {authenticated} | `(user_id = auth.uid())` |  |
| public.sync_logs | sync_logs_select_company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (employee_id IN ( SELECT e.id    FROM employees e   WHERE (e.company_id = get_user_company_id(auth.uid())))))` |  |
| public.tasks | Admins can delete tasks | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.tasks | Admins can insert tasks | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.tasks | Admins can update tasks | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.tasks | View tasks in own company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (EXISTS ( SELECT 1    FROM projects p   WHERE ((p.id = tasks.project_id) AND (p.company_id = get_user_company_id(auth.uid()))))))` |  |
| public.team_members | Admins can delete team members | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.team_members | Admins can insert team members | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.team_members | Admins can update team members | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.team_members | Admins can view team members | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.teams | Admins can delete teams | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.teams | Admins can insert teams | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.teams | Admins can update teams | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.teams | Admins can view teams | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.teams | Users can view own company teams | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR (company_id = get_user_company_id(auth.uid())) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.time_entries | Admins can delete time_entries | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.time_entries | Admins can insert time_entries | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.time_entries | Admins can update time_entries | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.time_entries | View time_entries in own company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (EXISTS ( SELECT 1    FROM employees e   WHERE ((e.id = time_entries.employee_id) AND (e.company_id = get_user_company_id(auth.uid()))))))` |  |
| public.timesheets | Admins can delete timesheets | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.timesheets | Admins can insert timesheets | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.timesheets | Admins can update timesheets | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.timesheets | View timesheets in own company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (EXISTS ( SELECT 1    FROM employees e   WHERE ((e.id = timesheets.employee_id) AND (e.company_id = get_user_company_id(auth.uid()))))))` |  |
| public.user_companies | user_companies_select_admin | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.user_companies | user_companies_select_own | SELECT | PERMISSIVE | {authenticated} | `(user_id = auth.uid())` |  |
| public.user_companies | user_companies_write_admin | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.user_known_devices | Users can delete their own devices | DELETE | PERMISSIVE | {public} | `(auth.uid() = user_id)` |  |
| public.user_known_devices | Users can insert their own devices | INSERT | PERMISSIVE | {public} |  | `(auth.uid() = user_id)` |
| public.user_known_devices | Users can update their own devices | UPDATE | PERMISSIVE | {public} | `(auth.uid() = user_id)` |  |
| public.user_known_devices | Users can view their own devices | SELECT | PERMISSIVE | {public} | `(auth.uid() = user_id)` |  |
| public.user_risk_scores | Admins manage all risk scores | ALL | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.user_risk_scores | Users view risk scores in their company | SELECT | PERMISSIVE | {public} | `((company_id IS NULL) OR user_in_company(auth.uid(), company_id))` |  |
| public.user_roles | Admins can manage roles | ALL | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.user_roles | Admins can view all roles | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.user_roles | Users can view own roles | SELECT | PERMISSIVE | {public} | `(auth.uid() = user_id)` |  |
| public.user_roles | user_roles_admin_select | SELECT | PERMISSIVE | {authenticated} | `((user_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.user_sessions | Users can delete own sessions | DELETE | PERMISSIVE | {authenticated} | `(user_id = auth.uid())` |  |
| public.user_sessions | Users can insert own sessions | INSERT | PERMISSIVE | {authenticated} |  | `(user_id = auth.uid())` |
| public.user_sessions | Users can update own sessions | UPDATE | PERMISSIVE | {authenticated} | `(user_id = auth.uid())` | `(user_id = auth.uid())` |
| public.user_sessions | Users can view own sessions | SELECT | PERMISSIVE | {authenticated} | `(user_id = auth.uid())` |  |
| public.violation_actions | Users can create actions | INSERT | PERMISSIVE | {authenticated} |  | `(user_id = auth.uid())` |
| public.violation_actions | violation_actions_select_company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (violation_id IN ( SELECT v.id    FROM security_violations v   WHERE (v.company_id = get_user_company_id(auth.uid())))))` |  |
| public.violation_comments | Users can create comments | INSERT | PERMISSIVE | {authenticated} |  | `(user_id = auth.uid())` |
| public.violation_comments | Users can delete own comments | DELETE | PERMISSIVE | {authenticated} | `(user_id = auth.uid())` |  |
| public.violation_comments | Users can edit own comments | UPDATE | PERMISSIVE | {authenticated} | `(user_id = auth.uid())` |  |
| public.violation_comments | violation_comments_select_company | SELECT | PERMISSIVE | {authenticated} | `(has_role(auth.uid(), 'admin'::app_role) OR (violation_id IN ( SELECT v.id    FROM security_violations v   WHERE (v.company_id = get_user_company_id(auth.uid())))))` |  |
| public.violation_disputes | Admins can update disputes | UPDATE | PERMISSIVE | {authenticated} | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |  |
| public.violation_disputes | Company members can create disputes | INSERT | PERMISSIVE | {authenticated} |  | `user_in_company(auth.uid(), company_id)` |
| public.violation_disputes | Company members can view disputes | SELECT | PERMISSIVE | {authenticated} | `user_in_company(auth.uid(), company_id)` |  |
| public.violation_rules | Admins can delete violation rules | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.violation_rules | Admins can insert violation rules | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.violation_rules | Admins can update violation rules | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.violation_rules | Admins can view violation rules | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.violation_rules | Users can view own company violation rules | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR (company_id = get_user_company_id(auth.uid())) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.webauthn_challenges | Service role can manage challenges | ALL | PERMISSIVE | {service_role} | `true` | `true` |
| public.webauthn_challenges | Users can view their own challenges | SELECT | PERMISSIVE | {public} | `(auth.uid() = user_id)` |  |
| public.webauthn_credentials | Users can delete their own WebAuthn credentials | DELETE | PERMISSIVE | {public} | `(auth.uid() = user_id)` |  |
| public.webauthn_credentials | Users can manage their own credentials | ALL | PERMISSIVE | {public} | `(auth.uid() = user_id)` |  |
| public.webauthn_credentials | Users can register their own WebAuthn credentials | INSERT | PERMISSIVE | {public} |  | `(auth.uid() = user_id)` |
| public.webauthn_credentials | Users can update their own WebAuthn credentials | UPDATE | PERMISSIVE | {public} | `(auth.uid() = user_id)` |  |
| public.webauthn_credentials | Users can view their own WebAuthn credentials | SELECT | PERMISSIVE | {public} | `(auth.uid() = user_id)` |  |
| public.webhook_logs | Admins can create webhook logs | INSERT | PERMISSIVE | {public} |  | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role))))` |
| public.webhook_logs | Admins can view webhook logs | SELECT | PERMISSIVE | {public} | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role))))` |  |
| public.webhooks | Admins can create webhooks | INSERT | PERMISSIVE | {public} |  | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role))))` |
| public.webhooks | Admins can delete webhooks | DELETE | PERMISSIVE | {public} | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role))))` |  |
| public.webhooks | Admins can update webhooks | UPDATE | PERMISSIVE | {public} | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role))))` |  |
| public.webhooks | Admins can view webhooks | SELECT | PERMISSIVE | {public} | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role))))` |  |
| public.webhooks | Escopo de empresa | SELECT | RESTRICTIVE | {authenticated} | `((company_id IS NULL) OR COALESCE(has_role(auth.uid(), 'admin'::app_role), false) OR COALESCE(user_in_company(auth.uid(), company_id), false))` |  |
| public.whatsapp_config | Admins can insert whatsapp config | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.whatsapp_config | Admins can update whatsapp config | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.whatsapp_config | Admins can view whatsapp config | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.whatsapp_message_logs | Admin can insert whatsapp logs | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.whatsapp_message_logs | Admins can insert whatsapp logs | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.whatsapp_message_logs | Admins can view whatsapp logs | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.whatsapp_notification_settings | Admin can insert whatsapp settings | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.whatsapp_notification_settings | Admin can update whatsapp settings | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.whatsapp_notification_settings | Admins can view whatsapp settings | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.whatsapp_templates | Admins can manage whatsapp templates | ALL | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.whatsapp_templates | whatsapp_templates_select_admin | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.whitelisted_ips | Admins can delete whitelisted IPs | DELETE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.whitelisted_ips | Admins can insert whitelisted IPs | INSERT | PERMISSIVE | {authenticated} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.whitelisted_ips | Admins can update whitelisted IPs | UPDATE | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.whitelisted_ips | Admins can view whitelisted IPs | SELECT | PERMISSIVE | {authenticated} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.work_schedules | Admins can delete work schedules | DELETE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.work_schedules | Admins can insert work schedules | INSERT | PERMISSIVE | {public} |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.work_schedules | Admins can update work schedules | UPDATE | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.work_schedules | Admins can view work schedules | SELECT | PERMISSIVE | {public} | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.work_schedules | Users can view own company schedules | SELECT | PERMISSIVE | {authenticated} | `((company_id IS NULL) OR (company_id = get_user_company_id(auth.uid())) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| storage.objects | Admins can view acknowledgment photos | SELECT | PERMISSIVE | {public} | `((bucket_id = 'acknowledgment-photos'::text) AND has_role(auth.uid(), 'admin'::app_role))` |  |
| storage.objects | Admins can view violation screenshots | SELECT | PERMISSIVE | {public} | `((bucket_id = 'violation-screenshots'::text) AND has_role(auth.uid(), 'admin'::app_role))` |  |
| storage.objects | Users can read own acknowledgment photos | SELECT | PERMISSIVE | {authenticated} | `((bucket_id = 'acknowledgment-photos'::text) AND (((storage.foldername(name))[1] = (auth.uid())::text) OR has_role(auth.uid(), 'admin'::app_role)))` |  |
| storage.objects | Users can upload own acknowledgment photos | INSERT | PERMISSIVE | {authenticated} |  | `((bucket_id = 'acknowledgment-photos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text))` |
| storage.objects | backups_service_read | SELECT | PERMISSIVE | {service_role} | `(bucket_id = 'backups'::text)` |  |
| storage.objects | backups_service_write | INSERT | PERMISSIVE | {service_role} |  | `(bucket_id = 'backups'::text)` |
| storage.objects | service_role deletes violation screenshots | DELETE | PERMISSIVE | {service_role} | `(bucket_id = 'violation-screenshots'::text)` |  |
| storage.objects | service_role uploads violation screenshots | INSERT | PERMISSIVE | {service_role} |  | `(bucket_id = 'violation-screenshots'::text)` |
| storage.objects | session_recordings_admin_delete | DELETE | PERMISSIVE | {authenticated} | `((bucket_id = 'session-recordings'::text) AND has_role(auth.uid(), 'admin'::app_role))` |  |
| storage.objects | session_recordings_admin_insert | INSERT | PERMISSIVE | {authenticated} |  | `((bucket_id = 'session-recordings'::text) AND has_role(auth.uid(), 'admin'::app_role))` |
| storage.objects | session_recordings_admin_update | UPDATE | PERMISSIVE | {authenticated} | `((bucket_id = 'session-recordings'::text) AND has_role(auth.uid(), 'admin'::app_role))` | `((bucket_id = 'session-recordings'::text) AND has_role(auth.uid(), 'admin'::app_role))` |
| storage.objects | session_recordings_read_authenticated | SELECT | PERMISSIVE | {authenticated} | `(bucket_id = 'session-recordings'::text)` |  |
