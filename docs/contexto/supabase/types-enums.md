# Tipos customizados (enums, domains, composites)

> ⚠️ Seção `types` não pôde ser atualizada nesta coleta (ver errors.md); mostrando a versão anterior.

| tipo | kind | valores / definição | usado em |
|---|---|---|---|
| public.app_role | enum | {admin,user,Admin,Analyst,Manager,User} | public.sso_group_role_mappings.app_role, public.user_roles.role |
| public.siem_connector_type | enum | {splunk_hec,microsoft_sentinel,syslog_cef,generic_webhook} | public.siem_connectors.connector_type |
| public.siem_event_type | enum | {security_violation,dlp_incident,ueba_anomaly,auth_event,policy_change} | public.siem_delivery_log.event_type, public.siem_event_outbox.event_type |
| public.siem_outbox_status | enum | {pending,sent,failed,dead_letter} | public.siem_event_outbox.status |
| public.user_role_type | enum | {viewer,supervisor,manager,admin,super_admin} |  |
| public.violation_rule_type | enum | {blocked_site,blocked_keyword,blocked_app,blocked_file_extension,work_hours} | public.violation_rules.rule_type |
