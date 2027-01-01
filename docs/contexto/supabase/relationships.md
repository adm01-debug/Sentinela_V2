# Relacionamentos (chaves estrangeiras)


| de | colunas | para | colunas | on delete | on update |
|---|---|---|---|---|---|
| public.activity_logs | {user_id} | auth.users | {id} | NO ACTION | NO ACTION |
| public.agent_keys | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.agent_keys | {created_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.ai_analysis_reports | {generated_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.alert_notification_settings | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.alert_notification_settings | {created_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.app_categories | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.app_categories | {created_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.app_config | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.app_config | {updated_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.attendance_records | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.attrition_risk_snapshots | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.attrition_risk_snapshots | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.audit_logs | {user_id} | auth.users | {id} | NO ACTION | NO ACTION |
| public.behavioral_baselines | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.behavioral_baselines | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.benchmark_settings | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.blocked_ips | {blocked_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.click_logs | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.coaching_nudges | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.collaboration_connectors | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.collaboration_events | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.collaboration_events | {connector_id} | public.collaboration_connectors | {id} | SET NULL | NO ACTION |
| public.collaboration_settings | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.company_rate_limit_overrides | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.company_region_history | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.company_regions | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.company_regions | {region_code} | public.data_regions | {code} | NO ACTION | NO ACTION |
| public.compliance_controls | {framework_id} | public.compliance_frameworks | {id} | CASCADE | NO ACTION |
| public.compliance_evidence | {attested_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.compliance_evidence | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.compliance_evidence | {control_id} | public.compliance_controls | {id} | CASCADE | NO ACTION |
| public.contatos_empresa_espelho | {empresa_espelho_id} | public.empresas_espelho | {id} | CASCADE | NO ACTION |
| public.cost_rates | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.data_retention_policies | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.departments | {parent_id} | public.departments | {id} | SET NULL | NO ACTION |
| public.devices | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.devices | {employee_id} | public.employees | {id} | SET NULL | NO ACTION |
| public.dlp_fingerprints | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.dlp_incidents | {agent_key_id} | public.agent_keys | {id} | SET NULL | NO ACTION |
| public.dlp_incidents | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.dlp_incidents | {policy_id} | public.dlp_policies | {id} | SET NULL | NO ACTION |
| public.dlp_policies | {classifier_id} | public.dlp_classifiers | {id} | SET NULL | NO ACTION |
| public.dlp_policies | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.dlp_redaction_log | {company_id} | public.companies | {id} | SET NULL | NO ACTION |
| public.dlp_redaction_log | {incident_id} | public.dlp_incidents | {id} | SET NULL | NO ACTION |
| public.dr_drills | {service} | public.dr_objectives | {service} | RESTRICT | NO ACTION |
| public.dsar_requests | {company_id} | public.companies | {id} | SET NULL | NO ACTION |
| public.dsar_requests | {employee_id} | public.employees | {id} | SET NULL | NO ACTION |
| public.dsar_requests | {handled_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.dsar_requests | {requested_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.edge_function_logs | {agent_key_id} | public.agent_keys | {id} | NO ACTION | NO ACTION |
| public.edge_function_logs | {employee_id} | public.employees | {id} | NO ACTION | NO ACTION |
| public.edr_acoes | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.edr_acoes | {console_id} | public.edr_consoles | {id} | SET NULL | NO ACTION |
| public.edr_consoles | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.edr_deteccoes | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.edr_deteccoes | {console_id} | public.edr_consoles | {id} | SET NULL | NO ACTION |
| public.employee_badges | {badge_id} | public.badges | {id} | CASCADE | NO ACTION |
| public.employee_badges | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.employee_devices | {agent_key_id} | public.agent_keys | {id} | SET NULL | NO ACTION |
| public.employee_devices | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.employee_geofences | {assigned_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.employee_geofences | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.employee_geofences | {geofence_id} | public.geofences | {id} | CASCADE | NO ACTION |
| public.employee_points | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.employee_schedules | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.employee_schedules | {schedule_id} | public.work_schedules | {id} | CASCADE | NO ACTION |
| public.employee_status | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.employees | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.employees | {created_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.employees | {team_id} | public.teams | {id} | SET NULL | NO ACTION |
| public.entity_versions | {changed_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.evidence_export_items | {export_id} | public.evidence_exports | {id} | CASCADE | NO ACTION |
| public.evidence_exports | {company_id} | public.companies | {id} | SET NULL | NO ACTION |
| public.feature_flags | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.file_transfers | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.file_transfers | {device_id} | public.devices | {id} | SET NULL | NO ACTION |
| public.file_transfers | {dlp_incident_id} | public.dlp_incidents | {id} | SET NULL | NO ACTION |
| public.file_transfers | {dlp_policy_id} | public.dlp_policies | {id} | SET NULL | NO ACTION |
| public.file_transfers | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.file_transfers | {recording_session_id} | public.recording_sessions | {id} | SET NULL | NO ACTION |
| public.file_transfers | {violation_id} | public.security_violations | {id} | SET NULL | NO ACTION |
| public.finops_monthly_snapshots | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.focus_settings | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.forensic_case_activity | {case_id} | public.forensic_cases | {id} | CASCADE | NO ACTION |
| public.forensic_case_activity | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.forensic_case_activity | {user_id} | auth.users | {id} | SET NULL | NO ACTION |
| public.forensic_case_events | {added_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.forensic_case_events | {case_id} | public.forensic_cases | {id} | CASCADE | NO ACTION |
| public.forensic_case_events | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.forensic_cases | {closed_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.forensic_cases | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.forensic_cases | {created_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.forensic_cases | {owner_user_id} | auth.users | {id} | SET NULL | NO ACTION |
| public.geo_blocks | {created_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.geofence_violations | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.geofence_violations | {nearest_geofence_id} | public.geofences | {id} | NO ACTION | NO ACTION |
| public.geofences | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.geofences | {created_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.incident_mitre_mapping | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.incident_mitre_mapping | {technique_id} | public.mitre_techniques | {id} | CASCADE | NO ACTION |
| public.internet_access_rules | {created_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.internet_access_settings | {updated_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.keystroke_logs | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.live_view_audit | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.live_view_audit | {session_id} | public.live_view_sessions | {id} | CASCADE | NO ACTION |
| public.live_view_sessions | {agent_id} | public.agent_keys | {id} | CASCADE | NO ACTION |
| public.live_view_sessions | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.live_view_sessions | {requested_by} | auth.users | {id} | CASCADE | NO ACTION |
| public.login_security_events | {user_id} | auth.users | {id} | CASCADE | NO ACTION |
| public.message_templates | {created_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.mobile_activity_logs | {device_id} | public.mobile_devices | {id} | CASCADE | NO ACTION |
| public.mobile_devices | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.monitoring_policies | {company_id} | public.companies | {id} | NO ACTION | NO ACTION |
| public.monitoring_policies | {published_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.monitoring_policy_consents | {actor_user_id} | auth.users | {id} | NO ACTION | NO ACTION |
| public.monitoring_policy_consents | {company_id} | public.companies | {id} | NO ACTION | NO ACTION |
| public.monitoring_policy_consents | {company_id,policy_id,policy_version} | public.monitoring_policies | {id,company_id,version} | NO ACTION | NO ACTION |
| public.monitoring_policy_consents | {revoked_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.monitoring_settings | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.overtime_requests | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.plan_change_requests | {company_id} | public.companies | {id} | SET NULL | NO ACTION |
| public.plan_change_requests | {reviewed_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.plan_change_requests | {user_id} | auth.users | {id} | CASCADE | NO ACTION |
| public.points_history | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.policy_acknowledgments | {policy_id} | public.security_policies | {id} | SET NULL | NO ACTION |
| public.policy_acknowledgments | {user_id} | auth.users | {id} | CASCADE | NO ACTION |
| public.policy_exemptions | {exempted_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.process_mining_settings | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.product_feedback | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.product_feedback | {user_id} | auth.users | {id} | CASCADE | NO ACTION |
| public.productivity_logs | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.produto_tecnicas_espelho | {produto_espelho_id} | public.produtos_espelho | {id} | CASCADE | NO ACTION |
| public.profiles | {id} | auth.users | {id} | CASCADE | NO ACTION |
| public.profiles | {idp_id} | public.sso_identity_providers | {id} | SET NULL | NO ACTION |
| public.projects | {company_id} | public.companies | {id} | NO ACTION | NO ACTION |
| public.push_subscriptions | {user_id} | auth.users | {id} | CASCADE | NO ACTION |
| public.rate_limit_settings | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.rate_limit_violations | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.recording_chunks | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.recording_chunks | {session_id} | public.recording_sessions | {id} | CASCADE | NO ACTION |
| public.recording_sessions | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.recording_sessions | {device_id} | public.devices | {id} | SET NULL | NO ACTION |
| public.recording_sessions | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.report_logs | {report_id} | public.scheduled_reports | {id} | CASCADE | NO ACTION |
| public.report_signatures | {generated_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.reports | {requested_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.role_permissions | {permission_id} | public.permissions | {id} | CASCADE | NO ACTION |
| public.role_permissions | {role_id} | public.roles | {id} | CASCADE | NO ACTION |
| public.saved_filters | {user_id} | auth.users | {id} | CASCADE | NO ACTION |
| public.scheduled_reports | {created_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.scim_tokens | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.screen_captures | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.screen_captures | {consent_id} | public.monitoring_policy_consents | {id} | NO ACTION | NO ACTION |
| public.security_policies | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.security_violations | {assigned_to} | auth.users | {id} | NO ACTION | NO ACTION |
| public.security_violations | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.security_violations | {resolved_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.siem_connectors | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.siem_delivery_log | {connector_id} | public.siem_connectors | {id} | CASCADE | NO ACTION |
| public.siem_event_outbox | {connector_id} | public.siem_connectors | {id} | CASCADE | NO ACTION |
| public.slack_delivery_events | {company_id} | public.companies | {id} | SET NULL | NO ACTION |
| public.slack_delivery_events | {integration_id} | public.slack_integrations | {id} | CASCADE | NO ACTION |
| public.slack_integrations | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.slack_integrations | {created_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.slack_notification_dlq | {integration_id} | public.slack_integrations | {id} | SET NULL | NO ACTION |
| public.slack_notification_dlq | {replayed_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.sso_group_role_mappings | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.sso_group_role_mappings | {provider_id} | public.sso_identity_providers | {id} | CASCADE | NO ACTION |
| public.sso_identity_providers | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.sso_provider_domains | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.sso_provider_domains | {provider_id} | public.sso_identity_providers | {id} | CASCADE | NO ACTION |
| public.subscriptions | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.subscriptions | {user_id} | auth.users | {id} | CASCADE | NO ACTION |
| public.sync_logs | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.tasks | {assigned_to} | public.employees | {id} | NO ACTION | NO ACTION |
| public.tasks | {project_id} | public.projects | {id} | CASCADE | NO ACTION |
| public.team_members | {team_id} | public.teams | {id} | CASCADE | NO ACTION |
| public.teams | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.teams | {created_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.teams | {leader_id} | auth.users | {id} | NO ACTION | NO ACTION |
| public.teams | {parent_team_id} | public.teams | {id} | NO ACTION | NO ACTION |
| public.threat_intel_settings | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.time_entries | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.time_entries | {project_id} | public.projects | {id} | NO ACTION | NO ACTION |
| public.time_entries | {task_id} | public.tasks | {id} | NO ACTION | NO ACTION |
| public.timesheets | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.user_companies | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.user_known_devices | {user_id} | auth.users | {id} | CASCADE | NO ACTION |
| public.user_risk_scores | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.user_risk_scores | {employee_id} | public.employees | {id} | CASCADE | NO ACTION |
| public.user_roles | {user_id} | auth.users | {id} | CASCADE | NO ACTION |
| public.user_sessions | {user_id} | auth.users | {id} | CASCADE | NO ACTION |
| public.violation_actions | {user_id} | auth.users | {id} | NO ACTION | NO ACTION |
| public.violation_actions | {violation_id} | public.security_violations | {id} | CASCADE | NO ACTION |
| public.violation_comments | {user_id} | auth.users | {id} | NO ACTION | NO ACTION |
| public.violation_comments | {violation_id} | public.security_violations | {id} | CASCADE | NO ACTION |
| public.violation_disputes | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.violation_disputes | {resolved_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.violation_disputes | {submitted_by} | auth.users | {id} | SET NULL | NO ACTION |
| public.violation_disputes | {violation_id} | public.security_violations | {id} | CASCADE | NO ACTION |
| public.violation_rules | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.violation_rules | {created_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.webauthn_challenges | {user_id} | auth.users | {id} | CASCADE | NO ACTION |
| public.webauthn_credentials | {user_id} | auth.users | {id} | CASCADE | NO ACTION |
| public.webhook_logs | {webhook_id} | public.webhooks | {id} | CASCADE | NO ACTION |
| public.webhooks | {company_id} | public.companies | {id} | CASCADE | NO ACTION |
| public.webhooks | {created_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.whatsapp_message_logs | {violation_id} | public.security_violations | {id} | SET NULL | NO ACTION |
| public.whatsapp_notification_settings | {created_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.whitelisted_ips | {created_by} | auth.users | {id} | NO ACTION | NO ACTION |
| public.work_schedules | {company_id} | public.companies | {id} | CASCADE | NO ACTION |


_Diagrama omitido: mais de 120 tabelas._
