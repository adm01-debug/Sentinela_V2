# public.companies

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 4 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `name` | `text` | não |  |  |  |
| 3 | `slug` | `text` | não |  |  |  |
| 4 | `logo_url` | `text` | sim |  |  |  |
| 5 | `settings` | `jsonb` | sim | `'{}'::jsonb` |  |  |
| 6 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 7 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `is_active` | `boolean` | não | `true` |  |  |
| 9 | `max_employees` | `integer` | sim | `100` |  |  |
| 10 | `plan` | `text` | sim | `'free'::text` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| companies_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| companies_slug_key | UNIQUE | `UNIQUE (slug)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.agent_keys | agent_keys_company_id_fkey | {company_id} | CASCADE |
| public.alert_notification_settings | alert_notification_settings_company_id_fkey | {company_id} | CASCADE |
| public.app_categories | app_categories_company_id_fkey | {company_id} | CASCADE |
| public.app_config | app_config_company_id_fkey | {company_id} | CASCADE |
| public.attrition_risk_snapshots | attrition_risk_snapshots_company_id_fkey | {company_id} | CASCADE |
| public.behavioral_baselines | behavioral_baselines_company_id_fkey | {company_id} | CASCADE |
| public.benchmark_settings | benchmark_settings_company_id_fkey | {company_id} | CASCADE |
| public.click_logs | click_logs_company_id_fkey | {company_id} | CASCADE |
| public.coaching_nudges | coaching_nudges_company_id_fkey | {company_id} | CASCADE |
| public.collaboration_connectors | collaboration_connectors_company_id_fkey | {company_id} | CASCADE |
| public.collaboration_events | collaboration_events_company_id_fkey | {company_id} | CASCADE |
| public.collaboration_settings | collaboration_settings_company_id_fkey | {company_id} | CASCADE |
| public.company_rate_limit_overrides | company_rate_limit_overrides_company_id_fkey | {company_id} | CASCADE |
| public.company_region_history | company_region_history_company_id_fkey | {company_id} | CASCADE |
| public.company_regions | company_regions_company_id_fkey | {company_id} | CASCADE |
| public.compliance_evidence | compliance_evidence_company_id_fkey | {company_id} | CASCADE |
| public.cost_rates | cost_rates_company_id_fkey | {company_id} | CASCADE |
| public.data_retention_policies | data_retention_policies_company_id_fkey | {company_id} | CASCADE |
| public.devices | devices_company_id_fkey | {company_id} | CASCADE |
| public.dlp_fingerprints | dlp_fingerprints_company_id_fkey | {company_id} | CASCADE |
| public.dlp_incidents | dlp_incidents_company_id_fkey | {company_id} | CASCADE |
| public.dlp_policies | dlp_policies_company_id_fkey | {company_id} | CASCADE |
| public.dlp_redaction_log | dlp_redaction_log_company_id_fkey | {company_id} | SET NULL |
| public.dsar_requests | dsar_requests_company_id_fkey | {company_id} | SET NULL |
| public.edr_acoes | edr_acoes_company_id_fkey | {company_id} | CASCADE |
| public.edr_consoles | edr_consoles_company_id_fkey | {company_id} | CASCADE |
| public.edr_deteccoes | edr_deteccoes_company_id_fkey | {company_id} | CASCADE |
| public.employees | employees_company_id_fkey | {company_id} | CASCADE |
| public.evidence_exports | evidence_exports_company_id_fkey | {company_id} | SET NULL |
| public.feature_flags | feature_flags_company_id_fkey | {company_id} | CASCADE |
| public.file_transfers | file_transfers_company_id_fkey | {company_id} | CASCADE |
| public.finops_monthly_snapshots | finops_monthly_snapshots_company_id_fkey | {company_id} | CASCADE |
| public.focus_settings | focus_settings_company_id_fkey | {company_id} | CASCADE |
| public.forensic_case_activity | forensic_case_activity_company_id_fkey | {company_id} | CASCADE |
| public.forensic_case_events | forensic_case_events_company_id_fkey | {company_id} | CASCADE |
| public.forensic_cases | forensic_cases_company_id_fkey | {company_id} | CASCADE |
| public.geofence_violations | geofence_violations_company_id_fkey | {company_id} | CASCADE |
| public.geofences | geofences_company_id_fkey | {company_id} | CASCADE |
| public.incident_mitre_mapping | incident_mitre_mapping_company_id_fkey | {company_id} | CASCADE |
| public.keystroke_logs | keystroke_logs_company_id_fkey | {company_id} | CASCADE |
| public.live_view_audit | live_view_audit_company_id_fkey | {company_id} | CASCADE |
| public.live_view_sessions | live_view_sessions_company_id_fkey | {company_id} | CASCADE |
| public.mobile_devices | mobile_devices_company_id_fkey | {company_id} | CASCADE |
| public.monitoring_policies | monitoring_policies_company_id_fkey | {company_id} | NO ACTION |
| public.monitoring_policy_consents | monitoring_policy_consents_company_id_fkey | {company_id} | NO ACTION |
| public.monitoring_settings | monitoring_settings_company_id_fkey | {company_id} | CASCADE |
| public.plan_change_requests | plan_change_requests_company_id_fkey | {company_id} | SET NULL |
| public.process_mining_settings | process_mining_settings_company_id_fkey | {company_id} | CASCADE |
| public.product_feedback | product_feedback_company_id_fkey | {company_id} | CASCADE |
| public.productivity_logs | productivity_logs_company_id_fkey | {company_id} | CASCADE |
| public.projects | projects_company_id_fkey | {company_id} | NO ACTION |
| public.rate_limit_settings | rate_limit_settings_company_id_fkey | {company_id} | CASCADE |
| public.rate_limit_violations | rate_limit_violations_company_id_fkey | {company_id} | CASCADE |
| public.recording_chunks | recording_chunks_company_id_fkey | {company_id} | CASCADE |
| public.recording_sessions | recording_sessions_company_id_fkey | {company_id} | CASCADE |
| public.scim_tokens | scim_tokens_company_id_fkey | {company_id} | CASCADE |
| public.screen_captures | screen_captures_company_id_fkey | {company_id} | CASCADE |
| public.security_policies | security_policies_company_id_fkey | {company_id} | CASCADE |
| public.security_violations | security_violations_company_id_fkey | {company_id} | CASCADE |
| public.siem_connectors | siem_connectors_company_id_fkey | {company_id} | CASCADE |
| public.slack_delivery_events | slack_delivery_events_company_id_fkey | {company_id} | SET NULL |
| public.slack_integrations | slack_integrations_company_id_fkey | {company_id} | CASCADE |
| public.sso_group_role_mappings | sso_group_role_mappings_company_id_fkey | {company_id} | CASCADE |
| public.sso_identity_providers | sso_identity_providers_company_id_fkey | {company_id} | CASCADE |
| public.sso_provider_domains | sso_provider_domains_company_id_fkey | {company_id} | CASCADE |
| public.subscriptions | subscriptions_company_id_fkey | {company_id} | CASCADE |
| public.teams | teams_company_id_fkey | {company_id} | CASCADE |
| public.threat_intel_settings | threat_intel_settings_company_id_fkey | {company_id} | CASCADE |
| public.user_companies | user_companies_company_id_fkey | {company_id} | CASCADE |
| public.user_risk_scores | user_risk_scores_company_id_fkey | {company_id} | CASCADE |
| public.violation_disputes | violation_disputes_company_id_fkey | {company_id} | CASCADE |
| public.violation_rules | violation_rules_company_id_fkey | {company_id} | CASCADE |
| public.webhooks | webhooks_company_id_fkey | {company_id} | CASCADE |
| public.work_schedules | work_schedules_company_id_fkey | {company_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| companies_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX companies_pkey ON public.companies USING btree (id)` |
| companies_slug_key | btree | {slug} | sim | sim |  | `CREATE UNIQUE INDEX companies_slug_key ON public.companies USING btree (slug)` |


## Policies (RLS)

### `Admins can delete companies`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert companies`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Company owners can update`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(EXISTS ( SELECT 1    FROM user_companies   WHERE ((user_companies.company_id = companies.id) AND (user_companies.user_id = auth.uid()) AND (user_companies.role = 'owner'::text))))` |
| WITH CHECK |  |

### `Users can view their companies`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(EXISTS ( SELECT 1    FROM user_companies   WHERE ((user_companies.company_id = companies.id) AND (user_companies.user_id = auth.uid()))))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| update_companies_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
