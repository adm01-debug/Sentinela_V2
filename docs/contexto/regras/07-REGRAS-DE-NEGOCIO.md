# 07 · REGRAS DE NEGÓCIO

> Gerado automaticamente por AI Context Sync v1.3.2 · commit `2a9d4d613c` · branch `main` · 2027-01-02 17:17 UTC
> Não edite à mão — regras humanas vão em `manual/`.

## A. Regras escritas por humanos (`manual/` — prioridade máxima, nunca sobrescrito)

_Nenhum arquivo em `manual/`. Copie `manual/TEMPLATE-regras-de-negocio.md` para `manual/regras.md` e preencha._

## B. Quem pode ver/alterar o quê (RLS — conforme migrations do repo; schema real em `06`)

| Tabela | Política | Comando | Roles | Modo | USING | WITH CHECK |
|---|---|---|---|---|---|---|
| `profiles` | Users can view own profile | SELECT | public | permissive | `auth.uid() = id` |  |
| `profiles` | Users can update own profile | UPDATE | public | permissive | `auth.uid() = id` |  |
| `user_roles` | Users can view own roles | SELECT | public | permissive | `auth.uid() = user_id` |  |
| `user_roles` | Admins can view all roles | SELECT | public | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `user_roles` | Admins can manage roles | ALL | public | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `security_policies` | Admins can view policies | SELECT | public | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `application_rules` | Admins can view app rules | SELECT | public | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `application_rules` | Admins can update app rules | UPDATE | public | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `application_rules` | Admins can delete app rules | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `security_violations` | Admins can view violations | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `security_violations` | Admins can insert violations | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `security_violations` | Admins can update violations | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `security_violations` | Admins can delete violations | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `settings_audit_log` | Admins can view audit log | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `keystroke_logs` | Admins can view keystroke logs | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `keystroke_logs` | Admins can insert keystroke logs | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `productivity_logs` | Admins can view productivity logs | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `productivity_logs` | Admins can insert productivity logs | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `screen_captures` | Admins can view screen captures | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `screen_captures` | Admins can insert screen captures | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `screen_captures` | Admins can delete screen captures | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `monitoring_settings` | Admins can view monitoring settings | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `monitoring_settings` | Admins can update monitoring settings | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `agent_keys` | Admins can view agent keys | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `agent_keys` | Admins can update agent keys | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `agent_keys` | Admins can delete agent keys | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `storage.objects` | Admins can view violation screenshots | SELECT | public | permissive | `bucket_id = 'violation-screenshots' AND has_role(auth.uid(), 'admin'::app_role)` |  |
| `violation_rules` | Admins can view violation rules | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `violation_rules` | Admins can insert violation rules | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `violation_rules` | Admins can update violation rules | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `violation_rules` | Admins can delete violation rules | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `click_logs` | Admins can view click logs | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `click_logs` | Admins can insert click logs | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `keystroke_details` | Admins can view keystroke details | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `keystroke_details` | Admins can insert keystroke details | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `internet_access_settings` | Admins can view internet settings | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `internet_access_settings` | Admins can manage internet settings | ALL | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `ai_analysis_reports` | Admins can view AI reports | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `ai_analysis_reports` | Admins can delete AI reports | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `policy_exemptions` | Admins can view exemptions | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `policy_exemptions` | Admins can insert exemptions | INSERT | authenticated | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `policy_exemptions` | Admins can update exemptions | UPDATE | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `policy_exemptions` | Admins can delete exemptions | DELETE | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `session_recordings` | Admins can view session recordings | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `session_recordings` | Admins can insert session recordings | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `session_recordings` | Admins can delete session recordings | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `screen_captures` | Admins can update screen captures | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `teams` | Admins can view teams | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `teams` | Admins can insert teams | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `teams` | Admins can update teams | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `teams` | Admins can delete teams | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `team_members` | Admins can view team members | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `team_members` | Admins can insert team members | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `team_members` | Admins can update team members | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `team_members` | Admins can delete team members | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `employees` | Admins can view employees | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `employees` | Admins can update employees | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `employees` | Admins can delete employees | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `employee_devices` | Admins can view employee devices | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `employee_devices` | Admins can insert employee devices | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `employee_devices` | Admins can update employee devices | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `employee_devices` | Admins can delete employee devices | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `work_schedules` | Admins can view work schedules | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `work_schedules` | Admins can insert work schedules | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `work_schedules` | Admins can update work schedules | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `work_schedules` | Admins can delete work schedules | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `employee_schedules` | Admins can view employee schedules | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `employee_schedules` | Admins can insert employee schedules | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `employee_schedules` | Admins can update employee schedules | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `employee_schedules` | Admins can delete employee schedules | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `overtime_requests` | Admins can view overtime requests | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `overtime_requests` | Admins can insert overtime requests | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `overtime_requests` | Admins can update overtime requests | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `overtime_requests` | Admins can delete overtime requests | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `station_block_logs` | Admins can view station block logs | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `station_block_logs` | Admins can insert station block logs | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `scheduled_report_settings` | Admins can view scheduled report settings | SELECT | public | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `scheduled_report_settings` | Admins can manage scheduled report settings | ALL | public | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `mobile_devices` | Admins can view mobile devices | SELECT | public | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `mobile_devices` | Admins can manage mobile devices | ALL | public | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `mobile_activity_logs` | Admins can view mobile activity logs | SELECT | public | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `alert_notification_settings` | Admins can view alert settings | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `alert_notification_settings` | Admins can update alert settings | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `alert_notification_settings` | Admins can delete alert settings | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `policy_exemptions` | Users can check own exemption | SELECT | public | permissive | `employee_name = (auth.jwt() ->> 'email')::text` |  |
| `rate_limit_logs` | Service role only | ALL | public | permissive | `false` |  |
| `rate_limit_logs` | Admins can view rate limit logs | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `blocked_ips` | Admins can view blocked IPs | SELECT | public | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `blocked_ips` | Admins can update blocked IPs | UPDATE | public | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `blocked_ips` | Admins can delete blocked IPs | DELETE | public | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `webhooks` | Admins can view webhooks | SELECT | public | permissive | `EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')` |  |
| `webhooks` | Admins can create webhooks | INSERT | public | permissive |  | `EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')` |
| `webhooks` | Admins can update webhooks | UPDATE | public | permissive | `EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')` |  |
| `webhooks` | Admins can delete webhooks | DELETE | public | permissive | `EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')` |  |
| `webhook_logs` | Admins can view webhook logs | SELECT | public | permissive | `EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')` |  |
| `webhook_logs` | Admins can create webhook logs | INSERT | public | permissive |  | `EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')` |
| `role_permissions` | Users can view role permissions | SELECT | authenticated | permissive | `true` |  |
| `role_permissions` | Only super_admin can modify permissions | ALL | authenticated | permissive | `EXISTS ( SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'super_admin' )` |  |
| `audit_logs` | Only admins can view audit logs | SELECT | authenticated | permissive | `EXISTS ( SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin') )` |  |
| `saved_filters` | Users can view own and shared filters | SELECT | authenticated | permissive | `user_id = auth.uid() OR is_shared = true` |  |
| `saved_filters` | Users can create own filters | INSERT | authenticated | permissive |  | `user_id = auth.uid()` |
| `saved_filters` | Users can update own filters | UPDATE | authenticated | permissive | `user_id = auth.uid()` |  |
| `saved_filters` | Users can delete own filters | DELETE | authenticated | permissive | `user_id = auth.uid()` |  |
| `badges` | Anyone can view badges | SELECT | authenticated | permissive | `true` |  |
| `violation_comments` | Users can create comments | INSERT | authenticated | permissive |  | `user_id = auth.uid()` |
| `violation_comments` | Users can edit own comments | UPDATE | authenticated | permissive | `user_id = auth.uid()` |  |
| `violation_comments` | Users can delete own comments | DELETE | authenticated | permissive | `user_id = auth.uid()` |  |
| `violation_actions` | Users can create actions | INSERT | authenticated | permissive |  | `user_id = auth.uid()` |
| `geofence_violations` | Admins can view geofence violations | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `geofence_violations` | Admins can insert geofence violations | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `mobile_activity_logs` | Admins can insert mobile activity logs | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `storage.objects` | Admins can view acknowledgment photos | SELECT | public | permissive | `bucket_id = 'acknowledgment-photos' AND has_role(auth.uid(), 'admin'::app_role)` |  |
| `badges` | Admins can manage badges | ALL | public | permissive | `has_role(auth.uid(), 'admin')` |  |
| `badges` | Authenticated users can view badges | SELECT | public | permissive | `true` |  |
| `employee_points` | Admins can manage employee points | ALL | public | permissive | `has_role(auth.uid(), 'admin')` |  |
| `employee_points` | Admins can view employee points | SELECT | public | permissive | `has_role(auth.uid(), 'admin')` |  |
| `employee_badges` | Admins can manage employee badges | ALL | public | permissive | `has_role(auth.uid(), 'admin')` |  |
| `employee_badges` | Admins can view employee badges | SELECT | public | permissive | `has_role(auth.uid(), 'admin')` |  |
| `points_history` | Admins can view points history | SELECT | public | permissive | `has_role(auth.uid(), 'admin')` |  |
| `points_history` | Admins can insert points history | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin')` |
| `companies` | Users can view their companies | SELECT | public | permissive | `EXISTS ( SELECT 1 FROM public.user_companies WHERE user_companies.company_id = companies.id AND user_companies.user_id = auth.uid() )` |  |
| `companies` | Company owners can update | UPDATE | public | permissive | `EXISTS ( SELECT 1 FROM public.user_companies WHERE user_companies.company_id = companies.id AND user_companies.user_id = auth.uid() AND user_companies.role = 'owner' )` |  |
| `user_companies` | Users can view their company memberships | SELECT | public | permissive | `user_id = auth.uid()` |  |
| `user_companies` | Company owners can manage memberships | ALL | public | permissive | `EXISTS ( SELECT 1 FROM public.user_companies uc WHERE uc.company_id = user_companies.company_id AND uc.user_id = auth.uid() AND uc.role = 'owner' )` |  |
| `keystroke_logs_partitioned` | Admins can view keystroke logs partitioned | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `keystroke_logs_partitioned` | Admins can insert keystroke logs partitioned | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `click_logs_partitioned` | Admins can view click logs partitioned | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `click_logs_partitioned` | Admins can insert click logs partitioned | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `productivity_logs_partitioned` | Admins can view productivity logs partitioned | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `productivity_logs_partitioned` | Admins can insert productivity logs partitioned | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `mobile_activity_logs_partitioned` | Admins can view mobile activity logs partitioned | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `mobile_activity_logs_partitioned` | Admins can insert mobile activity logs partitioned | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `companies` | Admins can insert companies | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin'::app_role)` |
| `companies` | Admins can delete companies | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `devices` | Admins can view devices | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `devices` | Admins can update devices | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `devices` | Admins can delete devices | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `user_known_devices` | Users can view their own devices | SELECT | public | permissive | `auth.uid() = user_id` |  |
| `user_known_devices` | Users can insert their own devices | INSERT | public | permissive |  | `auth.uid() = user_id` |
| `user_known_devices` | Users can update their own devices | UPDATE | public | permissive | `auth.uid() = user_id` |  |
| `user_known_devices` | Users can delete their own devices | DELETE | public | permissive | `auth.uid() = user_id` |  |
| `login_security_events` | Users can view their own login events | SELECT | public | permissive | `auth.uid() = user_id` |  |
| `webauthn_credentials` | Users can view their own WebAuthn credentials | SELECT | public | permissive | `auth.uid() = user_id` |  |
| `webauthn_credentials` | Users can register their own WebAuthn credentials | INSERT | public | permissive |  | `auth.uid() = user_id` |
| `webauthn_credentials` | Users can update their own WebAuthn credentials | UPDATE | public | permissive | `auth.uid() = user_id` |  |
| `webauthn_credentials` | Users can delete their own WebAuthn credentials | DELETE | public | permissive | `auth.uid() = user_id` |  |
| `permissions` | Authenticated users can view permissions | SELECT | authenticated | permissive | `true` |  |
| `permissions` | Admins can manage permissions | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin')` |  |
| `roles` | Authenticated users can view roles | SELECT | authenticated | permissive | `true` |  |
| `roles` | Admins can manage roles | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin')` |  |
| `role_permissions` | Authenticated users can view role_permissions | SELECT | authenticated | permissive | `true` |  |
| `role_permissions` | Admins can manage role_permissions | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin')` |  |
| `whitelisted_ips` | Admins can view whitelisted IPs | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin')` |  |
| `whitelisted_ips` | Admins can insert whitelisted IPs | INSERT | authenticated | permissive |  | `has_role(auth.uid(), 'admin')` |
| `whitelisted_ips` | Admins can update whitelisted IPs | UPDATE | authenticated | permissive | `has_role(auth.uid(), 'admin')` |  |
| `whitelisted_ips` | Admins can delete whitelisted IPs | DELETE | authenticated | permissive | `has_role(auth.uid(), 'admin')` |  |
| `password_reset_requests` | Admins can view password reset requests | SELECT | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `password_reset_requests` | Admins can update password reset requests | UPDATE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `password_reset_requests` | Admins can delete password reset requests | DELETE | public | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `saved_filters` | Users can manage own filters | ALL | public | permissive | `auth.uid() = user_id` | `auth.uid() = user_id` |
| `click_logs_partitioned_2026_04` | Admin access click_logs_2026_04 | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `click_logs_partitioned_2026_05` | Admin access click_logs_2026_05 | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `keystroke_logs_partitioned_2026_04` | Admin access keystroke_logs_2026_04 | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `keystroke_logs_partitioned_2026_05` | Admin access keystroke_logs_2026_05 | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `mobile_activity_logs_partitioned_2026_04` | Admin access mobile_activity_2026_04 | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `mobile_activity_logs_partitioned_2026_05` | Admin access mobile_activity_2026_05 | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `productivity_logs_partitioned_2026_04` | Admin access productivity_2026_04 | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `productivity_logs_partitioned_2026_05` | Admin access productivity_2026_05 | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `geofences` | Admin can manage geofences | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `employee_geofences` | Admin can manage employee_geofences | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `message_templates` | Admin can update message templates | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `whatsapp_notification_settings` | Admin can insert whatsapp settings | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin')` |
| `whatsapp_notification_settings` | Admin can update whatsapp settings | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `whatsapp_message_logs` | Admin can insert whatsapp logs | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin')` |
| `employees` | Users can view own company employees | SELECT | authenticated | permissive | `company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role)` |  |
| `devices` | Users can view own company devices | SELECT | authenticated | permissive | `company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role)` |  |
| `teams` | Users can view own company teams | SELECT | authenticated | permissive | `company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role)` |  |
| `geofences` | Users can view own company geofences | SELECT | authenticated | permissive | `company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role)` |  |
| `security_violations` | Users can view own company violations | SELECT | authenticated | permissive | `company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role)` |  |
| `violation_rules` | Users can view own company violation rules | SELECT | authenticated | permissive | `company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role)` |  |
| `work_schedules` | Users can view own company schedules | SELECT | authenticated | permissive | `company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role)` |  |
| `agent_keys` | Users can view own company agent keys | SELECT | authenticated | permissive | `company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role)` |  |
| `agent_keys` | Admins can insert agent keys | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin'::app_role)` |
| `employees` | Admins can insert employees | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin'::app_role)` |
| `devices` | Admins can insert devices | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin'::app_role)` |
| `geo_blocks` | Admins can insert geo blocks | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin'::app_role)` |
| `blocked_ips` | Admins can insert blocked IPs | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin'::app_role)` |
| `application_rules` | Admins can insert app rules | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin'::app_role)` |
| `alert_notification_settings` | Admins can insert alert settings | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin'::app_role)` |
| `monitoring_settings` | Admins can insert monitoring settings | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin'::app_role)` |
| `message_templates` | Admin can insert message templates | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin'::app_role)` |
| `ai_analysis_reports` | Admins can insert AI reports | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin'::app_role)` |
| `dashboard_layouts` | Users can manage their own layouts | ALL | authenticated | permissive | `user_id = auth.uid()` | `user_id = auth.uid()` |
| `projects` | Admins can insert projects | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin')` |
| `projects` | Admins can update projects | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `projects` | Admins can delete projects | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `tasks` | Admins can insert tasks | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin')` |
| `tasks` | Admins can update tasks | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `tasks` | Admins can delete tasks | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `time_entries` | Admins can insert time_entries | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin')` |
| `time_entries` | Admins can update time_entries | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `time_entries` | Admins can delete time_entries | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `employee_status` | Admins can insert employee_status | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin')` |
| `employee_status` | Admins can update employee_status | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `employee_status` | Admins can delete employee_status | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `timesheets` | Admins can insert timesheets | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin')` |
| `timesheets` | Admins can update timesheets | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `timesheets` | Admins can delete timesheets | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `attendance_records` | Admins can insert attendance | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin')` |
| `attendance_records` | Admins can update attendance | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `attendance_records` | Admins can delete attendance | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `query_telemetry` | Admins can delete telemetry | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `error_reports` | Admins can view error reports | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `dlp_classifiers` | Authenticated can view classifiers | SELECT | authenticated | permissive | `true` |  |
| `dlp_classifiers` | Admins can manage classifiers | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `dlp_policies` | Admins view company policies | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id)` |  |
| `dlp_policies` | Admins manage company policies | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id)` | `public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id)` |
| `dlp_fingerprints` | Admins view company fingerprints | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id)` |  |
| `dlp_fingerprints` | Admins manage company fingerprints | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id)` | `public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id)` |
| `dlp_incidents` | Admins view company incidents | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id)` |  |
| `dlp_incidents` | Admins update company incidents | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id)` | `public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id)` |
| `behavioral_baselines` | Admins manage all baselines | ALL | public | permissive | `has_role(auth.uid(), 'admin')` | `has_role(auth.uid(), 'admin')` |
| `behavioral_baselines` | Users view baselines in their company | SELECT | public | permissive | `company_id IS NULL OR user_in_company(auth.uid(), company_id)` |  |
| `user_risk_scores` | Admins manage all risk scores | ALL | public | permissive | `has_role(auth.uid(), 'admin')` | `has_role(auth.uid(), 'admin')` |
| `user_risk_scores` | Users view risk scores in their company | SELECT | public | permissive | `company_id IS NULL OR user_in_company(auth.uid(), company_id)` |  |
| `risk_score_factors` | Anyone authenticated can view risk factors | SELECT | authenticated | permissive | `true` |  |
| `risk_score_factors` | Admins manage risk factors | ALL | public | permissive | `has_role(auth.uid(), 'admin')` | `has_role(auth.uid(), 'admin')` |
| `mitre_techniques` | Anyone authenticated can view MITRE techniques | SELECT | authenticated | permissive | `true` |  |
| `mitre_techniques` | Admins manage MITRE techniques | ALL | public | permissive | `has_role(auth.uid(), 'admin')` | `has_role(auth.uid(), 'admin')` |
| `incident_mitre_mapping` | Admins manage incident MITRE mappings | ALL | public | permissive | `has_role(auth.uid(), 'admin')` | `has_role(auth.uid(), 'admin')` |
| `incident_mitre_mapping` | Users view incident MITRE mappings in their company | SELECT | public | permissive | `company_id IS NULL OR user_in_company(auth.uid(), company_id)` |  |
| `siem_connectors` | Admins manage SIEM connectors in their company | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin') AND (company_id IS NULL OR public.user_in_company(auth.uid(), company_id))` | `public.has_role(auth.uid(), 'admin') AND (company_id IS NULL OR public.user_in_company(auth.uid(), company_id))` |
| `siem_event_outbox` | Admins view outbox in their company | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin') AND (company_id IS NULL OR public.user_in_company(auth.uid(), company_id))` |  |
| `siem_delivery_log` | Admins view delivery log in their company | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin') AND (company_id IS NULL OR public.user_in_company(auth.uid(), company_id))` |  |
| `edge_function_logs` | Admins can view their company logs | SELECT | public | permissive | `company_id IN ( SELECT company_id FROM public.user_companies WHERE user_id = auth.uid() ) OR EXISTS ( SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin' )` |  |
| `login_security_events` | Service role can insert login events | INSERT | service_role | permissive |  | `true` |
| `webauthn_challenges` | Service role can manage challenges | ALL | service_role | permissive | `true` | `true` |
| `error_reports` | Authenticated users can insert error reports | INSERT | authenticated | permissive |  | `auth.uid() IS NOT NULL` |
| `query_telemetry` | Authenticated users can insert telemetry | INSERT | authenticated | permissive |  | `auth.uid() IS NOT NULL` |
| `password_reset_requests` | Anyone can request password reset | INSERT | anon, authenticated | permissive |  | `user_email IS NOT NULL AND length(user_email) BETWEEN 3 AND 320 AND user_email LIKE '%_@_%'` |
| `attendance_records` | View attendance in own company | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role) OR EXISTS ( SELECT 1 FROM public.employees e WHERE e.id = attendance_records.employee_id AND e.company_id = get_user_company_id(auth.uid()) )` |  |
| `time_entries` | View time_entries in own company | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role) OR EXISTS ( SELECT 1 FROM public.employees e WHERE e.id = time_entries.employee_id AND e.company_id = get_user_company_id(auth.uid()) )` |  |
| `timesheets` | View timesheets in own company | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role) OR EXISTS ( SELECT 1 FROM public.employees e WHERE e.id = timesheets.employee_id AND e.company_id = get_user_company_id(auth.uid()) )` |  |
| `employee_status` | View employee_status in own company | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role) OR EXISTS ( SELECT 1 FROM public.employees e WHERE e.id = employee_status.employee_id AND e.company_id = get_user_company_id(auth.uid()) )` |  |
| `employee_geofences` | View employee_geofences in own company | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role) OR EXISTS ( SELECT 1 FROM public.employees e WHERE e.id = employee_geofences.employee_id AND e.company_id = get_user_company_id(auth.uid()) )` |  |
| `tasks` | View tasks in own company | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role) OR EXISTS ( SELECT 1 FROM public.projects p WHERE p.id = tasks.project_id AND p.company_id = get_user_company_id(auth.uid()) )` |  |
| `projects` | View projects in own company | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role) OR company_id = get_user_company_id(auth.uid())` |  |
| `whatsapp_message_logs` | Admins can view whatsapp logs | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `whatsapp_notification_settings` | Admins can view whatsapp settings | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `message_templates` | Admins can view message templates | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `query_telemetry` | Admins can read telemetry | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `storage.objects` | service_role uploads violation screenshots | INSERT | service_role | permissive |  | `bucket_id = 'violation-screenshots'` |
| `storage.objects` | service_role deletes violation screenshots | DELETE | service_role | permissive | `bucket_id = 'violation-screenshots'` |  |
| `message_templates` | Only admins can delete message templates | DELETE | authenticated | permissive | `is_default = false AND public.has_role(auth.uid(), 'admin'::app_role)` |  |
| `storage.objects` | Users can upload own acknowledgment photos | INSERT | authenticated | permissive |  | `bucket_id = 'acknowledgment-photos' AND (storage.foldername(name))[1] = auth.uid()::text` |
| `storage.objects` | Users can read own acknowledgment photos | SELECT | authenticated | permissive | `bucket_id = 'acknowledgment-photos' AND ( (storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(), 'admin'::app_role) )` |  |
| `app_categories` | Users read own company app_categories | SELECT | authenticated | permissive | `public.user_in_company(auth.uid(), company_id)` |  |
| `app_categories` | Users insert own company app_categories | INSERT | authenticated | permissive |  | `public.user_in_company(auth.uid(), company_id)` |
| `app_categories` | Users update own company app_categories | UPDATE | authenticated | permissive | `public.user_in_company(auth.uid(), company_id)` | `public.user_in_company(auth.uid(), company_id)` |
| `app_categories` | Admins delete app_categories | DELETE | authenticated | permissive | `public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin')` |  |
| `saved_filters` | Users manage own saved filters | ALL | authenticated | permissive | `auth.uid() = user_id` | `auth.uid() = user_id` |
| `live_view_sessions` | Admins view sessions in their company | SELECT | authenticated | permissive | `public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin')` |  |
| `live_view_sessions` | Admins create sessions in their company | INSERT | authenticated | permissive |  | `requested_by = auth.uid() AND public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin')` |
| `live_view_sessions` | Requester or admin updates session | UPDATE | authenticated | permissive | `requested_by = auth.uid() OR public.has_role(auth.uid(), 'admin')` | `requested_by = auth.uid() OR public.has_role(auth.uid(), 'admin')` |
| `live_view_audit` | Admins view audit in their company | SELECT | authenticated | permissive | `public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin')` |  |
| `live_view_audit` | Authenticated in company insert audit | INSERT | authenticated | permissive |  | `public.user_in_company(auth.uid(), company_id)` |
| `violation_disputes` | Company members can view disputes | SELECT | authenticated | permissive | `public.user_in_company(auth.uid(), company_id)` |  |
| `violation_disputes` | Company members can create disputes | INSERT | authenticated | permissive |  | `public.user_in_company(auth.uid(), company_id)` |
| `violation_disputes` | Admins can update disputes | UPDATE | authenticated | permissive | `public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin')` |  |
| `slack_integrations` | Admins manage slack integrations | ALL | public | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `slack_notification_dlq` | Admins can view DLQ | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `slack_notification_dlq` | Admins can update DLQ (replay) | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `slack_notification_dlq` | Admins can delete DLQ | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `slack_delivery_events` | Admins view slack delivery events | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin') OR (company_id IS NOT NULL AND public.user_in_company(auth.uid(), company_id))` |  |
| `slack_delivery_events` | Service role inserts slack delivery events | INSERT | service_role | permissive |  | `true` |
| `recording_sessions` | recording_sessions_select_company | SELECT | authenticated | permissive | `company_id IS NULL OR public.user_in_company(auth.uid(), company_id)` |  |
| `recording_sessions` | recording_sessions_admin_write | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `recording_chunks` | recording_chunks_select_company | SELECT | authenticated | permissive | `company_id IS NULL OR public.user_in_company(auth.uid(), company_id)` |  |
| `recording_chunks` | recording_chunks_admin_write | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `data_retention_policies` | retention_select_company | SELECT | authenticated | permissive | `company_id IS NULL OR public.user_in_company(auth.uid(), company_id)` |  |
| `storage.objects` | session_recordings_read_authenticated | SELECT | authenticated | permissive | `bucket_id = 'session-recordings'` |  |
| `storage.objects` | session_recordings_admin_insert | INSERT | authenticated | permissive |  | `bucket_id = 'session-recordings' AND public.has_role(auth.uid(), 'admin')` |
| `storage.objects` | session_recordings_admin_update | UPDATE | authenticated | permissive | `bucket_id = 'session-recordings' AND public.has_role(auth.uid(), 'admin')` | `bucket_id = 'session-recordings' AND public.has_role(auth.uid(), 'admin')` |
| `storage.objects` | session_recordings_admin_delete | DELETE | authenticated | permissive | `bucket_id = 'session-recordings' AND public.has_role(auth.uid(), 'admin')` |  |
| `file_transfers` | Company members can view file transfers | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin') OR (company_id IS NOT NULL AND public.user_in_company(auth.uid(), company_id))` |  |
| `file_transfers` | Admins can update file transfers | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `file_transfers` | Admins can delete file transfers | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `entity_versions` | Authenticated users can view versions | SELECT | public | permissive | `auth.role() = 'authenticated'` |  |
| `whatsapp_config` | Admins can view whatsapp config | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `whatsapp_config` | Admins can insert whatsapp config | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin')` |
| `whatsapp_config` | Admins can update whatsapp config | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `whatsapp_message_logs` | Admins can insert whatsapp logs | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin')` |
| `entity_versions` | Users can create versions | INSERT | authenticated | permissive |  | `auth.uid() = changed_by` |
| `internet_access_rules` | Admins can view internet access rules | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `internet_access_rules` | Admins can manage internet access rules | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `push_subscriptions` | Users can view own push subscriptions | SELECT | authenticated | permissive | `user_id = auth.uid()` |  |
| `push_subscriptions` | Users can insert own push subscriptions | INSERT | authenticated | permissive |  | `user_id = auth.uid() OR user_id IS NULL` |
| `push_subscriptions` | Users can update own push subscriptions | UPDATE | authenticated | permissive | `user_id = auth.uid()` | `user_id = auth.uid()` |
| `push_subscriptions` | Users can delete own push subscriptions | DELETE | authenticated | permissive | `user_id = auth.uid()` |  |
| `reports` | Admins can manage reports | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| … +154 linhas — lista completa em `context.json` | | | | | | |

## C. Restrições de dados (obrigatório / único / default / CHECK / FK / calculada)

| Tabela | Coluna | Regra |
|---|---|---|
| `security_policies` | `id` | PK; default gen_random_uuid() |
| `security_policies` | `name` | obrigatório |
| `security_policies` | `description` | obrigatório |
| `security_policies` | `enabled` | default false |
| `security_policies` | `category` | obrigatório; CHECK category IN ('device', 'screen', 'network') |
| `security_policies` | `created_at` | default now() |
| `security_policies` | `updated_at` | default now() |
| `security_policies` | `company_id` | FK → companies.id ON DELETE CASCADE |
| `security_violations` | `id` | PK; default gen_random_uuid() |
| `security_violations` | `employee_name` | obrigatório |
| `security_violations` | `policy_name` | obrigatório |
| `security_violations` | `violation_type` | obrigatório |
| `security_violations` | `severity` | default 'medium' |
| `security_violations` | `read` | default false |
| `security_violations` | `created_at` | default now() |
| `security_violations` | `company_id` | FK → companies.id ON DELETE CASCADE |
| `security_violations` | `status` | default 'open'; CHECK status IN ('open','investigating','resolved','dismissed') |
| `security_violations` | `dispute_status` | CHECK dispute_status IS NULL OR dispute_status IN ('pending','under_review','approved','rejected','withdrawn') |
| `settings_audit_log` | `id` | PK; default gen_random_uuid() |
| `settings_audit_log` | `user_id` | obrigatório |
| `settings_audit_log` | `user_email` | obrigatório |
| `settings_audit_log` | `action` | obrigatório |
| `settings_audit_log` | `entity_type` | obrigatório |
| `settings_audit_log` | `entity_id` | obrigatório |
| `settings_audit_log` | `entity_name` | obrigatório |
| `settings_audit_log` | `created_at` | default now() |
| `keystroke_logs` | `id` | PK; default gen_random_uuid() |
| `keystroke_logs` | `employee_name` | obrigatório |
| `keystroke_logs` | `keystrokes_count` | default 0 |
| `keystroke_logs` | `active_time_seconds` | default 0 |
| `keystroke_logs` | `idle_time_seconds` | default 0 |
| `keystroke_logs` | `recorded_at` | default now() |
| `keystroke_logs` | `created_at` | default now() |
| `agent_keys` | `id` | PK; default gen_random_uuid() |
| `agent_keys` | `key_name` | obrigatório |
| `agent_keys` | `agent_key` | único; default encode(gen_random_bytes(32) |
| `agent_keys` | `is_active` | default true |
| `agent_keys` | `created_at` | default now() |
| `agent_keys` | `created_by` | FK → users.id |
| `agent_keys` | `company_id` | FK → companies.id ON DELETE CASCADE |
| `click_logs` | `id` | PK; default gen_random_uuid() |
| `click_logs` | `employee_name` | obrigatório |
| `click_logs` | `click_type` | default 'left' |
| `click_logs` | `recorded_at` | default now() |
| `click_logs` | `created_at` | default now() |
| `policy_acknowledgments` | `policy_id` | FK → security_policies.id on delete set null |
| `policy_acknowledgments` | `user_id` | FK → users.id on delete cascade |
| `policy_acknowledgments` | `acknowledged_at` | obrigatório |
| `policy_acknowledgments` | `employee_name` | obrigatório |
| `policy_acknowledgments` | `id` | obrigatório |
| `policy_exemptions` | `id` | PK; default gen_random_uuid() |
| `policy_exemptions` | `employee_name` | obrigatório; único |
| `policy_exemptions` | `exempted_by` | FK → users.id |
| `policy_exemptions` | `created_at` | default now() |
| `session_recordings` | `id` | PK; default gen_random_uuid() |
| `session_recordings` | `employee_name` | obrigatório |
| `session_recordings` | `session_date` | default CURRENT_DATE |
| `session_recordings` | `screenshot_url` | obrigatório |
| `session_recordings` | `events` | default '[]'::jsonb |
| `session_recordings` | `recorded_at` | default now() |
| `session_recordings` | `created_at` | default now() |
| `screen_captures` | `id` | PK; default gen_random_uuid() |
| `screen_captures` | `employee_name` | obrigatório |
| `screen_captures` | `capture_url` | obrigatório |
| `screen_captures` | `captured_at` | default now() |
| `screen_captures` | `created_at` | default now() |
| `screen_captures` | `privacy_mode` | default 'off' |
| `screen_captures` | `dlp_unverified` | default true |
| `screen_captures` | `redacted` | obrigatório |
| `screen_captures` | `redaction_classifiers` | obrigatório |
| `screen_captures` | `redaction_regions` | obrigatório |
| `teams` | `id` | PK; default gen_random_uuid() |
| `teams` | `name` | obrigatório |
| `teams` | `leader_id` | FK → users.id |
| `teams` | `parent_team_id` | FK → teams.id |
| `teams` | `created_at` | default now() |
| `teams` | `updated_at` | default now() |
| `teams` | `created_by` | FK → users.id |
| `teams` | `company_id` | FK → companies.id ON DELETE CASCADE |
| `employees` | `id` | PK; default gen_random_uuid() |
| `employees` | `name` | obrigatório |
| `employees` | `team_id` | FK → teams.id ON DELETE SET NULL |
| `employees` | `status` | default 'active' |
| `employees` | `created_at` | default now() |
| `employees` | `updated_at` | default now() |
| `employees` | `created_by` | FK → users.id |
| `employees` | `company_id` | FK → companies.id ON DELETE CASCADE |
| `work_schedules` | `id` | PK; default gen_random_uuid() |
| `work_schedules` | `name` | obrigatório |
| `work_schedules` | `work_days` | default '{1 |
| `work_schedules` | `start_time` | default '08:00' |
| `work_schedules` | `end_time` | default '18:00' |
| `work_schedules` | `allow_overtime` | default false |
| `work_schedules` | `auto_block_enabled` | default true |
| `work_schedules` | `grace_period_minutes` | default 5 |
| `work_schedules` | `created_at` | default now() |
| `work_schedules` | `updated_at` | default now() |
| `work_schedules` | `company_id` | FK → companies.id ON DELETE CASCADE |
| `geofences` | `id` | PK; default gen_random_uuid() |
| `geofences` | `name` | obrigatório |
| `geofences` | `latitude` | obrigatório |
| `geofences` | `longitude` | obrigatório |
| `geofences` | `radius_meters` | default 100 |
| `geofences` | `is_active` | default true |
| `geofences` | `created_at` | default now() |
| `geofences` | `updated_at` | default now() |
| `geofences` | `created_by` | FK → users.id |
| `geofences` | `company_id` | FK → companies.id ON DELETE CASCADE |
| `geofences` | `type` | default 'circle'; CHECK type IN ('circle', 'polygon') |
| `alert_notification_settings` | `id` | PK; default gen_random_uuid() |
| `alert_notification_settings` | `setting_type` | default 'violation_alerts' |
| `alert_notification_settings` | `recipient_emails` | default '{}' |
| `alert_notification_settings` | `notify_critical` | default true |
| `alert_notification_settings` | `notify_high` | default true |
| `alert_notification_settings` | `notify_medium` | default false |
| `alert_notification_settings` | `notify_low` | default false |
| `alert_notification_settings` | `enabled` | default true |
| `alert_notification_settings` | `created_at` | default now() |
| `alert_notification_settings` | `updated_at` | default now() |
| `alert_notification_settings` | `created_by` | FK → users.id |
| `alert_notification_settings` | `(tabela)` | UNIQUE(setting_type) |
| `rate_limit_logs` | `id` | PK; default gen_random_uuid() |
| `rate_limit_logs` | `identifier` | obrigatório |
| `rate_limit_logs` | `identifier_type` | obrigatório |
| `rate_limit_logs` | `endpoint` | obrigatório |
| `rate_limit_logs` | `request_count` | default 1 |
| `rate_limit_logs` | `window_start` | default now() |
| `rate_limit_logs` | `created_at` | default now() |
| `blocked_ips` | `id` | PK; default gen_random_uuid() |
| `blocked_ips` | `ip_address` | obrigatório |
| `blocked_ips` | `blocked_by` | FK → users.id |
| `blocked_ips` | `blocked_at` | default now() |
| `blocked_ips` | `is_active` | default true |
| `blocked_ips` | `created_at` | default now() |
| `webhooks` | `id` | PK; default gen_random_uuid() |
| `webhooks` | `name` | obrigatório |
| `webhooks` | `url` | obrigatório |
| `webhooks` | `events` | default '{}' |
| `webhooks` | `headers` | default '{}' |
| `webhooks` | `is_active` | default true |
| `webhooks` | `retry_count` | default 3 |
| `webhooks` | `timeout_seconds` | default 30 |
| `webhooks` | `created_at` | default now() |
| `webhooks` | `updated_at` | default now() |
| `webhooks` | `created_by` | FK → users.id |
| `webhooks` | `company_id` | FK → companies.id ON DELETE CASCADE |
| `whatsapp_notification_settings` | `id` | PK; default gen_random_uuid() |
| `whatsapp_notification_settings` | `enabled` | default false |
| `whatsapp_notification_settings` | `recipient_numbers` | default '{}' |
| `whatsapp_notification_settings` | `notify_critical` | default true |
| `whatsapp_notification_settings` | `notify_high` | default true |
| `whatsapp_notification_settings` | `notify_medium` | default false |
| `whatsapp_notification_settings` | `notify_low` | default false |
| `whatsapp_notification_settings` | `created_by` | FK → users.id |
| `whatsapp_notification_settings` | `created_at` | default now() |
| `whatsapp_notification_settings` | `updated_at` | default now() |
| `message_templates` | `id` | PK; default gen_random_uuid() |
| `message_templates` | `name` | obrigatório |
| `message_templates` | `template_type` | default 'violation_alert' |
| `message_templates` | `channel` | default 'whatsapp' |
| `message_templates` | `body` | obrigatório |
| `message_templates` | `variables` | default '{}' |
| `message_templates` | `is_default` | default false |
| `message_templates` | `is_active` | default true |
| `message_templates` | `created_by` | FK → users.id |
| `message_templates` | `created_at` | default now() |
| `message_templates` | `updated_at` | default now() |
| `audit_logs` | `id` | PK; default gen_random_uuid() |
| `audit_logs` | `user_id` | FK → users.id |
| `audit_logs` | `action` | obrigatório |
| `audit_logs` | `entity_type` | obrigatório |
| `audit_logs` | `severity` | default 'info' |
| `audit_logs` | `created_at` | default now() |
| `saved_filters` | `id` | PK; default gen_random_uuid() |
| `saved_filters` | `user_id` | obrigatório; FK → users.id ON DELETE CASCADE |
| `saved_filters` | `entity_type` | obrigatório |
| `saved_filters` | `name` | obrigatório |
| `saved_filters` | `filters` | default '{}'::jsonb |
| `saved_filters` | `is_default` | default false |
| `saved_filters` | `created_at` | default now() |
| `saved_filters` | `updated_at` | default now() |
| `badges` | `id` | PK; default gen_random_uuid() |
| `badges` | `name` | obrigatório |
| `badges` | `category` | default 'achievement' |
| `badges` | `points_required` | default 0 |
| `badges` | `is_active` | default true |
| `badges` | `created_at` | default now() |
| `badges` | `updated_at` | default now() |
| `violation_comments` | `id` | PK; default gen_random_uuid() |
| `violation_comments` | `violation_id` | obrigatório; FK → security_violations.id ON DELETE CASCADE |
| `violation_comments` | `user_id` | obrigatório; FK → users.id |
| `violation_comments` | `content` | obrigatório |
| `violation_comments` | `comment_type` | default 'note' |
| `violation_comments` | `is_internal` | default false |
| `violation_comments` | `is_edited` | default false |
| `violation_comments` | `attachments` | default '[]' |
| `violation_comments` | `created_at` | default now() |
| `violation_comments` | `updated_at` | default now() |
| `companies` | `id` | PK; default gen_random_uuid() |
| `companies` | `name` | obrigatório |
| `companies` | `slug` | obrigatório; único |
| `companies` | `settings` | default '{}'::jsonb |
| `companies` | `created_at` | default now() |
| `companies` | `updated_at` | default now() |
| `companies` | `is_active` | default true |
| `companies` | `max_employees` | default 100 |
| `companies` | `plan` | default 'free' |
| `devices` | `id` | PK; default gen_random_uuid() |
| `devices` | `name` | obrigatório |
| `devices` | `device_type` | default 'desktop' |
| `devices` | `employee_id` | FK → employees.id ON DELETE SET NULL |
| `devices` | `company_id` | FK → companies.id ON DELETE CASCADE |
| `devices` | `is_active` | default true |
| `devices` | `first_seen` | default now() |
| `devices` | `created_at` | default now() |
| `devices` | `updated_at` | default now() |
| `user_known_devices` | `id` | PK; default gen_random_uuid() |
| `user_known_devices` | `user_id` | obrigatório; FK → users.id ON DELETE CASCADE |
| `user_known_devices` | `device_fingerprint` | obrigatório |
| `user_known_devices` | `first_seen_at` | default now() |
| `user_known_devices` | `last_seen_at` | default now() |
| `user_known_devices` | `is_trusted` | default false |
| `user_known_devices` | `created_at` | default now() |
| `webauthn_credentials` | `id` | PK; default gen_random_uuid() |
| `webauthn_credentials` | `user_id` | obrigatório; FK → users.id ON DELETE CASCADE |
| `webauthn_credentials` | `credential_id` | obrigatório; único |
| `webauthn_credentials` | `public_key` | obrigatório |
| `webauthn_credentials` | `counter` | default 0 |
| `webauthn_credentials` | `created_at` | default now() |
| `permissions` | `id` | PK; default gen_random_uuid() |
| `permissions` | `name` | obrigatório; único |
| `permissions` | `module` | obrigatório |
| `permissions` | `action` | obrigatório |
| `permissions` | `created_at` | default now() |
| `permissions` | `(tabela)` | UNIQUE(module, action) |
| `whitelisted_ips` | `id` | PK; default gen_random_uuid() |
| `whitelisted_ips` | `ip_address` | obrigatório |
| `whitelisted_ips` | `created_by` | FK → users.id |
| `whitelisted_ips` | `created_at` | default now() |
| `whitelisted_ips` | `is_active` | default true |
| `whitelisted_ips` | `bypass_rate_limit` | default true |
| `whitelisted_ips` | `bypass_auth` | default false |
| `whitelisted_ips` | `allowed_endpoints` | default ARRAY[]::TEXT[] |
| `whitelisted_ips` | `(tabela)` | UNIQUE(ip_address) |
| `password_reset_requests` | `id` | PK; default gen_random_uuid() |
| `password_reset_requests` | `user_email` | obrigatório |
| `password_reset_requests` | `status` | default 'pending'; CHECK status IN ('pending', 'approved', 'rejected') |
| `password_reset_requests` | `requested_at` | default now() |
| `password_reset_requests` | `created_at` | default now() |
| `activity_logs` | `id` | PK; default gen_random_uuid() |
| `activity_logs` | `entity_type` | obrigatório |
| `activity_logs` | `entity_id` | obrigatório |
| `activity_logs` | `activity_type` | obrigatório; CHECK activity_type IN ( 'create', 'update', 'delete', 'restore', 'archive', 'view', 'export', 'import', 'share', 'comment', 'assign', 'status_change', 'custom' ) |
| `activity_logs` | `description` | obrigatório |
| `activity_logs` | `user_id` | FK → users.id |
| `activity_logs` | `created_at` | default NOW() |
| `dashboard_layouts` | `id` | PK; default gen_random_uuid() |
| `dashboard_layouts` | `user_id` | obrigatório |
| `dashboard_layouts` | `widgets` | default '[]'::jsonb |
| `dashboard_layouts` | `created_at` | default now() |
| `dashboard_layouts` | `updated_at` | default now() |
| `projects` | `id` | PK; default gen_random_uuid() |
| `projects` | `company_id` | FK → companies.id |
| `projects` | `name` | obrigatório |
| `projects` | `color` | default '#3B82F6' |
| `projects` | `status` | default 'active' |
| `projects` | `created_at` | default now() |
| `projects` | `updated_at` | default now() |
| `query_telemetry` | `id` | PK; default gen_random_uuid() |
| `query_telemetry` | `operation` | default 'select' |
| `query_telemetry` | `duration_ms` | default 0 |
| `query_telemetry` | `severity` | default 'slow' |
| `query_telemetry` | `created_at` | default now() |
| `error_reports` | `id` | PK; default gen_random_uuid() |
| `error_reports` | `message` | obrigatório |
| `error_reports` | `severity` | default 'medium' |
| `error_reports` | `occurred_at` | default now() |
| `error_reports` | `created_at` | default now() |
| `dlp_classifiers` | `id` | PK; default gen_random_uuid() |
| `dlp_classifiers` | `code` | obrigatório; único |
| `dlp_classifiers` | `name` | obrigatório |
| `dlp_classifiers` | `category` | default 'pii' |
| `dlp_classifiers` | `pattern` | obrigatório |
| `dlp_classifiers` | `default_severity` | default 'medium'; CHECK default_severity IN ('low','medium','high','critical') |
| `dlp_classifiers` | `default_action` | default 'alert'; CHECK default_action IN ('alert','redact','block') |
| `dlp_classifiers` | `is_builtin` | default true |
| `dlp_classifiers` | `is_active` | default true |
| `dlp_classifiers` | `created_at` | default now() |
| `dlp_classifiers` | `updated_at` | default now() |
| `behavioral_baselines` | `id` | PK; default gen_random_uuid() |
| `behavioral_baselines` | `employee_id` | obrigatório; FK → employees.id ON DELETE CASCADE |
| `behavioral_baselines` | `company_id` | FK → companies.id ON DELETE CASCADE |
| `behavioral_baselines` | `feature_name` | obrigatório |
| `behavioral_baselines` | `mean` | default 0 |
| `behavioral_baselines` | `std_dev` | default 0 |
| `behavioral_baselines` | `min_value` | default 0 |
| `behavioral_baselines` | `max_value` | default 0 |
| `behavioral_baselines` | `sample_size` | default 0 |
| `behavioral_baselines` | `period_days` | default 30 |
| `behavioral_baselines` | `insufficient_data` | default false |
| … +1504 linhas — lista completa em `context.json` | | |

## D. Automações no banco (triggers e funções — regras que rodam sozinhas)

| Trigger | Quando | Tabela | Executa | Condição |
|---|---|---|---|---|
| on_auth_user_created | AFTER INSERT | `auth.users` | `handle_new_user` |  |
| update_profiles_updated_at | BEFORE UPDATE | `profiles` | `update_updated_at_column` |  |
| update_security_policies_updated_at | BEFORE UPDATE | `security_policies` | `update_updated_at_column` |  |
| update_application_rules_updated_at | BEFORE UPDATE | `application_rules` | `update_updated_at_column` |  |
| update_monitoring_settings_updated_at | BEFORE UPDATE | `monitoring_settings` | `update_updated_at_column` |  |
| update_violation_rules_updated_at | BEFORE UPDATE | `violation_rules` | `update_updated_at_column` |  |
| update_internet_access_settings_updated_at | BEFORE UPDATE | `internet_access_settings` | `update_updated_at_column` |  |
| update_teams_updated_at | BEFORE UPDATE | `teams` | `update_updated_at_column` |  |
| update_employees_updated_at | BEFORE UPDATE | `employees` | `update_updated_at_column` |  |
| update_work_schedules_updated_at | BEFORE UPDATE | `work_schedules` | `update_updated_at_column` |  |
| update_geofences_updated_at | BEFORE UPDATE | `geofences` | `update_updated_at_column` |  |
| update_scheduled_report_settings_updated_at | BEFORE UPDATE | `scheduled_report_settings` | `update_updated_at_column` |  |
| update_mobile_devices_updated_at | BEFORE UPDATE | `mobile_devices` | `update_updated_at_column` |  |
| update_webhooks_updated_at | BEFORE UPDATE | `webhooks` | `update_updated_at_column` |  |
| update_whatsapp_notification_settings_updated_at | BEFORE UPDATE | `whatsapp_notification_settings` | `update_updated_at_column` |  |
| update_message_templates_updated_at | BEFORE UPDATE | `message_templates` | `update_updated_at_column` |  |
| audit_employees | AFTER INSERT OR UPDATE OR DELETE | `employees` | `audit_trigger_func` |  |
| audit_teams | AFTER INSERT OR UPDATE OR DELETE | `teams` | `audit_trigger_func` |  |
| audit_violation_rules | AFTER INSERT OR UPDATE OR DELETE | `violation_rules` | `audit_trigger_func` |  |
| audit_work_schedules | AFTER INSERT OR UPDATE OR DELETE | `work_schedules` | `audit_trigger_func` |  |
| audit_geofences | AFTER INSERT OR UPDATE OR DELETE | `geofences` | `audit_trigger_func` |  |
| audit_webhooks | AFTER INSERT OR UPDATE OR DELETE | `webhooks` | `audit_trigger_func` |  |
| trigger_saved_filters_updated_at | BEFORE UPDATE | `saved_filters` | `update_saved_filters_updated_at` |  |
| trigger_single_default_filter | BEFORE INSERT OR UPDATE | `saved_filters` | `ensure_single_default_filter` |  |
| trigger_violation_comment_updated | BEFORE UPDATE | `violation_comments` | `update_violation_comment_updated_at` |  |
| update_badges_updated_at | BEFORE UPDATE | `badges` | `update_updated_at_column` |  |
| update_employee_points_updated_at | BEFORE UPDATE | `employee_points` | `update_updated_at_column` |  |
| update_companies_updated_at | BEFORE UPDATE | `companies` | `update_updated_at_column` |  |
| update_devices_updated_at | BEFORE UPDATE | `devices` | `update_updated_at_column` |  |
| update_roles_updated_at | BEFORE UPDATE | `roles` | `update_roles_updated_at` |  |
| saved_filters_updated_at | BEFORE UPDATE | `saved_filters` | `update_saved_filters_updated_at` |  |
| trg_dlp_classifiers_updated | BEFORE UPDATE | `dlp_classifiers` | `update_updated_at_column` |  |
| trg_dlp_policies_updated | BEFORE UPDATE | `dlp_policies` | `update_updated_at_column` |  |
| trg_behavioral_baselines_updated | BEFORE UPDATE | `behavioral_baselines` | `update_updated_at_column` |  |
| trg_risk_score_factors_updated | BEFORE UPDATE | `risk_score_factors` | `update_updated_at_column` |  |
| trg_siem_connectors_updated_at | BEFORE UPDATE | `siem_connectors` | `update_updated_at_column` |  |
| trg_siem_dispatch_security_violation | AFTER INSERT | `security_violations` | `enqueue_siem_event` |  |
| trg_siem_dispatch_dlp_incident | AFTER INSERT | `dlp_incidents` | `enqueue_siem_event` |  |
| trg_siem_dispatch_ueba | AFTER INSERT | `user_risk_scores` | `enqueue_siem_event` |  |
| trg_app_categories_updated_at | BEFORE UPDATE | `app_categories` | `update_updated_at_column` |  |
| update_saved_filters_updated_at | BEFORE UPDATE | `saved_filters` | `update_updated_at_column` |  |
| trg_lvs_updated | BEFORE UPDATE | `live_view_sessions` | `update_updated_at_column` |  |
| update_violation_disputes_updated_at | BEFORE UPDATE | `violation_disputes` | `update_updated_at_column` |  |
| trg_sync_violation_dispute_status | AFTER INSERT OR UPDATE OF STATUS | `violation_disputes` | `sync_violation_dispute_status` |  |
| update_slack_integrations_updated_at | BEFORE UPDATE | `slack_integrations` | `update_updated_at_column` |  |
| trg_recording_sessions_updated_at | BEFORE UPDATE | `recording_sessions` | `update_updated_at_column` |  |
| trg_retention_updated_at | BEFORE UPDATE | `data_retention_policies` | `update_updated_at_column` |  |
| update_file_transfers_updated_at | BEFORE UPDATE | `file_transfers` | `update_updated_at_column` |  |
| version_employees | BEFORE UPDATE | `employees` | `create_entity_version` | `OLD.* IS DISTINCT FROM NEW.*` |
| update_whatsapp_templates_updated_at | BEFORE UPDATE | `whatsapp_templates` | `update_updated_at_column` |  |
| update_whatsapp_config_updated_at | BEFORE UPDATE | `whatsapp_config` | `update_updated_at_column` |  |
| sensitive_keywords_updated_at | BEFORE UPDATE | `sensitive_keywords` | `set_sensitive_keywords_updated_at` |  |
| preenche_company_id | BEFORE INSERT | `security_violations` | `preenche_company_id_do_funcionario` |  |
| preenche_company_id | BEFORE INSERT | `geofence_violations` | `preenche_company_id_do_funcionario` |  |
| preenche_company_id | BEFORE INSERT | `mobile_devices` | `preenche_company_id_do_funcionario` |  |
| preenche_company_id | BEFORE INSERT | `webhooks` | `preenche_company_id_do_criador` |  |
| audit_user_roles | AFTER INSERT OR UPDATE OR DELETE | `user_roles` | `audit_trigger_func` |  |
| trg_plan_change_requests_updated_at | BEFORE UPDATE | `plan_change_requests` | `touch_plan_change_requests_updated_at` |  |
| trg_audit_logs_seal | BEFORE INSERT | `audit_logs` | `audit_logs_seal` |  |
| trg_audit_logs_worm_update | BEFORE UPDATE | `audit_logs` | `audit_logs_worm` |  |
| trg_audit_logs_worm_delete | BEFORE DELETE | `audit_logs` | `audit_logs_worm` |  |
| trg_dsar_requests_updated_at | BEFORE UPDATE | `dsar_requests` | `touch_dsar_requests_updated_at` |  |
| preenche_company_id | BEFORE INSERT | `alert_notification_settings` | `preenche_company_id_do_chamador` |  |
| trg_compliance_frameworks_touch | BEFORE UPDATE | `compliance_frameworks` | `touch_compliance_updated_at` |  |
| trg_compliance_evidence_touch | BEFORE UPDATE | `compliance_evidence` | `touch_compliance_updated_at` |  |
| trg_log_company_region_change | AFTER INSERT OR UPDATE | `company_regions` | `log_company_region_change` |  |
| trg_log_company_region_delete | AFTER DELETE | `company_regions` | `log_company_region_change` |  |
| trg_dr_fill_metrics | BEFORE INSERT OR UPDATE | `dr_drills` | `dr_fill_metrics` |  |
| trg_plan_change_requests_aplica_plano | AFTER UPDATE | `plan_change_requests` | `aplicar_plano_aprovado` |  |
| trg_saved_filters_unico_padrao | BEFORE INSERT OR UPDATE OF IS_DEFAULT | `saved_filters` | `ensure_single_default_filter` |  |
| forensic_cases_touch | BEFORE UPDATE | `forensic_cases` | `forensic_cases_touch_updated_at` |  |
| forensic_cases_activity | AFTER INSERT OR UPDATE | `forensic_cases` | `forensic_cases_registrar_activity` |  |
| collaboration_connectors_touch | BEFORE UPDATE | `collaboration_connectors` | `collaboration_touch` |  |
| collaboration_settings_touch | BEFORE UPDATE | `collaboration_settings` | `collaboration_touch` |  |
| coaching_nudges_touch | BEFORE UPDATE | `coaching_nudges` | `coaching_nudges_touch` |  |

Erros lançados por funções SQL (`RAISE EXCEPTION` = regra de negócio no banco):

| Função | Mensagem | Origem |
|---|---|---|
| `audit_logs_worm` | audit_logs e append-only: DELETE recusado (registro %). Para remover dado pessoal use public.redact_audit_log_pii(id, motivo). | `supabase/migrations/20261202050000_audit_logs_worm_hash_chain.sql` |
| `audit_logs_worm` | audit_logs e imutavel: UPDATE de conteudo recusado (registro %). | `supabase/migrations/20261202050000_audit_logs_worm_hash_chain.sql` |
| `audit_logs_worm` | audit_logs: UPDATE permitido apenas pela redacao de PII (use public.redact_audit_log_pii). | `supabase/migrations/20261202050000_audit_logs_worm_hash_chain.sql` |
| `redact_audit_log_pii` | redacao de audit_logs exige motivo | `supabase/migrations/20261202050000_audit_logs_worm_hash_chain.sql` |
| `redact_audit_log_pii` | registro % inexistente ou ja redigido | `supabase/migrations/20261202050000_audit_logs_worm_hash_chain.sql` |
| `verify_audit_chain` | verify_audit_chain exige papel de admin | `supabase/migrations/20261202070000_verify_audit_chain_admin_e_resumo.sql` |
| `audit_chain_status` | audit_chain_status exige papel de admin | `supabase/migrations/20261202070000_verify_audit_chain_admin_e_resumo.sql` |
| `sso_sync_provider_domains` | dominio ja vinculado a outro provedor de SSO ativo | `supabase/migrations/20261203220000_sso_empresarial_saml_oidc_scim.sql` |
| `create_scim_token` | Somente o admin da empresa cria token SCIM. | `supabase/migrations/20261203220000_sso_empresarial_saml_oidc_scim.sql` |
| `revoke_scim_token` | Token SCIM inexistente. | `supabase/migrations/20261203220000_sso_empresarial_saml_oidc_scim.sql` |
| `revoke_scim_token` | Somente o admin da empresa revoga token SCIM. | `supabase/migrations/20261203220000_sso_empresarial_saml_oidc_scim.sql` |
| `get_company_finops` | Somente o admin da empresa consulta o FinOps. | `supabase/migrations/20261203223000_multiregion_finops.sql` |
| `snapshot_company_finops` | Somente o admin da empresa fecha o FinOps. | `supabase/migrations/20261203223000_multiregion_finops.sql` |
| `dr_fill_metrics` | recovered_at (%) anterior a started_at (%) | `supabase/migrations/20261203233000_ha_failover_rto_rpo.sql` |
| `dr_fill_metrics` | last_write_restored anterior a last_write_before_failure | `supabase/migrations/20261203233000_ha_failover_rto_rpo.sql` |
| `dr_fill_metrics` | servico % nao tem objetivo de RTO/RPO em dr_objectives | `supabase/migrations/20261203233000_ha_failover_rto_rpo.sql` |
| `verify_evidence_export` | insufficient_privilege: so admin verifica pacote de custodia | `supabase/migrations/20261203240000_forensics_chain_of_custody.sql` |
| `verify_evidence_export` | pacote % nao existe | `supabase/migrations/20261203240000_forensics_chain_of_custody.sql` |
| `focus_blocks_for_day` | insufficient_privilege: sem acesso a empresa do colaborador | `supabase/migrations/20261203241000_focus_time.sql` |
| `focus_daily_summary` | insufficient_privilege: sem acesso a empresa | `supabase/migrations/20261203241000_focus_time.sql` |
| `assert_company_access` | company_id obrigatorio | `supabase/migrations/20261214120000_guarda_de_escopo_de_empresa_nas_rpc.sql` |
| `assert_company_access` | insufficient_privilege: empresa fora do escopo do usuario | `supabase/migrations/20261214120000_guarda_de_escopo_de_empresa_nas_rpc.sql` |
| `create_evidence_export` | insufficient_privilege: so admin cria pacote de custodia | `supabase/migrations/20261214120000_guarda_de_escopo_de_empresa_nas_rpc.sql` |
| `create_evidence_export` | titulo e motivo do pedido sao obrigatorios | `supabase/migrations/20261214120000_guarda_de_escopo_de_empresa_nas_rpc.sql` |
| `create_evidence_export` | intervalo invalido: % a % | `supabase/migrations/20261214120000_guarda_de_escopo_de_empresa_nas_rpc.sql` |
| `create_evidence_export` | nenhum registro de auditoria no intervalo/filtro informado | `supabase/migrations/20261214120000_guarda_de_escopo_de_empresa_nas_rpc.sql` |
| `edr_expurgar_antigas` | janela_minima_30_dias | `supabase/migrations/20261223193000_edr_xdr_console_de_endpoint.sql` |
| `monitoring_policies_protege_conteudo` | politica publicada ou aceita nao pode mudar conteudo; publique uma versao nova | `supabase/migrations/20270102110000_aceite_para_captura_de_tela.sql` |
| `revogar_aceite_captura` | consentimento nao encontrado ou sem permissao | `supabase/migrations/20270102110000_aceite_para_captura_de_tela.sql` |
| `ponto_somente_dp` | O registro de ponto agora e feito no Departamento Pessoal (DP). O Sentinela mantem apenas o historico, somente leitura. | `supabase/migrations/20270103120000_e661_ponto_somente_dp.sql` |
| `volta_aceite_para_captura_de_tela_bloqueio` | volta bloqueada: monitoring_policy_consents tem linhas | `supabase/rollbacks/20270102110000_aceite_para_captura_de_tela.volta.sql` |
| `volta_aceite_para_captura_de_tela_bloqueio` | volta bloqueada: monitoring_policies tem linhas | `supabase/rollbacks/20270102110000_aceite_para_captura_de_tela.volta.sql` |
| `volta_aceite_para_captura_de_tela_bloqueio` | volta bloqueada: screen_captures tem captura vinculada a aceite | `supabase/rollbacks/20270102110000_aceite_para_captura_de_tela.volta.sql` |

## E. Estados, máquinas de estado e transições

### E.1 Colunas de status no banco

| Tabela | Coluna | Valores permitidos (enum/CHECK) | Default |
|---|---|---|---|
| `security_violations` | `status` | `dismissed`, `investigating`, `open`, `resolved` | `open` |
| `security_violations` | `dispute_status` | `approved`, `pending`, `rejected`, `under_review`, `withdrawn` |  |
| `employees` | `status` | **livre (sem enum/CHECK)** | `active` |
| `webhooks` | `last_status` | **livre (sem enum/CHECK)** |  |
| `password_reset_requests` | `status` | `approved`, `pending`, `rejected` | `pending` |
| `projects` | `status` | **livre (sem enum/CHECK)** | `active` |
| `plan_change_requests` | `status` | `approved`, `cancelled`, `contacted`, `pending`, `rejected` | `pending` |
| `dsar_requests` | `status` | `cancelled`, `fulfilled`, `in_progress`, `pending`, `rejected` | `pending` |
| `evidence_exports` | `status` | `adulterado`, `pendente`, `selado`, `verificado` | `pendente` |
| `fonte_sync_runs` | `status` | `em_andamento`, `falha`, `parcial`, `sucesso` | `em_andamento` |
| `recording_sessions` | `status` | `completed`, `expired`, `failed`, `recording` | `recording` |
| `application_rules` | `status` | `allowed`, `blocked`, `monitored` | `monitored` |
| `overtime_requests` | `status` | **livre (sem enum/CHECK)** | `pending` |
| `webhook_logs` | `status` | **livre (sem enum/CHECK)** | `pending` |
| `whatsapp_message_logs` | `status` | **livre (sem enum/CHECK)** | `pending` |
| `violation_actions` | `previous_status` | **livre (sem enum/CHECK)** |  |
| `violation_actions` | `new_status` | **livre (sem enum/CHECK)** |  |
| `tasks` | `status` | **livre (sem enum/CHECK)** | `todo` |
| `time_entries` | `status` | **livre (sem enum/CHECK)** | `active` |
| `employee_status` | `status` | **livre (sem enum/CHECK)** | `offline` |
| `timesheets` | `status` | **livre (sem enum/CHECK)** | `pending` |
| `attendance_records` | `status` | **livre (sem enum/CHECK)** | `present` |
| `siem_event_outbox` | `status` | `pending`, `sent`, `failed`, `dead_letter` | `pending` |
| `siem_delivery_log` | `status` | **livre (sem enum/CHECK)** |  |
| `edge_function_logs` | `status` | **livre (sem enum/CHECK)** |  |
| `live_view_sessions` | `status` | `active`, `denied`, `ended`, `error`, `pending` | `pending` |
| `live_view_sessions` | `consent_state` | `denied`, `granted`, `not_required`, `pending`, `timeout` | `pending` |
| `violation_disputes` | `status` | `approved`, `pending`, `rejected`, `under_review`, `withdrawn` | `pending` |
| `slack_notification_dlq` | `last_status` | **livre (sem enum/CHECK)** |  |
| `whatsapp_templates` | `status` | **livre (sem enum/CHECK)** | `pending` |
| `reports` | `status` | `completed`, `failed`, `generating`, `pending` | `pending` |
| `report_logs` | `status` | **livre (sem enum/CHECK)** | `success` |
| `sync_logs` | `status` | **livre (sem enum/CHECK)** | `success` |
| `subscriptions` | `status` | `active`, `cancelled`, `inactive`, `past_due`, `trialing` | `active` |
| `compliance_evidence` | `status` | `met`, `not_applicable`, `not_met`, `pending` | `pending` |
| `colaboradores_espelho` | `status` | **livre (sem enum/CHECK)** |  |
| `forensic_cases` | `status` | `closed`, `investigating`, `open`, `pending_action` | `open` |
| `edr_acoes` | `status` | `enviada`, `falhou`, `pendente`, `recusada` | `pendente` |

### E.2 Mapas de transição declarados no código

_nenhum mapa explícito encontrado — transições só existem implicitamente nos `if`s (veja E.3)_

### E.3 Valores de status usados no código (escreve / compara / filtra)

| Campo | Valor | Uso | Onde |
|---|---|---|---|
| `type` | `Feature` | compara | `src/components/geofence/PolygonUpload.tsx` |
| `type` | `FeatureCollection` | compara | `src/components/geofence/PolygonUpload.tsx` |
| `type` | `POLYGON` | escreve | `supabase/functions/check-geofence/geoRules_test.ts` |
| `type` | `Point` | escreve | `supabase/functions/_shared/schemas_test.ts`<br>`supabase/functions/check-geofence/geoRules_test.ts` |
| `type` | `Polygon` | compara, escreve | `src/components/geofence/PolygonUpload.tsx`<br>`src/hooks/useGeofencingPage.ts`<br>`supabase/functions/_shared/schemas_test.ts`<br>`supabase/functions/check-geofence/geoRules_test.ts` |
| `type` | `SKIP_WAITING` | compara, escreve | `public/sw-enhanced.js`<br>`src/hooks/useServiceWorker.ts` |
| `type` | `Tipo` | escreve | `supabase/functions/_shared/violationEmail.ts` |
| `type` | `Type` | escreve | `supabase/functions/_shared/violationEmail.ts` |
| `type` | `abnormal_user_activity` | escreve | `supabase/functions/predict-anomaly/anomalyRules.ts` |
| `type` | `actions` | compara, escreve | `supabase/functions/_shared/slackReplay.ts`<br>`supabase/functions/_shared/slackReplay_test.ts`<br>`supabase/functions/slack-notify/index.ts` |
| `type` | `activity` | compara, escreve | `supabase/functions/generate-report/index.ts`<br>`supabase/functions/natural-language-query/index.ts` |
| `type` | `added` | compara, escreve | `src/components/versions/EntityVersionsPanel.tsx`<br>`src/hooks/useVersions.ts`<br>`src/types/subscription.ts` |
| `type` | `alerts` | escreve | `src/hooks/useDashboardLayout.ts` |
| `type` | `all` | compara, escreve | `src/hooks/useDevicesPage.ts`<br>`src/pages/IntegrationSettingsPage.tsx` |
| `type` | `allow` | compara | `src/hooks/useInternetAccessPage.ts` |
| `type` | `anomaly` | compara, escreve | `src/hooks/useBehaviorPatterns.ts`<br>`supabase/functions/generate-insights/index.ts` |
| `type` | `api` | compara, escreve | `src/pages/IntegrationSettingsPage.tsx` |
| `type` | `application` | escreve | `src/hooks/useActivities.ts`<br>`src/types/activity.ts` |
| `type` | `array` | escreve | `src/hooks/useExport.ts` |
| `type` | `attendance` | compara | `supabase/functions/generate-report/index.ts` |
| `type` | `block` | compara, escreve | `src/hooks/useInternetAccessPage.ts`<br>`src/pages/InternetAccessPage.tsx` |
| `type` | `blocked_site` | escreve | `src/hooks/useViolationRulesPage.ts` |
| `type` | `body` | escreve | `supabase/functions/send-whatsapp/index.ts` |
| `type` | `broadcast` | escreve | `src/hooks/useLiveViewSession.ts` |
| `type` | `bundle` | escreve | `supabase/functions/_shared/stix.ts` |
| `type` | `button` | escreve | `supabase/functions/_shared/slackReplay.ts`<br>`supabase/functions/slack-notify/index.ts` |
| `type` | `candidate-pair` | compara | `src/hooks/useLiveViewSession.ts` |
| `type` | `card` | escreve | `src/types/billing.ts` |
| `type` | `changed` | compara, escreve | `src/components/versions/EntityVersionsPanel.tsx`<br>`src/hooks/useVersions.ts` |
| `type` | `chart` | escreve | `src/hooks/useDashboardLayout.ts` |
| `type` | `circle` | compara, escreve | `src/hooks/useGeofencingPage.ts`<br>`src/pages/GeofencingPage.tsx` |
| `type` | `company` | escreve | `src/pages/OrgChartPage.tsx` |
| `type` | `context` | escreve | `supabase/functions/_shared/slackReplay.ts`<br>`supabase/functions/slack-notify/index.ts` |
| `type` | `custom` | compara, escreve | `src/components/EmptyStates.tsx`<br>`src/hooks/useDashboardLayout.ts` |
| `type` | `department` | escreve | `src/pages/OrgChartPage.tsx` |
| `type` | `desktop` | escreve | `src/types/session.ts` |
| `type` | `deviation` | compara, escreve | `src/hooks/useBehaviorPatterns.ts`<br>`supabase/functions/behavior-pattern/index.ts` |
| `type` | `divider` | escreve | `supabase/functions/send-slack-notification/slackRules_test.ts` |
| `type` | `dlp_incident` | escreve | `src/hooks/useMitreMappingPage.ts` |
| `type` | `dragenter` | compara | `src/components/geofence/PolygonUpload.tsx` |
| `type` | `dragleave` | compara | `src/components/geofence/PolygonUpload.tsx` |
| `type` | `dragover` | compara | `src/components/geofence/PolygonUpload.tsx` |
| `type` | `email` | escreve | `src/hooks/useIntegrations.ts`<br>`src/pages/IntegrationsPage.tsx`<br>`src/types/alert.ts` |
| `type` | `employee` | compara, escreve | `src/pages/OrgChartPage.tsx`<br>`supabase/functions/natural-language-query/index.ts` |
| `type` | `employees` | escreve | `src/hooks/useDashboardLayout.ts`<br>`src/pages/admin/DsarRequestsPage.tsx` |
| `type` | `entry` | escreve | `src/types/geofence.types.ts` |
| `type` | `error` | compara, escreve | `src/components/AlertSettingsPanel.tsx`<br>`src/types/async.types.ts` |
| `type` | `header` | compara, escreve | `supabase/functions/_shared/slackReplay.ts`<br>`supabase/functions/_shared/slackReplay_test.ts`<br>`supabase/functions/slack-notify/index.ts` |
| `type` | `identity` | compara, escreve | `supabase/functions/_shared/stix.ts`<br>`supabase/functions/_shared/stix_test.ts` |
| `type` | `image` | escreve | `src/types/attachment.ts` |
| `type` | `image_url` | escreve | `supabase/functions/ocr-screenshot/index.ts` |
| `type` | `inactive` | escreve | `src/components/layout/RouteErrorBoundary.tsx` |
| `type` | `inbound-rtp` | compara | `src/hooks/useLiveViewSession.ts` |
| `type` | `indicator` | compara, escreve | `supabase/functions/_shared/stix.ts`<br>`supabase/functions/_shared/stix_test.ts` |
| `type` | `info` | compara, escreve | `src/components/AlertSettingsPanel.tsx`<br>`src/components/dashboard/NotificationsWidget.tsx`<br>`src/hooks/useDashboardWidgets.ts`<br>`src/hooks/useNotifications.ts` |
| `type` | `keystroke` | compara | `supabase/functions/generate-report/index.ts` |
| `type` | `largest-contentful-paint` | escreve | `src/lib/performanceBudget.ts` |
| `type` | `layout-shift` | escreve | `src/lib/performanceBudget.ts` |
| `type` | `loading` | escreve | `src/types/async.types.ts` |
| `type` | `location_request` | escreve | `src/hooks/useMobileDevices.ts` |
| `type` | `login_failed` | compara | `src/components/security/SessionHistoryTab.tsx` |
| `type` | `login_success` | compara | `src/components/security/SessionHistoryTab.tsx` |
| `type` | `logout` | compara | `src/components/security/SessionHistoryTab.tsx` |
| `type` | `lowercase` | escreve | `src/types/import.ts` |
| `type` | `mrkdwn` | escreve | `supabase/functions/_shared/slackReplay.ts`<br>`supabase/functions/slack-notify/index.ts` |
| `type` | `new_device` | compara | `src/components/security/SessionHistoryTab.tsx` |
| `type` | `number` | escreve | `src/types/analytics.types.ts` |
| `type` | `oauthbearertoken` | escreve | `supabase/functions/scim-v2/provisionRules.ts` |
| `type` | `password` | compara | `src/components/ui/input.tsx` |
| `type` | `percentage` | escreve | `src/types/subscription.ts` |
| `type` | `phone` | compara | `src/components/security/MFAStatusTab.tsx`<br>`src/components/security/UnifiedMFAPanel.tsx`<br>`src/lib/mfa/mfaSimulator.ts` |
| `type` | `plain_text` | escreve | `supabase/functions/_shared/slackReplay.ts`<br>`supabase/functions/slack-notify/index.ts` |
| `type` | `policy` | escreve | `supabase/functions/smart-recommendations/index.ts`<br>`supabase/functions/smart-recommendations/recommendationRules_test.ts` |
| `type` | `policy_acknowledgment` | escreve | `src/hooks/usePolicyAckPendings.ts`<br>`src/hooks/usePolicyAcknowledgments.ts` |
| `type` | `polygon` | compara, escreve | `src/hooks/useGeofencingPage.ts`<br>`src/pages/GeofencingPage.tsx` |
| `type` | `positive` | escreve | `src/hooks/useAIAnalysisPage.ts` |
| `type` | `previous_period` | escreve | `src/types/analytics.types.ts` |
| `type` | `private` | compara | `supabase/functions/_shared/webPush_test.ts` |
| `type` | `productivity` | compara, escreve | `supabase/functions/generate-report/index.ts`<br>`supabase/functions/smart-recommendations/index.ts`<br>`supabase/functions/smart-recommendations/recommendationRules_test.ts` |
| `type` | `public-key` | escreve | `src/hooks/useWebAuthn.ts` |
| `type` | `push` | escreve | `src/pages/IntegrationsPage.tsx` |
| `type` | `ranking` | escreve | `src/hooks/useDashboardLayout.ts` |
| `type` | `recent` | escreve | `src/types/search.types.ts` |
| `type` | `recommendation` | escreve | `supabase/functions/generate-insights/index.ts` |
| `type` | `recovery` | escreve | `supabase/functions/send-password-reset/index.ts` |
| `type` | `registration` | escreve, filtra | `src/hooks/useWebAuthn.ts` |
| `type` | `relative` | escreve | `src/types/analytics.types.ts` |
| `type` | `removed` | compara, escreve | `src/components/versions/EntityVersionsPanel.tsx`<br>`src/hooks/useVersions.ts` |
| `type` | `resource` | escreve | `supabase/functions/smart-recommendations/index.ts` |
| `type` | `routine` | compara, escreve | `src/hooks/useBehaviorPatterns.ts`<br>`supabase/functions/behavior-pattern/index.ts` |
| `type` | `saml` | escreve | `src/types/auth.types.ts`<br>`supabase/functions/sso-provision/ssoRules.ts` |
| `type` | `section` | escreve | `supabase/functions/_shared/slackReplay.ts`<br>`supabase/functions/slack-notify/index.ts` |
| `type` | `security` | escreve | `src/hooks/useDashboardLayout.ts`<br>`src/types/alert.ts`<br>`supabase/functions/smart-recommendations/index.ts`<br>`supabase/functions/smart-recommendations/recommendationRules_test.ts` |
| `type` | `security_violation` | escreve | `src/hooks/useMitreMappingPage.ts` |
| `type` | `separator` | escreve | `desktop-agent/src/main.ts` |
| `type` | `spring` | escreve | `src/components/AppSidebar.tsx` |
| `type` | `stats` | escreve | `src/hooks/useDashboardLayout.ts` |
| `type` | `string` | compara, escreve | `desktop-agent/src/main.ts`<br>`src/hooks/useCommandSearch.ts`<br>`supabase/functions/check-geofence/geoRules.ts`<br>`supabase/functions/sync-whatsapp-templates/templateRules.ts` |
| `type` | `success` | compara, escreve | `src/components/AlertSettingsPanel.tsx`<br>`src/components/ui/alert.tsx`<br>`src/hooks/useAlert.ts`<br>`src/types/async.types.ts` |
| `type` | `summary` | compara | `supabase/functions/generate-report/index.ts` |
| `type` | `sync` | escreve | `src/types/integration.ts` |
| `type` | `team` | escreve | `src/pages/OrgChartPage.tsx` |
| `type` | `template` | escreve | `supabase/functions/send-whatsapp/index.ts` |
| `type` | `text` | escreve | `src/hooks/useWhatsAppIntegrationPage.ts`<br>`supabase/functions/ocr-screenshot/index.ts`<br>`supabase/functions/send-whatsapp/index.ts` |
| `type` | `time` | escreve | `src/types/application.ts` |
| `type` | `tipo` | escreve | `src/hooks/useSmartRecommendationsPage.ts` |
| `type` | `totp` | compara | `src/components/MFAEnroll.tsx`<br>`src/components/security/MFAStatusTab.tsx`<br>`src/components/security/UnifiedMFAPanel.tsx`<br>`src/lib/mfa/mfaSimulator.ts` |
| `type` | `trend` | escreve | `supabase/functions/behavior-pattern/index.ts`<br>`supabase/functions/generate-insights/index.ts` |
| `type` | `unusual_high_activity` | compara | `supabase/functions/predict-anomaly/behavior_test.ts` |
| `type` | `up` | escreve | `src/components/ui/Feedback.tsx` |
| `type` | `user` | escreve | `src/types/report.types.ts` |
| `type` | `violation` | escreve | `supabase/functions/natural-language-query/index.ts` |
| `type` | `violations` | compara | `supabase/functions/generate-report/index.ts` |
| `type` | `warning` | compara | `src/components/AlertSettingsPanel.tsx` |
| `type` | `webhook` | escreve | `src/hooks/useIntegrations.ts`<br>`src/pages/IntegrationSettingsPage.tsx`<br>`src/pages/IntegrationsPage.tsx` |
| `type` | `whatsapp` | escreve | `src/hooks/useIntegrations.ts`<br>`src/pages/IntegrationSettingsPage.tsx`<br>`src/pages/IntegrationsPage.tsx` |
| `type` | `wifi` | escreve | `supabase/functions/mobile-collector/behavior_test.ts` |
| `type` | `window` | escreve | `public/sw-enhanced.js`<br>`public/sw.js` |
| `type` | `work` | escreve | `supabase/functions/_shared/scim.ts` |
| `state` | `active` | compara | `src/pages/admin/PolicyExemptionsPage.tsx` |
| `state` | `all` | compara | `src/hooks/usePolicyExemptionsPage.ts` |
| `state` | `denied` | compara, escreve | `desktop-agent/src/services/liveView.ts`<br>`src/hooks/useLiveViewSession.ts`<br>`supabase/functions/live-view-agent/index.ts` |
| `state` | `granted` | compara, escreve | `desktop-agent/src/services/liveView.ts`<br>`src/hooks/useLiveViewSession.ts`<br>`supabase/functions/live-view-agent/index.ts` |
| `state` | `half-open` | compara | `src/lib/circuitBreaker.ts` |
| `state` | `installed` | compara | `src/hooks/useServiceWorker.ts` |
| `state` | `live` | escreve | `desktop-agent/src/services/liveView.ts` |
| `state` | `met` | escreve | `src/hooks/useComplianceFrameworks.ts` |
| `state` | `not_applicable` | escreve | `src/hooks/useComplianceFrameworks.ts` |
| `state` | `not_met` | escreve | `src/hooks/useComplianceFrameworks.ts` |
| `state` | `not_required` | compara | `src/hooks/useLiveViewSession.ts` |
| `state` | `open` | compara | `src/lib/circuitBreaker.ts` |
| `state` | `pending` | compara, escreve | `src/hooks/useComplianceFrameworks.ts`<br>`src/hooks/useLiveViewSession.ts`<br>`src/pages/LiveViewPage.tsx` |
| `state` | `succeeded` | compara | `src/hooks/useLiveViewSession.ts` |
| `state` | `timeout` | escreve | `src/hooks/useLiveViewSession.ts` |
| `state` | `unknown` | escreve | `src/hooks/useComplianceFrameworks.ts` |
| `status` | `Ativo` | escreve | `src/pages/dev/DesignSystemPage.tsx` |
| `status` | `CHANNEL_ERROR` | compara | `src/hooks/useViolationsRealtime.ts` |
| `status` | `Inativo` | escreve | `src/pages/dev/DesignSystemPage.tsx` |
| `status` | `Pendente` | escreve | `src/pages/dev/DesignSystemPage.tsx` |
| `status` | `SUBSCRIBED` | compara | `src/hooks/useRealtime.ts` |
| `status` | `TIMED_OUT` | compara | `src/hooks/useViolationsRealtime.ts` |
| `status` | `absent` | compara | `src/pages/AttendancePage.tsx`<br>`src/pages/CalendarPage.tsx` |
| `status` | `acknowledged` | escreve | `src/pages/ViolationDetailPage.tsx` |
| `status` | `active` | compara, escreve, filtra | `src/components/EmployeeHeader.tsx`<br>`src/hooks/useAIAnalysisPage.ts`<br>`src/hooks/useActiveEmployees.ts`<br>`src/hooks/useBulkActions.ts`<br>`src/hooks/useDashboard.ts`<br>… +21 |
| `status` | `adulterado` | compara | `src/pages/admin/ForensicsPage.tsx` |
| `status` | `afastado` | escreve | `supabase/functions/sync-fonte-externa/behavior_test.ts` |
| `status` | `all` | compara, escreve | `src/components/ViolationsDrilldownDialog.tsx`<br>`src/components/admin/ForensicCasesTab.tsx`<br>`src/hooks/useDevicesPage.ts`<br>`src/hooks/useForensicCases.ts`<br>`src/hooks/usePlanChangeRequests.ts`<br>… +1 |
| `status` | `allowed` | compara, escreve | `src/components/ApplicationRuleRow.tsx`<br>`src/data/settingsData.ts`<br>`src/hooks/useSettings.ts`<br>`src/pages/Settings.tsx` |
| `status` | `approved` | compara, escreve | `src/components/auth/PasswordResetApprovalPanel.tsx`<br>`src/hooks/useOvertimeRequests.ts`<br>`src/hooks/usePasswordResetRequests.ts`<br>`src/hooks/useWhatsAppIntegrationPage.ts`<br>`src/hooks/useWorkSchedulesPage.ts`<br>… +3 |
| `status` | `archived` | escreve | `src/hooks/useBulkActions.ts` |
| `status` | `ativo` | escreve | `supabase/functions/sync-fonte-externa/behavior_test.ts` |
| `status` | `authorizing` | compara | `src/pages/LiveViewPage.tsx` |
| `status` | `blocked` | compara | `src/pages/Settings.tsx` |
| `status` | `busy` | compara | `src/hooks/useMonitoringPage.ts` |
| `status` | `cancelled` | escreve | `src/hooks/useDsarRequests.ts`<br>`src/hooks/usePlanChangeRequests.ts` |
| `status` | `closed` | compara, filtra | `src/components/admin/ForensicCasesTab.tsx`<br>`src/hooks/useForensicCases.ts` |
| `status` | `completed` | compara, escreve, filtra | `seed/generate_time_entries.cjs`<br>`src/components/ScreenCapturesCard.tsx`<br>`src/components/dashboard/DashboardOperationalWidgets.tsx`<br>`src/hooks/useReportsPage.ts`<br>`src/pages/AttendancePage.tsx`<br>… +3 |
| `status` | `compliant` | compara, escreve | `src/hooks/useCompliance.ts`<br>`src/pages/CompliancePage.tsx` |
| `status` | `configured` | compara | `src/pages/IntegrationSettingsPage.tsx`<br>`src/pages/IntegrationsPage.tsx` |
| `status` | `connecting` | compara | `src/pages/LiveViewPage.tsx` |
| `status` | `contacted` | compara | `src/pages/admin/PlanRequestsPage.tsx` |
| `status` | `dead_letter` | compara | `src/hooks/useSIEMPage.ts` |
| `status` | `degraded` | compara, escreve | `src/components/dashboard/SystemStatusWidget.tsx`<br>`supabase/functions/health-check/healthRules.ts` |
| `status` | `delivered` | compara | `src/hooks/useWhatsAppIntegrationPage.ts`<br>`src/pages/admin/IntegrationsHealthPage.tsx` |
| `status` | `denied` | compara, escreve | `supabase/functions/_shared/liveViewSessions.ts`<br>`supabase/functions/_shared/liveViewSessions_test.ts`<br>`supabase/functions/live-view-agent/index.ts` |
| `status` | `desligado` | compara, escreve | `supabase/functions/sync-fonte-externa/behavior_test.ts`<br>`supabase/functions/sync-fonte-externa/index.ts` |
| `status` | `dismissed` | compara | `src/hooks/useSecurityViolations.ts`<br>`src/hooks/useViolationsPage.ts` |
| `status` | `done` | compara | `src/pages/ProjectsPage.tsx` |
| `status` | `down` | compara | `src/components/dashboard/SystemStatusWidget.tsx` |
| `status` | `em_andamento` | compara, escreve | `src/hooks/useFontesEspelho.ts`<br>`src/pages/FontesSincronizacaoPage.tsx`<br>`supabase/functions/sync-fonte-externa/behavior_test.ts`<br>`supabase/functions/sync-fonte-externa/index.ts`<br>`supabase/functions/sync-fonte-externa/test_stubs/db.ts` |
| `status` | `ended` | compara, escreve | `src/hooks/useLiveViewSession.ts`<br>`src/pages/LiveViewPage.tsx`<br>`supabase/functions/_shared/liveViewSessions.ts`<br>`supabase/functions/_shared/liveViewSessions_test.ts`<br>`supabase/functions/live-view-agent/index.ts` |
| `status` | `error` | compara, escreve | `src/components/ui/input.tsx`<br>`src/pages/VerifyReportPage.tsx`<br>`src/pages/admin/IntegrationsHealthPage.tsx`<br>`supabase/functions/_shared/liveViewSessions.ts`<br>`supabase/functions/_shared/liveViewSessions_test.ts`<br>… +1 |
| `status` | `expired` | compara, escreve, filtra | `src/components/recordings/RecordingSessionList.tsx`<br>`src/hooks/useRecordingStorageCost.ts`<br>`supabase/functions/expire-recordings/index.ts` |
| `status` | `failed` | compara, escreve | `src/components/recordings/RecordingSessionList.tsx`<br>`src/hooks/useRecordingSessions.ts`<br>`src/hooks/useReportsPage.ts`<br>`src/hooks/useSIEMPage.ts`<br>`src/hooks/useWhatsAppIntegrationPage.ts`<br>… +6 |
| `status` | `failure` | escreve | `supabase/functions/siem-forwarder/index.ts` |
| `status` | `falha` | escreve | `supabase/functions/sync-fonte-externa/behavior_test.ts`<br>`supabase/functions/sync-fonte-externa/index.ts` |
| `status` | `falhou` | compara | `src/pages/admin/EdrConsolesPage.tsx` |
| `status` | `found_only` | compara | `src/pages/VerifyReportPage.tsx` |
| `status` | `fulfilled` | compara, escreve | `src/hooks/useCompliance.ts`<br>`src/hooks/useComplianceFrameworks.ts`<br>`supabase/functions/export-data/exportRules_test.ts`<br>`supabase/functions/send-push-notification/index.ts` |
| `status` | `generating` | compara, escreve | `src/hooks/useReportsPage.ts`<br>`supabase/functions/generate-report/index.ts` |
| `status` | `granted` | compara | `desktop-agent/src/services/permissions.ts` |
| `status` | `healthy` | escreve | `src/types/api.types.ts`<br>`supabase/functions/health-check/healthRules.ts`<br>`supabase/functions/health-check/index.ts` |
| `status` | `idle` | compara | `src/hooks/useMonitoringPage.ts`<br>`src/pages/LiveViewPage.tsx` |
| `status` | `in_progress` | compara, escreve | `src/hooks/useDsarRequests.ts`<br>`src/pages/admin/DsarRequestsPage.tsx`<br>`supabase/functions/export-data/exportRules_test.ts` |
| `status` | `inactive` | compara, escreve | `src/pages/IntegrationsPage.tsx`<br>`supabase/functions/sync-fonte-externa/behavior_test.ts` |
| `status` | `investigating` | compara, escreve | `src/hooks/useSecurityViolations.ts`<br>`src/hooks/useViolationsPage.ts`<br>`src/pages/ViolationDetailPage.tsx`<br>`supabase/functions/issue-forensic-report/behavior_test.ts` |
| `status` | `late` | compara | `src/pages/AttendancePage.tsx`<br>`src/pages/CalendarPage.tsx` |
| `status` | `live` | compara | `src/pages/LiveViewPage.tsx` |
| `status` | `loading` | compara | `src/components/ui/StatusBadge.tsx`<br>`src/pages/VerifyReportPage.tsx` |
| `status` | `met` | compara | `src/hooks/useComplianceFrameworks.ts` |
| `status` | `mismatch` | compara | `src/pages/VerifyReportPage.tsx` |
| `status` | `monitored` | compara | `src/pages/Settings.tsx` |
| `status` | `no-text` | compara | `src/components/ScreenCapturesCard.tsx` |
| `status` | `non-compliant` | compara | `src/hooks/useCompliance.ts`<br>`src/pages/CompliancePage.tsx` |
| `status` | `none` | compara, escreve | `src/components/ui/avatar.tsx` |
| `status` | `not_applicable` | compara | `src/hooks/useComplianceFrameworks.ts`<br>`src/pages/admin/ComplianceFrameworksPage.tsx` |
| `status` | `not_found` | compara | `src/pages/VerifyReportPage.tsx` |
| `status` | `not_met` | compara | `src/hooks/useComplianceFrameworks.ts` |
| `status` | `number` | compara | `supabase/functions/slack-dlq-replay/replayRules.ts` |
| `status` | `offline` | compara | `src/hooks/useMonitoringPage.ts` |
| `status` | `ok` | compara, escreve | `src/hooks/useDisasterRecovery.ts`<br>`src/pages/admin/DisasterRecoveryPage.tsx`<br>`src/pages/admin/IceDiagnosticsPage.tsx` |
| `status` | `online` | compara, escreve, filtra | `src/hooks/useActiveEmployees.ts`<br>`src/hooks/useMonitoringPage.ts` |
| `status` | `open` | compara, escreve | `src/hooks/useComplianceFrameworks.ts`<br>`src/hooks/useSecurityViolations.ts`<br>`src/hooks/useViolationsPage.ts`<br>`src/pages/ViolationDetailPage.tsx`<br>`src/pages/ViolationsPage.tsx`<br>… +2 |
| `status` | `operational` | escreve | `src/components/dashboard/SystemStatusWidget.tsx`<br>`src/hooks/useDashboardWidgets.ts` |
| `status` | `partial` | compara, escreve | `src/hooks/useCompliance.ts`<br>`src/pages/admin/IceDiagnosticsPage.tsx` |
| `status` | `pass` | escreve | `src/types/api.types.ts` |
| `status` | `pendente` | escreve | `src/hooks/useEvidenceExports.ts`<br>`supabase/functions/edr-sync/index.ts` |
| `status` | `pending` | compara, escreve, filtra | `src/components/auth/PasswordResetApprovalPanel.tsx`<br>`src/components/violations/ViolationDisputeDialog.tsx`<br>`src/hooks/useComplianceFrameworks.ts`<br>`src/hooks/useDisputeMetrics.ts`<br>`src/hooks/useDisputeSlaAlerts.ts`<br>… +24 |
| `status` | `present` | compara, escreve | `src/hooks/useEmployees.ts`<br>`src/pages/AttendancePage.tsx`<br>`src/pages/CalendarPage.tsx`<br>`supabase/functions/_shared/agentEvents.ts`<br>`supabase/functions/_shared/agentEvents_test.ts` |
| `status` | `processing` | compara | `src/components/ScreenCapturesCard.tsx` |
| `status` | `rate_limited` | escreve | `supabase/functions/health-check/index.ts` |
| `status` | `read` | compara | `src/hooks/useWhatsAppIntegrationPage.ts` |
| `status` | `recording` | compara, escreve, filtra | `src/components/recordings/RecordingPlayer.tsx`<br>`src/components/recordings/RecordingSessionList.tsx`<br>`src/hooks/useRecordingSessions.ts`<br>`supabase/functions/expire-recordings/index.ts`<br>`supabase/functions/upload-recording-chunk/index.ts` |
| `status` | `recusada` | compara | `src/pages/admin/EdrConsolesPage.tsx` |
| `status` | `redacted` | compara | `src/components/ScreenCapturesCard.tsx` |
| `status` | `rejected` | compara, escreve | `src/components/auth/PasswordResetApprovalPanel.tsx`<br>`src/hooks/useDsarRequests.ts`<br>`src/hooks/usePasswordResetRequests.ts`<br>`src/hooks/useWorkSchedulesPage.ts`<br>`supabase/functions/send-push-notification/index.ts` |
| `status` | `resolved` | compara, escreve | `src/hooks/useSecurityViolations.ts`<br>`src/hooks/useViolationsPage.ts`<br>`src/pages/ViolationDetailPage.tsx`<br>`supabase/functions/send-scheduled-report/scheduledReportRules_test.ts` |
| `status` | `restore_falhou` | compara | `src/pages/admin/DisasterRecoveryPage.tsx` |
| `status` | `sent` | compara, escreve | `src/hooks/useSIEMPage.ts`<br>`src/hooks/useWhatsAppIntegrationPage.ts`<br>`src/pages/admin/IntegrationsHealthPage.tsx`<br>`supabase/functions/_shared/whatsappLog.ts`<br>`supabase/functions/siem-forwarder/index.ts` |
| `status` | `strict_ok` | compara | `src/pages/VerifyReportPage.tsx` |
| `status` | `string` | compara | `supabase/functions/live-view-agent/agentRules.ts`<br>`supabase/functions/sync-fonte-externa/syncRules.ts`<br>`supabase/functions/sync-whatsapp-templates/templateRules.ts` |
| `status` | `success` | compara, escreve | `src/components/admin/SlackFallbackSettingsCard.tsx`<br>`src/components/ui/StatusBadge.tsx`<br>`src/components/ui/input.tsx`<br>`src/hooks/useSIEMPage.ts`<br>`src/pages/ScheduledReportsPage.tsx`<br>… +7 |
| `status` | `sucesso` | compara, escreve | `supabase/functions/sync-fonte-externa/behavior_test.ts` |
| `status` | `suspended` | escreve | `supabase/functions/process-violation-alert/index.ts` |
| `status` | `trialing` | compara | `src/hooks/useSubscription.ts` |
| `status` | `under_review` | compara | `src/components/violations/ViolationDisputeDialog.tsx`<br>`src/hooks/useDisputeMetrics.ts`<br>`supabase/functions/escalate-dispute-sla/disputeRules.ts` |
| `status` | `unhealthy` | escreve | `supabase/functions/health-check/index.ts` |
| `status` | `unknown` | compara | `desktop-agent/src/services/permissions.ts`<br>`src/hooks/useComplianceFrameworks.ts`<br>`src/pages/admin/ComplianceFrameworksPage.tsx` |
| `status` | `unverified` | compara, escreve | `src/hooks/useMFA.ts`<br>`src/lib/mfa/mfaSimulator.ts` |
| `status` | `verificado` | compara | `src/pages/admin/ForensicsPage.tsx` |
| `status` | `verified` | compara, escreve | `src/components/MFASettings.tsx`<br>`src/components/security/MFAStatusTab.tsx`<br>`src/components/security/UnifiedMFAPanel.tsx`<br>`src/hooks/useMFA.ts`<br>`src/hooks/useReauthentication.ts`<br>… +1 |
| `status` | `waiting_consent` | compara | `src/pages/LiveViewPage.tsx` |
| `status` | `warning` | compara | `src/components/ui/input.tsx` |
| `step` | `camera` | compara | `src/components/PolicyAcknowledgmentDialog.tsx` |
| `step` | `choose` | compara | `src/components/MFAEnroll.tsx` |
| `step` | `confirm` | compara | `src/components/PolicyAcknowledgmentDialog.tsx` |
| `step` | `intro` | compara | `src/components/PolicyAcknowledgmentDialog.tsx` |
| `step` | `phone` | compara | `src/components/security/MFAPhoneEnroll.tsx` |
| `step` | `qrcode` | compara | `src/components/MFAEnroll.tsx` |
| `step` | `verify` | compara | `src/components/security/MFAPhoneEnroll.tsx` |
| `role` | `Admin` | compara | `src/providers/AuthProvider.tsx`<br>`supabase/functions/delete-user-data/index.ts` |
| `role` | `Analyst` | escreve | `supabase/functions/admin-invite-user/behavior_test.ts` |
| `role` | `Corpo` | escreve | `src/pages/dev/DesignSystemPage.tsx` |
| `role` | `Legenda` | escreve | `src/pages/dev/DesignSystemPage.tsx` |
| `role` | `Papéis` | escreve | `src/constants/labels.ts` |
| `role` | `admin` | compara, escreve, filtra | `src/components/violations/ViolationDisputeDialog.tsx`<br>`src/guards/index.tsx`<br>`src/pages/ApiKeysPage.tsx`<br>`src/pages/DashboardPage.tsx`<br>`src/pages/RolesPage.tsx`<br>… +17 |
| `role` | `decisor` | escreve | `supabase/functions/sync-fonte-externa/behavior_test.ts` |
| `role` | `inactive` | compara, escreve | `supabase/functions/scim-v2/index.ts`<br>`supabase/functions/scim-v2/provisionRules_test.ts` |
| `role` | `user` | escreve | `src/providers/AuthProvider.tsx`<br>`supabase/functions/admin-invite-user/behavior_test.ts`<br>`supabase/functions/admin-remove-user/behavior_test.ts`<br>`supabase/functions/delete-user-data/behavior_test.ts`<br>`supabase/functions/ocr-screenshot/index.ts`<br>… +1 |
| `consent_state` | `denied` | compara | `src/pages/admin/LiveViewReportPage.tsx` |
| `consent_state` | `granted` | compara | `src/pages/admin/LiveViewReportPage.tsx` |
| `consent_state` | `not_required` | compara | `src/pages/admin/LiveViewReportPage.tsx` |
| `consent_state` | `timeout` | escreve | `src/hooks/useLiveViewSession.ts` |
| `siem_outbox_status` | `pending` | escreve | `src/integrations/supabase/types.ts` |
| `tipo` | `activity` | compara | `supabase/functions/send-scheduled-report/index.ts` |
| `tipo` | `all` | compara | `supabase/functions/analyze-activity/analysisRules.ts` |
| `tipo` | `anomalies` | compara | `supabase/functions/analyze-activity/analysisRules.ts` |
| `tipo` | `attendance` | compara | `supabase/functions/send-scheduled-report/index.ts` |
| `tipo` | `collection` | compara, escreve | `supabase/functions/stix-taxii/index.ts`<br>`supabase/functions/stix-taxii/taxiiRules.ts`<br>`supabase/functions/stix-taxii/taxiiRules_test.ts` |
| `tipo` | `collections` | compara, escreve | `supabase/functions/stix-taxii/index.ts`<br>`supabase/functions/stix-taxii/taxiiRules.ts`<br>`supabase/functions/stix-taxii/taxiiRules_test.ts` |
| `tipo` | `daily` | compara | `supabase/functions/send-scheduled-report/scheduledReportRules.ts` |
| `tipo` | `delete` | compara | `supabase/functions/sync-fonte-externa/test_stubs/db.ts` |
| `tipo` | `desconhecida` | escreve | `supabase/functions/stix-taxii/taxiiRules.ts`<br>`supabase/functions/stix-taxii/taxiiRules_test.ts` |
| `tipo` | `eq` | compara, escreve | `supabase/functions/agent-collector/test_stubs/db.ts`<br>`supabase/functions/mobile-collector/test_stubs/db.ts`<br>`supabase/functions/ocr-screenshot/test_stubs/db.ts`<br>`supabase/functions/pending-employee-violations/test_stubs/db.ts`<br>`supabase/functions/send-webhook/test_stubs/db.ts`<br>… +2 |
| `tipo` | `gte` | compara, escreve | `supabase/functions/pending-employee-violations/test_stubs/db.ts` |
| `tipo` | `hostname` | escreve | `supabase/functions/_shared/stix_test.ts` |
| `tipo` | `in` | compara, escreve | `supabase/functions/agent-collector/test_stubs/db.ts`<br>`supabase/functions/mobile-collector/test_stubs/db.ts`<br>`supabase/functions/ocr-screenshot/test_stubs/db.ts`<br>`supabase/functions/pending-employee-violations/test_stubs/db.ts`<br>`supabase/functions/send-webhook/test_stubs/db.ts`<br>… +2 |
| `tipo` | `insert` | compara | `supabase/functions/sync-fonte-externa/test_stubs/db.ts` |
| `tipo` | `ipv4-addr` | compara, escreve | `supabase/functions/_shared/stix.ts`<br>`supabase/functions/_shared/stix_test.ts` |
| `tipo` | `is` | compara, escreve | `supabase/functions/pending-employee-violations/test_stubs/db.ts`<br>`supabase/functions/slack-dlq-bulk-replay/test_stubs/db.ts` |
| `tipo` | `keystroke` | compara | `supabase/functions/send-scheduled-report/index.ts` |
| `tipo` | `manifest` | compara, escreve | `supabase/functions/stix-taxii/index.ts`<br>`supabase/functions/stix-taxii/taxiiRules.ts`<br>`supabase/functions/stix-taxii/taxiiRules_test.ts` |
| `tipo` | `mapeamento` | escreve | `src/pages/admin/SsoSettingsPage.tsx` |
| `tipo` | `mes` | compara, escreve | `src/pages/admin/FinopsPage.tsx` |
| `tipo` | `monthly` | compara | `supabase/functions/send-scheduled-report/scheduledReportRules.ts` |
| `tipo` | `mrkdwn` | escreve | `supabase/functions/_shared/slackReplay.ts` |
| `tipo` | `objects` | escreve | `supabase/functions/stix-taxii/taxiiRules.ts`<br>`supabase/functions/stix-taxii/taxiiRules_test.ts` |
| `tipo` | `objeto` | compara, escreve | `supabase/functions/stix-taxii/index.ts`<br>`supabase/functions/stix-taxii/taxiiRules.ts`<br>`supabase/functions/stix-taxii/taxiiRules_test.ts` |
| `tipo` | `patterns` | compara | `supabase/functions/analyze-activity/analysisRules.ts` |
| `tipo` | `politica_nao_informada` | escreve | `supabase/functions/process-violation-alert/violationRules.ts` |
| `tipo` | `polygon` | compara | `supabase/functions/check-geofence/geoRules.ts` |
| `tipo` | `productivity` | compara | `supabase/functions/analyze-activity/analysisRules.ts`<br>`supabase/functions/send-scheduled-report/index.ts` |
| `tipo` | `provedor` | compara, escreve | `src/pages/admin/SsoSettingsPage.tsx` |
| `tipo` | `raiz` | compara, escreve | `supabase/functions/stix-taxii/index.ts`<br>`supabase/functions/stix-taxii/taxiiRules.ts`<br>`supabase/functions/stix-taxii/taxiiRules_test.ts` |
| `tipo` | `regex` | compara, escreve | `supabase/functions/pending-employee-violations/test_stubs/db.ts` |
| `tipo` | `select` | compara, escreve | `supabase/functions/sync-fonte-externa/test_stubs/db.ts` |
| `tipo` | `string` | compara | `supabase/functions/generate-report/reportRules.ts` |
| `tipo` | `summary` | compara | `supabase/functions/analyze-activity/analysisRules.ts` |
| `tipo` | `token` | compara, escreve | `src/pages/admin/SsoSettingsPage.tsx` |
| `tipo` | `update` | compara | `supabase/functions/sync-fonte-externa/test_stubs/db.ts` |
| `tipo` | `upsert` | compara | `supabase/functions/sync-fonte-externa/test_stubs/db.ts` |
| `tipo` | `violations` | compara | `supabase/functions/send-scheduled-report/index.ts` |
| `tipo` | `weekly` | compara | `supabase/functions/send-scheduled-report/scheduledReportRules.ts` |
| `estado` | `degraded` | compara | `supabase/functions/health-check/healthRules.ts` |
| `estado` | `healthy` | compara | `supabase/functions/health-check/healthRules.ts` |
| `situacao` | `inactive` | compara | `supabase/functions/sync-fonte-externa/index.ts` |

### E.4 Enums e listas de valores

| Nome | Valores | Onde |
|---|---|---|
| app_role | `admin`, `user`, `Admin`, `Analyst`, `Manager`, `User` | banco |
| siem_connector_type | `splunk_hec`, `microsoft_sentinel`, `syslog_cef`, `generic_webhook` | banco |
| siem_event_type | `security_violation`, `dlp_incident`, `ueba_anomaly`, `auth_event`, `policy_change` | banco |
| siem_outbox_status | `pending`, `sent`, `failed`, `dead_letter` | banco |
| user_role_type | `viewer`, `supervisor`, `manager`, `admin`, `super_admin` | banco |
| violation_rule_type | `blocked_site`, `blocked_keyword`, `blocked_app`, `blocked_file_extension`, `work_hours` | banco |
| DisplayServer | x11 \| wayland \| not-linux | `desktop-agent/src/services/displayServer.ts` |
| END_REASONS | "user_stopped", "viewer_stopped", "os_stopped", "max_duration", "agent_shutdown", "error", | `desktop-agent/src/services/liveViewProtocol.ts` |
| CloudFallbackReason | sem_motor_local \| imagem_grande \| confianca_baixa | `desktop-agent/src/services/ocrCloud.ts` |
| PermissionKind | screen \| accessibility | `desktop-agent/src/services/permissions.ts` |
| PermissionStatus | granted \| denied \| not-applicable \| unknown | `desktop-agent/src/services/permissions.ts` |
| EmptyStateType | no-data \| no-results \| no-users \| no-files \| no-activity \| no-violations \| no-reports \| no-settings \| error \| offline \| no-permission \| coming-soon \| no-database \| no-filters \| no-schedule \| custom | `src/components/EmptyStates.tsx` |
| HeatmapColorScale | info \| success \| warning | `src/components/dashboard/heatmaps.tsx` |
| ChartType | line \| bar \| area \| pie | `src/components/dashboard/chart/ChartTypeSwitcher.tsx` |
| AlertSeverity | critical \| high \| medium \| low | `src/components/security/SecurityAlertsTab.tsx` |
| LoginEventType | login_success \| login_failed \| new_device \| logout | `src/components/security/SessionHistoryTab.tsx` |
| StatusType | active \| inactive \| pending \| success \| error \| warning \| info \| loading \| paused \| stopped \| online \| offline \| visible \| hidden \| locked \| unlocked \| secure \| insecure \| verified \| idle \| busy \| default | `src/components/ui/StatusBadge.tsx` |
| PUBLIC_ROUTES | ROUTES.LOGIN, ROUTES.REGISTER, ROUTES.FORGOT_PASSWORD, ROUTES.RESET_PASSWORD, ROUTES.VERIFY_EMAIL, | `src/constants/routes.ts` |
| ADMIN_ROUTES | ROUTES.ADMIN, ROUTES.ADMIN_USERS, ROUTES.ADMIN_ROLES, ROUTES.ADMIN_DEPARTMENTS, ROUTES.ADMIN_TEAMS, ROUTES.ADMIN_AUDIT, ROUTES.ADMIN_SECURITY, ROUTES.ADMIN_COMPLIANCE_FRAMEWORKS, ROUTES.ADMIN_SCREEN_PRIVACY, ROUTES.ADMIN_FINOPS, ROUTES.ADMIN_DISASTER_RECOVERY, ROUTES.ADMIN_FORENSICS, ROUTES.ADMIN_BE … | `src/constants/routes.ts` |
| SETTINGS_ROUTES | ROUTES.SETTINGS, ROUTES.SETTINGS_PROFILE, ROUTES.SETTINGS_SECURITY, ROUTES.SETTINGS_NOTIFICATIONS, ROUTES.SETTINGS_INTEGRATIONS, ROUTES.SETTINGS_BILLING, ROUTES.SETTINGS_API, | `src/constants/routes.ts` |
| ToastVariant | default \| destructive \| success \| warning \| info | `src/hooks/use-toast.ts` |
| AIInsightType | anomaly \| trend \| recommendation \| prediction | `src/hooks/useAIInsights.ts` |
| AnomalySeverity | low \| medium \| high \| critical | `src/hooks/useAnomalyDetection.ts` |
| ProductivityCategory | productive \| neutral \| unproductive | `src/hooks/useAppCategories.ts` |
| AppType | application \| website \| domain | `src/hooks/useAppCategories.ts` |
| LANGUAGES | "pt-BR", "en", "es" | `src/hooks/useAppConfigPage.ts` |
| AppRuleStatus | allowed \| blocked \| monitored | `src/hooks/useApplicationRules.ts` |
| AppRuleCategory | productivity \| communication \| entertainment \| development \| other | `src/hooks/useApplicationRules.ts` |
| AUDIT_QUERY_KEY | "audit-trail" | `src/hooks/useAuditTrail.ts` |
| AUDIT_ACTIONS | "create", "update", "delete", "view", "export" | `src/hooks/useAuditTrail.ts` |
| BurnoutLevel | low \| moderate \| high | `src/hooks/useBehaviorPatterns.ts` |
| AttritionLevel | low \| moderate \| high | `src/hooks/useBehaviorPatterns.ts` |
| BulkActionType | delete \| archive \| restore \| update \| export \| duplicate \| assign \| tag \| status | `src/hooks/useBulkActions.ts` |
| NudgeTom | pausa \| foco \| conversa | `src/hooks/useCoachingNudges.ts` |
| SentimentoTom | positivo \| neutro \| tensionado \| critico | `src/hooks/useCollaborationSentiment.ts` |
| ColorBlindMode | none \| protanopia \| deuteranopia \| tritanopia \| achromatopsia | `src/hooks/useColorBlindMode.tsx` |
| CommandSearchResultType | employee \| violation \| activity | `src/hooks/useCommandSearch.ts` |
| ComplianceStatus | compliant \| non-compliant \| partial | `src/hooks/useCompliance.ts` |
| ComplianceSource | medido \| plataforma \| nao_verificavel | `src/hooks/useCompliance.ts` |
| EvidenceStatus | pending \| met \| not_met \| not_applicable | `src/hooks/useComplianceFrameworks.ts` |
| FingerprintAction | alert \| redact \| block | `src/hooks/useDlpFingerprintsPage.ts` |
| FingerprintSeverity | low \| medium \| high \| critical | `src/hooks/useDlpFingerprintsPage.ts` |
| DsarStatus | pending \| in_progress \| fulfilled \| rejected \| cancelled | `src/hooks/useDsarRequests.ts` |
| DSAR_TYPES | { value: "access", label: "Acesso aos meus dados", artigo: "art. 18, II" }, { value: "portability", label: "Portabilidade", artigo: "art. 18, V" }, { value: "erasure", label: "Eliminação dos meus dados", artigo: "art. 18, VI" }, { value: "rectification", label: "Correção de dados", artigo: "art. 18, … | `src/hooks/useDsarRequests.ts` |
| EdrFornecedor | crowdstrike \| sentinelone \| defender | `src/hooks/useEdrConsole.ts` |
| EdrAcao | isolar_host \| liberar_host \| coletar_triagem \| varrer_host | `src/hooks/useEdrConsole.ts` |
| PeriodoPontos | 7 \| 30 \| all | `src/hooks/useEmployeeGamification.ts` |
| SituacaoAtribuicao | vigente \| futura \| encerrada \| substituida | `src/hooks/useEmployeeSchedules.ts` |
| SEVERIDADES_VIOLACAO | "critical", "high", "medium", "low" | `src/hooks/useEmployeeViolations.ts` |
| ExportFormat | csv \| excel \| pdf \| json | `src/hooks/useExport.ts` |
| FeedbackCategory | geral \| bug \| sugestao \| elogio | `src/hooks/useFeedback.ts` |
| TransferVerdict | allowed \| blocked \| flagged | `src/hooks/useFileTransfers.ts` |
| TransferSensitivity | unclassified \| public \| internal \| confidential \| restricted | `src/hooks/useFileTransfers.ts` |
| TRANSFER_CHANNELS | "usb", "browser_upload", "browser_download", "cloud_sync", "email_attach", "network_share", "print", | `src/hooks/useFileTransfers.ts` |
| DETECTED_TRANSFER_CHANNELS | "usb", "browser_download", "cloud_sync", "print", | `src/hooks/useFileTransfers.ts` |
| PapelEmpresa | cliente \| fornecedor \| transportadora | `src/hooks/useFontesEspelho.ts` |
| ForensicCaseStatus | open \| investigating \| pending_action \| closed | `src/hooks/useForensicCases.ts` |
| ForensicCaseSeverity | low \| medium \| high \| critical | `src/hooks/useForensicCases.ts` |
| ForensicSource | acoes \| infracoes \| dlp \| capturas \| sessoes | `src/hooks/useForensicTimeline.ts` |
| CollaborationProvider | slack \| teams \| jira \| salesforce \| o365 | `src/hooks/useIntegrationMining.ts` |
| LiveViewStatus | idle \| authorizing \| waiting_consent \| waiting_agent \| connecting \| live \| ended \| error | `src/hooks/useLiveViewSession.ts` |
| ConsentState | pending \| granted \| denied \| not_required \| timeout | `src/hooks/useLiveViewSession.ts` |
| IncidentType | dlp_incident \| security_violation | `src/hooks/useMitreMappingPage.ts` |
| SYSTEM_SETTING_KEYS | "screen_capture", "keystroke_monitoring", "mfa_required", "ip_whitelist_enabled", "session_timeout_hours", | `src/hooks/useMonitoringPoliciesPage.ts` |
| COLLECTED_ITEMS | "Capturas de tela periodicas do aparelho corporativo", "Aplicativos e sites abertos durante a jornada", "Atividade e tempo de inatividade do aparelho", "Indicador de digitacao (se houve teclado ativo no periodo, sem guardar o conteudo)", "Transferencias de arquivo e acoes de prevencao a vazamento (D … | `src/hooks/useMonitoringPolicyConsent.ts` |
| PlanKey | free \| starter \| professional \| enterprise | `src/hooks/usePlanChangeRequests.ts` |
| PlanRequestStatus | pending \| contacted \| approved \| rejected \| cancelled | `src/hooks/usePlanChangeRequests.ts` |
| POLICY_ACK_PENDING_QUERY_KEY | "policy-acknowledgments", "pending" | `src/hooks/usePolicyAckPendings.ts` |
| ExemptionState | active \| expired | `src/hooks/usePolicyExemptionsPage.ts` |
| RealtimeEntity | employees \| teams \| security_violations \| attendance_records | `src/hooks/useRealtime.ts` |
| SensitiveAction | change_password \| change_email \| configure_mfa \| disable_mfa \| admin_action \| delete_account \| update_security_settings | `src/hooks/useReauthentication.ts` |
| RecordingStatus | recording \| completed \| failed \| expired | `src/hooks/useRecordingSessions.ts` |
| RetentionSource | empresa \| global \| padrao \| sem-padrao | `src/hooks/useRetentionPoliciesPage.ts` |
| RETENTION_DATA_TYPES | "recordings", "screenshots", "keystrokes", "activity_logs", "violations", "file_transfers", | `src/hooks/useRetentionPoliciesPage.ts` |
| SiemConnectorType | splunk_hec \| microsoft_sentinel \| syslog_cef \| generic_webhook | `src/hooks/useSIEMPage.ts` |
| SiemEventType | security_violation \| dlp_incident \| ueba_anomaly \| auth_event \| policy_change | `src/hooks/useSIEMPage.ts` |
| SiemOutboxStatus | pending \| sent \| failed \| dead_letter | `src/hooks/useSIEMPage.ts` |
| ConnectorHealth | active \| paused \| failing \| inactive | `src/hooks/useSIEMPage.ts` |
| RiskLevel | low \| medium \| high \| critical | `src/hooks/useSecurityPosture.ts` |
| ViolationStatus | open \| acknowledged \| investigating \| resolved \| dismissed \| escalated | `src/hooks/useSecurityViolations.ts` |
| SsoProtocol | saml \| oidc | `src/hooks/useSsoProviders.ts` |
| ViolationActionType | acknowledge \| investigate \| warn \| escalate \| resolve \| dismiss \| reopen | `src/hooks/useViolationActions.ts` |
| DisputeCategory | false_positive \| misclassified \| context_missing \| policy_unclear \| technical_error \| other | `src/hooks/useViolationDisputes.ts` |
| DisputeStatus | pending \| under_review \| approved \| rejected \| withdrawn | `src/hooks/useViolationDisputes.ts` |
| RuleType | blocked_site \| blocked_keyword \| blocked_app \| blocked_file_extension \| work_hours | `src/hooks/useViolationRulesPage.ts` |
| RuleSeverity | low \| medium \| high \| critical | `src/hooks/useViolationRulesPage.ts` |
| ViolationSeverity | low \| medium \| high \| critical | `src/hooks/useViolationsPage.ts` |
| ViolationStatus | open \| investigating \| resolved \| dismissed | `src/hooks/useViolationsPage.ts` |
| InsightSeverity | positive \| warning \| critical \| info | `src/hooks/useWeeklyProductivityInsights.ts` |
| WEEKDAYS | { value: 1, label: "Segunda", short: "Seg" }, { value: 2, label: "Terça", short: "Ter" }, { value: 3, label: "Quarta", short: "Qua" }, { value: 4, label: "Quinta", short: "Qui" }, { value: 5, label: "Sexta", short: "Sex" }, { value: 6, label: "Sábado", short: "Sáb" }, { value: 0, label: "Domingo", s … | `src/hooks/useWorkSchedulesPage.ts` |
| SupportedLanguage | pt-BR \| en-US \| es \| fr \| de \| it | `src/i18n/index.ts` |
| Severity | critical \| high \| medium \| low | `src/lib/severity.ts` |
| SeverityBadgeVariant | destructive \| warning \| secondary \| outline | `src/lib/severity.ts` |
| RiskLevel | low \| medium \| high \| critical | `src/lib/uebaLevels.ts` |
| FactorType | totp \| phone | `src/lib/mfa/mfaSimulator.ts` |
| FactorStatus | unverified \| verified | `src/lib/mfa/mfaSimulator.ts` |
| MFAErrorCode | invalid_code \| expired \| locked \| not_found \| already_verified \| not_verified \| too_many_pending \| sms_cooldown \| invalid_input | `src/lib/mfa/mfaSimulator.ts` |
| Permission | read \| write \| delete \| admin \| * | `src/lib/permissions/index.ts` |
| Resource | employees \| activities \| reports \| alerts \| settings \| users \| geofences \| dlp \| ueba \| audit_logs \| devices \| integrations \| billing | `src/lib/permissions/index.ts` |
| Role | admin \| manager \| analyst \| viewer \| security_officer \| hr | `src/lib/permissions/index.ts` |
| Period | day \| week \| month | `src/pages/dashboard/dashboardData.ts` |
| TimeGranularity | minute \| hour \| day \| week \| month \| quarter \| year | `src/types/analytics.types.ts` |
| MetricType | count \| sum \| average \| min \| max \| percentile \| rate | `src/types/analytics.types.ts` |
| TrendDirection | up \| down \| stable | `src/types/analytics.types.ts` |
| WidgetType | metric_card \| line_chart \| bar_chart \| pie_chart \| area_chart \| heatmap \| table \| list \| map \| gauge \| sparkline \| custom | `src/types/analytics.types.ts` |
| FilterOperator | eq \| neq \| gt \| gte \| lt \| lte \| in \| not_in \| like \| not_like \| between \| is_null \| is_not_null | `src/types/analytics.types.ts` |
| HttpMethod | GET \| POST \| PUT \| PATCH \| DELETE | `src/types/api.types.ts` |
| FilterOperatorType | eq \| neq \| gt \| gte \| lt \| lte \| like \| ilike \| in \| nin \| between \| is_null \| is_not_null | `src/types/api.types.ts` |
| ApiErrorCode | BAD_REQUEST \| UNAUTHORIZED \| FORBIDDEN \| NOT_FOUND \| METHOD_NOT_ALLOWED \| CONFLICT \| UNPROCESSABLE_ENTITY \| TOO_MANY_REQUESTS \| INTERNAL_SERVER_ERROR \| SERVICE_UNAVAILABLE \| GATEWAY_TIMEOUT \| VALIDATION_ERROR \| AUTHENTICATION_ERROR \| AUTHORIZATION_ERROR \| RESOURCE_NOT_FOUND \| RESOURCE_CONFLICT \| RATE_LIMIT_EXCEEDED | `src/types/api.types.ts` |
| ApiKeyType | live \| test \| restricted | `src/types/apiKey.ts` |
| ApiKeyStatus | active \| expired \| revoked \| suspended | `src/types/apiKey.ts` |
| ApiScope | employees:read \| employees:write \| activities:read \| activities:write \| screenshots:read \| screenshots:write \| alerts:read \| alerts:write \| reports:read \| reports:write \| users:read \| users:write \| teams:read \| teams:write \| settings:read \| settings:write \| webhooks:read \| webhooks:write \| analytics:read \| billing:read \| billing:write \| * | `src/types/apiKey.ts` |
| ApplicationCategory | productivity \| communication \| development \| design \| entertainment \| social \| utilities \| browser \| office \| finance \| education \| other | `src/types/application.ts` |
| ProductivityType | productive \| neutral \| unproductive \| custom | `src/types/application.ts` |
| AttachmentResourceType | comment \| report \| alert \| employee \| project \| message \| document | `src/types/attachment.ts` |
| AuditAction | create \| read \| update \| delete \| login \| logout \| export \| import \| enable \| disable \| approve \| reject \| invite \| revoke \| download \| upload \| archive \| restore | `src/types/auditLog.ts` |
| AuditCategory | authentication \| authorization \| user_management \| team_management \| settings \| data_access \| report \| alert \| integration \| billing \| system \| security | `src/types/auditLog.ts` |
| AuditResource | user \| team \| department \| project \| employee \| activity \| screenshot \| alert \| report \| setting \| integration \| api_key \| webhook \| role \| permission \| session \| export \| import | `src/types/auditLog.ts` |
| AuthProvider | email \| google \| github \| microsoft \| saml \| oidc | `src/types/auth.types.ts` |
| MFAMethod | totp \| sms \| email \| webauthn | `src/types/auth.types.ts` |
| SessionStatus | active \| expired \| revoked | `src/types/auth.types.ts` |
| UserRole | super_admin \| org_admin \| admin \| manager \| supervisor \| user \| viewer \| guest | `src/types/auth.types.ts` |
| AuthErrorCode | invalid_credentials \| user_not_found \| email_not_verified \| account_disabled \| account_locked \| mfa_required \| mfa_invalid \| password_too_weak \| email_already_registered \| invalid_token \| token_expired \| rate_limited \| server_error | `src/types/auth.types.ts` |
| PermissionAction | create \| read \| update \| delete \| manage \| export \| import \| * | `src/types/auth.types.ts` |
| AuthAuditEvent | sign_in \| sign_out \| sign_up \| password_reset_request \| password_reset_complete \| password_change \| mfa_enable \| mfa_disable \| mfa_verify \| session_revoke \| role_change \| permission_change \| account_lock \| account_unlock | `src/types/auth.types.ts` |
| BillingStatus | active \| past_due \| suspended \| cancelled | `src/types/billing.ts` |
| InvoiceStatus | draft \| pending \| paid \| overdue \| cancelled \| refunded | `src/types/billing.ts` |
| CategoryType | application \| activity \| alert \| report \| document \| project \| custom | `src/types/category.ts` |
| ChartType | line \| bar \| area \| pie \| donut \| scatter \| radar \| heatmap \| treemap \| funnel \| gauge \| sparkline \| composed | `src/types/chart.ts` |
| CommentResourceType | employee \| activity \| screenshot \| alert \| report \| project \| task | `src/types/comment.ts` |
| Status | idle \| loading \| success \| error | `src/types/common.ts` |
| Size | xs \| sm \| md \| lg \| xl | `src/types/common.ts` |
| Variant | default \| primary \| secondary \| success \| warning \| danger \| info | `src/types/common.ts` |
| Alignment | left \| center \| right | `src/types/common.ts` |
| Direction | horizontal \| vertical | `src/types/common.ts` |
| Position | top \| right \| bottom \| left | `src/types/common.ts` |
| Theme | light \| dark \| system | `src/types/common.ts` |
| DeviceType | desktop \| laptop \| mobile \| tablet \| workstation \| server | `src/types/device.ts` |
| DevicePlatform | windows \| macos \| linux \| ios \| android \| chromeos | `src/types/device.ts` |
| DeviceStatus | online \| offline \| idle \| busy \| maintenance \| suspended \| retired | `src/types/device.ts` |
| EmployeeStatus | active \| inactive \| suspended \| pending | `src/types/employee.types.ts` |
| EmployeeRole | admin \| manager \| supervisor \| employee \| contractor | `src/types/employee.types.ts` |
| ActivityType | application \| website \| idle \| meeting \| break \| offline | `src/types/employee.types.ts` |
| AttendanceStatus | present \| absent \| late \| half_day \| remote \| holiday \| sick_leave \| vacation | `src/types/employee.types.ts` |
| DeviceType | desktop \| laptop \| mobile \| tablet | `src/types/employee.types.ts` |
| ErrorCode | AUTH_INVALID_CREDENTIALS \| AUTH_EXPIRED_TOKEN \| AUTH_UNAUTHORIZED \| FORBIDDEN \| NOT_FOUND \| VALIDATION_ERROR \| SERVER_ERROR \| NETWORK_ERROR | `src/types/error.types.ts` |
| Severity | low \| medium \| high \| critical | `src/types/error.types.ts` |
| ExportType | manual \| scheduled \| automated | `src/types/export.ts` |
| ExportResourceType | employees \| activities \| screenshots \| alerts \| reports \| users \| teams \| audit_logs \| analytics | `src/types/export.ts` |
| ExportFormat | csv \| xlsx \| json \| pdf \| xml | `src/types/export.ts` |
| ExportStatus | pending \| processing \| completed \| failed \| cancelled \| expired | `src/types/export.ts` |
| FilterOperator | eq \| ne \| gt \| gte \| lt \| lte \| in \| nin \| contains \| startsWith \| endsWith \| between \| isNull \| isNotNull \| isEmpty \| isNotEmpty | `src/types/filter.ts` |
| FilterType | string \| number \| boolean \| date \| datetime \| array \| enum | `src/types/filter.ts` |
| FormFieldType | text \| email \| password \| number \| tel \| url \| textarea \| select \| multiselect \| checkbox \| radio \| switch \| date \| time \| datetime \| daterange \| file \| image \| color \| slider \| rating \| autocomplete \| tags \| richtext \| code \| json \| custom | `src/types/form.ts` |
| FormMode | create \| edit \| view \| clone | `src/types/form.ts` |
| GeofenceType | circle \| polygon \| rectangle | `src/types/geofence.types.ts` |
| ImportResourceType | employees \| users \| teams \| departments \| projects \| applications \| categories | `src/types/import.ts` |
| ImportFormat | csv \| xlsx \| json \| xml | `src/types/import.ts` |
| ImportStatus | pending \| validating \| validated \| processing \| completed \| partial \| failed \| cancelled | `src/types/import.ts` |
| IntegrationType | communication \| storage \| calendar \| project_management \| hr \| identity \| analytics \| notification \| custom | `src/types/integration.ts` |
| IntegrationProvider | slack \| teams \| google_workspace \| microsoft_365 \| jira \| asana \| trello \| github \| gitlab \| okta \| azure_ad \| salesforce \| hubspot \| zapier \| webhook \| custom | `src/types/integration.ts` |
| IntegrationStatus | pending \| connecting \| connected \| error \| disconnected \| suspended | `src/types/integration.ts` |
| NotificationType | alert \| warning \| info \| success \| error \| system \| task \| mention \| reminder | `src/types/notification.ts` |
| NotificationCategory | security \| productivity \| compliance \| system \| team \| report \| billing \| account | `src/types/notification.ts` |
| NotificationPriority | low \| normal \| high \| urgent | `src/types/notification.ts` |
| NotificationChannel | in_app \| email \| push \| sms \| slack \| webhook | `src/types/notification.ts` |
| NotificationStatus | pending \| sent \| delivered \| read \| dismissed \| failed | `src/types/notification.ts` |
| PermissionResource | users \| teams \| departments \| projects \| employees \| activities \| screenshots \| alerts \| reports \| settings \| integrations \| api_keys \| webhooks \| billing \| audit_logs \| roles \| permissions \| * | `src/types/permission.ts` |
| PermissionAction | create \| read \| update \| delete \| manage \| export \| import \| approve \| * | `src/types/permission.ts` |
| PermissionScope | own \| team \| department \| organization \| all | `src/types/permission.ts` |
| PolicyType | privacy \| security \| acceptable_use \| monitoring \| compliance \| custom | `src/types/policy.types.ts` |
| ProjectStatus | planning \| active \| on_hold \| completed \| cancelled \| archived | `src/types/project.ts` |
| ProjectPriority | low \| medium \| high \| critical | `src/types/project.ts` |
| ProjectRole | owner \| manager \| developer \| designer \| qa \| viewer | `src/types/project.ts` |
| ReportType | productivity \| violations \| attendance \| activity \| security \| compliance \| executive \| custom | `src/types/report.types.ts` |
| ReportFormat | pdf \| csv \| excel \| json \| html | `src/types/report.types.ts` |
| ReportFrequency | once \| daily \| weekly \| biweekly \| monthly \| quarterly \| yearly | `src/types/report.types.ts` |
| ReportStatus | draft \| generating \| completed \| failed \| scheduled | `src/types/report.types.ts` |
| ColumnType | string \| number \| date \| datetime \| boolean \| currency \| percentage \| duration | `src/types/report.types.ts` |
| AggregateFunction | sum \| avg \| min \| max \| count \| count_distinct | `src/types/report.types.ts` |
| ChartType | bar \| line \| pie \| doughnut \| area \| scatter \| heatmap | `src/types/report.types.ts` |
| HttpMethod | GET \| POST \| PUT \| PATCH \| DELETE | `src/types/request.types.ts` |
| RoleType | super_admin \| admin \| manager \| supervisor \| analyst \| viewer \| custom | `src/types/role.ts` |
| RuleType | monitoring \| alert \| automation \| violation \| security | `src/types/rule.types.ts` |
| ConditionOperator | equals \| not_equals \| contains \| not_contains \| greater_than \| less_than \| in \| not_in \| regex | `src/types/rule.types.ts` |
| ActionType | notify \| block \| log \| escalate \| webhook \| email \| slack | `src/types/rule.types.ts` |
| ScheduleType | work \| break \| vacation \| holiday \| custom | `src/types/schedule.types.ts` |
| ImageFormat | png \| jpg \| webp | `src/types/screenshot.ts` |
| FlagType | inappropriate_content \| sensitive_data \| policy_violation \| suspicious_activity \| manual_review \| ai_flagged | `src/types/screenshot.ts` |
| FilterOperator | eq \| ne \| gt \| gte \| lt \| lte \| in \| nin \| contains \| startsWith \| endsWith \| range | `src/types/search.types.ts` |
| SessionType | web \| mobile \| desktop \| api \| oauth | `src/types/session.ts` |
| SessionStatus | active \| expired \| revoked \| locked | `src/types/session.ts` |
| SortDirection | asc \| desc | `src/types/sort.ts` |
| NullsPosition | first \| last | `src/types/sort.ts` |
| SortType | string \| number \| date \| boolean \| custom | `src/types/sort.ts` |
| SubscriptionStatus | trialing \| active \| past_due \| paused \| cancelled \| expired \| incomplete | `src/types/subscription.ts` |
| ChangeType | upgrade \| downgrade \| cancel \| pause \| resume \| renew | `src/types/subscription.ts` |
| TagType | general \| priority \| status \| custom | `src/types/tag.ts` |
| TeamRole | leader \| manager \| member \| viewer | `src/types/team.ts` |
| TemplateType | email \| notification \| report \| document \| message \| webhook | `src/types/template.types.ts` |
| VariableType | string \| number \| boolean \| date \| array \| object | `src/types/template.types.ts` |
| UserStatus | active \| inactive \| pending \| suspended \| deleted | `src/types/user.ts` |
| WebhookEvent | employee.created \| employee.updated \| employee.deleted \| activity.created \| activity.updated \| screenshot.captured \| alert.triggered \| alert.resolved \| report.generated \| user.created \| user.updated \| user.deleted \| team.created \| team.updated \| violation.detected \| integration.connected \| integration.disconnected \| * | `src/types/webhook.ts` |
| WebhookStatus | active \| paused \| failed \| disabled | `src/types/webhook.ts` |
| DeliveryStatus | pending \| success \| failed \| retrying | `src/types/webhook.ts` |
| Severity | low \| medium \| high \| critical | `supabase/functions/_shared/agentEvents.ts` |
| AttritionLevel | low \| moderate \| high | `supabase/functions/_shared/attrition.ts` |
| BEHAVIORAL_FEATURES | "daily_keystrokes", "daily_clicks", "daily_apps_used", "weekend_activity_ratio", "night_activity_ratio", "clipboard_dlp_matches_per_day", "screenshot_violations_per_day", "work_hours_start", "work_hours_end", | `supabase/functions/_shared/behavioralFeatures.ts` |
| BurnoutLevel | low \| moderate \| high | `supabase/functions/_shared/burnout.ts` |
| NudgeTom | pausa \| foco \| conversa | `supabase/functions/_shared/coaching.ts` |
| DlpSeverity | low \| medium \| high \| critical | `supabase/functions/_shared/dlpAlert.ts` |
| EdrFornecedor | crowdstrike \| sentinelone \| defender | `supabase/functions/_shared/edr.ts` |
| EdrSeveridade | low \| medium \| high \| critical | `supabase/functions/_shared/edr.ts` |
| EdrAcao | isolar_host \| liberar_host \| coletar_triagem \| varrer_host | `supabase/functions/_shared/edr.ts` |
| END_REASONS | "user_stopped", "viewer_stopped", "os_stopped", "max_duration", "agent_shutdown", "error", | `supabase/functions/_shared/liveViewSessions.ts` |
| Plan | free \| starter \| professional \| enterprise | `supabase/functions/_shared/rateLimitTiered.ts` |
| PlaybookSeverity | low \| medium \| high \| critical | `supabase/functions/_shared/responsePlaybook.ts` |
| RetentionDataType | recordings \| screenshots \| keystrokes \| activity_logs \| violations \| file_transfers | `supabase/functions/_shared/retention.ts` |
| AppRole | admin \| user \| Admin \| Analyst \| Manager \| User | `supabase/functions/_shared/scim.ts` |
| SCIM_USER_ATTRIBUTES | "userName", "name.givenName", "name.familyName", "displayName", "emails", "active", "externalId", "department", "groups", | `supabase/functions/_shared/scim.ts` |
| SCIM_GROUP_ATTRIBUTES | "displayName", "members", "externalId" | `supabase/functions/_shared/scim.ts` |
| SentimentoTom | positivo \| neutro \| tensionado \| critico | `supabase/functions/_shared/sentiment.ts` |
| SiemConnectorType | splunk_hec \| microsoft_sentinel \| syslog_cef \| generic_webhook | `supabase/functions/_shared/siemFormat.ts` |
| Severidade | warning \| critical \| breached | `supabase/functions/_shared/slackReplay.ts` |
| STATUS_SEM_RETRY | 400, 403, 404, 410 | `supabase/functions/_shared/slackReplay.ts` |
| AlertLocale | pt-BR \| en-US \| es | `supabase/functions/_shared/violationEmail.ts` |
| AcaoDeReconhecimento | notified \| acknowledged | `supabase/functions/acknowledge-violation/ackRules.ts` |
| PAPEIS_CONVIDIAVEIS | "user", "admin", "Admin" | `supabase/functions/admin-invite-user/inviteRules.ts` |
| PAPEIS_DE_ADMIN | "admin", "Admin" | `supabase/functions/admin-invite-user/inviteRules.ts` |
| DecisaoDeEscopo | ok \| no_caller_company \| other_company | `supabase/functions/admin-remove-user/removeRules.ts` |
| PAPEIS_DE_ADMIN | "admin", "Admin" | `supabase/functions/admin-remove-user/removeRules.ts` |
| RecusaBase64 | vazio \| invalido \| grande_demais | `supabase/functions/agent-collector/collectorRules.ts` |
| DecisaoDeEscopo | ok \| other_company \| unscoped_employee | `supabase/functions/award-gamification-points/gamificationRules.ts` |
| PAPEIS_DE_ADMIN | "admin", "Admin" | `supabase/functions/award-gamification-points/gamificationRules.ts` |
| SituacaoAlvo | ok \| vazio \| truncado \| erro | `supabase/functions/data-retention-enforcer/retentionRules.ts` |
| ModoEdr | importar \| acionar \| testar | `supabase/functions/edr-sync/edrRules.ts` |
| SeveridadeContestacao | warning \| critical \| breached | `supabase/functions/escalate-dispute-sla/disputeRules.ts` |
| RECURSOS_PERMITIDOS | "employees", "activities", "violations", "devices", "keystroke_logs", "click_logs", | `supabase/functions/export-data/exportRules.ts` |
| COLUNAS_FILTRAVEIS | "id", "agent_id", "device_id", "severity", "status" | `supabase/functions/export-data/exportRules.ts` |
| TIPOS_DE_PEDIDO_QUE_AUTORIZAM | "access", "portability" | `supabase/functions/export-data/exportRules.ts` |
| STATUS_DE_PEDIDO_ABERTO | "pending", "in_progress" | `supabase/functions/export-data/exportRules.ts` |
| InsightType | trend \| anomaly \| recommendation \| prediction | `supabase/functions/generate-insights/insightRules.ts` |
| TIPOS_CALCULAVEIS | "productivity", "violations", "activity", "keystroke", "attendance", "summary", | `supabase/functions/generate-report/reportRules.ts` |
| EscopoToken | public \| temporary \| restricted | `supabase/functions/get-mapbox-token/tokenRules.ts` |
| EstadoServico | healthy \| degraded \| unhealthy | `supabase/functions/health-check/healthRules.ts` |
| EstadoPlataforma | healthy \| degraded \| unhealthy | `supabase/functions/health-check/healthRules.ts` |
| ConsentState | granted \| denied \| not_required \| pending \| timeout | `supabase/functions/live-view-agent/agentRules.ts` |
| EstadoSessao | pending \| active \| ended \| denied \| error | `supabase/functions/live-view-agent/agentRules.ts` |
| Recusa | agent_not_found \| agent_inactive \| forbidden \| rate_limit_admin \| agent_busy \| agent_offline | `supabase/functions/live-view-authorize/liveViewAuth.ts` |
| STATUS_OCUPAM_VAGA | "pending", "active" | `supabase/functions/live-view-authorize/liveViewAuth.ts` |
| TABELAS_BUSCAVEIS | "employees", "violations", "activities" | `supabase/functions/natural-language-query/queryRules.ts` |
| Severidade | low \| medium \| high \| critical | `supabase/functions/predict-anomaly/anomalyRules.ts` |
| NivelRisco | low \| medium \| high \| critical | `supabase/functions/ri[REDACTED]/riskRules.ts` |
| PapelApp | admin \| user | `supabase/functions/scim-v2/provisionRules.ts` |
| ELEVATED_ROLES | "admin", "Admin", "Manager" | `supabase/functions/send-push-notification/pushRules.ts` |
| Janela | 24h \| 7d \| 30d | `supabase/functions/send-scheduled-report/scheduledReportRules.ts` |
| ModoCaos | real \| timeout \| error_429 \| error_500 \| partial_failure | `supabase/functions/slack-fallback-test/fallbackRules.ts` |
| SeveridadeMttr | warning \| critical | `supabase/functions/slack-mttr-monitor/mttrRules.ts` |
| SeveridadeSlack | warning \| critical \| breached | `supabase/functions/slack-notify/slackRules.ts` |
| SeveridadeSlack | warning \| critical \| breached | `supabase/functions/slack-weekly-digest/digestRules.ts` |
| SEVERIDADES_CONHECIDAS | "low", "medium", "high", "critical" | `supabase/functions/slack-weekly-digest/digestRules.ts` |
| Impacto | low \| medium \| high | `supabase/functions/smart-recommendations/recommendationRules.ts` |
| Contexto | general \| security \| productivity \| policy \| resource | `supabase/functions/smart-recommendations/recommendationRules.ts` |
| FONTES_VALIDAS | "singu", "departamento_pessoal", "promo_gifts" | `supabase/functions/sync-fonte-externa/syncRules.ts` |
| Tendencia | increasing \| decreasing \| stable | `supabase/functions/trend-forecasting/forecastRules.ts` |
| METRICAS_VALIDAS | "activity", "violations", "productivity" | `supabase/functions/trend-forecasting/forecastRules.ts` |
| RecusaBase64 | grande_demais \| invalido \| vazio | `supabase/functions/upload-recording-chunk/uploadRules.ts` |

## F. Validações de entrada

### F.1 Schemas Zod

- **requestSchema** (`src/components/auth/PasswordResetRequestForm.tsx`, z.object):
  ```ts
  { email: z.string().email('Email inválido'), name: z.string().min(2, 'Nome muito curto').optional(), reason: z.string().optional(), }
  ```
- **changePasswordSchema** (`src/components/security/ChangePasswordForm.tsx`, z.object, encadeia refine):
  ```ts
  { currentPassword: z.string().min(1, 'Informe sua senha atual'), newPassword: passwordSchema, confirmPassword: z.string().min(1, 'Confirme a nova senha'), }
  ```
  - Regras cruzadas (refine): “As senhas não coincidem” · “A nova senha deve ser diferente da atual”
- **emailSchema** (`src/lib/schemas.ts`, z.string):
  ```ts
  
  ```
- **passwordSchema** (`src/lib/schemas.ts`, z.string):
  ```ts
  
  ```
- **nameSchema** (`src/lib/schemas.ts`, z.string):
  ```ts
  
  ```
- **idSchema** (`src/lib/schemas.ts`, z.string):
  ```ts
  
  ```
- **dateSchema** (`src/lib/schemas.ts`, z.string):
  ```ts
  
  ```
- **phoneSchema** (`src/lib/schemas.ts`, z.string, encadeia optional):
  ```ts
  
  ```
- **loginSchema** (`src/lib/schemas.ts`, z.object):
  ```ts
  { email: emailSchema, password: z.string().min(1, 'Senha é obrigatória'), }
  ```
- **registerSchema** (`src/lib/schemas.ts`, z.object):
  ```ts
  { name: nameSchema, email: emailSchema, password: passwordSchema, company: z.string().min(2, 'Nome da empresa é obrigatório').max(100), }
  ```
- **forgotPasswordSchema** (`src/lib/schemas.ts`, z.object):
  ```ts
  { email: emailSchema, }
  ```
- **employeeSchema** (`src/lib/schemas.ts`, z.object):
  ```ts
  { name: nameSchema, email: emailSchema.optional().or(z.literal('')), phone: phoneSchema, department: z.string().max(100).optional(), position: z.string().max(100).optional(), status: z.enum(['active', 'inactive', 'suspended']).default('active'), hire_date: dateSchema.optional(), notes: z.string().max(1000).optional(), }
  ```
- **teamSchema** (`src/lib/schemas.ts`, z.object):
  ```ts
  { name: nameSchema, description: z.string().max(500, 'Máximo 500 caracteres').optional(), leader_id: z.string().uuid().optional().nullable(), }
  ```
- **departmentSchema** (`src/lib/schemas.ts`, z.object):
  ```ts
  { name: nameSchema, description: z.string().max(500).optional(), manager_id: z.string().uuid().optional().nullable(), }
  ```
- **geofenceSchema** (`src/lib/schemas.ts`, z.object):
  ```ts
  { name: nameSchema, description: z.string().max(500).optional(), latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180), radius_meters: z.number().min(10, 'Mínimo 10m').max(50000, 'Máximo 50km'), is_active: z.boolean().default(true), }
  ```
- **alertRuleSchema** (`src/lib/schemas.ts`, z.object):
  ```ts
  { name: nameSchema, description: z.string().max(500).optional(), severity: z.enum(['low', 'medium', 'high', 'critical']), condition_type: z.string().min(1, 'Tipo de condição obrigatório'), threshold: z.number().min(0).optional(), is_active: z.boolean().default(true), }
  ```
- **webhookSchema** (`src/lib/schemas.ts`, z.object):
  ```ts
  { name: nameSchema, url: z.string().url('URL inválida'), events: z.array(z.string()).min(1, 'Selecione ao menos 1 evento'), is_active: z.boolean().default(true), secret: z.string().min(16, 'Mínimo 16 caracteres').optional(), }
  ```
- **internetAccessRuleSchema** (`src/lib/schemas.ts`, z.object):
  ```ts
  { employee_name: z.string().min(1, 'Funcionário obrigatório'), access_level: z.enum(['full', 'restricted', 'blocked']), blocked_sites: z.array(z.string().url('URL inválida')).optional(), allowed_sites: z.array(z.string().url('URL inválida')).optional(), notes: z.string().max(500).optional(), }
  ```
- **securityPolicySchema** (`src/lib/schemas.ts`, z.object):
  ```ts
  { name: nameSchema, description: z.string().min(10, 'Mínimo 10 caracteres').max(1000), category: z.string().min(1, 'Categoria obrigatória'), enabled: z.boolean().default(true), }
  ```
- **workScheduleSchema** (`src/lib/schemas.ts`, z.object):
  ```ts
  { name: nameSchema, description: z.string().max(500).optional(), start_time: z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:MM'), end_time: z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:MM'), days_of_week: z.array(z.number().min(0).max(6)).min(1, 'Selecione ao menos 1 dia'), is_active: z.boolean().default(true), }
  ```
- **reportSchema** (`src/lib/schemas.ts`, z.object):
  ```ts
  { title: nameSchema, description: z.string().max(500).optional(), type: z.enum(['productivity', 'security', 'attendance', 'custom']), date_range_start: dateSchema, date_range_end: dateSchema, format: z.enum(['pdf', 'csv', 'xlsx']).default('pdf'), }
  ```
- **schema** (`src/pages/EmployeeCreatePage.tsx`, z.object):
  ```ts
  { name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"), email: z.string().email("Email inválido"), department: z.string().min(1, "Departamento é obrigatório"), position: z.string().min(1, "Cargo é obrigatório"), status: z.enum(["active", "inactive", "vacation", "leave"]), phone: z.string().optional(), notes: z.string().optional(), }
  ```
- **schema** (`src/pages/ForgotPasswordPage.tsx`, z.object):
  ```ts
  { email: z.string().email("Email inválido"), }
  ```
- **EmployeeSchema** (`src/types/validation.types.ts`, z.object):
  ```ts
  { id: z.string().uuid().optional(), first_name: z.string().min(2, 'Nome muito curto'), last_name: z.string().min(2, 'Sobrenome muito curto'), email: z.string().email('Email inválido'), company_id: z.string().uuid(), role: z.enum(['admin', 'manager', 'employee']), status: z.enum(['active', 'inactive', 'suspended']).default('active'), }
  ```
- **LoginSchema** (`src/types/validation.types.ts`, z.object):
  ```ts
  { email: z.string().email('Email inválido'), password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'), }
  ```
- **emailSchema** (`src/validators/schemas.ts`, z.string):
  ```ts
  
  ```
- **phoneSchema** (`src/validators/schemas.ts`, z.string, encadeia optional):
  ```ts
  
  ```
- **uuidSchema** (`src/validators/schemas.ts`, z.string):
  ```ts
  
  ```
- **dateStringSchema** (`src/validators/schemas.ts`, z.string):
  ```ts
  
  ```
- **nonEmptyString** (`src/validators/schemas.ts`, z.string):
  ```ts
  
  ```
- **passwordSchema** (`src/validators/schemas.ts`, z.string):
  ```ts
  
  ```
- **employeeCreateSchema** (`src/validators/schemas.ts`, z.object):
  ```ts
  { name: nonEmptyString.max(255, 'Nome muito longo'), email: emailSchema.optional().or(z.literal('')), phone: phoneSchema, department: z.string().max(100).optional(), position: z.string().max(100).optional(), team_id: uuidSchema.optional().or(z.literal('')), status: z.enum(['active', 'inactive', 'suspended']).default('active'), avatar_url: z.string().url().optional().or(z.literal('')), hire_date: z.string().optional(), notes: z.string().max(1000).optional(), }
  ```
- **loginSchema** (`src/validators/schemas.ts`, z.object):
  ```ts
  { email: emailSchema, password: z.string().min(1, 'Senha obrigatória'), }
  ```
- **registerSchema** (`src/validators/schemas.ts`, z.object, encadeia refine):
  ```ts
  { email: emailSchema, password: passwordSchema, confirmPassword: z.string(), fullName: nonEmptyString.max(255), }
  ```
  - Regras cruzadas (refine): “Senhas não conferem”
- **forgotPasswordSchema** (`src/validators/schemas.ts`, z.object):
  ```ts
  { email: emailSchema, }
  ```
- **teamCreateSchema** (`src/validators/schemas.ts`, z.object):
  ```ts
  { name: nonEmptyString.max(255), description: z.string().max(500).optional(), leader_id: uuidSchema.optional(), department: z.string().max(100).optional(), }
  ```
- **deviceCreateSchema** (`src/validators/schemas.ts`, z.object):
  ```ts
  { name: nonEmptyString.max(255), device_type: z.enum(['desktop', 'laptop', 'mobile', 'tablet']).default('desktop'), os_name: z.string().max(100).optional(), os_version: z.string().max(50).optional(), mac_address: z.string().regex(/^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$/, 'MAC address inválido').optional().or(z.literal('')), employee_id: uuidSchema.optional(), }
  ```
- **geofenceCreateSchema** (`src/validators/schemas.ts`, z.object):
  ```ts
  { name: nonEmptyString.max(255), description: z.string().max(500).optional(), latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180), radius_meters: z.number().min(10).max(100000).default(500), is_active: z.boolean().default(true), address: z.string().max(500).optional(), }
  ```
- **workScheduleCreateSchema** (`src/validators/schemas.ts`, z.object):
  ```ts
  { name: nonEmptyString.max(255), description: z.string().max(500).optional(), employee_id: uuidSchema, day_of_week: z.number().min(0).max(6), start_time: z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:MM'), end_time: z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:MM'), is_active: z.boolean().default(true), }
  ```
- **applicationRuleSchema** (`src/validators/schemas.ts`, z.object):
  ```ts
  { name: nonEmptyString.max(255), category: z.enum(['development', 'productivity', 'communication', 'entertainment', 'social_media', 'blocked', 'neutral']), status: z.enum(['active', 'inactive']).default('active'), }
  ```
- **alertSchema** (`src/validators/schemas.ts`, z.object):
  ```ts
  { title: nonEmptyString.max(255), description: z.string().max(1000).optional(), severity: z.enum(['critical', 'high', 'medium', 'low']), status: z.enum(['open', 'investigating', 'resolved', 'dismissed']).default('open'), employee_name: z.string().optional(), }
  ```
- **paginationSchema** (`src/validators/schemas.ts`, z.object):
  ```ts
  { page: z.number().int().min(1).default(1), pageSize: z.number().int().min(1).max(100).default(20), sortBy: z.string().optional(), sortOrder: z.enum(['asc', 'desc']).default('desc'), }
  ```
- **dateRangeSchema** (`src/validators/schemas.ts`, z.object, encadeia refine):
  ```ts
  { from: dateStringSchema.optional(), to: dateStringSchema.optional(), }
  ```
  - Regras cruzadas (refine): “Data inicial deve ser anterior à final”
- **uuidSchema** (`supabase/functions/_shared/schemas.ts`, z.string):
  ```ts
  
  ```
- **emailSchema** (`supabase/functions/_shared/schemas.ts`, z.string):
  ```ts
  
  ```
- **dateTimeSchema** (`supabase/functions/_shared/schemas.ts`, z.string):
  ```ts
  
  ```
- **ipAddressSchema** (`supabase/functions/_shared/schemas.ts`, z.string, encadeia optional):
  ```ts
  
  ```
- **agentCollectorSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { employee_id: uuidSchema, device_id: z.string().min(1), data_type: z.enum(['screenshot', 'activity', 'keystroke', 'application', 'website']), data: z.record(z.unknown()), timestamp: dateTimeSchema.optional(), metadata: z.object({ os: z.string().optional(), app_version: z.string().optional(), screen_resolution: z.string().optional(), }).optional(), }
  ```
- **mobileCollectorSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { employee_id: uuidSchema, device_id: z.string().min(1), location: z.object({ latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180), accuracy: z.number().positive().optional(), altitude: z.number().optional(), speed: z.number().optional(), }).optional(), battery_level: z.number().min(0).max(100).optional(), app_usage: z.array(z.object({ app_name: z.string(), duration_seconds: z.number().positive(), })).optional(), timestamp: dateTimeSchema.optional(), }
  ```
- **locationSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180), accuracy: z.number().min(0).optional(), altitude: z.number().optional(), speed: z.number().min(0).optional(), heading: z.number().min(0).max(360).optional(), }
  ```
- **checkGeofenceSchemaV1** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { employee_id: uuidSchema, latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180), accuracy: z.number().positive().optional(), timestamp: dateTimeSchema.optional(), }
  ```
- **checkGeofenceSchemaV2** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { employee_id: uuidSchema, device_id: z.string().min(1).max(255), location: locationSchema, timestamp: dateTimeSchema.optional(), check_all: z.boolean().default(false), geofence_ids: z.array(uuidSchema).optional(), geometry: z.object({ type: z.literal('Polygon'), coordinates: z.array(z.array(z.array(z.number()))).min(1).refine( (coords) => { const ring = coords[0]; if (ring.length < 4) return false; const first = ring[0]; const last = ring[ring.length - 1]; return first[0] === last[0] && first[1] === last[1]; }, { message: "Polygon must be closed and have at least 4 points (including closure)" } ), }).nullable().optional(), }
  ```
  - Regras cruzadas (refine): “Polygon must be closed and have at least 4 points (including closure)”
- **checkGeofenceSchema** (`supabase/functions/_shared/schemas.ts`, z.union):
  ```ts
  [checkGeofenceSchemaV1, checkGeofenceSchemaV2]
  ```
- **processViolationAlertSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { violation_id: uuidSchema, employee_id: uuidSchema, violation_type: z.string().min(1), severity: z.enum(['low', 'medium', 'high', 'critical']), details: z.record(z.unknown()).optional(), notify_channels: z.array(z.enum(['email', 'whatsapp', 'push', 'webhook'])).optional(), }
  ```
- **sendWhatsAppSchema** (`supabase/functions/_shared/schemas.ts`, z.object, encadeia refine):
  ```ts
  { to: z.string().min(10).max(15), message: z.string().min(1).max(4096).optional(), template_name: z.string().optional(), template_params: z.record(z.string()).optional(), test: z.boolean().optional(), }
  ```
  - Regras cruzadas (refine): “Either message or template_name is required”
- **ocrScreenshotSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { screenshot_url: z.string().url(), employee_id: uuidSchema.optional(), check_sensitive: z.boolean().optional(), keywords: z.array(z.string()).optional(), }
  ```
- **sendWebhookSchemaV1** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { webhook_id: uuidSchema, event_type: z.string().min(1).optional(), payload: z.record(z.unknown()).optional(), test: z.boolean().optional(), }
  ```
- **sendWebhookSchema** (`supabase/functions/_shared/schemas.ts`, z.union):
  ```ts
  [sendWebhookSchemaV1, sendWebhookSchemaV2]
  ```
- **sendPushNotificationSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { device_id: uuidSchema.optional(), employee_ids: z.array(uuidSchema).optional(), title: z.string().min(1).max(100), body: z.string().min(1).max(500), data: z.record(z.unknown()).optional(), type: z.string().optional(), }
  ```
- **sendScheduledReportSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { report_id: uuidSchema, manual: z.boolean().optional(), }
  ```
- **requestOvertimeSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { employee_id: uuidSchema, requested_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), start_time: z.string().regex(/^\d{2}:\d{2}$/), end_time: z.string().regex(/^\d{2}:\d{2}$/), reason: z.string().min(10).max(500), }
  ```
- **getEmployeeScheduleSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { employee_id: uuidSchema, }
  ```
- **sendRateLimitAlertSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { ip_address: z.string().ip(), endpoint: z.string().min(1), request_count: z.number().positive(), threshold: z.number().positive(), blocked: z.boolean(), }
  ```
- **analyzeActivitySchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { employee_id: uuidSchema, period: z.enum(['day', 'week', 'month']).optional(), start_date: dateTimeSchema.optional(), end_date: dateTimeSchema.optional(), include_screenshots: z.boolean().optional(), include_keystrokes: z.boolean().optional(), }
  ```
- **uuidSchema** (`supabase/functions/_shared/validation.ts`, z.string):
  ```ts
  
  ```
- **emailSchema** (`supabase/functions/_shared/validation.ts`, z.string):
  ```ts
  
  ```
- **dateTimeSchema** (`supabase/functions/_shared/validation.ts`, z.string):
  ```ts
  
  ```
- **ipAddressSchema** (`supabase/functions/_shared/validation.ts`, z.string, encadeia optional):
  ```ts
  
  ```
- **agentCollectorSchema** (`supabase/functions/_shared/validation.ts`, z.object):
  ```ts
  { employee_id: uuidSchema, device_id: z.string().min(1), data_type: z.enum(["screenshot", "activity", "keystroke", "application", "website"]), data: z.record(z.unknown()), timestamp: dateTimeSchema.optional(), metadata: z .object({ os: z.string().optional(), app_version: z.string().optional(), screen_resolution: z.string().optional(), }) .optional(), }
  ```
- **mobileCollectorSchema** (`supabase/functions/_shared/validation.ts`, z.object):
  ```ts
  { employee_id: uuidSchema.optional(), device_id: z.string().min(1).optional(), location: z .object({ latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180), accuracy: z.number().positive().optional(), altitude: z.number().optional(), speed: z.number().optional(), }) .optional(), battery_level: z.number().min(0).max(100).optional(), battery: z .object({ level: z.number().min(0).max(100), is_charging: z.boolean(), }) .optional(), app_usage: z .array( z.object({ app_name: z.string(), duration_seconds: z.number().positive(), }) ) .optional(), apps: z .array( z.object({ package_name: z.string().min(1), app_name: z.string().min(1), usage_time: z.number().optional(), }) ) .max(200) .optional(), network: z .object({ type: z.enum(["wifi", "cellular", "none"]), ssid: z.strin …
  ```
- **checkGeofenceSchema** (`supabase/functions/_shared/validation.ts`, z.object):
  ```ts
  { employee_id: uuidSchema, latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180), accuracy: z.number().positive().optional(), timestamp: dateTimeSchema.optional(), }
  ```
- **processViolationAlertSchema** (`supabase/functions/_shared/validation.ts`, z.object):
  ```ts
  { violation_id: uuidSchema, employee_id: uuidSchema, violation_type: z.string().min(1), severity: z.enum(["low", "medium", "high", "critical"]), details: z.record(z.unknown()).optional(), notify_channels: z.array(z.enum(["email", "whatsapp", "push", "webhook"])).optional(), }
  ```
- **sendWhatsAppSchema** (`supabase/functions/_shared/validation.ts`, z.object, encadeia refine):
  ```ts
  { to: z.string().min(10).max(15), message: z.string().min(1).max(4096).optional(), template_name: z.string().optional(), template_params: z.record(z.string()).optional(), test: z.boolean().optional(), }
  ```
  - Regras cruzadas (refine): “Either message or template_name is required”
- **ocrScreenshotSchema** (`supabase/functions/_shared/validation.ts`, z.object):
  ```ts
  { screenshot_url: z.string().url(), employee_id: uuidSchema.optional(), check_sensitive: z.boolean().optional(), keywords: z.array(z.string()).optional(), }
  ```
- **sendWebhookSchemaV1** (`supabase/functions/_shared/validation.ts`, z.object):
  ```ts
  { webhook_id: uuidSchema, event_type: z.string().min(1).optional(), payload: z.record(z.unknown()).optional(), test: z.boolean().optional(), // send-webhook usa este campo como tentativa atual (attempt_number). Sem ele // no schema o valor enviado e descartado e `retry_count + 1` vira NaN. retry_count: z.number().int().min(0).max(10).default(0), }
  ```
- **sendWebhookSchema** (`supabase/functions/_shared/validation.ts`, z.union):
  ```ts
  [sendWebhookSchemaV1, sendWebhookSchemaV2]
  ```
- **sendPushNotificationSchema** (`supabase/functions/_shared/validation.ts`, z.object):
  ```ts
  { device_id: uuidSchema.optional(), employee_ids: z.array(uuidSchema).optional(), title: z.string().min(1).max(100), body: z.string().min(1).max(500), data: z.record(z.unknown()).optional(), type: z.string().optional(), }
  ```
- **sendScheduledReportSchema** (`supabase/functions/_shared/validation.ts`, z.object):
  ```ts
  { report_id: uuidSchema, manual: z.boolean().optional(), }
  ```
- **requestOvertimeSchema** (`supabase/functions/_shared/validation.ts`, z.object):
  ```ts
  { employee_id: uuidSchema, requested_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), start_time: z.string().regex(/^\d{2}:\d{2}$/), end_time: z.string().regex(/^\d{2}:\d{2}$/), reason: z.string().min(10).max(500), }
  ```
- **getEmployeeScheduleSchema** (`supabase/functions/_shared/validation.ts`, z.object):
  ```ts
  { employee_id: uuidSchema, }
  ```
- **sendRateLimitAlertSchema** (`supabase/functions/_shared/validation.ts`, z.object):
  ```ts
  { ip_address: z.string().ip(), endpoint: z.string().min(1), request_count: z.number().positive(), threshold: z.number().positive(), blocked: z.boolean(), }
  ```
- **analyzeActivitySchema** (`supabase/functions/_shared/validation.ts`, z.object):
  ```ts
  { employee_id: uuidSchema, period: z.enum(["day", "week", "month"]).optional(), start_date: dateTimeSchema.optional(), end_date: dateTimeSchema.optional(), include_screenshots: z.boolean().optional(), include_keystrokes: z.boolean().optional(), }
  ```
- **versionSchema** (`supabase/functions/_shared/validation.ts`, z.enum, encadeia default):
  ```ts
  ["v1", "v2"]
  ```
- **BodySchema** (`supabase/functions/acknowledge-violation/index.ts`, z.object):
  ```ts
  { violation_id: z.string().uuid(), action: z.enum(["notified", "acknowledged"]), reason: z.string().max(2000).optional(), device: z.string().max(200).optional(), }
  ```
- **RemoveSchema** (`supabase/functions/admin-remove-user/index.ts`, z.object):
  ```ts
  { user_id: z.string().uuid() }
  ```
- **ScreenshotDataSchema** (`supabase/functions/agent-collector/index.ts`, z.object):
  ```ts
  { image_base64: z.string().min(1), window_title: z.string().optional(), active_app: z.string().optional(), url: z.string().url().optional(), // Privacidade/procedencia (agente >= 1.0.0 com privacy-first). Todos // opcionais: agente antigo continua enviando so os 4 campos acima. privacy_mode: z.enum(["off", "blur"]).optional(), redacted: z.boolean().optional(), redaction_classifiers: z.array(z.string()).max(50).optional(), redaction_regions: z.number().int().min(0).optional(), watermark_id: z.string().uuid().optional(), content_hash: z .string() .regex(/^[a-f0-9]{64}$/) .optional(), // Hash da imagem antes da redacao (US-F2-03): prova qual tela foi capturada. original_hash: z .string() .regex(/^[a-f0-9]{64}$/) .optional(), // Telemetria do OCR (US-F2-01 / US-F3-03). O agente ja enviava e o …
  ```
- **DlpIncidentDataSchema** (`supabase/functions/agent-collector/index.ts`, z.object):
  ```ts
  { source_type: z.enum(["clipboard", "screenshot", "file", "email", "upload"]), action_taken: z.enum(["alert", "redact", "block"]), severity: z.enum(["low", "medium", "high", "critical"]), classifiers: z.array(z.string()).min(1).max(50), match_count: z.number().int().min(0).optional(), match_summary: z.string().max(2000).optional(), window_title: z.string().max(1000).optional(), active_app: z.string().max(500).optional(), metadata: z.record(z.any()).optional(), }
  ```
- **ActivityDataSchema** (`supabase/functions/agent-collector/index.ts`, z.object):
  ```ts
  { mouse_clicks: z.number().int().min(0).optional(), keystrokes: z.number().int().min(0).optional(), scroll_events: z.number().int().min(0).optional(), active_window: z.string().optional(), idle_time: z.number().min(0).optional(), }
  ```
- **IdleDataSchema** (`supabase/functions/agent-collector/index.ts`, z.object):
  ```ts
  { duration_seconds: z.number().min(0), }
  ```
- **SessionDataSchema** (`supabase/functions/agent-collector/index.ts`, z.object):
  ```ts
  { timestamp: z.string().optional(), local_date: z.string().optional(), }
  ```
- **SystemInfoDataSchema** (`supabase/functions/agent-collector/index.ts`, z.object):
  ```ts
  { os: z.string().optional(), os_version: z.string().optional(), hostname: z.string().optional(), agent_version: z.string().optional(), }
  ```
- **ApplicationDataSchema** (`supabase/functions/agent-collector/index.ts`, z.object):
  ```ts
  { app_name: z.string().min(1), window_title: z.string().optional(), start_time: z.string().datetime().optional(), end_time: z.string().datetime().optional(), duration_seconds: z.number().int().min(0).optional(), is_productive: z.boolean().optional(), category: z.string().optional(), }
  ```
- **UrlDataSchema** (`supabase/functions/agent-collector/index.ts`, z.object):
  ```ts
  { url: z.string().url(), title: z.string().optional(), visit_time: z.string().datetime().optional(), duration_seconds: z.number().int().min(0).optional(), is_productive: z.boolean().optional(), }
  ```
- **KeystrokeDataSchema** (`supabase/functions/agent-collector/index.ts`, z.object):
  ```ts
  { total_keystrokes: z.number().int().min(0), words_typed: z.number().int().min(0).optional(), special_keys: z.number().int().min(0).optional(), window_title: z.string().optional(), app_name: z.string().optional(), }
  ```
- **AgentDataSchema** (`supabase/functions/agent-collector/index.ts`, z.object):
  ```ts
  { data_type: z.enum([ "screenshot", "activity", "application", "url", "keystroke", "system_info", "idle", "login", "logout", "dlp_incident", // E112: consulta de aceite feita pelo agente antes de cada captura. "consent_check", ]), data: z.record(z.unknown()), timestamp: z.string().datetime().optional(), session_id: z.string().uuid().optional(), agent_version: z.string().optional(), }
  ```
- **AnalyzeActivitySchema** (`supabase/functions/analyze-activity/index.ts`, z.object):
  ```ts
  { employee_name: z.string().trim().min(1), date_from: z.string().optional(), date_to: z.string().optional(), analysis_type: z .enum(["productivity", "patterns", "anomalies", "summary", "all"]) .default("summary"), include_apps: z.boolean().default(true), include_keystrokes: z.boolean().default(true), include_clicks: z.boolean().default(true), }
  ```
- **AwardSchema** (`supabase/functions/award-gamification-points/index.ts`, z.object):
  ```ts
  { employee_id: z.string().uuid(), points: z.number().int().positive(), reason: z.string().min(1).max(100).default("manual_award"), description: z.string().max(500).optional(), }
  ```
- **PayloadSchema** (`supabase/functions/delete-user-data/index.ts`, z.object):
  ```ts
  { employee_id: z.string().uuid(), confirm_name: z.string().min(1).optional(), dry_run: z.boolean().optional(), }
  ```
- **BodySchema** (`supabase/functions/edr-sync/index.ts`, z.object):
  ```ts
  { modo: z.string(), console_id: z.string().uuid(), dias: z.number().int().optional(), acao: z.string().optional(), hostname: z.string().optional(), host_id: z.string().optional().nullable(), motivo: z.string().max(500).optional(), }
  ```
- **EventSchema** (`supabase/functions/ingest-collaboration-event/index.ts`, z.object):
  ```ts
  { provider: z.enum(PROVIDERS), channel_kind: z.enum(CHANNEL_KINDS).default("message"), channel_ref: z.string().trim().max(200).optional(), participants: z .array(z.string().trim().min(1).max(200)) .min(1, "participants precisa ter ao menos uma pessoa") .max(200), subject_hash: z .string() .regex(/^[a-f0-9]{64}$/i, "subject_hash deve ser SHA-256 hexadecimal") .optional(), occurred_at: z.string().datetime(), duration_min: z .number() .int() .min(0) .max(24 * 60) .optional(), external_id: z.string().trim().max(300).optional(), metadata: z.record(z.unknown()).optional(), }
  ```
- **BodySchema** (`supabase/functions/ingest-collaboration-event/index.ts`, z.object):
  ```ts
  { events: z.array(EventSchema).min(1).max(100), }
  ```
- **TransferSchema** (`supabase/functions/ingest-file-transfer/index.ts`, z.object):
  ```ts
  { file_name: z.string().trim().min(1).max(400), file_extension: z.string().trim().max(20).optional(), file_size_bytes: z.number().int().min(0).max(1_099_511_627_776).default(0), file_hash: z .string() .regex(/^[a-f0-9]{64}$/i, "file_hash deve ser SHA-256 hexadecimal") .optional(), source_path: z.string().max(1000).optional(), destination_path: z.string().max(1000).optional(), channel: z.enum(CHANNELS), direction: z.enum(["in", "out"]).default("out"), application: z.string().max(200).optional(), process_name: z.string().max(200).optional(), destination_domain: z.string().max(255).optional(), removable_device_label: z.string().max(200).optional(), removable_device_serial: z.string().max(200).optional(), sensitivity: z .enum(["unclassified", "public", "internal", "confidential", "restricted"] …
  ```
- **BodySchema** (`supabase/functions/ingest-file-transfer/index.ts`, z.object):
  ```ts
  { device: z.string().max(200).optional(), employee_name: z.string().max(200).optional(), events: z.array(TransferSchema).min(1).max(100), }
  ```
- **OCRRequestSchema** (`supabase/functions/ocr-screenshot/index.ts`, z.object, encadeia refine):
  ```ts
  { screenshot_id: z.string().uuid().optional(), image_base64: z.string().min(1).optional(), image_url: z.string().url().optional(), language: z.enum(["eng", "por", "spa", "auto"]).default("auto"), detect_keywords: z.boolean().default(true), keywords: z.array(z.string()).optional(), employee_id: z.string().uuid().optional(), }
  ```
  - Regras cruzadas (refine): “Either screenshot_id, image_base64, or image_url is required”
- **ViolationAlertSchema** (`supabase/functions/process-violation-alert/index.ts`, z.object, encadeia refine):
  ```ts
  { // `employee_name` e o nome de exibicao. Chamador que so conhece o id manda // `employee_id` e a funcao resolve o nome -- antes o schema exigia o nome e // a chamada virava 400 silencioso. employee_name: z.string().min(1).optional(), employee_id: z.string().uuid().optional(), violation_type: z.string().min(1), severity: z.enum(["low", "medium", "high", "critical"]), // Opcional: quando o chamador nao tem politica cadastrada, cai para o tipo // da violacao em vez de recusar o alerta inteiro (nomeDaPolitica). policy_name: z.string().min(1).optional(), description: z.string().max(2000).optional(), device: z.string().optional(), ip_address: z.string().optional(), location: z.string().optional(), screenshot_url: z.string().url().optional(), // Empresa dona do fato. Quem chama server-to-server …
  ```
  - Regras cruzadas (refine): “employee_name ou employee_id e obrigatorio”
- **PushNotificationSchema** (`supabase/functions/send-push-notification/index.ts`, z.object, encadeia superRefine):
  ```ts
  { user_ids: z.array(z.string().min(1)).max(200).optional(), employee_ids: z.array(z.string().min(1)).max(200).optional(), device_id: z.string().min(1).optional(), device_tokens: z.array(z.string().min(1)).max(100).optional(), title: z.string().min(1).max(120).optional(), body: z.string().min(1).max(500).optional(), type: z.string().min(1).max(60).optional(), url: z.string().max(500).optional(), tag: z.string().max(60).optional(), data: z.record(z.unknown()).optional(), priority: z.enum(["high", "normal"]).default("normal"), }
  ```
  - Regras cruzadas (refine): “informe user_ids, employee_ids, device_id ou device_tokens”
- **ScheduledReportSchema** (`supabase/functions/send-scheduled-report/index.ts`, z.object):
  ```ts
  { // Obrigatorio so para o botao "executar agora". O pg_cron chama sem // `report_id` e a edge percorre todos os relatorios ativos. report_id: z.string().uuid().optional(), manual: z.boolean().default(false), force: z.boolean().default(false), }
  ```
- **WhatsAppMessageSchema** (`supabase/functions/send-whatsapp/index.ts`, z.object, encadeia refine):
  ```ts
  { to: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format"), template_name: z.string().min(1).max(100).optional(), template_language: z.string().default("pt_BR"), template_params: z.array(z.string()).optional(), message: z.string().min(1).max(4096).optional(), media_url: z.string().url().optional(), media_type: z.enum(["image", "document", "video", "audio"]).optional(), reply_to: z.string().optional(), // `whatsapp_message_logs.violation_id` tem FK para `security_violations` e // nunca podia ser preenchida: nenhum campo da requisicao chegava ate o log. violation_id: z.string().uuid().optional(), }
  ```
  - Regras cruzadas (refine): “Either template_name or message is required”
- **BulkWhatsAppSchema** (`supabase/functions/send-whatsapp/index.ts`, z.object):
  ```ts
  { messages: z.array(WhatsAppMessageSchema).min(1).max(100), batch_id: z.string().uuid().optional(), }
  ```
- **ChunkSchema** (`supabase/functions/upload-recording-chunk/index.ts`, z.object):
  ```ts
  { session_id: z.string().uuid().optional(), employee_name: z.string().min(1).max(200).optional(), device: z.string().max(200).optional(), reason: z.string().max(500).optional(), consent_acknowledged: z.boolean().optional(), /** Prova do aceite do termo de gravacao assinado na estacao (LGPD). */ consent_accepted_at: z.string().datetime().optional(), consent_signer_name: z.string().min(1).max(200).optional(), sequence: z.number().int().min(0).max(100000), started_at: z.string().datetime(), duration_seconds: z.number().int().min(1).max(600).default(60), mime_type: z.string().max(100).default("video/webm"), app_name: z.string().max(200).optional(), window_title: z.string().max(500).optional(), sha256: z .string() .regex(/^[a-f0-9]{64}$/i) .optional(), /** Conteúdo binário do trecho em base64. …
  ```
- **ValidateKeySchema** (`supabase/functions/validate-agent-key/index.ts`, z.object):
  ```ts
  { agentKey: z.string().min(1), deviceInfo: z.record(z.unknown()).optional(), }
  ```

### F.2 react-hook-form (register/rules)

_nenhum item encontrado_

### F.3 Restrições em inputs HTML (required/min/max/pattern)

| Campo | Restrições | Arquivo |
|---|---|---|
| `start-date` | type=date | `src/components/ActivityFilters.tsx` |
| `end-date` | type=date | `src/components/ActivityFilters.tsx` |
| `verify-code` | pattern=[0-9]*, max | `src/components/MFAEnroll.tsx` |
| `mfa-code` | pattern=[0-9]*, max | `src/components/MFAVerify.tsx` |
| `fc-due` | type=date | `src/components/admin/ForensicCasesTab.tsx` |
| `fallback-recipient-email` | type=email | `src/components/admin/SlackFallbackSettingsCard.tsx` |
| `email` | type=email | `src/components/auth/PasswordResetRequestForm.tsx` |
| `sso-email` | type=email | `src/components/auth/SsoLoginButton.tsx` |
| `dsar-detalhes` | max | `src/components/compliance/MyDsarRequestsCard.tsx` |
| `email` | type=email | `src/components/employees/EmployeeFormDialog.tsx` |
| `hire_date` | type=date | `src/components/employees/EmployeeFormDialog.tsx` |
| `name` | required=required, disabled=disabled | `src/components/forms/index.tsx` |
| `name` | required=required, disabled=disabled | `src/components/forms/index.tsx` |
| `file-upload` | accept=.json,.geojson | `src/components/geofence/PolygonUpload.tsx` |
| `json-input` | min, disabled, disabled | `src/components/geofence/PolygonUpload.tsx` |
| `storage-price` | type=number, min=0, step=0.01 | `src/components/recordings/RecordingStorageCostCard.tsx` |
| `current-password` | type=passwordType | `src/components/security/ChangePasswordForm.tsx` |
| `new-password` | type=passwordType | `src/components/security/ChangePasswordForm.tsx` |
| `confirm-password` | type=passwordType | `src/components/security/ChangePasswordForm.tsx` |
| `wl-expires` | type=datetime-local | `src/components/security/IPWhitelistManager.tsx` |
| `phone` | type=tel | `src/components/security/MFAPhoneEnroll.tsx` |
| `sms-code` | pattern=[0-9]*, max | `src/components/security/MFAPhoneEnroll.tsx` |
| `reauth-password` | type=password | `src/components/security/ReauthDialog.tsx` |
| `reauth-mfa` | pattern=[0-9]*, max | `src/components/security/ReauthDialog.tsx` |
| `email` | type=email | `src/pages/Auth.tsx` |
| `email` | type=email | `src/pages/EmployeeCreatePage.tsx` |
| `notes` | min, disabled, disabled | `src/pages/EmployeeCreatePage.tsx` |
| `journey-date` | type=date, max=format(new Date(),  | `src/pages/EmployeeDetailPage.tsx` |
| `email` | type=email | `src/pages/ForgotPasswordPage.tsx` |
| `points` | type=number, min=1, max=1000 | `src/pages/GamificationPage.tsx` |
| `invite-email` | type=email | `src/pages/InviteUserPage.tsx` |
| `new-password` | type=password | `src/pages/ResetPasswordPage.tsx` |
| `confirm-password` | type=password | `src/pages/ResetPasswordPage.tsx` |
| `data-vigente` | type=date | `src/pages/WorkSchedulesPage.tsx` |
| `from` | type=date | `src/pages/admin/AcknowledgmentReportPage.tsx` |
| `to` | type=date | `src/pages/admin/AcknowledgmentReportPage.tsx` |
| `maintenance-message` | max | `src/pages/admin/AppConfigPage.tsx` |
| `max-upload` | max, max | `src/pages/admin/AppConfigPage.tsx` |
| `evidence-expires` | type=date | `src/pages/admin/ComplianceFrameworksPage.tsx` |
| `backupEm` | type=datetime-local | `src/pages/admin/DisasterRecoveryPage.tsx` |
| `inicio` | type=datetime-local | `src/pages/admin/DisasterRecoveryPage.tsx` |
| `fim` | type=datetime-local | `src/pages/admin/DisasterRecoveryPage.tsx` |
| `ultimaEscrita` | type=datetime-local | `src/pages/admin/DisasterRecoveryPage.tsx` |
| `ultimaRestaurada` | type=datetime-local | `src/pages/admin/DisasterRecoveryPage.tsx` |
| `from` | type=date | `src/pages/admin/DisputeMetricsPage.tsx` |
| `to` | type=date | `src/pages/admin/DisputeMetricsPage.tsx` |
| `fp-file` | accept=.txt,.csv,.md,.json,.log,.xml,.html,.sql,text/* | `src/pages/admin/DlpFingerprintsPage.tsx` |
| `edr-token` | type=password | `src/pages/admin/EdrConsolesPage.tsx` |
| `edr-dias` | type=number, min=1, max=90 | `src/pages/admin/EdrConsolesPage.tsx` |
| `from` | type=date | `src/pages/admin/FinopsPage.tsx` |
| `to` | type=date | `src/pages/admin/FinopsPage.tsx` |
| `ft-day` | type=date, max=diaLocal() | `src/pages/admin/FocusTimePage.tsx` |
| `ft-block` | type=number, min=1, max=240 | `src/pages/admin/FocusTimePage.tsx` |
| `ft-break` | type=number, min=0, max=60 | `src/pages/admin/FocusTimePage.tsx` |
| `fx-from` | type=number, min=1 | `src/pages/admin/ForensicsPage.tsx` |
| `fx-to` | type=number, min=1 | `src/pages/admin/ForensicsPage.tsx` |
| `retencao` | type=number, min=7, max=3650 | `src/pages/admin/IntegrationMiningPage.tsx` |
| `minPar` | min, type=number, min=1, max=1000, min | `src/pages/admin/IntegrationMiningPage.tsx` |
| `from` | type=date | `src/pages/admin/LiveViewReportPage.tsx` |
| `to` | type=date | `src/pages/admin/LiveViewReportPage.tsx` |
| `mitre-notes` | max | `src/pages/admin/MitreMappingPage.tsx` |
| `exemption-expires` | type=date | `src/pages/admin/PolicyExemptionsPage.tsx` |
| `rate-limit-max` | max, type=number, min=1, max | `src/pages/admin/RateLimitDashboardPage.tsx` |
| `rate-limit-window` | type=number, min=1 | `src/pages/admin/RateLimitDashboardPage.tsx` |
| `rate-limit-block` | type=number, min=0 | `src/pages/admin/RateLimitDashboardPage.tsx` |
| `override-max` | max, type=number, min=1, max | `src/pages/admin/RateLimitDashboardPage.tsx` |
| `override-window` | type=number, min=1 | `src/pages/admin/RateLimitDashboardPage.tsx` |
| `retention-days` | type=number, min=1, max=3650 | `src/pages/admin/RetentionPoliciesPage.tsx` |
| `siem-timeout` | type=number, min=1000, max=60000, step=500 | `src/pages/admin/SIEMPage.tsx` |
| `interval` | type=number, min=1, max=60 | `src/pages/admin/ScreenCapturePrivacyPage.tsx` |
| `taxii-url` | readOnly | `src/pages/admin/ThreatIntelPage.tsx` |
| `janela` | type=number, min=1, max=365 | `src/pages/admin/ThreatIntelPage.tsx` |
| `perCat` | type=number, min=5, max=500 | `src/pages/dev/VerifyReportSimulatorPage.tsx` |

## G. Fórmulas e derivações (como valores são calculados)

### G.1 Colunas calculadas no banco

_nenhum item encontrado_

### G.2 Views (consultas derivadas)

| View | SELECT |
|---|---|
| `activities` | `SELECT id, user_id AS employee_id, activity_type, description, entity_type, entity_id, created_at, NULL::numeric AS productivity_score FROM public.activity_logs` |
| `all_keystroke_logs` | `SELECT id, employee_name, keystrokes_count, active_time_seconds, idle_time_seconds, app_name, device, recorded_at, created_at FROM public.keystroke_logs UNION ALL SELECT id, employee_name, keystrokes_count, active_time_seconds, idle_time_seconds, app_name, device, recorded_at, created_at FROM public …` |
| `all_click_logs` | `SELECT id, employee_name, click_type, x_position, y_position, target_element, url, window_title, app_name, device, recorded_at, created_at FROM public.click_logs UNION ALL SELECT id, employee_name, click_type, x_position, y_position, target_element, url, window_title, app_name, device, recorded_at, …` |
| `all_productivity_logs` | `SELECT id, employee_name, productive_time_seconds, unproductive_time_seconds, neutral_time_seconds, apps_used, device, recorded_date, created_at FROM public.productivity_logs UNION ALL SELECT id, employee_name, productive_time_seconds, unproductive_time_seconds, neutral_time_seconds, apps_used, devi …` |
| `all_mobile_activity_logs` | `SELECT id, employee_name, activity_type, app_name, duration_seconds, latitude, longitude, device_id, metadata, recorded_at, created_at FROM public.mobile_activity_logs UNION ALL SELECT id, employee_name, activity_type, app_name, duration_seconds, latitude, longitude, device_id, metadata, recorded_at …` |
| `recent_activities` | `SELECT al.*, u.email as user_email, u.raw_user_meta_data->>'full_name' as user_name FROM activity_logs al LEFT JOIN auth.users u ON al.user_id = u.id ORDER BY al.created_at DESC LIMIT 100` |
| `default_filters` | `SELECT DISTINCT ON (user_id, entity_type) id, user_id, entity_type, name, filters FROM saved_filters WHERE is_default = true ORDER BY user_id, entity_type, created_at DESC` |
| `latest_versions` | `SELECT DISTINCT ON (entity_type, entity_id) id, entity_type, entity_id, version_number, data, changed_by, changed_at, change_summary FROM public.entity_versions ORDER BY entity_type, entity_id, version_number DESC` |
| `violations` | `SELECT id, employee_name, policy_name, violation_type, severity, description, device, ip_address, read, created_at, screenshot_url, location, notified_employee, notified_admin, status, assigned_to, resolved_at, resolved_by, company_id, resolution_notes, employee_notified_at, employee_acknowledged_at …` |
| `slack_webhook_mttr` | `WITH recoveries AS ( SELECT d.integration_id, i.name AS integration_name, d.created_at AS pause_time, ( SELECT MIN(r.replayed_at) FROM public.slack_notification_dlq r WHERE r.integration_id = d.integration_id AND r.replay_success = true AND r.replayed_at > d.created_at ) AS recovered_at FROM public. …` |

### G.3 Funções de cálculo/decisão no código

- **validate()** — `desktop-agent/src/services/auth.ts`
  ```
  try { const response = await fetch(`${CONFIG.API_URL}/validate-agent-key`, { method: 'POST', headers: { 'Content-Type': 'application/json', }, body: JSON.stringify({ agentKey: this.agentKey, deviceInfo: { platform: process.platform, arch: process.arch, hostname: os.hostname(), }, }), }); if (!response.ok) { const error = (await response.json()) as { error?: string }; return { valid: false, error: error.error || 'Authentication failed' }; } const data = (await response.json()) as AuthResult; retu …
  ```
- **canCaptureDirectly(display: DisplayServer)** — `desktop-agent/src/services/displayServer.ts`
  ```
  return display === "x11" || display === "not-linux";
  ```
- **validate(sessionId: string)** — `desktop-agent/src/services/liveView.ts`
  ```
  const body = await callAgentEdge( this.apiUrl, this.agentKey, "validate", { session_id: sessionId }, this.fetchImpl ); if (!body) return { usable: false, reason: "validate_failed" }; return { usable: body.usable === true, reason: typeof body.reason === "string" ? body.reason : undefined, session: body.session as LiveViewValidateResponse["session"], max_duration: body.max_duration === true, };
  ```
- **shouldAcceptOffer(signal: unknown)** — `desktop-agent/src/services/liveViewProtocol.ts`
  ```
  if (!isRecord(signal)) return false; if (signal.event !== "offer") return false; return nonEmptyString(signal.session_id) && nonEmptyString(signal.sdp);
  ```
- **aplicarHabilitada(habilitada: boolean)** — `desktop-agent/src/services/screenshot.ts`
  ```
  if (habilitada === this.habilitada) return; this.habilitada = habilitada; if (habilitada) { log.info("Screenshot captures resumed by server policy"); this.start(); } else { log.info("Screenshot captures paused by server policy"); this.stop(); }
  ```
- **aplicarIntervalo(intervalMinutes: number | null | undefined)** — `desktop-agent/src/services/screenshot.ts`
  ```
  if (typeof intervalMinutes !== "number" || !Number.isFinite(intervalMinutes)) return; // Piso de 1 min (captura em rajada derruba o `agent-collector`) e teto de // 24 h (valor absurdo nunca desliga a coleta de evidência por engano). const minutos = Math.min(1440, Math.max(1, Math.round(intervalMinutes))); const alvo = minutos * 60 * 1000; if (alvo === this.captureIntervalMs) return; this.captureIntervalMs = alvo; log.info(`Screenshot interval: ${minutos} min`); if (this.timer) { clearInterval(th …
  ```
- **applyPrivacy(imgBuffer: Buffer, ctx: { windowTitle: string; url: string; watermarkId: string; capturedAt: Date })** — `desktop-agent/src/services/screenshot.ts`
  ```
  image: Buffer; privacyMode: "off" | "blur"; redacted: boolean; classifiers: string[]; regions: number; contentHash: string; /** SHA-256 da imagem antes de redacao e marca d'agua (US-F2-03). */ originalHash: string; /** `true` quando o OCR nao rodou ou falhou: a imagem nao foi verificada. */ dlpUnverified: boolean; /** Latencia do OCR em nuvem, ou `null` quando nem foi chamado. */ ocrCloudMs: number | null; /** Por que a nuvem foi acionada (US-F3-03). */ ocrCloudReason: string | null; /** Latenci …
  ```
- **validateCPF(value: string)** — `desktop-agent/src/services/dlp/dlpEngine.ts`
  ```
  const cpf = value.replace(/\D/g, ""); if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false; let sum = 0; for (let i = 0; i < 9; i++) sum += parseInt(cpf[i]) * (10 - i); let d1 = (sum * 10) % 11; if (d1 === 10) d1 = 0; if (d1 !== parseInt(cpf[9])) return false; sum = 0; for (let i = 0; i < 10; i++) sum += parseInt(cpf[i]) * (11 - i); let d2 = (sum * 10) % 11; if (d2 === 10) d2 = 0; return d2 === parseInt(cpf[10]);
  ```
- **validateCNPJ(value: string)** — `desktop-agent/src/services/dlp/dlpEngine.ts`
  ```
  const cnpj = value.replace(/\D/g, ""); if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return false; const calc = (slice: string, weights: number[]) => { const sum = slice.split("").reduce((acc, d, i) => acc + parseInt(d) * weights[i], 0); const r = sum % 11; return r < 2 ? 0 : 11 - r; }; const w1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]; const w2 = [6, ...w1]; return ( calc(cnpj.slice(0, 12), w1) === parseInt(cnpj[12]) && calc(cnpj.slice(0, 13), w2) === parseInt(cnpj[13]) );
  ```
- **calc(slice: string, weights: number[])** — `desktop-agent/src/services/dlp/dlpEngine.ts`
  ```
  const sum = slice.split("").reduce((acc, d, i) => acc + parseInt(d) * weights[i], 0); const r = sum % 11; return r < 2 ? 0 : 11 - r;
  ```
- **validateLuhn(value: string)** — `desktop-agent/src/services/dlp/dlpEngine.ts`
  ```
  const digits = value.replace(/\D/g, ""); if (digits.length < 13 || digits.length > 19) return false; let sum = 0; let alt = false; for (let i = digits.length - 1; i >= 0; i--) { let n = parseInt(digits[i]); if (alt) { n *= 2; if (n > 9) n -= 9; } sum += n; alt = !alt; } return sum % 10 === 0;
  ```
- **runValidator(name: string | null | undefined, value: string)** — `desktop-agent/src/services/dlp/dlpEngine.ts`
  ```
  if (!name) return true; switch (name) { case "cpf": return validateCPF(value); case "cnpj": return validateCNPJ(value); case "luhn": return validateLuhn(value); default: return true; }
  ```
- **scanByWordBoundaries(text: string, matches: FingerprintMatch[], count: (n: number)** — `desktop-agent/src/services/dlp/fingerprintMatcher.ts`
  ```
  void
  ```
- **scanForFingerprints(text: string)** — `desktop-agent/src/services/dlp/fingerprintMatcher.ts`
  ```
  const empty: FingerprintScanResult = { matched: false, matches: [], highestAction: "none", highestSeverity: "none", scanned_chunks: 0, }; if (!text || index.size === 0) return empty; const normalized = normalizeText(text); if (!normalized) return empty; const matches: FingerprintMatch[] = []; let scanned = 0; // Para cada comprimento de chunk cadastrado, desliza uma janela desse tamanho // pelo texto. Sem isso a janela fixa de 256 nunca reproduz o hash de um chunk // menor (o ultimo de cada docu …
  ```
- **scoreTone(score: number)** — `src/components/analytics/ProductivityComparison.tsx`
  ```
  if (score >= 70) return "bg-success/10 text-success border-success/20"; if (score >= 50) return "bg-warning/10 text-warning border-warning/20"; return "bg-destructive/10 text-destructive border-destructive/20";
  ```
- **valorDoPonto(p: SparklinePoint)** — `src/components/charts/Sparkline.tsx`
  ```
  (typeof p === "number" ? p : (p?.value ?? 0));
  ```
- **validateAndUpload(input: string)** — `src/components/geofence/PolygonUpload.tsx`
  ```
  { try { const data = JSON.parse(input); // Support GeoJSON format let coordinates: number[][] = []; if (data.type === 'Feature' && data.geometry?.type === 'Polygon') { coordinates = data.geometry.coordinates[0]; } else if (data.type === 'Polygon' && Array.isArray(data.coordinates)) { coordinates = data.coordinates[0]; } else if (data.type === 'FeatureCollection' && data.featur
  ```
- **rankIcon(index: number)** — `src/components/productivity/WeeklyRankingCard.tsx`
  ```
  if (index === 0) return <Trophy className="text-warning h-4 w-4" aria-label="1º lugar" />; if (index === 1) return <Medal className="text-muted-foreground h-4 w-4" aria-label="2º lugar" />; if (index === 2) return <Award className="text-warning h-4 w-4" aria-label="3º lugar" />; return <span className="text-muted-foreground w-4 text-center text-xs">{index + 1}</span>;
  ```
- **validateForm()** — `src/components/security/IPWhitelistManager.tsx`
  ```
  const errors: Record<string, string> = {}; if (!formData.ip_address.trim()) { errors.ip_address = "IP é obrigatório"; } else if (!isValidIP(formData.ip_address)) { errors.ip_address = "IP inválido. Use IPv4, IPv6 ou notação CIDR."; } else { // Duplicata (ignora o registro sendo editado) const duplicate = whitelistedIPs.some( (ip) => ip.ip_address === formData.ip_address.trim() && ip.id !== editingIP?.id ); if (duplicate) errors.ip_address = "Este IP já está na whitelist."; } setFormErrors(errors …
  ```
- **calculateSecurityScore(mfaEnabled: boolean, trustedDevices: number, totalDevices: number, unresolvedAlerts: number)** — `src/components/security/SecurityScoreCard.tsx`
  ```
  const mfa = mfaEnabled ? 25 : 0; const sessions = 25; const safeTrusted = clamp(trustedDevices, 0, Math.max(0, totalDevices)); const devices = totalDevices > 0 ? Math.round((safeTrusted / totalDevices) * 25) : 25; const alerts = clamp(25 - Math.max(0, unresolvedAlerts) * 5, 0, 25); const total = clamp(mfa + sessions + devices + alerts, 0, 100); return { total, mfa, sessions, devices, alerts };
  ```
- **FeedbackForm({ onSubmit, title = 'Como foi sua experiência?', placeholder = 'Conte-nos mais sobre sua experiência...', submitLabel = )** — `src/components/ui/Feedback.tsx`
  ```
  const [rating, setRating] = useState(0); const [feedback, setFeedback] = useState(''); const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onSubmit({ rating, feedback }); }; return ( <form onSubmit={handleSubmit} className={cn('space-y-4', className)}> <div className="text-center space-y-3"> <p className="font-medium">{title}</p> <div className="flex justify-center"> {ratingType === 'stars' && ( <StarRating value={rating} onChange={setRating} size="lg" /> )} {ratingType === 'emoji …
  ```
- **FeedbackDialog({ onSubmit, trigger, title = 'Enviar feedback', }: FeedbackDialogProps)** — `src/components/ui/Feedback.tsx`
  ```
  const [open, setOpen] = useState(false); const handleSubmit = (data: { rating: number; feedback: string }) => { onSubmit(data); setOpen(false); }; return ( <Dialog open={open} onOpenChange={setOpen}> <DialogTrigger asChild> {trigger || ( <Button variant="outline" size="sm"> <MessageSquare className="h-4 w-4" /> Feedback </Button> )} </DialogTrigger> <DialogContent> <DialogHeader> <DialogTitle>{title}</DialogTitle> </DialogHeader> <FeedbackForm onSubmit={handleSubmit} /> </DialogContent> </Dialog …
  ```
- **validateAppConfigForm(form: AppConfigForm)** — `src/hooks/useAppConfigPage.ts`
  ```
  const errors: AppConfigFormErrors = {}; const message = form.maintenanceMessage.trim(); if (form.maintenanceMode && message.length === 0) { errors.maintenanceMessage = "Informe a mensagem que o usuário vera durante a manutenção"; } else if (message.length > MAINTENANCE_MESSAGE_MAX_LENGTH) { errors.maintenanceMessage = `Mensagem deve ter no máximo ${MAINTENANCE_MESSAGE_MAX_LENGTH} caracteres`; } const upload = parseBoundedInt( form.maxUploadMb, MIN_UPLOAD_MB, MAX_UPLOAD_MB, "Limite de upload (MB) …
  ```
- **invalidate()** — `src/hooks/useApplicationRules.ts`
  ```
  qc.invalidateQueries({ queryKey: KEY });
  ```
- **calculateLockoutDuration(level: number)** — `src/hooks/useAuthPage.ts`
  ```
  // Exponential backoff: 30s, 1min, 2min, 4min, 8min, 16min, 30min (capped) const duration = BASE_LOCKOUT_MS * Math.pow(2, level); return Math.min(duration, MAX_LOCKOUT_MS);
  ```
- **scoreFramework(framework: Framework, coverage: ControlCoverage[])** — `src/hooks/useComplianceFrameworks.ts`
  ```
  const applicable = coverage.filter((c) => c.status !== "not_applicable"); const met = applicable.filter((c) => c.status === "met").length; return { framework, total: coverage.length, met, notMet: applicable.filter((c) => c.status === "not_met").length, notApplicable: coverage.length - applicable.length, unknown: applicable.filter((c) => c.status === "unknown").length, pending: applicable.filter((c) => c.status === "pending").length, percent: applicable.length === 0 ? null : Math.round((met / app …
  ```
- **computeAvg(rows: Array<{ productive_time_seconds: number | null; unproductive_time_seconds: number | null; neutral_time_seconds: nu)** — `src/hooks/useDashboard.ts`
  ```
  if (!rows || rows.length === 0) return null; let prod = 0; let total = 0; for (const r of rows) { const p = r.productive_time_seconds ?? 0; const u = r.unproductive_time_seconds ?? 0; const n = r.neutral_time_seconds ?? 0; prod += p; total += p + u + n; } return total > 0 ? Math.round((prod / total) * 100) : null;
  ```
- **generateDeviceFingerprint()** — `src/hooks/useDeviceDetection.ts`
  ```
  const userAgent = navigator.userAgent; // Parse browser let browserName = 'Unknown'; if (userAgent.includes('Firefox')) browserName = 'Firefox'; else if (userAgent.includes('SamsungBrowser')) browserName = 'Samsung Browser'; else if (userAgent.includes('Opera') || userAgent.includes('OPR')) browserName = 'Opera'; else if (userAgent.includes('Trident')) browserName = 'Internet Explorer'; else if (userAgent.includes('Edge')) browserName = 'Edge Legacy'; else if (userAgent.includes('Edg')) browserN …
  ```
- **computeMetrics(rows: DisputeRow[])** — `src/hooks/useDisputeMetrics.ts`
  ```
  const byStatus: Record<DisputeStatus, number> = { pending: 0, under_review: 0, approved: 0, rejected: 0, withdrawn: 0, }; const byCategory: Record<string, number> = {}; const resolutionsMs: number[] = []; const timelineMap = new Map<string, { created: number; resolved: number }>(); const backlog = { '0-24h': 0, '24-72h': 0, '72h-7d': 0, '>7d': 0 }; const now = Date.now(); let resolvedWithinSla = 0; let resolvedBreachedSla = 0; for (const r of rows) { byStatus[r.status] = (byStatus[r.status] ?? 0 …
  ```
- **validateDocumentForm(form: DocumentFormData, existingNames: string[] = [])** — `src/hooks/useDlpFingerprintsPage.ts`
  ```
  const errors: DocumentFormErrors = {}; const name = form.documentName.trim(); if (name.length < 3) { errors.documentName = "Informe um nome de documento com pelo menos 3 caracteres."; } else if (existingNames.some((existing) => existing.toLowerCase() === name.toLowerCase())) { errors.documentName = "Já existe um documento com esse nome. Remova o anterior antes."; } if (normalizeText(form.text).length < MIN_CHUNK_CHARS) { errors.text = `O texto precisa ter pelo menos ${MIN_CHUNK_CHARS} caracteres …
  ```
- **generateFilename(base: string, format: ExportFormat, includeTimestamp: boolean)** — `src/hooks/useExport.ts`
  ```
  const timestamp = includeTimestamp ? "_" + new Date().toISOString().slice(0, 10).replace(/-/g, "") : ""; const ext = format === "excel" ? "xlsx" : format; return (base + timestamp + "." + ext).replace(/\s+/g, "_");
  ```
- **validateFlagForm(form: FlagFormData, existing: FeatureFlag[] = [], ignoreId?: string)** — `src/hooks/useFeatureFlagsPage.ts`
  ```
  const errors: Record<string, string> = {}; const name = normalizeFlagName(form.name); if (form.name.trim() === "") { errors.name = "Informe o nome da flag"; } else if (!NAME_PATTERN.test(name)) { errors.name = "Use de 3 a 50 caracteres: letras minúsculas, números e _ (começando por letra)"; } else if (existing.some((flag) => flag.name === name && flag.id !== ignoreId)) { errors.name = "Já existe uma flag com esse nome"; } if (form.description.length > DESCRIPTION_MAX_LENGTH) { errors.description …
  ```
- **calculateLevel(totalPoints: number)** — `src/hooks/useGamification.ts`
  ```
  // Every 1000 points = 1 level return Math.floor(totalPoints / 1000) + 1;
  ```
- **validateMappingForm(form: MappingFormData)** — `src/hooks/useMitreMappingPage.ts`
  ```
  const errors: MappingFormErrors = {}; if (!INCIDENT_TYPES.includes(form.incidentType)) { errors.incidentType = "Selecione o tipo do incidente."; } if (form.incidentId.trim() === "") { errors.incidentId = "Selecione o incidente."; } else if (!isUuid(form.incidentId)) { errors.incidentId = "Identificador de incidente inválido."; } if (form.techniqueId.trim() === "") { errors.techniqueId = "Selecione a técnica MITRE."; } if (parseConfidence(form.confidence) === null) { errors.confidence = "Confianç …
  ```
- **invalidar()** — `src/hooks/useMonitoringPolicyConsent.ts`
  ```
  void queryClient.invalidateQueries({ queryKey: POLICY_KEY }); void queryClient.invalidateQueries({ queryKey: CONSENTS_KEY });
  ```
- **calcularOcrTelemetria(linhas: Array<{ ocr_ms: number | null; ocr_cloud_ms: number | null; ocr_cloud_reason: string | null; dlp_unverified: boo)** — `src/hooks/useOcrTelemetria.ts`
  ```
  if (linhas.length === 0) return OCR_TELEMETRIA_VAZIA; const locais = linhas .map((l) => l.ocr_ms) .filter((v): v is number => typeof v === "number" && v >= 0); const nuvens = linhas .map((l) => l.ocr_cloud_ms) .filter((v): v is number => typeof v === "number" && v >= 0); const porMotivo: Record<string, number> = {}; for (const linha of linhas) { if (!linha.ocr_cloud_reason) continue; porMotivo[linha.ocr_cloud_reason] = (porMotivo[linha.ocr_cloud_reason] ?? 0) + 1; } const soma = (v: number[]) => …
  ```
- **invalidate()** — `src/hooks/usePlanChangeRequests.ts`
  ```
  queryClient.invalidateQueries({ queryKey: planChangeRequestKeys.all });
  ```
- **scoreOf(bucket: Bucket | undefined, violations: number)** — `src/hooks/useProductivityComparison.ts`
  ```
  if (!bucket || bucket.rows === 0) return null; const total = bucket.productive + bucket.unproductive + bucket.neutral; if (total <= 0) return 0; const ratio = bucket.productive / total; const penalty = Math.min(violations * 5, 30); return Math.max(0, Math.min(100, ratio * 100 - penalty));
  ```
- **invalidateOverrides()** — `src/hooks/useRateLimitDashboardPage.ts`
  ```
  queryClient.invalidateQueries({ queryKey: queryKeys.rateLimiting.settings() });
  ```
- **validateConnectorForm(form: ConnectorFormData)** — `src/hooks/useSIEMPage.ts`
  ```
  const errors: string[] = []; if (!form.name.trim()) errors.push("Informe um nome para o conector."); if (ENDPOINT_SEM_SOCKET.test(form.endpoint.trim())) { errors.push( "udp:// e tcp:// não são entregáveis: o encaminhador só fala HTTP(S). " + "Aponte para um coletor HTTP(S) (Splunk HEC, Syslog-ng com módulo HTTP, Vector)." ); } else if (!VALID_ENDPOINT.test(form.endpoint.trim())) { errors.push("Informe o endereço completo começando com http:// ou https://."); } if (form.eventFilters.length === 0) …
  ```
- **applyFilter(filter: SavedFilter)** — `src/hooks/useSavedFilters.ts`
  ```
  if (onApply) { onApply(filter.filters as Record<string, unknown>); toast.info(`Filtro "${filter.name}" aplicado`); }
  ```
- **validatePasswordStrength(password: string)** — `src/hooks/useSecurity.ts`
  ```
  isValid: boolean; score: number; errors: string[];
  ```
- **generateSecureRandom(length = 32)** — `src/hooks/useSecurity.ts`
  ```
  const array = new Uint8Array(length); crypto.getRandomValues(array); return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
  ```
- **generateChallenge()** — `src/hooks/useWebAuthn.ts`
  ```
  const array = new Uint8Array(32); crypto.getRandomValues(array); return bufferToBase64(array.buffer);
  ```
- **toScore(p: number, n: number, u: number)** — `src/hooks/useWeeklyProductivityInsights.ts`
  ```
  const total = p + n + u; return total > 0 ? Math.round((p / total) * 100) : 0;
  ```
- **calculateWorkHours(start: string, end: string, breakStart?: string, breakEnd?: string)** — `src/hooks/useWorkSchedulesPage.ts`
  ```
  const [startH, startM] = start.split(":").map(Number); const [endH, endM] = end.split(":").map(Number); let totalMinutes = endH * 60 + endM - (startH * 60 + startM); if (breakStart && breakEnd) { const [breakStartH, breakStartM] = breakStart.split(":").map(Number); const [breakEndH, breakEndM] = breakEnd.split(":").map(Number); const breakMinutes = breakEndH * 60 + breakEndM - (breakStartH * 60 + breakStartM); totalMinutes -= breakMinutes; } return totalMinutes / 60;
  ```
- **calcularDigestDoConjunto(arquivos: { nome: string; sha256: string }[])** — `src/lib/pacotePericial.ts`
  ```
  return sha256Hex(serializarDigest(arquivos));
  ```
- **gerarZip(arquivos: { nome: string; conteudo: string }[])** — `src/lib/pacotePericial.ts`
  ```
  const enc = new TextEncoder(); const partes: Uint8Array[] = []; const entradas: { nome: Uint8Array; crc: number; tamanho: number; offset: number }[] = []; let offset = 0; for (const a of arquivos) { const nome = enc.encode(a.nome); const dados = enc.encode(a.conteudo); const crc = crc32(dados); const local = cabecalhoLocal(nome, dados, crc); partes.push(local, dados); entradas.push({ nome, crc, tamanho: dados.length, offset }); offset += local.length + dados.length; } const dir = diretorioCentra …
  ```
- **applySecurityHeaders()** — `src/lib/securityHeaders.ts`
  ```
  const head = document.head; const metas: Record<string, string> = { // Prevent MIME-type sniffing "X-Content-Type-Options": "nosniff", // Referrer policy - only send origin on cross-origin "Referrer-Policy": "strict-origin-when-cross-origin", // Permissions policy - restrict powerful features "Permissions-Policy": "camera=(), microphone=(), geolocation=(self), payment=(), usb=()", }; for (const [name, content] of Object.entries(metas)) { if (!head.querySelector(`meta[http-equiv="${name}"]`)) { c …
  ```
- **mascararValor(valor: unknown, profundidade = 0)** — `src/lib/sentryPrivacidade.ts`
  ```
  if (typeof valor === "string") return limparTexto(valor); if (valor === null || typeof valor !== "object") return valor; if (profundidade >= PROFUNDIDADE_MAXIMA) return "[cortado]"; if (Array.isArray(valor)) return valor.map((item) => mascararValor(item, profundidade + 1)); const saida: Record<string, unknown> = {}; for (const [chave, item] of Object.entries(valor as Record<string, unknown>)) { saida[chave] = CHAVE_DE_SEGREDO.test(chave) && item != null ? "[segredo]" : mascararValor(item, profun …
  ```
- **generateId(prefix = '')** — `src/lib/utils/async.ts`
  ```
  const timestamp = Date.now().toString(36); const randomPart = Math.random().toString(36).substring(2, 9); return prefix ? `${prefix}_${timestamp}${randomPart}` : `${timestamp}${randomPart}`;
  ```
- **generateUUID()** — `src/lib/utils/async.ts`
  ```
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; const v = c === 'x' ? r : (r & 0x3) | 0x8; return v.toString(16); });
  ```
- **formatCurrency(value: number, currency = 'BRL', locale = 'pt-BR')** — `src/lib/utils/number.ts`
  ```
  return new Intl.NumberFormat(locale, { style: 'currency', currency, }).format(value);
  ```
- **round(value: number, decimals = 2)** — `src/lib/utils/number.ts`
  ```
  const factor = Math.pow(10, decimals); return Math.round(value * factor) / factor;
  ```
- **roundTo(num: number, decimals: number)** — `src/lib/utils/number.ts`
  ```
  return Math.round(num * 10 ** decimals) / 10 ** decimals;
  ```
- **validateInputs()** — `src/pages/Auth.tsx`
  ```
  const errors: string[] = []; if (mode !== "reset") { const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; if (!email.trim()) { errors.push("Email é obrigatório"); } else if (!emailRegex.test(email)) { errors.push("Email inválido"); } else if (email.length > 255) { errors.push("Email muito longo (máx. 255 caracteres)"); } } if (mode === "login" || mode === "register" || mode === "reset") { if (!password) { errors.push("Senha é obrigatória"); } else if (mode !== "login") { if (password.length < 8) err …
  ```
- **formatarValor(valor: number | undefined)** — `src/pages/CustomMetricsPage.tsx`
  ```
  if (valor === undefined || Number.isNaN(valor)) return "-"; if (Number.isInteger(valor)) return valor.toLocaleString("pt-BR"); return valor.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  ```
- **aplicarMetrica(id: string)** — `src/pages/CustomMetricsPage.tsx`
  ```
  const definicao = definicoes.find((d) => d.id === id); if (!definicao) return; // O nome da metrica identifica o resultado; preenche com a tabela e a // agregacao quando o gestor nao deu um titulo. const nome = definicao.name.trim() || `${definicao.aggregation} ${definicao.table}`; const pronta = { ...definicao, name: nome }; setDefinicoes((prev) => prev.map((d) => (d.id === id ? pronta : d))); const dias = Number(periodoDias); setDateRange( dias ? { from: new Date(Date.now() - dias * 86_400_000 …
  ```
- **aplicarJanela()** — `src/pages/admin/BenchmarkingPage.tsx`
  ```
  setSalvando(true); setSalvo(null); try { if (!empresa) return; await salvarSettings(empresa, janela, minimo); const nova = janelaPadrao(janela); setDe(nova.de); setAte(nova.ate); await settingsQuery.refetch(); setJanelaEditada(null); setMinimoEditado(null); setSalvo("Preferências salvas."); } catch (e) { setSalvo(e instanceof Error ? e.message : "Falha ao salvar."); } finally { setSalvando(false); }
  ```
- **aplicar(id: string, status: "in_progress" | "fulfilled" | "rejected")** — `src/pages/admin/DsarRequestsPage.tsx`
  ```
  await review({ id, status, notes: notas, evidenceRef: evidencia }); setEmEdicao(null); setNotas(""); setEvidencia("");
  ```
- **aplicarDias()** — `src/pages/admin/ThreatIntelPage.tsx`
  ```
  const n = Number(dias); if (!Number.isFinite(n) || n < 1 || n > 365) { toast({ title: "Janela inválida", description: "Escolha entre 1 e 365 dias.", variant: "destructive", }); return; } try { await salvar.mutateAsync({ dias_padrao: Math.round(n) }); setDias(""); toast({ title: "Janela atualizada", description: `Padrão de ${Math.round(n)} dias.` }); } catch (e) { toast({ title: "Falha ao salvar", description: e instanceof Error ? e.message : String(e), variant: "destructive", }); }
  ```
- **generateViolations(seed: number, count: number)** — `src/pages/dev/ChartSimulationPage.tsx`
  ```
  const rnd = mulberry32(seed); const now = Date.now(); const distributionBias = rnd(); // some seeds skew heavy toward critical, others low const typeSubset = VIOLATION_TYPES.slice(0, 1 + Math.floor(rnd() * VIOLATION_TYPES.length)); return Array.from({ length: count }, (_, i) => { const sevRoll = rnd() * (1 + distributionBias); const severity = sevRoll > 1.4 ? 'critical' : sevRoll > 1.0 ? 'high' : sevRoll > 0.5 ? 'medium' : 'low'; return { id: `${seed}-${i}`, company_id: 'sim', employee_id: `emp- …
  ```
- **scoreOf(active: number, idle: number)** — `src/services/analyticsService.ts`
  ```
  const total = active + idle; return total > 0 ? Math.round((active / total) * 100) : 0;
  ```
- **generateReport(params: { type?: string; summary?: string })** — `src/services/reportService.ts`
  ```
  const { data, error } = await supabase .from('ai_analysis_reports') .insert({ report_type: params.type || 'general', summary: params.summary || 'Report generated', }) .select() .maybeSingle(); if (error) throw error; return data;
  ```
- **calculatePagination(page: number, pageSize: number, total: number)** — `src/types/pagination.ts`
  ```
  const totalPages = Math.ceil(total / pageSize); return { page, pageSize, total, totalPages, hasNext: page < totalPages, hasPrevious: page > 1, };
  ```
- **generatePageNumbers(currentPage: number, totalPages: number, siblingCount = 1)** — `src/types/pagination.ts`
  ```
  const pages: (number | 'ellipsis')[] = []; const leftSibling = Math.max(currentPage - siblingCount, 1); const rightSibling = Math.min(currentPage + siblingCount, totalPages); const showLeftEllipsis = leftSibling > 2; const showRightEllipsis = rightSibling < totalPages - 1; if (leftSibling > 1) pages.push(1); if (showLeftEllipsis) pages.push('ellipsis'); for (let i = leftSibling; i <= rightSibling; i++) { pages.push(i); } if (showRightEllipsis) pages.push('ellipsis'); if (rightSibling < totalPage …
  ```
- **analysisReportPdf(data: AnalysisReportPdfData)** — `src/utils/analysisReportPdf.ts`
  ```
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" }); const pageW = doc.internal.pageSize.getWidth(); const margin = 14; doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]); doc.rect(0, 0, pageW, 24, "F"); doc.setTextColor(255, 255, 255); doc.setFontSize(16); doc.setFont("helvetica", "bold"); doc.text("SecureWatch - Relatório de Análise", margin, 13); doc.setFontSize(9); doc.setFont("helvetica", "normal"); doc.text(`Emitido em ${format(new Date(), "d …
  ```
- **generateAnalyticsPdf(payload: AnalyticsPdfPayload)** — `src/utils/analyticsPdf.ts`
  ```
  const doc = new jsPDF(); const pageWidth = doc.internal.pageSize.getWidth(); const pageHeight = doc.internal.pageSize.getHeight(); const margin = 14; // Header doc.setFillColor(colors.dark[0], colors.dark[1], colors.dark[2]); doc.rect(0, 0, pageWidth, 40, 'F'); doc.setTextColor(colors.white[0], colors.white[1], colors.white[2]); doc.setFontSize(20); doc.setFont('helvetica', 'bold'); doc.text('Analytics de Produtividade', margin, 20); doc.setFontSize(10); doc.setFont('helvetica', 'normal'); doc.t …
  ```
- **generateGeofencePDFReport(violations: GeofenceViolationRow[], periodName: string)** — `src/utils/geofenceReport.ts`
  ```
  const doc = new jsPDF(); const now = format(new Date(), "dd/MM/yyyy HH:mm"); // Title doc.setFontSize(20); doc.setTextColor(44, 62, 80); doc.text('Relatório Mensal de Violações de Geofence', 14, 22); doc.setFontSize(10); doc.setTextColor(127, 140, 141); doc.text(`Período: ${periodName} | Gerado em: ${now}`, 14, 30); // Executive Summary doc.setFontSize(14); doc.setTextColor(44, 62, 80); doc.text('Resumo Executivo', 14, 45); const totalViolations = violations.length; const uniqueEmployees = new S …
  ```
- **generateJourneyPdf({ employeeName, date, events, summary, }: JourneyPdfPayload)** — `src/utils/journeyPdf.ts`
  ```
  const doc = new jsPDF(); const pageWidth = doc.internal.pageSize.getWidth(); const pageHeight = doc.internal.pageSize.getHeight(); const margin = 14; const parsedDate = parseISO(date); // Header doc.setFillColor(colors.dark[0], colors.dark[1], colors.dark[2]); doc.rect(0, 0, pageWidth, 40, "F"); doc.setTextColor(colors.white[0], colors.white[1], colors.white[2]); doc.setFontSize(20); doc.setFont("helvetica", "bold"); doc.text("Jornada Diária", margin, 20); doc.setFontSize(10); doc.setFont("helve …
  ```
- **drawRoundedRect(doc: jsPDF, x: number, y: number, w: number, h: number, r: number, style: 'F' | 'S' | 'FD' = 'F',)** — `src/utils/pdf/pdfHelpers.ts`
  ```
  doc.roundedRect(x, y, w, h, r, r, style);
  ```
- **computeStats(values: number[])** — `supabase/functions/_shared/behavioralFeatures.ts`
  ```
  if (values.length === 0) { return { mean: 0, std_dev: 0, min: 0, max: 0, p25: 0, p50: 0, p75: 0 }; } const sorted = [...values].sort((a, b) => a - b); const mean = values.reduce((a, b) => a + b, 0) / values.length; const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length; const pct = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))]; return { mean, std_dev: Math.sqrt(variance), min: sorted[0], max: sorted[sorted.length - 1], p25 …
  ```
- **shouldAlert(severity: string | null | undefined)** — `supabase/functions/_shared/dlpAlert.ts`
  ```
  return RANK[normalizeSeverity(severity)] >= RANK[DLP_ALERT_MIN_SEVERITY];
  ```
- **scoreNode(node: HSTNode, vec: number[])** — `supabase/functions/_shared/halfSpaceTrees.ts`
  ```
  // Score = mass * 2^depth at leaf (lower mass at deeper leaf = anomaly) if (node.isLeaf || node.feature === undefined || node.splitValue === undefined) { return node.rMass * Math.pow(2, node.depth); } const v = vec[node.feature] ?? 0.5; if (v < node.splitValue) return scoreNode(node.left!, vec); return scoreNode(node.right!, vec);
  ```
- **zScore(value: number, mean: number, stdDev: number)** — `supabase/functions/_shared/halfSpaceTrees.ts`
  ```
  if (stdDev === 0) return 0; return (value - mean) / stdDev;
  ```
- **canAccessReport(ctx: { isServiceRole: boolean; callerUserId: string | null; isAdmin: boolean; callerCompanyId: string | null; requestedB)** — `supabase/functions/_shared/reportAccess.ts`
  ```
  if (ctx.isServiceRole) return true; if (!ctx.callerUserId) return false; if (ctx.requestedBy === ctx.callerUserId) return true; if (!ctx.isAdmin) return false; // Relatorio orfao (solicitante removido) fica com o admin, como na policy. if (ctx.requestedBy === null) return true; // Admin de outra empresa nao mexe no relatorio alheio. return ctx.requesterCompanyId !== null && ctx.requesterCompanyId === ctx.callerCompanyId;
  ```
- **validateUserPayload(body: unknown)** — `supabase/functions/_shared/scim.ts`
  ```
  ok: true; payload: ScimUserPayload
  ```
- **validateGroupPayload(body: unknown)** — `supabase/functions/_shared/scim.ts`
  ```
  ok: true; payload: ScimGroupPayload
  ```
- **sinaisDoEvento(metadata: unknown)** — `supabase/functions/_shared/sentiment.ts`
  ```
  if (!metadata || typeof metadata !== "object") return {}; const m = metadata as Record<string, unknown>; const reacoes = Array.isArray(m.reacoes) ? m.reacoes.filter((r): r is string => typeof r === "string") : undefined; return { reacoes, tom_declarado: typeof m.tom_declarado === "string" ? m.tom_declarado : null, prazo_estourado: typeof m.prazo_estourado === "boolean" ? m.prazo_estourado : null, bloqueio: typeof m.bloqueio === "boolean" ? m.bloqueio : null, interacoes: typeof m.interacoes === " …
  ```
- **podeReenviar(item: { replayed_at?: string | null; replay_success?: boolean | null; })** — `supabase/functions/_shared/slackReplay.ts`
  ```
  if (!item.replayed_at) return true; return item.replay_success !== true;
  ```
- **createValidationErrorResponse(error: string, details: z.ZodIssue[], corsHeaders: Record<string, string>)** — `supabase/functions/_shared/validation.ts`
  ```
  return new Response( JSON.stringify({ error: { code: "VALIDATION_ERROR", message: error, details: details.map((issue) => ({ field: issue.path.join("."), message: issue.message, code: issue.code, })), }, }), { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" }, } );
  ```
- **gerarParP256()** — `supabase/functions/_shared/webPush_test.ts`
  ```
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [ "sign", "verify", ]); const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey); const raw = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey)); return { publicKey: bytesToBase64Url(raw), privateKey: jwk.d ?? "" };
  ```
- **aplicar(column: string, value: unknown)** — `supabase/functions/admin-invite-user/test_stubs/db.ts`
  ```
  state.calls.push({ table, op: "update", filters: [...filters, [column, value]], payload }); state.tables[table] = (state.tables[table] ?? []).map((row) => matches(row, [...filters, [column, value]]) ? { ...row, ...payload } : row ); return Promise.resolve({ error: null });
  ```
- **podeRemover(chamador: string, alvo: string)** — `supabase/functions/admin-remove-user/removeRules.ts`
  ```
  return Boolean(alvo) && alvo !== chamador;
  ```
- **podeEsgotarAdmins(adminsNaEmpresa: number, alvoEhAdmin: boolean)** — `supabase/functions/admin-remove-user/removeRules.ts`
  ```
  return alvoEhAdmin && adminsNaEmpresa <= 1;
  ```
- **pontosValidos(valor: unknown)** — `supabase/functions/award-gamification-points/gamificationRules.ts`
  ```
  if (typeof valor !== "number" || !Number.isFinite(valor)) return null; const n = Math.trunc(valor); if (n !== valor || n < 1 || n > MAX_PONTOS_POR_PREMIO) return null; return n;
  ```
- **mediaValida(valores: readonly number[])** — `supabase/functions/behavior-pattern/patternRules.ts`
  ```
  const validos = valores.filter((v) => Number.isFinite(v)); if (validos.length === 0) return 0; return validos.reduce((s, v) => s + v, 0) / validos.length;
  ```
- **validarEndpoint(bruto: unknown)** — `supabase/functions/edr-sync/edrRules.ts`
  ```
  if (typeof bruto !== "string" || bruto.trim().length === 0) { return { ok: false, motivo: "endpoint_ausente", url: null }; } let url: URL; try { url = new URL(bruto.trim()); } catch { return { ok: false, motivo: "endpoint_invalido", url: null }; } // Console de EDR e sempre HTTPS: credencial do tenant trafega no header. if (url.protocol !== "https:") { return { ok: false, motivo: "endpoint_exige_https", url: null }; } const host = url.hostname.toLowerCase(); if (HOSTS_BLOQUEADOS.has(host)) { ret …
  ```
- **arredondarHoras(horas: number)** — `supabase/functions/escalate-dispute-sla/disputeRules.ts`
  ```
  const r = Math.round(horas * 10) / 10; return r === 0 && horas > 0 ? 0.1 : r;
  ```
- **canaisDe(severidade: SeveridadeContestacao)** — `supabase/functions/escalate-dispute-sla/disputeRules.ts`
  ```
  email: boolean; push: boolean; slack: boolean;
  ```
- **recursoValido(valor: unknown)** — `supabase/functions/export-data/exportRules.ts`
  ```
  return typeof valor === "string" && (RECURSOS_PERMITIDOS as readonly string[]).includes(valor);
  ```
- **dataValida(valor: unknown)** — `supabase/functions/generate-report/reportRules.ts`
  ```
  return interpretarData(valor) !== null;
  ```
- **validadeDoToken(agoraMs: number, minutos: number)** — `supabase/functions/get-mapbox-token/tokenRules.ts`
  ```
  return new Date(agoraMs + duracaoEmMinutos(minutos) * 60_000).toISOString();
  ```
- **desdeValido(desde: string | null)** — `supabase/functions/indicadores-360/index.ts`
  ```
  if (desde === null || desde === "") return true; return !Number.isNaN(Date.parse(desde));
  ```
- **validarEvento(payload: unknown, proibidos: string[])** — `supabase/functions/ingest-collaboration-event/collaborationEventRules.ts`
  ```
  const alvo = new Set(proibidos.map((c) => c.toLowerCase())); const pilha: { valor: unknown; caminho: string }[] = [{ valor: payload, caminho: "" }]; const vistos = new Set<unknown>(); while (pilha.length > 0) { const { valor, caminho } = pilha.pop()!; if (valor === null || typeof valor !== "object") continue; if (vistos.has(valor)) continue; vistos.add(valor); for (const [chave, filho] of Object.entries(valor as Record<string, unknown>)) { const aqui = caminho ? `${caminho}.${chave}` : chave; if …
  ```
- **podeReativar(status: unknown, endedAt: string | null | undefined)** — `supabase/functions/live-view-agent/agentRules.ts`
  ```
  pode: boolean; motivo?: "sessao_encerrada"
  ```
- **validateAgentKey(supabase: SupabaseClient, agentKey: string)** — `supabase/functions/mobile-collector/index.ts`
  ```
  valid: boolean; data?: AgentKeyData; error?: string
  ```
- **ipValido(bruto: unknown)** — `supabase/functions/notify-new-device/deviceRules.ts`
  ```
  const texto = String(bruto ?? "").trim(); if (!texto) return null; if (/^(\d{1,3}\.){3}\d{1,3}$/.test(texto)) { return texto.split(".").every((p) => Number(p) <= 255) ? texto : null; } // IPv6 (com ou sem compressao) e IPv4-mapeado // IPv4-mapeado em IPv6 (`::ffff:192.168.0.1`) tem ponto no fim. if (/^[0-9a-fA-F:.]{2,45}$/.test(texto) && texto.includes(":")) { const semIpv4 = texto.replace(/(\d{1,3}\.){3}\d{1,3}$/, ""); return semIpv4.split(":").length >= 2 || semIpv4.startsWith("::") ? texto : …
  ```
- **zScoreRobusto(valor: number, centro: number, mad: number)** — `supabase/functions/predict-anomaly/anomalyRules.ts`
  ```
  if (mad > 0) return Math.abs(valor - centro) / (1.4826 * mad); return Math.abs(valor - centro) === 0 ? 0 : Number.POSITIVE_INFINITY;
  ```
- **destinatariosValidos(lista: unknown)** — `supabase/functions/process-violation-alert/violationRules.ts`
  ```
  if (!Array.isArray(lista)) return []; const vistos = new Set<string>(); for (const item of lista) { if (typeof item !== "string") continue; const limpo = item.trim(); if (limpo.length === 0) continue; vistos.add(limpo); } return Array.from(vistos);
  ```
- **computeCurrentMetrics(supabase: SupabaseClient, employeeName: string, companyId: string | null, days: number, now: Date)** — `supabase/functions/ri[REDACTED]/index.ts`
  ```
  const { since, until } = utcDayWindow(now, days); const [keysRes, clicksRes, dlpRes, shotsRes] = await Promise.all([ porEmpresa( supabase .from("keystroke_logs") .select("recorded_at, keystrokes_count") .eq("employee_name", employeeName) .gte("recorded_at", since) .lt("recorded_at", until) .limit(5000), companyId ), porEmpresa( supabase .from("click_logs") .select("recorded_at, app_name") .eq("employee_name", employeeName) .gte("recorded_at", since) .lt("recorded_at", until) .limit(5000), compan …
  ```
- **applyGroups(supabase: SupabaseClient, ctx: ScimContext, userId: string, idpGroups: string[])** — `supabase/functions/scim-v2/index.ts`
  ```
  const mappings = await groupMappings(supabase, ctx.companyId); const resolved = resolveRoleFromGroups(idpGroups, mappings, ctx.defaultRole); await supabase.from("user_companies").upsert( { user_id: userId, company_id: ctx.companyId, role: resolved.companyRole ?? resolved.appRole, }, { onConflict: "user_id,company_id" } ); // `user_roles` e global: apagar tudo e reinserir um papel rebaixava o admin // que o usuario tem em outra empresa a cada troca de grupo no IdP desta. const membros = await mem …
  ```
- **valorFiltroSeguro(valor: string, max = 120)** — `supabase/functions/scim-v2/provisionRules.ts`
  ```
  const texto = String(valor ?? "").trim(); if (!texto || texto.length > max) return null; if (/[,()*%\\'"\n\r]/.test(texto)) return null; return texto; } /** Limitacao de membros lidos para escopar a listagem por empresa. */ export const TETO_MEMBROS_EMPRESA = 5000; /** Documento de descoberta do SCIM. Nao e o mesmo corpo para os tres recursos. */ export function documentoScim( recurso: "ServiceProviderConfig" | "ResourceTypes" | "Sch
  ```
- **emailValido(valor: unknown)** — `supabase/functions/send-email-notification/emailRules.ts`
  ```
  if (typeof valor !== "string") return false; const t = valor.trim(); return t.length <= 254 && EMAIL.test(t);
  ```
- **emailValido(valor: unknown)** — `supabase/functions/send-password-reset/mailRules.ts`
  ```
  if (typeof valor !== "string") return false; const email = valor.trim(); if (email.length < 5 || email.length > 254) return false; if (/[\s\r\n,;<>]/.test(email)) return false; return /^[^@]+@[^@.]+(\.[^@.]+)+$/.test(email);
  ```
- **canTargetOthers(admin: SupabaseClient, userId: string)** — `supabase/functions/send-push-notification/index.ts`
  ```
  const { data, error } = await admin .from("user_roles") .select("role") .eq("user_id", userId) .in("role", PAPEIS_ELEVADOS) .limit(1); if (error) return false; return (data?.length ?? 0) > 0;
  ```
- **tagValida(tag: string | null | undefined)** — `supabase/functions/send-push-notification/pushRules.ts`
  ```
  return tag && TOPIC_PATTERN.test(tag) ? tag : undefined;
  ```
- **podeDisparar(pedido: PedidoComoChamador, temAlvoForaDeSi: boolean)** — `supabase/functions/send-push-notification/pushRules.ts`
  ```
  if (!temAlvoForaDeSi) return true; return pedido.temPapelElevado;
  ```
- **destinatariosValidos(valor: unknown)** — `supabase/functions/send-scheduled-report/scheduledReportRules.ts`
  ```
  const lista = Array.isArray(valor) ? valor : typeof valor === "string" ? [valor] : []; const vistos = new Set<string>(); const saida: string[] = []; for (const item of lista) { const email = texto(item).toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) continue; if (vistos.has(email)) continue; vistos.add(email); saida.push(email); if (saida.length >= 50) break; } return saida;
  ```
- **taxaDeEntrega(c: Pick<ContagemDrenagem, "picked" | "sent">)** — `supabase/functions/siem-forwarder/forwardRules.ts`
  ```
  if (c.picked <= 0) return null; const pct = (Math.max(0, c.sent) / c.picked) * 100; return Math.round(pct * 10) / 10;
  ```
- **destinatariosValidos(bruto: unknown)** — `supabase/functions/slack-fallback-test/fallbackRules.ts`
  ```
  const lista = Array.isArray(bruto) ? bruto : typeof bruto === "string" ? [bruto] : []; const vistos = new Set<string>(); const saida: string[] = []; for (const item of lista) { if (typeof item !== "string") continue; const email = item.trim().toLowerCase(); if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(email)) continue; if (vistos.has(email)) continue; vistos.add(email); saida.push(email); } return saida;
  ```
- **severidadeValida(valor: unknown)** — `supabase/functions/slack-notify/slackRules.ts`
  ```
  return typeof valor === "string" && Object.prototype.hasOwnProperty.call(RANK_SEVERIDADE, valor);
  ```
- **rankDe(valor: unknown)** — `supabase/functions/slack-notify/slackRules.ts`
  ```
  if (typeof valor !== "string") return 0; return RANK_SEVERIDADE[valor.toLowerCase()] ?? 0;
  ```
- **podeReativarPausada(entrada: { autoPausadaEm: string | null | undefined; ultimoSucessoEm: string | null | undefined; agora: Date; horasDeEsp)** — `supabase/functions/slack-notify/slackRules.ts`
  ```
  if (!entrada.autoPausadaEm) return false; // nao foi pausada por falha const pausada = new Date(entrada.autoPausadaEm); if (Number.isNaN(pausada.getTime())) return false; const esperaHoras = entrada.horasDeEspera ?? 24; const horasPausada = (entrada.agora.getTime() - pausada.getTime()) / (60 * 60 * 1000); if (horasPausada < esperaHoras) return false; // Se nunca houve sucesso depois da pausa, nao ha por que confiar no webhook. if (!entrada.ultimoSucessoEm) return false; const sucesso = new Date( …
  ```
- **emailsValidos(lista: unknown)** — `supabase/functions/slack-notify/slackRules.ts`
  ```
  if (!Array.isArray(lista)) return []; const vistos = new Set<string>(); for (const item of lista) { if (typeof item !== "string") continue; const limpo = item.trim(); if (!limpo.includes("@")) continue; vistos.add(limpo); } return Array.from(vistos);
  ```
- **validarProvedor(provider: ProviderRow)** — `supabase/functions/sso-provision/ssoRules.ts`
  ```
  if (provider.protocol !== "saml") { return { error: "protocol_not_supported", detail: "O Supabase Auth deste projeto aceita apenas SAML. Provedor OIDC precisa ser configurado no IdP externo.", }; } const xml = (provider.idp_metadata_xml ?? "").trim(); const url = (provider.idp_metadata_url ?? "").trim(); if (!xml && !url) { return { error: "missing_metadata", detail: "Informe o XML de metadados ou a URL de metadados do IdP.", }; } if (normalizarDominios(provider.domains).length === 0) { return { …
  ```
- **rotaTaxii(pathname: string)** — `supabase/functions/stix-taxii/taxiiRules.ts`
  ```
  const partes = pathname.split("/").filter(Boolean); const i = partes.indexOf("stix-taxii"); if (i < 0) return { tipo: "desconhecida" }; const resto = partes.slice(i + 1); if (resto.length === 0) return { tipo: "raiz" }; if (resto[0] !== "collections") return { tipo: "desconhecida" }; if (resto.length === 1) return { tipo: "collections" }; const collectionId = resto[1]; if (!idColecaoValido(collectionId)) return { tipo: "desconhecida" }; if (resto.length === 2) return { tipo: "collection", collec …
  ```
- **cabecalhosTaxii(agora: Date, base: Record<string, string>)** — `supabase/functions/stix-taxii/taxiiRules.ts`
  ```
  return { ...base, "X-TAXII-Date": agora.toISOString(), "X-TAXII-Version": TAXII_VERSAO, "X-TAXII-Spec-Version": TAXII_VERSAO, };
  ```
- **erroTaxii(status: number, titulo: string, descricao: string, agora: Date, headers: Record<string, string>)** — `supabase/functions/stix-taxii/taxiiRules.ts`
  ```
  return new Response( JSON.stringify({ title: titulo, description: descricao, http_status: String(status) }), { status, headers: { ...cabecalhosTaxii(agora, headers), "Content-Type": "application/taxii+json;version=2.1", }, } );
  ```
- **fonteValida(valor: unknown)** — `supabase/functions/sync-fonte-externa/syncRules.ts`
  ```
  return typeof valor === "string" && (FONTES_VALIDAS as readonly string[]).includes(valor);
  ```
- **diaValido(data: unknown)** — `supabase/functions/trend-forecasting/forecastRules.ts`
  ```
  return typeof data === "string" && diaEmMs(data) !== null;
  ```
- **dailyScore(s)** — `supabase/functions/trend-forecasting/index.ts`
  ```
  sum: number; count: number
  ```

### G.4 Percentuais e multiplicadores no código

| Trecho | Arquivo |
|---|---|
| `/** Cor de fundo da tarja, RGBA. Preto 55% por padrao. */` | `desktop-agent/src/services/privacy/imagePrivacy.ts` |
| `/** null = dia sem envio; nao vira 100%. */` | `src/components/admin/SlackUptimeHistoryCard.tsx` |
| `/** null quando nao ha envio no periodo: uptime sem dado nao e 100%. */` | `src/components/admin/SlackUptimeHistoryCard.tsx` |
| `fillOpacity={0.1 + ratio * 0.9}` | `src/components/charts/BaseHeatmap.tsx` |
| `const fitsHeight = bottomRight.y - topLeft.y <= VIEW_HEIGHT * 0.8;` | `src/components/map/OsmMap.tsx` |
| `const fitsWidth = bottomRight.x - topLeft.x <= VIEW_WIDTH * 0.8;` | `src/components/map/OsmMap.tsx` |
| `return Math.round(((productive + neutral * 0.5) / total) * 100);` | `src/components/productivity/ProductivityScoreCard.tsx` |
| `const distance = Math.min(diff * 0.5, maxPull);` | `src/components/ui/PullToRefresh.tsx` |
| `// STATUS BADGE — 100% semantic tokens` | `src/components/ui/StatusBadge.tsx` |
| `const p90Idx = Math.floor(sorted.length * 0.9);` | `src/hooks/useDisputeMetrics.ts` |
| `// do banco deixa todo mundo passar de proposito, porque bloquear 100% do` | `src/hooks/useGeoBlocking.ts` |
| `* e `tcp://` eram aceitos no cadastro e o encaminhador descartava 100% dos` | `src/hooks/useSIEMPage.ts` |
| `(e) => e.currentActiveDays > 0 && e.currentActiveDays < Math.max(2, Math.floor(days * 0.4)),` | `src/hooks/useWeeklyProductivityInsights.ts` |
| `description: `Menos de ${Math.floor(days * 0.4)} dias ativos no período.`,` | `src/hooks/useWeeklyProductivityInsights.ts` |
| `? durations.sort((a, b) => a - b)[Math.floor(durations.length * 0.95)] \|\| 0` | `src/lib/apiMonitor.ts` |
| `transition={{ delay: 0.5 + index * 0.1 }}` | `src/pages/Auth.tsx` |
| `// null quando nao ha base de comparacao - melhor nao mostrar do que mostrar +100% de nada.` | `src/pages/ViolationsPage.tsx` |
| `Nenhum funcionário acima de 30% de interação fora do expediente.` | `src/pages/admin/IntegrationMiningPage.tsx` |
| `aparece quem passa de 30% do tempo fora do expediente.` | `src/pages/admin/IntegrationMiningPage.tsx` |
| `período carregavam tom; abaixo de 50% a leitura aparece como não confiável.` | `src/pages/admin/SentimentPage.tsx` |
| `doc.circle(centerX, centerY, radius * 0.5, 'F');` | `src/utils/pdf/pdfHelpers.ts` |
| `* Pesos: queda de engajamento >= 15% (45), sobrecarga - jornada longa ou fim` | `supabase/functions/_shared/attrition.ts` |
| `* reacao em 10% dos eventos, a media descreve esses 10%, nao a equipe. A tela` | `supabase/functions/_shared/sentiment.ts` |
| `// 20 eventos, 2 com sinal: a media descreve 10% da equipe, nao a equipe.` | `supabase/functions/_shared/sentiment_test.ts` |
| `* linha e a tela segue mostrando 100% de entrega) e escapava `=`, que no` | `supabase/functions/_shared/siemFormat.ts` |
| `// campos a mais, o coletor recusava a linha e o painel seguia mostrando 100%` | `supabase/functions/_shared/siemFormat_test.ts` |
| `* negativo produzia produtividade acima de 100% ou `NaN`.` | `supabase/functions/generate-insights/insightRules.ts` |
| `else if (valor.includes(palavra)) melhorDoTermo = Math.max(melhorDoTermo, campo.peso * 0.8);` | `supabase/functions/natural-language-query/queryRules.ts` |
| `melhorDoTermo = Math.max(melhorDoTermo, campo.peso * 0.4);` | `supabase/functions/natural-language-query/queryRules.ts` |
| `const probabilidade = Math.min(0.99, 0.6 + zScore * 0.08);` | `supabase/functions/predict-anomaly/anomalyRules.ts` |
| `return Math.min(0.99, 0.5 + Math.abs(zScore) * 0.1);` | `supabase/functions/predict-anomaly/anomalyRules.ts` |
| `* (amarelo) em 100% das semanas, inclusive nas sem nenhuma violacao.` | `supabase/functions/slack-weekly-digest/digestRules.ts` |
| `* A comparacao era `funcionariosComPoucaAtividade > total * 0.2`, usando` | `supabase/functions/smart-recommendations/recommendationRules.ts` |
| `// entra no denominador e a soma nunca fecha 100%.` | `supabase/functions/summarize-activity/index.ts` |
| `* das porcentagens dos apps nunca fechava 100%.` | `supabase/functions/summarize-activity/summaryRules.ts` |
| `// empresa, e descarta-las apagava quase 60% da base de relacionamento.` | `supabase/functions/sync-fonte-externa/index.ts` |

## H. Parâmetros de negócio (constantes, prazos, limites)

### H.1 Constantes

| Constante | Valor | Arquivo |
|---|---|---|
| `MAX_HASH_BYTES` | `32` | `desktop-agent/src/services/fileTransferWatcher.ts` |
| `SETTLE_MS` | `1500` | `desktop-agent/src/services/fileTransferWatcher.ts` |
| `MEDIA_SCAN_MS` | `15` | `desktop-agent/src/services/fileTransferWatcher.ts` |
| `BATCH_SIZE` | `50` | `desktop-agent/src/services/fileTransferWatcher.ts` |
| `FLUSH_MS` | `20` | `desktop-agent/src/services/fileTransferWatcher.ts` |
| `MAX_QUEUE` | `500` | `desktop-agent/src/services/fileTransferWatcher.ts` |
| `PRINT_SCAN_MS` | `20` | `desktop-agent/src/services/fileTransferWatcher.ts` |
| `SIGNAL_WINDOW_FILE` | `"live-view-signal.html"` | `desktop-agent/src/services/liveView.ts` |
| `CONSENT_WINDOW_FILE` | `"live-view-consent.html"` | `desktop-agent/src/services/liveView.ts` |
| `CONSENT_TIMEOUT_MS` | `45` | `desktop-agent/src/services/liveViewProtocol.ts` |
| `MAX_SESSION_MS` | `30` | `desktop-agent/src/services/liveViewProtocol.ts` |
| `METRICS_INTERVAL_MS` | `5` | `desktop-agent/src/services/liveViewProtocol.ts` |
| `RECONNECT_DELAY_MS` | `8` | `desktop-agent/src/services/liveViewProtocol.ts` |
| `POOL_SIZE` | `2` | `desktop-agent/src/services/ocrTesseract.ts` |
| `RECORDING_CONSENT_VERSION` | `"2026-12-continuous-recording"` | `desktop-agent/src/services/recordingConsent.ts` |
| `RECORDING_WINDOW_FILE` | `"recording-capture.html"` | `desktop-agent/src/services/screenRecorder.ts` |
| `POLL_INTERVAL_MS` | `20` | `desktop-agent/src/services/violationNotifier.ts` |
| `OVERLAY_TIMEOUT_MS` | `5` | `desktop-agent/src/services/violationNotifier.ts` |
| `POLL_INTERVAL_MS` | `500` | `desktop-agent/src/services/dlp/clipboardDLP.ts` |
| `MAX_PATTERN_LENGTH` | `500` | `desktop-agent/src/services/dlp/dlpEngine.ts` |
| `CHUNK_SIZE` | `256` | `desktop-agent/src/services/dlp/fingerprintMatcher.ts` |
| `MIN_CHUNK_CHARS` | `32` | `desktop-agent/src/services/dlp/fingerprintMatcher.ts` |
| `MAX_CHUNKS` | `2000` | `desktop-agent/src/services/dlp/fingerprintMatcher.ts` |
| `MAX_BOUNDARY_SCAN_CHARS` | `20000` | `desktop-agent/src/services/dlp/fingerprintMatcher.ts` |
| `REFRESH_INTERVAL_MS` | `15` | `desktop-agent/src/services/dlp/policySync.ts` |
| `STATIC_CACHE` | `"sentinela-static-v2"` | `public/sw-enhanced.js` |
| `DYNAMIC_CACHE` | `"sentinela-dynamic-v2"` | `public/sw-enhanced.js` |
| `TODOS` | `'todos'` | `src/components/ActivityFilters.tsx` |
| `DEFAULT_FACTOR_LABEL` | `"Aplicativo autenticador"` | `src/components/MFASettings.tsx` |
| `CODE_LENGTH` | `6` | `src/components/MFAVerify.tsx` |
| `STALE_AFTER_MS` | `30` | `src/components/admin/ChaosCoverageCard.tsx` |
| `SETTING_TYPE` | `"slack_fallback"` | `src/components/admin/SlackFallbackSettingsCard.tsx` |
| `DAYS` | `7` | `src/components/admin/SlackUptimeHistoryCard.tsx` |
| `ALL` | `"all"` | `src/components/analytics/ProductivityComparison.tsx` |
| `SEM_EQUIPE` | `"sem-equipe"` | `src/components/employees/EmployeeFormDialog.tsx` |
| `VIRTUALIZATION_THRESHOLD` | `50` | `src/components/employees/EmployeeTable.tsx` |
| `WIDTH` | `320` | `src/components/geofence/PolygonPreview.tsx` |
| `HEIGHT` | `120` | `src/components/geofence/PolygonPreview.tsx` |
| `PADDING` | `10` | `src/components/geofence/PolygonPreview.tsx` |
| `TILE_SIZE` | `256` | `src/components/map/OsmMap.tsx` |
| `VIEW_WIDTH` | `640` | `src/components/map/OsmMap.tsx` |
| `VIEW_HEIGHT` | `360` | `src/components/map/OsmMap.tsx` |
| `MIN_ZOOM` | `3` | `src/components/map/OsmMap.tsx` |
| `MAX_ZOOM` | `18` | `src/components/map/OsmMap.tsx` |
| `EARTH_RADIUS_METERS` | `6378137` | `src/components/map/OsmMap.tsx` |
| `CIRCLE_SEGMENTS` | `64` | `src/components/map/OsmMap.tsx` |
| `CLICK_TOLERANCE_PX` | `4` | `src/components/map/OsmMap.tsx` |
| `RESEND_COOLDOWN_SECONDS` | `30` | `src/components/security/MFAPhoneEnroll.tsx` |
| `PHONE_MAX_LEN` | `16` | `src/components/security/MFAPhoneEnroll.tsx` |
| `CODE_LEN` | `6` | `src/components/security/MFAPhoneEnroll.tsx` |
| `UA_MAX` | `80` | `src/components/security/SessionHistoryTab.tsx` |
| `TOTAL_MINUTES` | `24` | `src/components/timeline/DailyJourneyTimeline.tsx` |
| `APP_VERSION` | `'20.0.0'` | `src/constants/index.ts` |
| `ONLINE_WINDOW_MS` | `5` | `src/hooks/useActiveEmployees.ts` |
| `APP_TIME_ZONE` | `"America/Sao_Paulo"` | `src/hooks/useActivityHeatmap.ts` |
| `MIN_UPLOAD_MB` | `1` | `src/hooks/useAppConfigPage.ts` |
| `MAX_UPLOAD_MB` | `1024` | `src/hooks/useAppConfigPage.ts` |
| `MIN_SESSION_MINUTES` | `5` | `src/hooks/useAppConfigPage.ts` |
| `MAX_SESSION_MINUTES` | `1440` | `src/hooks/useAppConfigPage.ts` |
| `MAINTENANCE_MESSAGE_MAX_LENGTH` | `500` | `src/hooks/useAppConfigPage.ts` |
| `BYTES_PER_MB` | `1048576` | `src/hooks/useAppConfigPage.ts` |
| `SECONDS_PER_MINUTE` | `60` | `src/hooks/useAppConfigPage.ts` |
| `AUDIT_TRAIL_LIMIT` | `200` | `src/hooks/useAuditTrail.ts` |
| `MAX_ATTEMPTS` | `5` | `src/hooks/useAuthPage.ts` |
| `BASE_LOCKOUT_MS` | `30` | `src/hooks/useAuthPage.ts` |
| `MAX_LOCKOUT_MS` | `30` | `src/hooks/useAuthPage.ts` |
| `DEBOUNCE_MS` | `350` | `src/hooks/useCommandSearch.ts` |
| `MAX_RESULTS` | `6` | `src/hooks/useCommandSearch.ts` |
| `DAY` | `86` | `src/hooks/useComplianceFrameworks.ts` |
| `REDACTION_ALL` | `"__all__"` | `src/hooks/useDLPRedactionLogPage.ts` |
| `ALL_DEPARTMENTS` | `'all'` | `src/hooks/useDashboard.ts` |
| `SEM_DEPARTAMENTO` | `'Sem departamento'` | `src/hooks/useDashboard.ts` |
| `TASK_DONE` | `"completed"` | `src/hooks/useDashboardWidgets.ts` |
| `DISPUTE_SLA_HOURS` | `72` | `src/hooks/useDisputeMetrics.ts` |
| `WARNING_THRESHOLD_HOURS` | `12` | `src/hooks/useDisputeSlaAlerts.ts` |
| `CRITICAL_THRESHOLD_HOURS` | `4` | `src/hooks/useDisputeSlaAlerts.ts` |
| `CHUNK_SIZE` | `256` | `src/hooks/useDlpFingerprintsPage.ts` |
| `MIN_CHUNK_CHARS` | `32` | `src/hooks/useDlpFingerprintsPage.ts` |
| `MAX_CHUNKS_PER_DOCUMENT` | `2000` | `src/hooks/useDlpFingerprintsPage.ts` |
| `ROW_LIMIT` | `5000` | `src/hooks/useDlpFingerprintsPage.ts` |
| `BASE_TITLE` | `"Sentinela"` | `src/hooks/useDocumentTitle.ts` |
| `DESCRIPTION_MAX_LENGTH` | `280` | `src/hooks/useFeatureFlagsPage.ts` |
| `MAX_ROWS` | `1000` | `src/hooks/useFileTransfers.ts` |
| `UNKNOWN_EMPLOYEE` | `"Funcionário não identificado"` | `src/hooks/useGeofenceEvents.ts` |
| `REMOVED_AREA` | `"Área removida"` | `src/hooks/useGeofenceEvents.ts` |
| `MAX_EVENTS` | `500` | `src/hooks/useGeofenceOccupancy.ts` |
| `NAO_CONFIGURADO` | `"nao_configurado"` | `src/hooks/useMapboxToken.ts` |
| `INCIDENT_LIMIT` | `200` | `src/hooks/useMitreMappingPage.ts` |
| `NOTES_MAX_LENGTH` | `280` | `src/hooks/useMitreMappingPage.ts` |
| `OCR_P95_TARGET_MS` | `800` | `src/hooks/useOcrTelemetria.ts` |
| `PENDING_UNIQUE_VIOLATION` | `"23505"` | `src/hooks/usePlanChangeRequests.ts` |
| `DEFAULT_DAYS` | `7` | `src/hooks/useProductivityComparison.ts` |
| `STABLE_BAND` | `2` | `src/hooks/useProductivityComparison.ts` |
| `REAUTH_TIMEOUT_MS` | `5` | `src/hooks/useReauthentication.ts` |
| `RECORDINGS_BUCKET` | `"session-recordings"` | `src/hooks/useRecordingSessions.ts` |
| `FOCUSABLE_SELECTOR` | `"button, [role='` | `src/hooks/useReturnFocus.ts` |
| `WINDOW_SELECTOR` | `"[role='` | `src/hooks/useReturnFocus.ts` |
| `OPENER_WINDOW_MS` | `1000` | `src/hooks/useReturnFocus.ts` |
| `OUTBOX_LIMIT` | `200` | `src/hooks/useSIEMPage.ts` |
| `DELIVERY_LIMIT` | `100` | `src/hooks/useSIEMPage.ts` |
| `PAUSE_MINUTES` | `15` | `src/hooks/useSIEMPage.ts` |
| `EXECUTION_LIMIT` | `50` | `src/hooks/useScheduledReportsPage.ts` |
| `CAPTURES_BUCKET` | `"violation-screenshots"` | `src/hooks/useScreenshots.ts` |
| `CAPTURES_LIMIT` | `200` | `src/hooks/useScreenshots.ts` |
| `IDLE_TIMEOUT` | `15` | `src/hooks/useSecurity.ts` |
| `SESSION_WARNING` | `5` | `src/hooks/useSecurity.ts` |
| `PAGE_SIZE` | `1000` | `src/hooks/useSecurityPosture.ts` |
| `MAX_PAGES` | `50` | `src/hooks/useSecurityPosture.ts` |
| `SUMMARY_SCAN_LIMIT` | `5000` | `src/hooks/useSecurityPosture.ts` |
| `UNKNOWN_DEVICE` | `"Dispositivo desconhecido"` | `src/hooks/useSessionManager.ts` |
| `UNKNOWN_BROWSER` | `"Navegador desconhecido"` | `src/hooks/useSessionManager.ts` |
| `MAX_RECOMMENDATIONS` | `20` | `src/hooks/useSmartRecommendationsPage.ts` |
| `DEFAULT_DAYS` | `7` | `src/hooks/useTrendForecastPage.ts` |
| `SLOW_THRESHOLD_MS` | `3000` | `src/lib/apiMonitor.ts` |
| `VERY_SLOW_THRESHOLD_MS` | `8000` | `src/lib/apiMonitor.ts` |
| `MAX_HISTORY` | `200` | `src/lib/apiMonitor.ts` |
| `AFF4_LITE_VERSAO` | `"aff4-lite/1.0"` | `src/lib/pacotePericial.ts` |
| `PROFUNDIDADE_MAXIMA` | `6` | `src/lib/sentryPrivacidade.ts` |
| `TETO_EVENTOS_POR_JANELA` | `20` | `src/lib/sentryPrivacidade.ts` |
| `TETO_REPETICAO_POR_ABA` | `2` | `src/lib/sentryPrivacidade.ts` |
| `JANELA_DO_TETO_MS` | `60` | `src/lib/sentryPrivacidade.ts` |
| `MAXIMO_DE_ASSINATURAS` | `500` | `src/lib/sentryPrivacidade.ts` |
| `APP_SERVICE_WORKER` | `"/sw-enhanced.js"` | `src/lib/serviceWorker.ts` |
| `MAPBOX_TILESET` | `"mapbox/streets-v12"` | `src/lib/map/tileProvider.ts` |
| `MAPBOX_TILE_SIZE` | `512` | `src/lib/map/tileProvider.ts` |
| `CHART_SERIES_LABEL` | `"Produtividade"` | `src/pages/AnalyticsPage.tsx` |
| `INDISPONIVEL` | `"—"` | `src/pages/DashboardPage.tsx` |
| `PAGE_SIZE` | `20` | `src/pages/ReportsPage.tsx` |
| `TODOS` | `"__todos__"` | `src/pages/ScreenshotsPage.tsx` |
| `GLOBAL_SCOPE` | `"__global__"` | `src/pages/admin/RateLimitDashboardPage.tsx` |
| `WARNING_SECONDS` | `5` | `src/providers/SessionTimeoutGuard.tsx` |
| `DAY_MS` | `86` | `src/services/analyticsService.ts` |
| `MAX_RECENT` | `5` | `src/stores/commandStore.ts` |
| `AGENTE_ONLINE_MS` | `60` | `src/utils/agenteAoVivo.ts` |
| `AFASTAMENTO_DIAS` | `5` | `supabase/functions/_shared/attrition.ts` |
| `CICLO_RENOVACAO_MESES` | `12` | `supabase/functions/_shared/attrition.ts` |
| `NIGHT_START_HOUR` | `22` | `supabase/functions/_shared/behavioralFeatures.ts` |
| `NIGHT_END_HOUR` | `6` | `supabase/functions/_shared/behavioralFeatures.ts` |
| `BURNOUT_LONG_DAY_HOURS` | `10` | `supabase/functions/_shared/burnout.ts` |
| `BURNOUT_LONG_DAY_SHARE` | `0.5` | `supabase/functions/_shared/burnout.ts` |
| `BURNOUT_PRODUCTIVITY_DROP` | `10` | `supabase/functions/_shared/burnout.ts` |
| `FOCO_MINIMO_HORAS` | `1` | `supabase/functions/_shared/coaching.ts` |
| `FOCO_QUEBRA_DIAS` | `3` | `supabase/functions/_shared/coaching.ts` |
| `RISCO_SAIDA_ALTO` | `60` | `supabase/functions/_shared/coaching.ts` |
| `UM_A_UM_ATRASADO` | `30` | `supabase/functions/_shared/coaching.ts` |
| `DLP_ALERT_MIN_SEVERITY` | `"high"` | `supabase/functions/_shared/dlpAlert.ts` |
| `TIPO_LAUDO_FORENSE` | `"forensic_case"` | `supabase/functions/_shared/forensicReport.ts` |
| `FORMATO_LAUDO` | `"laudo-forense-v1"` | `supabase/functions/_shared/forensicReport.ts` |
| `LIMITE_DE_LINHAS` | `1000` | `supabase/functions/_shared/forensicReport.ts` |
| `MARGEM` | `14` | `supabase/functions/_shared/forensicReportPdf.ts` |
| `STUN` | `"stun:stun.l.google.com:19302"` | `supabase/functions/_shared/iceServers_test.ts` |
| `CONSENT_WINDOW_MS` | `5` | `supabase/functions/_shared/liveViewSessions.ts` |
| `MAX_SESSION_MS` | `30` | `supabase/functions/_shared/liveViewSessions.ts` |
| `MEMO_WHITELIST_MS` | `60` | `supabase/functions/_shared/rateLimitTiered.ts` |
| `MEMO_WHITELIST_MAX` | `500` | `supabase/functions/_shared/rateLimitTiered.ts` |
| `SIG_A` | `"a"` | `supabase/functions/_shared/reportVerification_test.ts` |
| `SIG_B` | `"b"` | `supabase/functions/_shared/reportVerification_test.ts` |
| `SCIM_USER_SCHEMA` | `"urn:ietf:params:scim:schemas:core:2.0:User"` | `supabase/functions/_shared/scim.ts` |
| `SCIM_GROUP_SCHEMA` | `"urn:ietf:params:scim:schemas:core:2.0:Group"` | `supabase/functions/_shared/scim.ts` |
| `SCIM_LIST_SCHEMA` | `"urn:ietf:params:scim:api:messages:2.0:ListResponse"` | `supabase/functions/_shared/scim.ts` |
| `SCIM_ERROR_SCHEMA` | `"urn:ietf:params:scim:api:messages:2.0:Error"` | `supabase/functions/_shared/scim.ts` |
| `SCIM_PATCH_SCHEMA` | `"urn:ietf:params:scim:api:messages:2.0:PatchOp"` | `supabase/functions/_shared/scim.ts` |
| `PESO_REACAO` | `2` | `supabase/functions/_shared/sentiment.ts` |
| `PESO_TOM` | `3` | `supabase/functions/_shared/sentiment.ts` |
| `PESO_PRAZO` | `2` | `supabase/functions/_shared/sentiment.ts` |
| `PESO_BLOQUEIO` | `3` | `supabase/functions/_shared/sentiment.ts` |
| `LIMITE_INTERACOES_LONGAS` | `8` | `supabase/functions/_shared/sentiment.ts` |
| `PESO_CONVERSA_LONGA` | `1` | `supabase/functions/_shared/sentiment.ts` |
| `MAX_ATTEMPTS` | `6` | `supabase/functions/_shared/siemFormat.ts` |
| `CIRCUIT_BREAKER_FAILURES` | `10` | `supabase/functions/_shared/siemFormat.ts` |
| `CIRCUIT_BREAKER_PAUSE_MS` | `15` | `supabase/functions/_shared/siemFormat.ts` |
| `TETO_HEADER` | `150` | `supabase/functions/_shared/slackReplay.ts` |
| `TETO_BOTAO` | `75` | `supabase/functions/_shared/slackReplay.ts` |
| `TETO_MRKDWN` | `3000` | `supabase/functions/_shared/slackReplay.ts` |
| `TETO_TEXTO_TOPO` | `3000` | `supabase/functions/_shared/slackReplay.ts` |
| `TETO_CAMPOS` | `10` | `supabase/functions/_shared/slackReplay.ts` |
| `EMOJI_PADRAO` | `":bell:"` | `supabase/functions/_shared/slackReplay.ts` |
| `COR_PADRAO` | `"#0EA5E9"` | `supabase/functions/_shared/slackReplay.ts` |
| `STIX_VERSAO` | `"2.1"` | `supabase/functions/_shared/stix.ts` |
| `AGORA` | `"2026-12-23T12:00:00.000Z"` | `supabase/functions/_shared/stix_test.ts` |
| `MAX_CONVITES_POR_MINUTO` | `5` | `supabase/functions/admin-invite-user/inviteRules.ts` |
| `ALVO` | `"11111111-1111-4111-8111-111111111111"` | `supabase/functions/admin-remove-user/behavior_test.ts` |
| `CHAVE` | `"chave-coletor-123456"` | `supabase/functions/agent-collector/behavior_test.ts` |
| `MAX_CAPTURA_BYTES` | `8` | `supabase/functions/agent-collector/collectorRules.ts` |
| `MAX_CHAVE_CHARS` | `200` | `supabase/functions/agent-collector/collectorRules.ts` |
| `MAX_ANALISES_POR_MINUTO` | `20` | `supabase/functions/analyze-activity/analysisRules.ts` |
| `MAX_PONTOS_POR_PREMIO` | `100` | `supabase/functions/award-gamification-points/gamificationRules.ts` |
| `XP_POR_NIVEL` | `500` | `supabase/functions/award-gamification-points/gamificationRules.ts` |
| `FUSO` | `"America/Sao_Paulo"` | `supabase/functions/award-gamification-points/gamificationRules.ts` |
| `TENTATIVAS` | `3` | `supabase/functions/award-gamification-points/index.ts` |
| `PERIODO_PADRAO_DIAS` | `30` | `supabase/functions/behavior-pattern/patternRules.ts` |
| `PERIODO_MAXIMO_DIAS` | `366` | `supabase/functions/behavior-pattern/patternRules.ts` |
| `FUSO_ANALISE` | `"America/Sao_Paulo"` | `supabase/functions/behavior-pattern/patternRules.ts` |
| `PAGINA_EMPLOYEES` | `1000` | `supabase/functions/behavioral-baseline-builder/baselineRules.ts` |
| `TETO_EMPLOYEES` | `20000` | `supabase/functions/behavioral-baseline-builder/baselineRules.ts` |
| `BASELINE_DAYS` | `30` | `supabase/functions/behavioral-baseline-builder/index.ts` |
| `MIN_SAMPLES` | `7` | `supabase/functions/behavioral-baseline-builder/index.ts` |
| `ROW_LIMIT` | `10000` | `supabase/functions/behavioral-baseline-builder/index.ts` |
| `RAIO_TERRA_METROS` | `6371000` | `supabase/functions/check-geofence/geoRules.ts` |
| `TOLERANCIA_METROS` | `0.01` | `supabase/functions/check-geofence/geoRules.ts` |
| `JANELA_PADRAO_DIAS` | `14` | `supabase/functions/coaching-nudge/index.ts` |
| `PAGINA` | `1000` | `supabase/functions/coaching-nudge/index.ts` |
| `TETO_REGISTROS` | `20` | `supabase/functions/coaching-nudge/index.ts` |
| `MAX_ROWS_PER_TARGET` | `5000` | `supabase/functions/data-retention-enforcer/retentionRules.ts` |
| `MAX_LOTE` | `500` | `supabase/functions/dlp-incident-report/incidentRules.ts` |
| `TAMANHO_DO_BLOCO` | `200` | `supabase/functions/dlp-incident-report/incidentRules.ts` |
| `FOLGA_FUTURO_MS` | `5` | `supabase/functions/dlp-incident-report/incidentRules.ts` |
| `FINGERPRINT_ROW_LIMIT` | `5000` | `supabase/functions/dlp-policy-sync/index.ts` |
| `TETO_CAPTURA_MINUTOS` | `1440` | `supabase/functions/dlp-policy-sync/policySyncRules.ts` |
| `PISO_CAPTURA_MINUTOS` | `1` | `supabase/functions/dlp-policy-sync/policySyncRules.ts` |
| `CAPTURA_PADRAO_MINUTOS` | `5` | `supabase/functions/dlp-policy-sync/policySyncRules.ts` |
| `TETO_PATTERN` | `2000` | `supabase/functions/dlp-policy-sync/policySyncRules.ts` |
| `TETO_ITENS_SCOPE` | `50` | `supabase/functions/dlp-policy-sync/policySyncRules.ts` |
| `JANELA_MAXIMA_DIAS` | `90` | `supabase/functions/edr-sync/edrRules.ts` |
| `LIMITE_FALHAS_CONSECUTIVAS` | `3` | `supabase/functions/edr-sync/edrRules.ts` |
| `SLA_HOURS` | `72` | `supabase/functions/escalate-dispute-sla/disputeRules.ts` |
| `WARNING_H` | `12` | `supabase/functions/escalate-dispute-sla/disputeRules.ts` |
| `CRITICAL_H` | `4` | `supabase/functions/escalate-dispute-sla/disputeRules.ts` |
| `DEDUP_HOURS` | `6` | `supabase/functions/escalate-dispute-sla/disputeRules.ts` |
| `BUCKET` | `'session-recordings'` | `supabase/functions/expire-recordings/index.ts` |
| `STALE_MINUTES` | `15` | `supabase/functions/expire-recordings/index.ts` |
| `MAX_SESSIONS_PER_RUN` | `200` | `supabase/functions/expire-recordings/index.ts` |
| `DEFAULT_FILE_TRANSFER_DAYS` | `90` | `supabase/functions/expire-recordings/index.ts` |
| `DIA` | `86` | `supabase/functions/expire-recordings/retention_test.ts` |
| `EMPRESA` | `"11111111-1111-1111-1111-111111111111"` | `supabase/functions/export-data/exportRules_test.ts` |
| `TETO_AMOSTRAS` | `500` | `supabase/functions/generate-insights/insightRules.ts` |
| `TETO_VIOLACOES` | `100` | `supabase/functions/generate-insights/insightRules.ts` |
| `VARIACAO_MINIMA` | `20` | `supabase/functions/generate-insights/insightRules.ts` |
| `VARIACAO_ALTA` | `50` | `supabase/functions/generate-insights/insightRules.ts` |
| `CRITICAS_LIMITE` | `5` | `supabase/functions/generate-insights/insightRules.ts` |
| `INATIVOS_FRACAO` | `0.1` | `supabase/functions/generate-insights/insightRules.ts` |
| `PRODUTIVIDADE_MINIMA` | `60` | `supabase/functions/generate-insights/insightRules.ts` |
| `HORA` | `60` | `supabase/functions/generate-insights/insightRules_test.ts` |
| `LATENCIA_LENTA_MS` | `2000` | `supabase/functions/health-check/healthRules.ts` |
| `CABECALHO_DA_CHAVE` | `"x-indicadores-chave"` | `supabase/functions/indicadores-360/index.ts` |
| `EMPRESA_A` | `"11111111-1111-4111-8111-111111111111"` | `supabase/functions/issue-forensic-report/behavior_test.ts` |
| `EMPRESA_B` | `"33333333-3333-4333-8333-333333333333"` | `supabase/functions/issue-forensic-report/behavior_test.ts` |
| `CASO` | `"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"` | `supabase/functions/issue-forensic-report/behavior_test.ts` |
| `LAUDOS_POR_MINUTO` | `10` | `supabase/functions/issue-forensic-report/index.ts` |
| `MAX_SESSOES_POR_ADMIN` | `3` | `supabase/functions/live-view-authorize/liveViewAuth.ts` |
| `MAX_SESSOES_POR_AGENTE` | `1` | `supabase/functions/live-view-authorize/liveViewAuth.ts` |
| `JANELA_ONLINE_MS` | `60` | `supabase/functions/live-view-authorize/liveViewAuth.ts` |
| `VALIDADE_SESSAO_MS` | `5` | `supabase/functions/live-view-authorize/liveViewAuth.ts` |
| `LIMITE_PADRAO` | `100` | `supabase/functions/mcp-query/mcpRules.ts` |
| `LIMITE_MAXIMO` | `10` | `supabase/functions/mcp-query/mcpRules.ts` |
| `CHAVE` | `"chave-do-app-abc"` | `supabase/functions/mobile-collector/behavior_test.ts` |
| `MAX_APPS_POR_ENVIO` | `200` | `supabase/functions/mobile-collector/mobileRules.ts` |
| `MAX_DURACAO_SEGUNDOS` | `24` | `supabase/functions/mobile-collector/mobileRules.ts` |
| `TAMANHO_MINIMO_PALAVRA` | `3` | `supabase/functions/natural-language-query/queryRules.ts` |
| `MAX_PALAVRAS` | `6` | `supabase/functions/natural-language-query/queryRules.ts` |
| `TETO_RESULTADOS` | `50` | `supabase/functions/natural-language-query/queryRules.ts` |
| `TETO_RESULTADOS_PADRAO` | `20` | `supabase/functions/natural-language-query/queryRules.ts` |
| `ASSUNTO_DISPOSITIVO` | `"Novo dispositivo detectado em sua conta"` | `supabase/functions/notify-new-device/deviceRules.ts` |
| `MAX_IMAGEM_BYTES` | `5` | `supabase/functions/ocr-screenshot/ocrRules.ts` |
| `SEM_TEXTO` | `"[NO TEXT DETECTED]"` | `supabase/functions/ocr-screenshot/ocrRules.ts` |
| `BLOCO` | `0` | `supabase/functions/ocr-screenshot/ocrRules.ts` |
| `PROJETO` | `"https://jgnmwvzephsozsqmcpzb.supabase.co"` | `supabase/functions/ocr-screenshot/ocrRules_test.ts` |
| `CHAVE` | `"chave-bandeira-123456"` | `supabase/functions/pending-employee-violations/behavior_test.ts` |
| `MAX_REGISTROS` | `1000` | `supabase/functions/predict-anomaly/anomalyRules.ts` |
| `Z_SCORE_MINIMO` | `2` | `supabase/functions/predict-anomaly/anomalyRules.ts` |
| `Z_SCORE_USUARIO` | `2.5` | `supabase/functions/predict-anomaly/anomalyRules.ts` |
| `LIMITE_PADRAO` | `100` | `supabase/functions/rate-limit-logs/logRules.ts` |
| `LIMITE_MAXIMO` | `500` | `supabase/functions/rate-limit-logs/logRules.ts` |
| `HST_TREES` | `50` | `supabase/functions/ri[REDACTED]/index.ts` |
| `HST_DEPTH` | `8` | `supabase/functions/ri[REDACTED]/index.ts` |
| `ALERT_DELTA_SIGMA` | `2` | `supabase/functions/ri[REDACTED]/riskRules.ts` |
| `ALERT_SCORE_MINIMO` | `51` | `supabase/functions/ri[REDACTED]/riskRules.ts` |
| `DESCRICAO_MAXIMA` | `2000` | `supabase/functions/ri[REDACTED]/riskRules.ts` |
| `JSON_TYPE` | `"application/scim+json"` | `supabase/functions/scim-v2/index.ts` |
| `PAPEL_MEMBRO_INATIVO` | `"inactive"` | `supabase/functions/scim-v2/provisionRules.ts` |
| `TETO_MEMBROS_EMPRESA` | `5000` | `supabase/functions/scim-v2/provisionRules.ts` |
| `REMETENTE_PADRAO` | `"Sentinela <noreply@sentinela.app>"` | `supabase/functions/send-email-notification/emailRules.ts` |
| `MAX_DESTINATARIOS` | `50` | `supabase/functions/send-email-notification/emailRules.ts` |
| `LIMITE_DESTINATARIOS_TESTE` | `1` | `supabase/functions/send-email-notification/emailRules.ts` |
| `TITULO` | `"Redefini\u00e7\u00e3o de Senha"` | `supabase/functions/send-password-reset/mailRules.ts` |
| `ASSUNTO` | `"Redefini\u00e7\u00e3o de Senha Aprovada"` | `supabase/functions/send-password-reset/mailRules.ts` |
| `TTL_SECONDS` | `3600` | `supabase/functions/send-push-notification/index.ts` |
| `MAX_AUTH_USERS_PAGES` | `5` | `supabase/functions/send-push-notification/pushRules.ts` |
| `AUTH_USERS_PER_PAGE` | `1000` | `supabase/functions/send-push-notification/pushRules.ts` |
| `TETO_RELATORIOS` | `50` | `supabase/functions/send-scheduled-report/index.ts` |
| `MAX_BLOCOS` | `50` | `supabase/functions/send-slack-notification/slackRules.ts` |
| `MAX_TEXTO` | `4000` | `supabase/functions/send-slack-notification/slackRules.ts` |
| `COMPANY_A` | `"11111111-1111-4111-8111-111111111111"` | `supabase/functions/send-webhook/behavior_test.ts` |
| `COMPANY_B` | `"33333333-3333-4333-8333-333333333333"` | `supabase/functions/send-webhook/behavior_test.ts` |
| `MAX_TIMEOUT_SEGUNDOS` | `30` | `supabase/functions/send-webhook/webhookRules.ts` |
| `MAX_RESPOSTA_GUARDADA` | `4000` | `supabase/functions/send-webhook/webhookRules.ts` |
| `BATCH_SIZE` | `200` | `supabase/functions/siem-forwarder/index.ts` |
| `LEASE_MS` | `10` | `supabase/functions/siem-forwarder/index.ts` |
| `INTEGRACAO` | `"33333333-3333-4333-8333-333333333333"` | `supabase/functions/slack-dlq-bulk-replay/behavior_test.ts` |
| `MAX_BATCH` | `50` | `supabase/functions/slack-dlq-bulk-replay/index.ts` |
| `DELAY_MS` | `300` | `supabase/functions/slack-dlq-bulk-replay/index.ts` |
| `ASSUNTO_TESTE` | `"[TESTE] Fallback Resend - SecureWatch"` | `supabase/functions/slack-fallback-test/fallbackRules.ts` |
| `WARNING_THRESHOLD` | `1800` | `supabase/functions/slack-mttr-monitor/mttrRules.ts` |
| `CRITICAL_THRESHOLD` | `3600` | `supabase/functions/slack-mttr-monitor/mttrRules.ts` |
| `DEDUP_WINDOW_HOURS` | `6` | `supabase/functions/slack-mttr-monitor/mttrRules.ts` |
| `MAX_ATTEMPTS` | `3` | `supabase/functions/slack-notify/index.ts` |
| `BASE_DELAY_MS` | `500` | `supabase/functions/slack-notify/index.ts` |
| `MAX_DELAY_MS` | `4000` | `supabase/functions/slack-notify/index.ts` |
| `DIAS_DO_DIGEST` | `7` | `supabase/functions/slack-weekly-digest/digestRules.ts` |
| `LIMITE_PADRAO` | `10` | `supabase/functions/smart-recommendations/recommendationRules.ts` |
| … +22 linhas — lista completa em `context.json` | | |

### H.2 Prazos, expirações e janelas de tempo

| Trecho | Arquivo |
|---|---|
| `timeout: 300_000,` | `playwright.config.ts` |
| `AUTO_UPDATE_CHECK_INTERVAL_MS: 4 * 60 * 60 * 1000, // 4 hours` | `desktop-agent/src/config.ts` |
| `LOCAL_CACHE_MAX_AGE_MS: 24 * 60 * 60 * 1000, // 24 hours` | `desktop-agent/src/config.ts` |
| `SCREENSHOT_INTERVAL_MS: 5 * 60 * 1000, // 5 minutes` | `desktop-agent/src/config.ts` |
| `setTimeout(() => abrirOnboardingPermissoes(), 1500);` | `desktop-agent/src/main.ts` |
| `timeout: 15_000,` | `desktop-agent/src/services/fileTransferWatcher.ts` |
| `execFile(args[0], args.slice(1), { timeout: 60_000 }, (err, stdout, stderr) => {` | `desktop-agent/src/services/screenshot.ts` |
| `const OVERLAY_TIMEOUT_MS = 5 * 60 * 1000;` | `desktop-agent/src/services/violationNotifier.ts` |
| `const REFRESH_INTERVAL_MS = 15 * 60 * 1000; // 15 min` | `desktop-agent/src/services/dlp/policySync.ts` |
| `const start = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);` | `src/components/ActivityFilters.tsx` |
| `const start = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);` | `src/components/ActivityFilters.tsx` |
| `expiresAt = addDays(now, 30).toISOString();` | `src/components/BlockedIPsPanel.tsx` |
| `expiresAt = addDays(now, 7).toISOString();` | `src/components/BlockedIPsPanel.tsx` |
| `expiresAt = addHours(now, 1).toISOString();` | `src/components/BlockedIPsPanel.tsx` |
| `expiresAt = addHours(now, 24).toISOString();` | `src/components/BlockedIPsPanel.tsx` |
| `setTimeout(() => setCopied(false), 2000);` | `src/components/MFAEnroll.tsx` |
| `const timer = setTimeout(() => setWasOffline(false), 5000);` | `src/components/NetworkStatusBanner.tsx` |
| `setTimeout(() => { setShowPrompt(true); }, 30000);` | `src/components/PWAInstallPrompt.tsx` |
| `timeout: 10000,` | `src/components/PolicyAcknowledgmentDialog.tsx` |
| `const twoMinutes = 2 * 60 * 1000;` | `src/components/ScreenCapturesCard.tsx` |
| `setTimeout(() => setCopied(false), 2000);` | `src/components/ScreenCapturesCard.tsx` |
| `window.setTimeout(() => window.location.reload(), 1500);` | `src/components/ServiceWorkerUpdateNotice.tsx` |
| `const STALE_AFTER_MS = 30 * 24 * 60 * 60 * 1000;` | `src/components/admin/ChaosCoverageCard.tsx` |
| `if (timeFilter === "1h") return 5 * 60 * 1000;` | `src/components/admin/telemetry/TelemetryCharts.tsx` |
| `if (timeFilter === "24h") return 60 * 60 * 1000;` | `src/components/admin/telemetry/TelemetryCharts.tsx` |
| `if (timeFilter === "6h") return 30 * 60 * 1000;` | `src/components/admin/telemetry/TelemetryCharts.tsx` |
| `return 6 * 60 * 60 * 1000;` | `src/components/admin/telemetry/TelemetryCharts.tsx` |
| `setTimeout(() => { node.remove(); }, 2000);` | `src/components/ui/sonner.tsx` |
| `REFRESH_THRESHOLD: 5 * 60 * 1000, // 5 minutes before expiry` | `src/constants/index.ts` |
| `TIMEOUT: 30 * 60 * 1000, // 30 minutes` | `src/constants/index.ts` |
| `const ONLINE_WINDOW_MS = 5 * 60 * 1000;` | `src/hooks/useActiveEmployees.ts` |
| `const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();` | `src/hooks/useActivityHeatmap.ts` |
| `const MAX_LOCKOUT_MS = 30 * 60 * 1000; // 30 minutes max` | `src/hooks/useAuthPage.ts` |
| `? new Date(Date.now() + input.duration_hours * 60 * 60 * 1000).toISOString()` | `src/hooks/useBlockedIPs.ts` |
| `const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);` | `src/hooks/useDeviceStats.ts` |
| `staleTime: 5 * 60 * 1000,` | `src/hooks/useFontesEspelho.ts` |
| `.gte('created_at', subMonths(now, 1).toISOString());` | `src/hooks/useGeofenceDashboardStats.ts` |
| `staleTime: 5 * 60 * 1000,` | `src/hooks/useGeofenceEvents.ts` |
| `staleTime: 5 * 60 * 1000,` | `src/hooks/useGeofencePositionCheck.ts` |
| `staleTime: 5 * 60 * 1000,` | `src/hooks/useGranularPermissions.ts` |
| `staleTime: 5 * 60 * 1000, // 5 minutes` | `src/hooks/useGranularPermissions.ts` |
| `setTimeout(() => { queryClient.invalidateQueries({ queryKey: queryKeys.mobileDevices.locations() }); queryClient.invalidateQueries({ queryKey: ["mobile-devices" …` | `src/hooks/useMobileDevices.ts` |
| `(d) => d.last_seen && sessionStart - new Date(d.last_seen).getTime() < 24 * 60 * 60 * 1000` | `src/hooks/useMobileMonitoringPage.ts` |
| `const desde = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();` | `src/hooks/useOvertimeRequests.ts` |
| `const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();` | `src/hooks/useRateLimitLogs.ts` |
| `const REAUTH_TIMEOUT_MS = 5 * 60 * 1000;` | `src/hooks/useReauthentication.ts` |
| `const dayAgo = now.getTime() - 24 * 60 * 60 * 1000;` | `src/hooks/useSIEMPage.ts` |
| `staleTime: 5 * 60 * 1000, // 5 minutos` | `src/hooks/useSavedFilters.ts` |
| `const IDLE_TIMEOUT = 15 * 60 * 1000; // 15 minutes` | `src/hooks/useSecurity.ts` |
| `const SESSION_WARNING = 5 * 60 * 1000; // 5 minutes before timeout` | `src/hooks/useSecurity.ts` |
| `timeout: 60000,` | `src/hooks/useWebAuthn.ts` |
| `IMMUTABLE: 1000 * 60 * 60,` | `src/lib/queryClient.ts` |
| `export const JANELA_DO_TETO_MS = 60 * 60 * 1000;` | `src/lib/sentryPrivacidade.ts` |
| `new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 5000)),` | `src/lib/feature-flags/index.ts` |
| `startDate: format(subDays(new Date(), 7), "yyyy-MM-dd"),` | `src/pages/ActivitiesPage.tsx` |
| `const threshold = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();` | `src/pages/AdminTelemetriaPage.tsx` |
| `return { from: new Date(now.getTime() - h * 60 * 60 * 1000).toISOString(), to };` | `src/pages/AdminTelemetriaPage.tsx` |
| `setTimeout(() => setCopied(false), 2500);` | `src/pages/AgentOnboardingPage.tsx` |
| `if (dateRange === "week") return { start: subDays(now, 7), end: now };` | `src/pages/AttendancePage.tsx` |
| `return { start: subDays(now, 30), end: now };` | `src/pages/AttendancePage.tsx` |
| `const startDate = format(subDays(new Date(), 7), "yyyy-MM-dd");` | `src/pages/EmployeeDetailPage.tsx` |
| `return { start: subDays(now, 30), end: now };` | `src/pages/HoursTrackingPage.tsx` |
| `const from = searchParams.get("de") ?? format(subDays(new Date(), 30), "yyyy-MM-dd");` | `src/pages/admin/AcknowledgmentReportPage.tsx` |
| `const cutoff24h = subHours(new Date(), 24);` | `src/pages/admin/DisputeEscalationAuditPage.tsx` |
| `const from = searchParams.get("de") ?? format(subDays(new Date(), 30), "yyyy-MM-dd");` | `src/pages/admin/DisputeMetricsPage.tsx` |
| `setTimeout(finish, 6000);` | `src/pages/admin/IceDiagnosticsPage.tsx` |
| `const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();` | `src/pages/admin/IntegrationsHealthPage.tsx` |
| `setTimeout(() => setCopiado(null), 2000);` | `src/pages/admin/SsoSettingsPage.tsx` |
| `setTimeout(() => setCopiado(false), 2000);` | `src/pages/admin/ThreatIntelPage.tsx` |
| `setTimeout(() => { if (!queryDone) { logger.warn(`[AuthProvider] Role check timed out for ${mapped.id}; releasing UI`); } if (mountedRef.current) setIsRoleLoadi …` | `src/providers/AuthProvider.tsx` |
| `staleTime: 5 * 60 * 1000,` | `src/providers/TenantThemeProvider.tsx` |
| `setTimeout(() => { set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })); }, 5000);` | `src/stores/uiStore.ts` |
| `GATEWAY_TIMEOUT: 504,` | `src/types/api.types.ts` |
| `const dias = Math.round((meiaNoiteAtual - meiaNoiteUltima) / (24 * 60 * 60 * 1000));` | `supabase/functions/_shared/attrition.ts` |
| `REPORT: { maxRequests: 5, windowMs: 60 * 60 * 1000 },` | `supabase/functions/_shared/rateLimiting.ts` |
| `assertEquals(RATE_LIMITS.REPORT.windowMs, 60 * 60 * 1000);` | `supabase/functions/_shared/rateLimiting_test.ts` |
| `export const CIRCUIT_BREAKER_PAUSE_MS = 15 * 60 * 1000;` | `supabase/functions/_shared/siemFormat.ts` |
| `validation.data.date_from ?? new Date(agora.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()` | `supabase/functions/analyze-activity/index.ts` |
| `return new Date(agora - dias * 24 * 60 * 60 * 1000).toISOString();` | `supabase/functions/behavior-pattern/patternRules.ts` |
| `const since = new Date(Date.now() - BASELINE_DAYS * 24 * 60 * 60 * 1000).toISOString();` | `supabase/functions/behavioral-baseline-builder/index.ts` |
| `export const FOLGA_FUTURO_MS = 5 * 60 * 1000;` | `supabase/functions/dlp-incident-report/incidentRules.ts` |
| `const de = new Date(agora.getTime() - diasEfetivos * 24 * 60 * 60 * 1000).toISOString();` | `supabase/functions/edr-sync/edrRules.ts` |
| `return new Date(agora.getTime() + 15 * 60 * 1000).toISOString();` | `supabase/functions/edr-sync/edrRules.ts` |
| `const dia = 24 * 60 * 60 * 1000;` | `supabase/functions/generate-insights/insightRules.ts` |
| `const HORA = 60 * 60 * 1000;` | `supabase/functions/generate-insights/insightRules_test.ts` |
| `inicioData = new Date((fimData ?? agora).getTime() - diasPadrao * 24 * 60 * 60 * 1000);` | `supabase/functions/generate-report/reportRules.ts` |
| `inicioData = new Date(agora.getTime() - diasPadrao * 24 * 60 * 60 * 1000);` | `supabase/functions/generate-report/reportRules.ts` |
| `export const MAX_DURACAO_SEGUNDOS = 24 * 60 * 60;` | `supabase/functions/mobile-collector/mobileRules.ts` |
| `const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();` | `supabase/functions/pending-employee-violations/index.ts` |
| `const since = new Date(Date.now() - horas * 60 * 60 * 1000).toISOString();` | `supabase/functions/predict-anomaly/index.ts` |
| `return { janela, inicio: new Date(Date.now() - DIAS[janela] * 24 * 60 * 60 * 1000) };` | `supabase/functions/send-scheduled-report/scheduledReportRules.ts` |
| `const LEASE_MS = 10 * 60 * 1000;` | `supabase/functions/siem-forwarder/index.ts` |
| `const timeout = setTimeout(() => controller.abort(), 5000);` | `supabase/functions/slack-dlq-bulk-replay/index.ts` |
| `const timeout = setTimeout(() => controller.abort(), 5000);` | `supabase/functions/slack-dlq-replay/index.ts` |
| `assertEquals(r.detalhe, "timeout: 5s");` | `supabase/functions/slack-dlq-replay/replayRules_test.ts` |
| `const r = respostaDoReplay({ entregue: false, status: null, erro: "timeout: 5s" });` | `supabase/functions/slack-dlq-replay/replayRules_test.ts` |
| `await new Promise((r) => setTimeout(r, 8000));` | `supabase/functions/slack-fallback-test/index.ts` |
| `const timeout = setTimeout(() => controller.abort(), 5000);` | `supabase/functions/slack-notify/index.ts` |
| `const horasPausada = (entrada.agora.getTime() - pausada.getTime()) / (60 * 60 * 1000);` | `supabase/functions/slack-notify/slackRules.ts` |
| `new Date(Date.now() - periodHours * 60 * 60 * 1000).toISOString();` | `supabase/functions/summarize-activity/index.ts` |
| `const dia = new Date(diaFinal.getTime() - i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);` | `supabase/functions/trend-forecasting/forecastRules.ts` |
| `const xFuturo = (alvo - base) / (24 * 60 * 60 * 1000) + horizonte;` | `supabase/functions/trend-forecasting/forecastRules.ts` |
| `const xs = validos.map((p) => (diaEmMs(p.date)! - base) / (24 * 60 * 60 * 1000));` | `supabase/functions/trend-forecasting/forecastRules.ts` |
| `const thirtyDaysAgo = new Date(Date.now() - DIAS_HISTORICO * 24 * 60 * 60 * 1000).toISOString();` | `supabase/functions/trend-forecasting/index.ts` |
| `current_period_end timestamptz NOT NULL DEFAULT now() + interval '30 days',` | `supabase/migrations/20261122040000_create_missing_config_tables.sql` |
| `due_at timestamptz NOT NULL DEFAULT (now() + interval '15 days'),` | `supabase/migrations/20261202080000_dsar_requests.sql` |
| `c_agente_parado constant interval := interval '24 hours';` | `supabase/migrations/20261230010000_porta_indicadores_360_sentinela.sql` |
| `'dbname=%s host=%s port=%s user=%s password=%s connect_timeout=3',` | `supabase/migrations/20261230120000_vigia_indicadores_360.sql` |
| `WHERE lido_em >= now() - interval '24 hours'` | `supabase/migrations/20261230120000_vigia_indicadores_360.sql` |
| `WHERE lido_em >= now() - interval '7 days'` | `supabase/migrations/20261230120000_vigia_indicadores_360.sql` |
| `c_agente_parado constant interval := interval '24 hours';` | `supabase/migrations/20261230120000_vigia_indicadores_360.sql` |
| `c_agente_parado constant interval := interval '24 hours';` | `supabase/migrations/20270101010000_recusa_chave_360_devolvida.sql` |
| `c_agente_parado constant interval := interval '24 hours';` | `supabase/rollbacks/20270101010000_recusa_chave_360_devolvida.volta.sql` |

### H.3 Limites de paginação

| Limite | Arquivo |
|---|---|
| 10 | `src/components/KeystrokeActivityCard.tsx` |
| 1 | `src/components/LiveViewCard.tsx` |
| 10 | `src/components/ProductivityCard.tsx` |
| 50 | `src/components/ScreenCapturesCard.tsx` |
| 200 | `src/components/admin/ChaosCoverageCard.tsx` |
| 50 | `src/components/admin/SlackDlqCard.tsx` |
| 20 | `src/components/admin/SlackFallbackHistoryCard.tsx` |
| 1 | `src/components/admin/SlackFallbackSettingsCard.tsx` |
| 10 | `src/components/admin/SlackUptimeHistoryCard.tsx` |
| 20 | `src/components/security/UnifiedSecurityPanel.tsx` |
| 50 | `src/components/violations/ViolationTimelineDialog.tsx` |
| 50 | `src/hooks/useAIAnalysisPage.ts` |
| 5000 | `src/hooks/useAcknowledgmentReport.ts` |
| 100 | `src/hooks/useActivities.ts` |
| 5000 | `src/hooks/useActivityHeatmap.ts` |
| 100 | `src/hooks/useActivityTimeline.ts` |
| 1 | `src/hooks/useAlertSettings.ts` |
| 100 | `src/hooks/useAlerts.ts` |
| 1 | `src/hooks/useAppConfigPage.ts` |
| 100 | `src/hooks/useAuditLog.ts` |
| 200 | `src/hooks/useCoachingNudges.ts` |
| 500 | `src/hooks/useDLPRedactionLogPage.ts` |
| 200 | `src/hooks/useDailyJourney.ts` |
| 1 | `src/hooks/useDashboardWidgets.ts` |
| 200 | `src/hooks/useEdrConsole.ts` |
| 50 | `src/hooks/useEdrConsole.ts` |
| 20 | `src/hooks/useEmployeeDetailPage.ts` |
| 50 | `src/hooks/useEmployeeDetailPage.ts` |
| 100 | `src/hooks/useEmployeeGamification.ts` |
| 100 | `src/hooks/useEvidenceExports.ts` |
| 12 | `src/hooks/useFinops.ts` |
| 20 | `src/hooks/useFinops.ts` |
| 1000 | `src/hooks/useFontesEspelho.ts` |
| 200 | `src/hooks/useFontesEspelho.ts` |
| 50 | `src/hooks/useFontesEspelho.ts` |
| 500 | `src/hooks/useFontesEspelho.ts` |
| 200 | `src/hooks/useForensicCases.ts` |
| 20 | `src/hooks/useGamificationPage.ts` |
| 1 | `src/hooks/useGeoBlocking.ts` |
| 1000 | `src/hooks/useGeofenceEvents.ts` |
| 500 | `src/hooks/useGeofenceEvents.ts` |
| 500 | `src/hooks/useGeofenceOccupancy.ts` |
| 500 | `src/hooks/useGeofencePositionCheck.ts` |
| 50 | `src/hooks/useGeofencingPage.ts` |
| 1 | `src/hooks/useIntegrationMining.ts` |
| 10 | `src/hooks/useIntegrations.ts` |
| 50 | `src/hooks/useIntegrations.ts` |
| 1000 | `src/hooks/useLiveViewReport.ts` |
| 100 | `src/hooks/useMobileMonitoringPage.ts` |
| 1 | `src/hooks/useMonitoringPolicyConsent.ts` |
| 50 | `src/hooks/useOvertimeRequests.ts` |
| 20 | `src/hooks/usePlanChangeRequests.ts` |
| 200 | `src/hooks/usePlanChangeRequests.ts` |
| 1000 | `src/hooks/usePolicyAckPendings.ts` |
| 200 | `src/hooks/useRateLimitLogs.ts` |
| 500 | `src/hooks/useRateLimitLogs.ts` |
| 100 | `src/hooks/useRealtimeActivity.ts` |
| 200 | `src/hooks/useRecordingSessions.ts` |
| 500 | `src/hooks/useRecordingStorageCost.ts` |
| 5000 | `src/hooks/useRecordingStorageCost.ts` |
| 20 | `src/hooks/useReportsPage.ts` |
| 500 | `src/hooks/useRiskScores.ts` |
| 1000 | `src/hooks/useSecurityPosture.ts` |
| 500 | `src/hooks/useSecurityPosture.ts` |
| 1 | `src/hooks/useSettings.ts` |
| 200 | `src/hooks/useViolationsPage.ts` |
| 100 | `src/hooks/useWhatsAppIntegrationPage.ts` |
| 1 | `src/lib/apiMonitor.ts` |
| 500 | `src/pages/AdminTelemetriaPage.tsx` |
| 100 | `src/pages/AuditLogPage.tsx` |
| 1 | `src/pages/NotificationSettingsPage.tsx` |
| 1 | `src/pages/OrgChartPage.tsx` |
| 2000 | `src/pages/OrgChartPage.tsx` |
| 500 | `src/pages/OrgChartPage.tsx` |
| 100 | `src/pages/admin/DLPIncidentsPage.tsx` |
| 200 | `src/pages/admin/DisputeEscalationAuditPage.tsx` |
| 100 | `src/pages/admin/EdgeFunctionDashboard.tsx` |
| 1 | `src/pages/admin/IntegrationsHealthPage.tsx` |
| 1 | `src/providers/AuthProvider.tsx` |
| 100 | `src/services/webhookService.ts` |
| 1 | `supabase/functions/agent-collector/index.ts` |
| 1 | `supabase/functions/behavior-pattern/index.ts` |
| 500 | `supabase/functions/coaching-nudge/index.ts` |
| 1 | `supabase/functions/health-check/index.ts` |
| 200 | `supabase/functions/ingest-file-transfer/index.ts` |
| 1 | `supabase/functions/live-view-agent/index.ts` |
| 20 | `supabase/functions/pending-employee-violations/index.ts` |
| 1 | `supabase/functions/process-violation-alert/index.ts` |
| 1 | `supabase/functions/ri[REDACTED]/index.ts` |
| 100 | `supabase/functions/ri[REDACTED]/index.ts` |
| 5000 | `supabase/functions/ri[REDACTED]/index.ts` |
| 1 | `supabase/functions/scim-v2/index.ts` |
| 1 | `supabase/functions/send-email-notification/index.ts` |
| 1 | `supabase/functions/send-push-notification/index.ts` |
| 1 | `supabase/functions/send-scheduled-report/index.ts` |
| 5000 | `supabase/functions/send-scheduled-report/index.ts` |
| 1 | `supabase/functions/send-whatsapp/index.ts` |
| 1 | `supabase/functions/slack-dlq-bulk-replay/index.ts` |
| 1 | `supabase/functions/slack-fallback-test/index.ts` |
| 1 | `supabase/functions/slack-mttr-monitor/index.ts` |
| 1 | `supabase/functions/slack-notify/index.ts` |
| 1 | `supabase/functions/slack-weekly-digest/index.ts` |
| 1000 | `supabase/functions/smart-recommendations/index.ts` |
| 200 | `supabase/functions/smart-recommendations/index.ts` |
| 1 | `supabase/functions/sync-whatsapp-templates/index.ts` |
| 5000 | `supabase/functions/vigia-360/index.ts` |

## I. Regras implícitas em mensagens de erro/validação

| Mensagem | Arquivo |
|---|---|
| captura Wayland falhou: ${resultado.motivo} | `desktop-agent/src/services/screenshot.ts` |
| jpeg-js indisponivel: captura bloqueada pela politica privacy-first | `desktop-agent/src/services/screenshot.ts` |
| ,   message_content TEXT NOT NULL,   status TEXT NOT NULL DEFAULT  | `docs/contexto/supabase/migrations/20251219152952_3b94a55b-9574-438e-9036-5d69b26dc555.sql` |
| ,   channel TEXT NOT NULL DEFAULT  | `docs/contexto/supabase/migrations/20251219164525_17c9c0cb-6cae-4330-9063-4fcb168fa676.sql` |
|  CHECK (action IN ( | `docs/contexto/supabase/migrations/20260421004523_85140258-4755-48bc-924e-60d5ba90477c.sql` |
|  CHECK (default_action IN ( | `docs/contexto/supabase/migrations/20260421004523_85140258-4755-48bc-924e-60d5ba90477c.sql` |
| , 100, 60),   ( | `docs/contexto/supabase/migrations/20261203230000_rate_limiting_tiered.sql` |
| , 1000, 60),    ( | `docs/contexto/supabase/migrations/20261203230000_rate_limiting_tiered.sql` |
| , 200, 60),   ( | `docs/contexto/supabase/migrations/20261203230000_rate_limiting_tiered.sql` |
| , 400, 60),   ( | `docs/contexto/supabase/migrations/20261203230000_rate_limiting_tiered.sql` |
| par P-256 inesperado: nao gerou chave nao comprimida com escalar privado | `scripts/generate-vapid-keys.ts` |
| ${msg}: esperado ${JSON.stringify(b)} obtido ${JSON.stringify(a)} | `scripts/ai-context/cenarios.mjs` |
| Argumento desconhecido: ${argv[i]} | `scripts/ci/check-bundle-secrets.mjs` |
| ), { recursive: true });   mkdirSync(path.join(raiz,  | `scripts/ci/check-edge-error-exposure.unit.mjs` |
| Argumento desconhecido: ${argument} | `scripts/ci/deno-check-ratchet.mjs` |
| Baseline de deno check invalido ou com schema diferente de ${SCHEMA_VERSION}. | `scripts/ci/deno-check-ratchet.mjs` |
| Diretorio de edge functions nao encontrado: ${directory} | `scripts/ci/deno-check-ratchet.mjs` |
| Nao foi possivel executar  | `scripts/ci/deno-check-ratchet.mjs` |
| Nao foi possivel ler ${description} em ${filePath}: ${error.message} | `scripts/ci/deno-check-ratchet.mjs` |
| Nao foi possivel ler a versao de  | `scripts/ci/deno-check-ratchet.mjs` |
| Nenhuma edge function encontrada em ${FUNCTIONS_DIR}/*/index.ts | `scripts/ci/deno-check-ratchet.mjs` |
| Valor ausente para ${argument}. | `scripts/ci/deno-check-ratchet.mjs` |
| deno ${major}.${minor} e antigo demais para este ratchet: a partir do 2.2 o  | `scripts/ci/deno-check-ratchet.mjs` |
| deno check diz  | `scripts/ci/deno-check-ratchet.mjs` |
| deno check falhou com exit ${status}: ${describeOutput(output)} | `scripts/ci/deno-check-ratchet.mjs` |
| deno check reportou ${unanchored} diagnostico(s) sem ancora  | `scripts/ci/deno-check-ratchet.mjs` |
| deno check saiu com exit ${status} sem nenhum diagnostico parseavel  | `scripts/ci/deno-check-ratchet.mjs` |
| Diretorio nao encontrado: ${dir} | `scripts/ci/edge-functions-covered.mjs` |
| Lista EDGE_FUNCTIONS nao encontrada | `scripts/ci/edge-functions-covered.mjs` |
| Argumento desconhecido: ${argument} | `scripts/ci/edge-gate-guard.mjs` |
| Arquivo nao encontrado: ${configPath} | `scripts/ci/edge-gate-guard.mjs` |
| Diretorio nao encontrado: ${dir} | `scripts/ci/edge-gate-guard.mjs` |
| Nao foi possivel ler ${description} em ${filePath}: ${error.message} | `scripts/ci/edge-gate-guard.mjs` |
| Valor ausente para ${argument}. | `scripts/ci/edge-gate-guard.mjs` |
| Argumento desconhecido: ${argument} | `scripts/ci/format-ratchet.mjs` |
| Baseline de formatacao invalido ou com schema diferente de ${SCHEMA_VERSION}. | `scripts/ci/format-ratchet.mjs` |
| Nao foi possivel ler ${description} em ${filePath}. | `scripts/ci/format-ratchet.mjs` |
| O Prettier ou a config de formatacao mudou desde a geracao do baseline.  | `scripts/ci/format-ratchet.mjs` |
| Prettier falhou com exit ${result.status}: ${normalizeWhitespace(result.stderr ??  | `scripts/ci/format-ratchet.mjs` |
| Prettier local nao encontrado. Execute a instalacao das dependencias primeiro. | `scripts/ci/format-ratchet.mjs` |
| Valor ausente para ${argument}. | `scripts/ci/format-ratchet.mjs` |
| ${label} falhou com exit ${result.status}: ${normalizeWhitespace(result.stderr)} | `scripts/ci/lint-ratchet.mjs` |
| --base nao combina com --staged. | `scripts/ci/lint-ratchet.mjs` |
| --base nao combina com --update-baseline. | `scripts/ci/lint-ratchet.mjs` |
| --staged nao combina com --update-baseline. | `scripts/ci/lint-ratchet.mjs` |
| Argumento desconhecido: ${argument} | `scripts/ci/lint-ratchet.mjs` |
| Baseline ESLint invalido ou com schema diferente de ${SCHEMA_VERSION}. | `scripts/ci/lint-ratchet.mjs` |
| ESLint falhou com exit ${result.status}: ${normalizeWhitespace(result.stderr)} | `scripts/ci/lint-ratchet.mjs` |
| ESLint local nao encontrado. Execute a instalacao das dependencias primeiro. | `scripts/ci/lint-ratchet.mjs` |
| ESLint nao produziu JSON valido: ${error.message} | `scripts/ci/lint-ratchet.mjs` |
| Entrada invalida no relatorio JSON do ESLint. | `scripts/ci/lint-ratchet.mjs` |
| Nao foi possivel ler ${description} em ${filePath}: ${error.message} | `scripts/ci/lint-ratchet.mjs` |
| O ESLint ou eslint.config.js mudou desde a geracao do baseline. Revise a mudanca e regenere o baseline. | `scripts/ci/lint-ratchet.mjs` |
| O relatorio do ESLint deve ser um array JSON. | `scripts/ci/lint-ratchet.mjs` |
| Valor ausente para ${argument}. | `scripts/ci/lint-ratchet.mjs` |
| baseline sem campo files[] | `scripts/ci/orphan-guard.mjs` |
| diretorio de migrations ausente: ${MIGRATIONS_DIR} | `scripts/ci/schema-drift-guard.mjs` |
| nao foi possivel ler as tabelas de ${TYPES_FILE} | `scripts/ci/schema-drift-guard.mjs` |
| Argumento desconhecido: ${argument} | `scripts/ci/typecheck-ratchet.mjs` |
| Baseline de typecheck invalido ou com schema diferente de ${SCHEMA_VERSION}. | `scripts/ci/typecheck-ratchet.mjs` |
| Nao foi possivel ler ${description} em ${filePath}: ${error.message} | `scripts/ci/typecheck-ratchet.mjs` |
| TypeScript local nao encontrado. Execute a instalacao das dependencias primeiro. | `scripts/ci/typecheck-ratchet.mjs` |
| Valor ausente para ${argument}. | `scripts/ci/typecheck-ratchet.mjs` |
| tsc -b falhou com exit ${status}: ${normalizeWhitespace(output)} | `scripts/ci/typecheck-ratchet.mjs` |
| tsc -b saiu com exit ${status} sem nenhum diagnostico TypeScript parseavel  | `scripts/ci/typecheck-ratchet.mjs` |
| --entrada exige o caminho do arquivo com a resposta do banco.sql | `scripts/inventario/gerar-banco.mjs` |
| Management API ${caminho} respondeu HTTP ${res.status} | `scripts/inventario/gerar-banco.mjs` |
| SUPABASE_PROJECT_REF=${ref} nao e o banco oficial (${PROJETO_OFICIAL}). | `scripts/inventario/gerar-banco.mjs` |
| a resposta nao parece ser do banco oficial: ${comuns} tabelas em comum com as migrations  | `scripts/inventario/gerar-banco.mjs` |
| a resposta nao parece ser do banco oficial: ledger com ${registros} registros e maior versao ${max};  | `scripts/inventario/gerar-banco.mjs` |
| a resposta nao traz resumo.ledger_versao_max/ledger_registros; rode o banco.sql atual. | `scripts/inventario/gerar-banco.mjs` |
| a saida tem algo com cara de credencial; nada foi gravado. Revise banco.sql. | `scripts/inventario/gerar-banco.mjs` |
| entrada sem as chaves: ${faltando.join( | `scripts/inventario/gerar-banco.mjs` |
| entrada sem tabelas | `scripts/inventario/gerar-banco.mjs` |
| format_version ${dado.format_version} desconhecido (esperado 1) | `scripts/inventario/gerar-banco.mjs` |
| sem --entrada e sem SUPABASE_ACCESS_TOKEN: nada para ler (veja o cabecalho do script). | `scripts/inventario/gerar-banco.mjs` |
| ripgrep (rg) falhou com exit ${status}; o inventário não foi gerado. | `scripts/inventario/gerar-repo.mjs` |
| ripgrep (rg) não encontrado; o inventário não pode ser gerado com segurança. | `scripts/inventario/gerar-repo.mjs` |
| caminho de  | `scripts/lib/seguranca-processo.mjs` |
| comando nao encontrado no PATH:  | `scripts/lib/seguranca-processo.mjs` |
| ,   message_content text not null,   status text not null default  | `scripts/sql-tests/retention-fk.sql` |
| role sem USAGE em auth / SELECT em auth.users: agregados de auth indisponíveis nesta coleta | `scripts/supabase_snapshot/snapshot.py` |
| O teste offline não permite consultas ao banco | `scripts/supabase_snapshot/test_snapshot.py` |
| banco indisponível na fixture | `scripts/supabase_snapshot/test_snapshot.py` |
| catálogo indisponível na fixture | `scripts/supabase_snapshot/test_snapshot.py` |
| permission denied for schema auth | `scripts/supabase_snapshot/test_snapshot.py` |
| relation  | `scripts/supabase_snapshot/test_snapshot.py` |
| statement timeout simulado | `scripts/supabase_snapshot/test_snapshot.py` |
| view removida depois da consulta ao catálogo | `scripts/supabase_snapshot/test_snapshot.py` |
| view sem permissão na fixture | `scripts/supabase_snapshot/test_snapshot.py` |
| Root element not found | `src/main.tsx` |
|  className= | `src/components/ActivityTimeline.tsx` |
|  className= | `src/components/BlockedIPsPanel.tsx` |
|  className= | `src/components/Header.tsx` |
| ; import { Tabs, TabsContent, TabsList, TabsTrigger } from  | `src/components/MFAEnroll.tsx` |
| >               <AlertDescription>{error}</AlertDescription>             </Alert>           )}            <div className= | `src/components/MFAEnroll.tsx` |
| Não foi possível copiar. Copie manualmente. | `src/components/MFAEnroll.tsx` |
| >                 <AlertTriangle className= | `src/components/MFASettings.tsx` |
| Erro ao remover ${label}: ${error.message} | `src/components/MFASettings.tsx` |
| ; import { Loader2, Shield, ArrowLeft } from  | `src/components/MFAVerify.tsx` |
| >               <AlertDescription>{error}</AlertDescription>             </Alert>           )}            <div className= | `src/components/MFAVerify.tsx` |
|        aria-live= | `src/components/NetworkStatusBanner.tsx` |
| Dados incompletos | `src/components/PolicyAcknowledgmentDialog.tsx` |
| Erro ao registrar | `src/components/PolicyAcknowledgmentDialog.tsx` |
| Sessão sem usuário para registrar o aceite | `src/components/PolicyAcknowledgmentDialog.tsx` |
| Erro ao extrair texto da imagem | `src/components/ScreenCapturesCard.tsx` |
| Limite do plano ${limite.plan} atingido (${limite.maxRequests} por janela).  | `src/components/ScreenCapturesCard.tsx` |
| Falha no lote: ${e.message} | `src/components/admin/SlackDlqCard.tsx` |
| Falha no reenvio: ${e.message} | `src/components/admin/SlackDlqCard.tsx` |
| Replay em lote incompleto: ${resumo}, ${data.failed} falharam.${parada} | `src/components/admin/SlackDlqCard.tsx` |
| E-mail inválido | `src/components/admin/SlackFallbackSettingsCard.tsx` |
| E-mail já adicionado | `src/components/admin/SlackFallbackSettingsCard.tsx` |
| Erro ao salvar: ${e.message} | `src/components/admin/SlackFallbackSettingsCard.tsx` |
| Falha: ${error.message} | `src/components/admin/SlackFallbackSettingsCard.tsx` |
| Falha no teste: ${(e as Error).message} | `src/components/admin/SlackIntegrationsCard.tsx` |
| Informe um nome para a integração. | `src/components/admin/SlackIntegrationsCard.tsx` |
| Nenhuma integração ativa recebeu o teste. Verifique filtros e status. | `src/components/admin/SlackIntegrationsCard.tsx` |
| Webhook inválido. Deve começar com https://hooks.slack.com/services/ | `src/components/admin/SlackIntegrationsCard.tsx` |
| Falha ao enviar digest: ${err.message} | `src/components/admin/SlackWebhookMttrCard.tsx` |
| Falha na verificação: ${err.message} | `src/components/admin/SlackWebhookMttrCard.tsx` |
|  className= | `src/components/auth/SsoLoginButton.tsx` |
| Não foi possível excluir os dados | `src/components/compliance/DeleteSubjectDataDialog.tsx` |
|              className= | `src/components/compliance/MyDsarRequestsCard.tsx` |
|        className= | `src/components/dashboard/SecurityPostureCard.tsx` |
|          className= | `src/components/employees/EmployeeStatsPanel.tsx` |
|  className= | `src/components/geofence/GeofenceEventsPanel.tsx` |
| >               {error}             </span>           )}         </div>          <div aria-live= | `src/components/geofence/GeofencePositionCheck.tsx` |
| Cada ponto deve ter pelo menos [longitude, latitude]. | `src/components/geofence/PolygonUpload.tsx` |
| Coordenadas inválidas detectadas. Latitude deve estar entre -90 e 90, e Longitude entre -180 e 180. | `src/components/geofence/PolygonUpload.tsx` |
| Erro no processamento | `src/components/geofence/PolygonUpload.tsx` |
| Formato de coordenadas inválido. Use um array de [longitude, latitude] ou GeoJSON (Polygon). | `src/components/geofence/PolygonUpload.tsx` |
| O polígono deve ter pelo menos 3 pontos. | `src/components/geofence/PolygonUpload.tsx` |
| ; import { Button } from  | `src/components/ponto/PontoNoDp.tsx` |
| Erro ao atualizar | `src/components/productivity/AppCategoryManager.tsx` |
| Erro ao salvar | `src/components/productivity/AppCategoryManager.tsx` |
| >             {errors.confirmPassword}           </p>         )}       </div>        <div className= | `src/components/security/ChangePasswordForm.tsx` |
| >             {errors.currentPassword}           </p>         )}       </div>        <div className= | `src/components/security/ChangePasswordForm.tsx` |
| >             {errors.newPassword}           </p>         )}       </div>        <div className= | `src/components/security/ChangePasswordForm.tsx` |
| Não foi possível alterar a senha | `src/components/security/ChangePasswordForm.tsx` |
| Sessão inválida. Faça login novamente. | `src/components/security/ChangePasswordForm.tsx` |
|  className= | `src/components/security/IPWhitelistManager.tsx` |
| Erro ao atualizar dispositivo | `src/components/security/KnownDevicesPanel.tsx` |
| Erro ao remover dispositivo | `src/components/security/KnownDevicesPanel.tsx` |
| ; import { Loader2, Phone, MessageSquare, ArrowLeft, RefreshCw } from  | `src/components/security/MFAPhoneEnroll.tsx` |
| >                 <AlertDescription>{error}</AlertDescription>               </Alert>             )}              <div className= | `src/components/security/MFAPhoneEnroll.tsx` |
| >               <AlertDescription>{error}</AlertDescription>             </Alert>           )}            <div className= | `src/components/security/MFAPhoneEnroll.tsx` |
|                >                 <AlertTriangle className= | `src/components/security/NotificationSettings.tsx` |
| ; import { Tabs, TabsContent, TabsList, TabsTrigger } from  | `src/components/security/ReauthDialog.tsx` |
| >             <AlertTriangle className= | `src/components/security/ReauthDialog.tsx` |
| ; import { Badge } from  | `src/components/security/SessionDevicesPanel.tsx` |
| ; import { Skeleton } from  | `src/components/security/UnifiedMFAPanel.tsx` |
| Não foi possível marcar o alerta como lido | `src/components/security/UnifiedSecurityPanel.tsx` |
| Não foi possível salvar as configurações | `src/components/security/UnifiedSecurityPanel.tsx` |
| Não foi possível ativar | `src/components/settings/BrowserPushCard.tsx` |
|      className={cn( | `src/components/ui/ErrorFallback.tsx` |
| useChart must be used within a <ChartContainer /> | `src/components/ui/chart.tsx` |
| useFormField should be used within <FormField> | `src/components/ui/form.tsx` |
| ; export { Collapsible, CollapsibleTrigger, CollapsibleContent } from  | `src/components/ui/index.ts` |
| Descreva a contestação com pelo menos 10 caracteres. | `src/components/violations/ViolationDisputeDialog.tsx` |
| , group:  | `src/config/edge-functions.ts` |
| A análise não retornou dados. | `src/hooks/useAIAnalysisPage.ts` |
| Erro na analise | `src/hooks/useAIAnalysisPage.ts` |
| Erro ao criar chave | `src/hooks/useAgentKeysPage.ts` |
| Erro ao reativar chave | `src/hooks/useAgentKeysPage.ts` |
| Erro ao remover chave | `src/hooks/useAgentKeysPage.ts` |
| Erro ao revogar chave | `src/hooks/useAgentKeysPage.ts` |
| Cadastre pelo menos um destinatario antes de enviar o teste. | `src/hooks/useAlertSettings.ts` |
| , id],     queryFn: async () => {       const { data, error } = await supabase         .from( | `src/hooks/useAlerts.ts` |
| Não foi possível reconhecer o alerta: ${error.message} | `src/hooks/useAlerts.ts` |
| Não foi possível reconhecer todos: ${error.message} | `src/hooks/useAlerts.ts` |
| Empresa não identificada | `src/hooks/useAppCategories.ts` |
| Não foi possível salvar | `src/hooks/useAppConfigPage.ts` |
| ${MAX_ATTEMPTS} tentativas falhas. Bloqueado por ${formatTimeRemaining(lockoutDuration)}. | `src/hooks/useAuthPage.ts` |
| Cadastro desativado | `src/hooks/useAuthPage.ts` |
| Email inválido | `src/hooks/useAuthPage.ts` |
| Email já cadastrado | `src/hooks/useAuthPage.ts` |
| Erro ao atualizar senha | `src/hooks/useAuthPage.ts` |
| Erro de autenticação | `src/hooks/useAuthPage.ts` |
| Erro no cadastro | `src/hooks/useAuthPage.ts` |
| Muitas tentativas | `src/hooks/useAuthPage.ts` |
| Muitas tentativas falhas. Aguarde ${formatTimeRemaining(remainingMs)} antes de tentar novamente. | `src/hooks/useAuthPage.ts` |
| Senha inválida | `src/hooks/useAuthPage.ts` |
| Erro ao bloquear IP | `src/hooks/useBlockedIPs.ts` |
| Erro ao desbloquear IP | `src/hooks/useBlockedIPs.ts` |
| Erro ao remover | `src/hooks/useBlockedIPs.ts` |
| Erro ao arquivar itens | `src/hooks/useBulkActions.ts` |
| Erro ao atualizar itens | `src/hooks/useBulkActions.ts` |
| Erro ao duplicar itens | `src/hooks/useBulkActions.ts` |
| Erro ao remover itens | `src/hooks/useBulkActions.ts` |
| Erro ao restaurar itens | `src/hooks/useBulkActions.ts` |
| Não foi possível atualizar: ${e.message} | `src/hooks/useCoachingNudges.ts` |
| Marcar como  | `src/hooks/useComplianceFrameworks.ts` |
| Não foi possível registrar a evidência | `src/hooks/useComplianceFrameworks.ts` |
| Não foi possível remover | `src/hooks/useComplianceFrameworks.ts` |
| Selecione a empresa antes de registrar evidência. | `src/hooks/useComplianceFrameworks.ts` |
| User not authenticated | `src/hooks/useDashboardLayout.ts` |
| Nenhum projeto disponível para receber a tarefa | `src/hooks/useDashboardWidgets.ts` |
| Erro ao desativar dispositivo | `src/hooks/useDevicesPage.ts` |
| Erro ao reativar dispositivo | `src/hooks/useDevicesPage.ts` |
| Erro ao remover dispositivo | `src/hooks/useDevicesPage.ts` |
| Erro ao alterar documento | `src/hooks/useDlpFingerprintsPage.ts` |
| Erro ao atualizar documento | `src/hooks/useDlpFingerprintsPage.ts` |
| Erro ao registrar documento | `src/hooks/useDlpFingerprintsPage.ts` |
| Erro ao remover documento | `src/hooks/useDlpFingerprintsPage.ts` |
| Formato não suportado nesta tela | `src/hooks/useDlpFingerprintsPage.ts` |
| Já existe um documento com esse nome. | `src/hooks/useDlpFingerprintsPage.ts` |
| O texto do documento esta vazio | `src/hooks/useDlpFingerprintsPage.ts` |
| Web Crypto indisponível neste navegador | `src/hooks/useDlpFingerprintsPage.ts` |
| Não foi possível atualizar | `src/hooks/useDsarRequests.ts` |
| Não foi possível cancelar | `src/hooks/useDsarRequests.ts` |
| Não foi possível registrar o pedido | `src/hooks/useDsarRequests.ts` |
| Recusa exige justificativa: o titular tem direito a saber o motivo. | `src/hooks/useDsarRequests.ts` |
| Sessão expirada: entre novamente. | `src/hooks/useDsarRequests.ts` |
| Sua conta não tem e-mail: fale com o administrador. | `src/hooks/useDsarRequests.ts` |
| Console não respondeu | `src/hooks/useEdrConsole.ts` |
| Console recusou a ação | `src/hooks/useEdrConsole.ts` |
| Falha ao salvar | `src/hooks/useEdrConsole.ts` |
| Falha na importação | `src/hooks/useEdrConsole.ts` |
| sem_empresa | `src/hooks/useEdrConsole.ts` |
| Employee ID required | `src/hooks/useEmployeeDetailPage.ts` |
| Erro ao atualizar | `src/hooks/useEmployeeDetailPage.ts` |
| Erro ao conceder conquista | `src/hooks/useEmployeeGamification.ts` |
| Erro ao remover conquista | `src/hooks/useEmployeeGamification.ts` |
| Erro ao atribuir | `src/hooks/useEmployeeSchedules.ts` |
| Erro ao remover | `src/hooks/useEmployeeSchedules.ts` |
| Erro ao atualizar funcionário | `src/hooks/useEmployees.ts` |
| Erro ao criar funcionário | `src/hooks/useEmployees.ts` |
| Erro ao excluir funcionário | `src/hooks/useEmployees.ts` |
| Erro ao remover dispositivo | `src/hooks/useEmployees.ts` |
| Erro ao vincular dispositivo | `src/hooks/useEmployees.ts` |
| O nome do funcionário é obrigatório | `src/hooks/useEmployeesPage.ts` |
| Erro ao exportar CSV | `src/hooks/useExport.ts` |
| Erro ao exportar Excel | `src/hooks/useExport.ts` |
| Erro ao exportar JSON | `src/hooks/useExport.ts` |
| Erro ao exportar PDF | `src/hooks/useExport.ts` |
| Não foi possível alterar a flag | `src/hooks/useFeatureFlagsPage.ts` |
| Não foi possível remover | `src/hooks/useFeatureFlagsPage.ts` |
| Não foi possível salvar | `src/hooks/useFeatureFlagsPage.ts` |
| Escolha uma nota de 1 a 5 estrelas. | `src/hooks/useFeedback.ts` |
| Não foi possível identificar sua empresa. | `src/hooks/useFeedback.ts` |
| Sessão expirada. Entre novamente para enviar o feedback. | `src/hooks/useFeedback.ts` |
| Não foi possível fechar o mes | `src/hooks/useFinops.ts` |
| Selecione a empresa antes de fechar o mes. | `src/hooks/useFinops.ts` |
| Caso não encontrado | `src/hooks/useForensicCases.ts` |
| Não foi possível abrir o caso | `src/hooks/useForensicCases.ts` |
| Não foi possível atualizar o caso | `src/hooks/useForensicCases.ts` |
| Não foi possível vincular o evento | `src/hooks/useForensicCases.ts` |
| Usuário não autenticado | `src/hooks/useForensicCases.ts` |
| Usuário sem empresa vinculada | `src/hooks/useForensicCases.ts` |
| Funcionário sem id | `src/hooks/useForensicTimeline.ts` |
| Erro ao conceder badge | `src/hooks/useGamification.ts` |
| Erro ao conceder pontos | `src/hooks/useGamification.ts` |
| Funcionário já possui este badge | `src/hooks/useGamification.ts` |
| Allowlist ativa sem nenhum país liberado: nada está sendo bloqueado. Cadastre os países permitidos. | `src/hooks/useGeoBlocking.ts` |
| Erro ao adicionar país | `src/hooks/useGeoBlocking.ts` |
| Erro ao atualizar configurações | `src/hooks/useGeoBlocking.ts` |
| Erro ao atualizar status | `src/hooks/useGeoBlocking.ts` |
| Erro ao remover país | `src/hooks/useGeoBlocking.ts` |
| País já está na lista | `src/hooks/useGeoBlocking.ts` |
| Erro ao atualizar | `src/hooks/useGeofencingPage.ts` |
| Erro ao criar geofence | `src/hooks/useGeofencingPage.ts` |
| Erro ao excluir | `src/hooks/useGeofencingPage.ts` |
| Erro ao atualizar permissão:  | `src/hooks/useGranularPermissions.ts` |
| Erro ao atualizar permissões:  | `src/hooks/useGranularPermissions.ts` |
| Erro ao atualizar role:  | `src/hooks/useGranularPermissions.ts` |
| Erro ao criar role:  | `src/hooks/useGranularPermissions.ts` |
| Erro ao excluir role:  | `src/hooks/useGranularPermissions.ts` |
| Erro ao adicionar IP:  | `src/hooks/useIPWhitelist.ts` |
| Erro ao atualizar IP:  | `src/hooks/useIPWhitelist.ts` |
| Erro ao remover IP:  | `src/hooks/useIPWhitelist.ts` |
| Este IP já está na whitelist | `src/hooks/useIPWhitelist.ts` |
| Código inválido | `src/hooks/useMFA.ts` |
| Erro ao configurar MFA | `src/hooks/useMFA.ts` |
| Erro ao desativar MFA | `src/hooks/useMFA.ts` |
| Nenhum fator de SMS configurado | `src/hooks/useMFAPhone.ts` |
| Erro ao alterar status | `src/hooks/useMessageTemplates.ts` |
| Erro ao atualizar template | `src/hooks/useMessageTemplates.ts` |
| Erro ao criar template | `src/hooks/useMessageTemplates.ts` |
| Erro ao duplicar template | `src/hooks/useMessageTemplates.ts` |
| Erro ao excluir template | `src/hooks/useMessageTemplates.ts` |
| Erro ao remover classificação | `src/hooks/useMitreMappingPage.ts` |
| Erro ao salvar classificação | `src/hooks/useMitreMappingPage.ts` |
| Essa técnica já esta vinculada a este incidente. | `src/hooks/useMitreMappingPage.ts` |
| Erro ao atualizar dispositivo | `src/hooks/useMobileDevices.ts` |
| Erro ao enviar notificação | `src/hooks/useMobileDevices.ts` |
| Erro ao remover dispositivo | `src/hooks/useMobileDevices.ts` |
| Erro ao solicitar localização | `src/hooks/useMobileDevices.ts` |
| Erro ao atualizar o dispositivo | `src/hooks/useMobileMonitoringPage.ts` |
| Nome reservado: esta chave e do sistema e nao pode virar politica. | `src/hooks/useMonitoringPoliciesPage.ts` |
| informe a versao da politica | `src/hooks/useMonitoringPolicyConsent.ts` |
| informe o que e coletado | `src/hooks/useMonitoringPolicyConsent.ts` |
| informe quem aceitou | `src/hooks/useMonitoringPolicyConsent.ts` |
| Erro ao atualizar | `src/hooks/useOvertimeRequests.ts` |
| Erro ao aprovar solicitação | `src/hooks/usePasswordResetRequests.ts` |
| Erro ao enviar solicitação | `src/hooks/usePasswordResetRequests.ts` |
| Erro ao rejeitar solicitação | `src/hooks/usePasswordResetRequests.ts` |
| Erro ao remover solicitação | `src/hooks/usePasswordResetRequests.ts` |
| Request not found | `src/hooks/usePasswordResetRequests.ts` |
| Entre na sua conta para solicitar mudança de plano. | `src/hooks/usePlanChangeRequests.ts` |
| Este pedido não está mais em aberto. | `src/hooks/usePlanChangeRequests.ts` |
| … +325 linhas — lista completa em `context.json` | |

## J. Controle de acesso no código (checagens de perfil/permissão)

| Valor comparado | Arquivo |
|---|---|
| `media` | `desktop-agent/src/services/liveView.ts` |
| `denied` | `src/components/security/NotificationSettings.tsx` |
| `granted` | `src/components/security/NotificationSettings.tsx` |
| `denied` | `src/components/settings/BrowserPushCard.tsx` |
| `admin` | `src/components/violations/ViolationDisputeDialog.tsx` |
| `true` | `src/components/violations/ViolationDisputeDialog.tsx` |
| `admin` | `src/guards/index.tsx` |
| `true` | `src/guards/index.tsx` |
| `roleKey` | `src/hooks/useGranularPermissions.ts` |
| `granted` | `src/hooks/useNotifications.ts` |
| `default` | `src/hooks/usePWAPushNotifications.ts` |
| `granted` | `src/hooks/usePWAPushNotifications.ts` |
| `admin` | `src/hooks/usePermissions.ts` |
| `p` | `src/hooks/usePermissions.ts` |
| `permission` | `src/hooks/usePermissions.ts` |
| `granted` | `src/hooks/useSecurityNotifications.ts` |
| `admin` | `src/pages/ApiKeysPage.tsx` |
| `true` | `src/pages/ApiKeysPage.tsx` |
| `admin` | `src/pages/DashboardPage.tsx` |
| `true` | `src/pages/DashboardPage.tsx` |
| `admin` | `src/pages/RolesPage.tsx` |
| `true` | `src/pages/RolesPage.tsx` |
| `Admin` | `src/providers/AuthProvider.tsx` |
| `admin` | `src/providers/AuthProvider.tsx` |
| `admin` | `supabase/functions/_shared/auth.ts` |
| `admin` | `supabase/functions/_shared/auth_test.ts` |
| `Admin` | `supabase/functions/delete-user-data/index.ts` |
| `admin` | `supabase/functions/delete-user-data/index.ts` |
| `admin` | `supabase/functions/export-data/index.ts` |
| `admin` | `supabase/functions/rate-limit-logs/index.ts` |
| `companyRole` | `supabase/functions/scim-v2/index.ts` |
| `inactive` | `supabase/functions/scim-v2/index.ts` |
| `papel` | `supabase/functions/scim-v2/index.ts` |
| `PAPEL_MEMBRO_INATIVO` | `supabase/functions/scim-v2/provisionRules.ts` |
| `admin` | `supabase/functions/send-webhook/index.ts` |
| `admin` | `supabase/functions/slack-dlq-bulk-replay/index.ts` |
| `admin` | `supabase/functions/slack-dlq-replay/index.ts` |
| `admin` | `supabase/migrations/20251231125719_770fd8a5-d0d1-4bf9-bb04-8af6db89ebe9.sql` |
| `admin` | `supabase/migrations/20261122020000_fix_tenant_rpcs_and_permission_seed.sql` |
| `admin` | `supabase/migrations/20261127130000_policies_departments_e_profiles.sql` |
| `admin` | `supabase/migrations/20261202090000_alert_settings_por_empresa.sql` |
| `admin` | `supabase/migrations/20261202100000_escopo_empresa_logs_volume.sql` |
| `admin` | `supabase/migrations/20261203190000_isolamento_multitenant_catalogos_e_compliance.sql` |

## K. Testes como especificação (2834 testes em 260 arquivos — nomes completos em `context.json`)

| Arquivo | Testes | Exemplos do que o sistema DEVE fazer |
|---|---|---|
| `src/test/expanded-validation.test.ts` | 80 | Error Handling — handler · handleError · returns AppError for Error instance · returns generic error for non-Error … |
| `src/test/hooks-core.test.ts` | 80 | useToggle · defaults to false · starts with initial value · toggles value … |
| `src/test/improvements-verification.test.ts` | 80 | Improvement 1: Reusable Chart Library · Module exports · exports BaseLineChart · exports BaseAreaChart … |
| `src/test/telemetry.test.ts` | 80 | Telemetria de Queries - Suite Completa · 1. TelemetryRow Interface · 1.01 - cria row com defaults corretos · 1.02 - override de campos funciona … |
| `src/test/comprehensive-validation.test.ts` | 77 | Auth Utils · isTokenExpired · returns true for malformed token · returns true for empty string … |
| `src/test/mitre-mapping.test.tsx` | 60 | confidence helpers · converte confianca em porcentagem inteira · nao quebra com valor invalido · rotula a confianca em faixas … |
| `src/test/security-extended.test.ts` | 59 | Stress Tests · should handle 1000 violations in memory · should filter all resolved from large dataset · should correctly count mixed severity in large dataset … |
| `src/test/dlp-fingerprints.test.tsx` | 53 | normalizeText · colapsa espacos e quebras de linha · texto vazio continua vazio · chunkText … |
| `src/test/edge-cases-advanced.test.ts` | 52 | Multi-Tenancy Isolation · ${company.name} should only see own employees · should not leak data across companies · should isolate geofences by company … |
| `src/test/schemas.test.ts` | 44 | Zod Schemas · emailSchema · accepts valid email · rejects invalid email … |
| `src/test/siem-page.test.tsx` | 44 | connectorHealth · conector desativado nunca aparece saudavel · pausa intencional vence a contagem de falhas · pausa vencida nao segura o conector … |
| `src/test/feature-flags.test.tsx` | 40 | normalizeFlagName · remove acentos, espacos e simbolos · corta em 50 caracteres · texto vazio continua vazio … |
| `src/test/i18n.test.ts` | 37 | Internationalization (i18n) · Supported Languages · has pt-BR translations · has en-US translations … |
| `src/test/mfa-simulator.test.ts` | 33 | MFA enroll · gera secret apenas para TOTP · rejeita friendlyName vazio · bloqueia mais de N pendências simultâneas … |
| `src/test/app-config.test.tsx` | 31 | formFromConfig · converte bytes em MB e segundos em minutos · junta os IPs com quebra de linha e usa o tema salvo · parseIpList … |
| `src/test/utils.test.ts` | 31 | Data Validation · Email Validation · should accept valid emails · should reject invalid emails … |
| `src/test/empty-states.test.tsx` | 29 | EmptyState Component · Base EmptyState · renders default no-data state · renders with custom title and description … |
| `src/lib/__tests__/sentryPrivacidade.test.ts` | 27 | mascararTexto · troca e-mail, CPF, telefone e token por marcadores · esconde o valor da chave em erro do Postgres, qualquer que seja a coluna · bateria de cenários: dado de pessoa nunca passa … |
| `src/test/dashboard-skeleton.test.tsx` | 27 | Dashboard Skeleton Components · StatsCardSkeleton · renders card structure · renders title skeleton … |
| `src/test/data-operations.test.ts` | 27 | Dashboard Stats · should fetch employee counts · Alerts System · should fetch alerts ordered by date … |
| `src/test/edge-functions.test.ts` | 27 | Edge Functions · analyze-activity · should invoke with correct params · should handle errors gracefully … |
| `src/test/policy-exemptions.test.tsx` | 27 | exemptionKeyFor · usa o e-mail porque o JWT sempre carrega esse campo · cai para o nome quando o cadastro nao tem e-mail · isExemptionActive … |
| `src/test/utils-comprehensive.test.ts` | 27 | formatDuration · formats seconds only · formats minutes and seconds · formats hours, minutes, seconds … |
| `src/test/gap-audit.test.ts` | 26 | Gap Audit: ForgotPassword Integration · should call resetPasswordForEmail (not a stub) · Gap Audit: Employee Device Operations · assignDevice inserts into employee_devices table … |
| `src/test/audit-trail.test.tsx` | 25 | rotulos · traduz acao, entidade e severidade conhecidas · changedFields · usa as chaves de changes e ignora chaves internas do trigger … |
| `src/test/useEmployeesPage.test.ts` | 25 | useEmployeesPage Helpers & Constants · getInitials · returns initials for two-word name · returns initials for single name … |
| `src/test/observability.test.ts` | 23 | Structured Logger · exports logger with all levels · creates scoped logger · logger.info calls console.info … |
| `src/test/header-enhanced.test.tsx` | 22 | Header Enhanced Features · renders the header element · renders search input · renders online status indicator … |
| `src/test/security-posture.test.tsx` | 22 | useTopRiskEmployees · usa o score MAIS RECENTE de cada colaborador, nao o maior do historico · colaborador apagado nao vira nome vazio · sem score no periodo devolve lista vazia e nao consulta employees … |
| `src/test/violations.test.ts` | 21 | Violations System · Violation Data Model · should support all severity levels · should support all status values … |
| `src/test/auth.test.ts` | 19 | Authentication System · Login Flow · should call signInWithPassword with correct credentials · should reject login with empty email … |
| `src/test/dsar-requests.test.tsx` | 19 | prazo legal · conta os dias restantes arredondando para cima · marca vencido com o numero de dias de atraso · pedido fechado nao mostra prazo … |
| `desktop-agent/src/services/portalScreenshot.test.ts` | 18 | comandoPortal · so monta comando no Wayland · chama o metodo certo do portal no Wayland · passa parent_window vazio e interactive=true … |
| `src/test/charts.test.tsx` | 18 | Chart Library · ChartEmptyState · renders default empty state · renders custom messages … |
| `src/test/dlp-redaction-log.test.tsx` | 18 | labelForRedactionAction · traduz as tres acoes gravadas pela edge · mostra o valor cru quando a edge manda acao nova · sinceISO … |
| `src/test/sentiment-wiring.test.ts` | 18 | sentimento de colaboracao - banco · a funcao de pontuacao devolve NULL sem sinal, nunca 0 · prende a nota de um evento em -10..10 · RPC por pessoa expoe cobertura e confiabilidade … |
| `desktop-agent/src/services/ocrCloud.test.ts` | 17 | decidirFallbackNuvem · nao chama a nuvem quando o local deu conta · nao chama a nuvem com OCR desligado por configuracao · manda para a nuvem quando nao ha motor local … |
| `src/test/screen-capture-privacy.test.ts` | 17 | redactImage · pinta só a região pedida e devolve quantos retângulos aplicou · recorta região que passa dos limites da imagem · ignora região de tamanho zero: nada é pintado e nada vira  … |
| `src/test/session-devices.test.tsx` | 17 | describeDevice · identifica Chrome no Windows · identifica Edge antes de Chrome · identifica iPhone com Safari … |
| `src/test/supabase-integration.test.ts` | 17 | Database Table Operations · Table: ${table} · should SELECT from table · should handle empty result … |
| `src/test/work-schedules-operations.test.tsx` | 17 | Escalas de trabalho - camada de operacoes · converte o formulario para as colunas reais de work_schedules · le as atribuicoes com nome do funcionario e da escala · grava a atribuicao em employee_schedules … |
| `src/test/compliance-evidencia.test.tsx` | 16 | useCompliance · a trilha imutavel entra como item medido quando a cadeia esta intacta · cadeia adulterada e NAO CONFORME, com o numero de elos · registro redigido pelo titular nao conta como adulteracao … |
| `src/test/dashboard-dados-reais.test.tsx` | 16 | useDepartmentDistribution · agrupa funcionarios ativos por departamento e nomeia os sem departamento · filtro de departamento nas consultas do dashboard · nao restringe nada quando o filtro e  … |
| `src/test/escopo-service-role.test.ts` | 16 | ri[REDACTED] não cruza empresa · usa o resultado de requireUserOrServiceRole em vez de descartá-lo · resolve a empresa do chamador · as quatro leituras de telemetria passam pelo filtro de empresa … |
| `src/lib/__tests__/pacotePericial.test.ts` | 15 | pacote pericial - hash · sha256Hex bate com o vetor conhecido  · serializarDigest ordena por nome, para o perito recalcular · digest do conjunto muda se qualquer arquivo mudar … |
| `src/test/breadcrumbs.test.tsx` | 15 | Breadcrumbs Component · hides on dashboard route · hides on root route · shows home link on single-segment routes like /employees … |
| `src/test/e661-ponto-dp.test.tsx` | 15 | E661 - ponto somente no Departamento Pessoal · aviso PontoNoDp · sem VITE_DP_PONTO_URL usa o endereco padrao do ponto do DP · com VITE_DP_PONTO_URL configurada usa a configurada … |
| `src/test/forms.test.tsx` | 15 | Form Components · FormInput · renders with label and required indicator · shows error state … |
| `src/test/lgpd-flow.test.ts` | 15 | LGPD — assinatura de contestação · gera hash SHA-256 determinístico para o mesmo payload · não colide entre categorias diferentes · preserva integridade com unicode (êã 中文) … |
| `src/test/retention-policies.test.tsx` | 15 | resolveEffectiveRetention · usa o fallback do codigo quando nao existe politica nenhuma · nao inventa retencao para tipo sem job de expurgo · politica ativa da empresa vence a global … |
| `src/test/security-score.test.ts` | 15 | calculateSecurityScore · returns 100 when all conditions are perfect · returns 0 for mfa when not enrolled · calculates device score proportionally … |
| `desktop-agent/src/services/ocrService.test.ts` | 14 | extractText · devolve texto e palavras quando o motor funciona · falha sem motor em vez de fingir sucesso · falha com buffer vazio … |
| `desktop-agent/src/services/permissions.test.ts` | 14 | mapMediaAccess · granted vira granted · %s conta como negado · unknown e preservado para nao mentir … |
| `src/test/employees.test.ts` | 14 | Employee Management · List Employees · should fetch all employees · should filter by department … |
| `src/test/productivity-comparison.test.tsx` | 14 | useProductivityData · calcula score pela fracao produtiva e desconta 5 pontos por violacao · tendencia e real: compara o periodo atual com o anterior de mesmo tamanho · sem periodo anterior medido a tendencia e  … |
| `src/test/sessao-ao-vivo-alcancavel.test.tsx` | 14 | a sessão ao vivo deixou de ser inalcançável · o agente online ganha link para /agents/<id>/live · agente offline e chave revogada aparecem desabilitados, com o motivo · quem não é admin não vê o botão: a rota é protegida por AdminGuard … |
| `desktop-agent/src/services/displayServer.test.ts` | 13 | detectDisplayServer · fora do linux nao se aplica · WAYLAND_DISPLAY indica wayland · XDG_SESSION_TYPE=wayland tambem indica wayland … |
| `desktop-agent/src/services/liveViewProtocol.test.ts` | 13 | liveViewProtocol.parseHandshake · aceita o contrato completo devolvido pela edge · recusa contrato sem canal, sem realtime ou sem agente · usa os limites padrao quando a edge nao informa … |
| `e2e/login-real.spec.ts` | 13 | login real · 1. admin entra com senha e segundo fator e abre a tela de papeis · 2. usuario comum entra e chega ao painel das telas do papel · 3. admin chega a visualizacao ao vivo … |
| `src/test/credenciais-falham-explicito.test.ts` | 13 | credencial ausente nao vira sucesso · nenhuma funcao grava o texto de erro do OCR como se fosse texto extraido · as funcoes que dependem da credencial consultam o helper · escalate-dispute-sla reporta a falta da chave em vez de recusar o ciclo … |
| `src/test/routes.test.ts` | 13 | Route Configuration · should have ${ALL_ROUTES.length} routes defined · route ${route} should start with / · route ${route} should not have trailing slash … |
| `desktop-agent/src/services/onboarding.test.ts` | 12 | pendingPermissionSteps · nao pede nada fora do macOS · nao pede nada quando ja esta pronto · lista tela antes de acessibilidade … |
| `src/test/osm-map.test.tsx` | 12 | OsmMap · valida coordenadas dentro do intervalo do Web Mercator · projeta o centro do mundo no meio da imagem de tiles · escolhe o zoom para caber todos os marcadores … |
| `src/test/policy-ack-pendings.test.ts` | 12 | normalizePersonName · ignora acento, caixa e espaco nas pontas · trata nulo como vazio · buildPendingAcks … |
| `src/test/route-names.test.ts` | 12 | route-names · toda rota do menu tem nome na lista · toda rota do menu resolve um nome nao vazio · cada entrada tem o texto em portugues (name) … |
| `src/test/telas-erro-vs-vazio.test.tsx` | 12 | Log de Auditoria · falha de permissão não vira  · falha na segunda consulta também é reportada · sem evento e sem erro continua dizendo que não há evento … |
| `src/test/validators.test.ts` | 12 | employeeCreateSchema · validates correct employee data · rejects empty name · rejects invalid email … |
| `e2e/guards.spec.ts` | 11 | segundo fator · conta com 2FA cadastrado ve o pedido de codigo antes do app · codigo incompleto mantem o botao de verificar desabilitado · telas de admin … |
| `src/hooks/__tests__/useOcrTelemetria.test.ts` | 11 | percentil · lista vazia devolve 0 · uma amostra devolve ela mesma · P95 fica entre o penultimo e o ultimo em 20 amostras … |
| `src/test/alertas-por-empresa.test.tsx` | 11 | leitura da configuracao de alerta · filtra o tipo e faz a linha da empresa vencer a global · sem linha nenhuma devolve o padrao, sem quebrar a tela · falha de consulta propaga como erro, nao como ausencia de configuracao … |
| `src/test/pwa-instalavel.test.ts` | 11 | PWA instalavel · index.html linka o manifest · manifest tem os campos que o navegador exige para instalar · todo icone declarado no manifest existe de verdade … |
| `src/test/roles.test.ts` | 11 | Roles & Permissions · Role Membership Check · should check role membership · should handle empty roles … |
| `src/test/shortcuts-seo.test.ts` | 11 | formatShortcutKey · formats simple key · formats alt combo · formats ctrl+shift combo … |
| `src/test/violation-actions.test.tsx` | 11 | historico de acoes da violacao · mapeia cada status do app para a acao registrada · mantem acao e status coerentes nos dois sentidos · toda acao conhecida tem rotulo legivel … |
| `desktop-agent/src/services/dlp/fingerprintMatcher.scan.test.ts` | 10 | scanForFingerprints · sem fingerprints carregados nao detecta nada · detecta o documento em texto copiado igual · detecta o documento no meio de um texto maior … |
| `scripts/lib/seguranca-processo.test.mjs` | 10 | resolverExecutavel devolve caminho absoluto existente igual ao do shell · resolverExecutavel lanca para comando inexistente · estaDentro aceita a raiz e subpastas · estaDentro recusa  … |
| `src/components/__tests__/BehaviorPatternsPanel.test.tsx` | 10 | BehaviorPatternsPanel · analisa ao abrir e mostra o estado vazio · repassa o nome do funcionário para o filtro do backend · lista o padrão com tipo, confiança, frequência e recomendações … |
| `src/lib/utils/__tests__/validation.test.ts` | 10 | isCPF · aceita CPF com digitos verificadores corretos · recusa CPF com digito verificador errado · recusa CPF com todos os digitos iguais … |
| `src/pages/__tests__/Dashboard.test.tsx` | 10 | DashboardPage · renders stats cards correctly · toggles filters visibility · esconde os widgets desmarcados no personalizador … |
| `src/test/chart-tooltip.test.tsx` | 10 | ChartTooltipContent · returns null when not active · returns null with empty payload · renders label … |
| `src/test/forensics-custody-wiring.test.ts` | 10 | forensics - pacote de custodia da prova · cria as tabelas do pacote com RLS e GRANT · exige admin nas RPCs que criam e verificam o pacote · o hash cobre a ordem e o recorte, nao so as linhas … |
| `src/test/integration-mining-wiring.test.ts` | 10 | mineracao de integracoes · guarda a aresta entre pessoas, nunca o conteudo da mensagem · o token da ferramenta nunca entra na tabela · webhook reentregue nao duplica a aresta … |
| `src/test/process-mining-wiring.test.ts` | 10 | mineracao de processos e ROI · deriva o caminho dos carimbos reais, sem coletar evento novo · expõe quebra de ordem em vez de escondê-la · ROI conta so incidente resolvido … |
| `src/test/resolve-display-urls.test.ts` | 10 | resolveDisplayUrls · URL absoluta passa direto, sem chamar o storage · caminho de bucket ganha URL assinada, em UMA chamada para N caminhos · mistura absoluta e caminho na mesma lista, cada uma resolvida do jeito certo … |
| `src/test/benchmarking-wiring.test.ts` | 9 | benchmarking normalizado entre setores · normaliza por jornada e nao por segundos absolutos · o indice compara com a media da empresa · setor vem de team_members -> teams, com bucket para quem nao tem equipe … |
| `src/test/employee-stats-panel.test.tsx` | 9 | EmployeeStatsPanel · exibe as seis metricas reais em vez do texto  · distingue zero medido de ausencia de coleta · nao mostra o aviso de ausencia de coleta quando ha atividade … |
| `src/test/focus-time-wiring.test.ts` | 9 | focus time - derivado da atividade ja coletada · deriva de keystroke_logs, nao cria coleta nova · isola por empresa e recusa quem nao pertence · usa os limiares configurados por empresa com default … |
| `src/test/plan-change-requests.test.tsx` | 9 | usePlanChangeRequests · expõe o pedido pendente do usuário · grava o pedido com empresa, plano atual e status padrão do banco · não duplica pedido pendente: 23505 vira aviso, não erro … |
| `src/test/policy-gate.test.tsx` | 9 | PolicyGate · libera quando o aceite de hoje existe · mostra o aviso continuo de monitoramento para quem nao e isento · nao mostra o aviso de monitoramento para usuario isento … |
| `src/test/rate-limit-front-consume.test.tsx` | 9 | toRateLimitState · le a linha devolvida por consume_rate_limit (TABLE vem como array) · linha vazia nao bloqueia: sem controle, libera degradado · liberado() nunca bloqueia … |
| `src/components/geofence/GeofenceMapEditor.test.tsx` | 8 | GeofenceMapEditor · sem vertices avisa que nada foi marcado e nao deixa desfazer · conta os vertices e avisa que faltam para fechar · com 3 vertices informa perimetro fechado … |
| `src/components/map/OsmMap.areas.test.ts` | 8 | circleToRing · gera um anel fechado em volta do centro com o raio pedido · respeita a quantidade de segmentos pedida · areaRing … |
| `src/hooks/__tests__/useActivityHeatmap.test.tsx` | 8 | summarizeAuditRows · agrega por dia da semana e hora no fuso de Sao Paulo · joga o evento para o dia anterior quando passa da meia-noite em UTC · descarta data invalida em vez de gravar celula no dia 0 … |
| `src/pages/__tests__/Analytics.test.tsx` | 8 | AnalyticsPage · renders correctly · renders chart · changes period when select is used … |
| `src/test/api-monitor.test.ts` | 8 | apiMonitor · records a query metric · flags slow queries · tracks async operations … |
| `src/test/dashboard-fuso-horario.test.tsx` | 8 | data civil local · localDateISO devolve o dia LOCAL, não o dia UTC · windowDates termina em hoje (local) e tem exatamente  · eixo X dos gráficos às 22:30 de Brasília … |
| `src/test/edr-wiring.test.ts` | 8 | integracao EDR/XDR - fiacao · a tela existe e esta registrada na rota protegida por AdminGuard · a rota e o item de menu usam a constante central · a edge esta registrada no config.toml e no catalogo do front … |
| `src/test/forensic-cases-wiring.test.ts` | 8 | forensics - casos · cria as tres tabelas com RLS e GRANT para authenticated · a trilha do caso e append-only · nao aceita caso fechado sem data de fechamento … |
| `src/test/geofence-events.test.tsx` | 8 | GeofenceEventsPanel · mostra os funcionários que estão dentro de uma área agora · lista entradas e saídas com área, dispositivo e horário · explica o vazio quando não há funcionário dentro de área … |
| `src/test/multiregion-finops-wiring.test.ts` | 8 | residência de dados e FinOps · migration cria as tabelas que o front consulta · RPCs do banco são as mesmas que o hook chama · RLS exige admin da empresa nas tabelas de custo e região … |
| `src/test/rate-limit-escopo-empresa.test.tsx` | 8 | rate limit - escopo por empresa · carrega as empresas para o seletor de escopo · mantem o limite global e o da empresa como linhas distintas · cria limite de empresa com o company_id escolhido … |
| `src/test/supervisor-guard.test.tsx` | 8 | SupervisorGuard · bloqueia usuario que so se declarou supervisor no metadata · libera supervisor vindo de user_roles · libera admin … |
| `src/test/verify-report-publico.test.tsx` | 8 | VerifyReportPage · verifica pela edge pública, não pela tabela · sem assinatura informada não afirma que a assinatura confere · assinatura divergente avisa que o documento pode ter sido alterado … |
| `supabase/functions/indicadores-360/index.test.ts` | 8 | sem o cabecalho da chave responde 401 e nao chama a funcao · chave recusada (credencial_ok false) vira 401 e registra a chamada · versao antiga da funcao (42501) continua virando 401, nao 500 · chave valida devolve o corpo do contrato e nao guarda em cache … |
| `desktop-agent/src/services/dlp/policySync.test.ts` | 7 | contrato de screen_capture · o tipo aceita enabled vindo do servidor · enabled do json chega ao estado da politica · comeca fechado ate o servidor responder … |
| `src/components/security/__tests__/painel-seguranca.test.tsx` | 7 | aba de alertas de seguranca · oferece marcar como lido quando a acao esta disponivel · nao mostra a acao em alerta ja lido · dispara onMarkAsRead com o id do alerta … |
| `src/components/ui/__tests__/loading-exports.test.tsx` | 7 | ui barrel - estados de carregamento e progresso · Spinner e exportado pelo barril do ui · PageLoading renderiza o esqueleto de pagina · InlineLoading renderiza o texto informado … |
| `src/hooks/__tests__/usePagination.test.ts` | 7 | usePagination · fatia a primeira pagina e calcula totais · nextPage e prevPage respeitam os limites · ultima pagina pode ter menos itens … |
| `src/lib/feature-flags/runtime.test.ts` | 7 | runtime de feature flags · aceita flag criada no painel com nome fora das 6 chaves conhecidas · normaliza o nome igual ao painel:  · flag desconhecida fica desligada (nao vaza true por engano) … |
| `src/lib/map/tileProvider.test.ts` | 7 | resolveTileSource · sem token cai no OSM, que nao cobra nem precisa de credencial · sem argumento nenhum tambem cai no OSM · token vazio ou so espaco nao gera URL quebrada … |
| `src/pages/__tests__/Violations.test.tsx` | 7 | ViolationsPage · renders correctly · renders charts · opens resolve dialog on button click … |
| `src/test/ai-analysis-page.test.tsx` | 7 | useAIAnalysisPage · filtra a lista pelo nome do funcionário, não pelo id · envia employee_name e o tipo aceito pela analyze-activity · grava o resultado para a análise aparecer na lista … |
| `src/test/ai-insights.test.tsx` | 7 | SmartRecommendationsPage · lista as recomendações da edge com prioridade, ações e base analisada · mostra estado vazio quando a edge não retorna recomendações · mostra erro quando a edge falha … |
| `src/test/base-donut-chart.test.tsx` | 7 | BaseDonutChart · renders chart with data · renders correct number of data entries · renders empty state when no data … |
| `src/test/circuit-breaker.test.ts` | 7 | CircuitBreaker · starts in closed state · stays closed on successful calls · opens after reaching failure threshold … |
| `src/test/fontes-sincronizacao.test.tsx` | 7 | FontesSincronizacaoPage — contatos e técnicas · nao consulta contato nem tecnica antes de o usuario abrir o dialogo · pede os contatos da empresa pelo origem_id do Singu · pede as tecnicas do produto pelo origem_id do Promo Gifts … |
| `src/test/geofences.test.tsx` | 7 | GeofencePositionCheck · mostra o estado inicial e os campos preenchidos · exibe o resultado com áreas dentro e fora e o total de violações · informa quando nenhuma cerca foi avaliada … |
| `src/test/ha-failover-wiring.test.ts` | 7 | alta disponibilidade e failover · migration cria as tabelas e o cálculo que o front usa · RPCs do banco são as mesmas que o hook chama · as metas da migration batem com as prometidas no runbook … |
| `src/test/threat-intel-wiring.test.ts` | 7 | threat intel — fiacao · a tela existe, tem rota, guarda de admin e item de menu · a collection da tela e identica a collection servida pela edge · a leitura no banco nao devolve nome de pessoa em nenhum ponto … |
| `desktop-agent/src/services/consentGate.test.ts` | 6 | trava de aceite da captura de tela (E112) · sem politica publicada nao captura · com politica mas sem aceite nao captura · com politica e aceite vigente captura com quem, quando e versao … |
| `desktop-agent/src/services/ocrTesseract.test.ts` | 6 | toOcrWords · converte x0/y0/x1/y1 do Tesseract para x/y/width/height · arredonda coordenadas fracionarias · devolve lista vazia para entrada vazia … |
| `desktop-agent/src/services/recordingConsent.test.ts` | 6 | consentimento da gravacao de tela · aceita quando o nome foi informado e a caixa marcada · nao grava aceite sem caixa marcada · nao grava aceite sem nome utilizavel … |
| `src/components/ui/__tests__/button-loading.test.tsx` | 6 | ButtonLoading · mostra o texto de processamento junto com o spinner · usa  · paginas sem spinner montado a mao no botao … |
| `src/hooks/__tests__/useAlert.test.tsx` | 6 | useAlert · mostra o alerta e o remove sozinho ao fim da duracao · duracao zero mantem o alerta na tela ate ser dispensado · descartar antes do prazo cancela o timer pendente … |
| `src/hooks/__tests__/useEmployeeViolations.test.tsx` | 6 | useEmployeeViolations · filtra security_violations pelo nome do colaborador · não consulta enquanto o nome do colaborador não chegou · propaga o erro da RLS em vez de fingir lista vazia … |
| `src/hooks/__tests__/useForensicTimeline.test.tsx` | 6 | useForensicTimeline · junta as cinco fontes em ordem cronologica decrescente · devolve as falhas das fontes quando todas negam acesso · sem nome do colaborador consulta so as duas trilhas de cadastro … |
| `src/pages/__tests__/Employees.test.tsx` | 6 | EmployeesPage · renders correctly · navigates to create page on button click · abre o dialog de edicao quando isEditOpen esta ligado … |
| `src/services/__tests__/webhookService.test.ts` | 6 | webhookService · testWebhook envia event_type porque a edge recusa sem ele · testWebhook devolve o resultado da entrega · testWebhook troca a mensagem generica pelo motivo que a edge devolveu … |
| `src/test/browser-push-card.test.tsx` | 6 | BrowserPushCard · avisa quando o navegador nao suporta push e deixa o switch desabilitado · avisa quando a chave VAPID publica nao esta configurada · bloqueia a ativacao quando a permissao esta negada … |
| `src/test/dataexport-wiring.test.ts` | 6 | exportacao de dados (wiring) · a tela solta de exportacao nao existe mais · a extracao exige o pedido do titular antes de tocar no banco · nunca devolve linha sem o recorte do titular … |
| `src/test/live-view-card.test.tsx` | 6 | LiveViewCard lê a tabela certa · mostra a captura real de screen_captures, não  · resolve caminho de bucket (linha do agente) para URL assinada · URL absoluta (linha antiga) não chama o storage … |
| `src/test/monitoring-policies-page.test.tsx` | 6 | MonitoringPoliciesPage · mostra estado vazio quando nao ha politica cadastrada · lista as politicas com captura, teclado e status · nao mostra controles que o agente nao le (local, sites, aplicativos, horario, equipe) … |
| `src/test/performance-budget.test.ts` | 6 | performanceBudget · auditPerformanceBudget · returns empty array when DOM is within budget · createRenderTracker … |
| `src/test/permission-guard.test.tsx` | 6 | PermissionGuard · libera quando a permissao configurada esta atribuida · manda para o dashboard quando falta a permissao · avisa que falta permissao em vez de sumir sem explicacao … |
| `src/test/request-dedup.test.ts` | 6 | requestDedup · deduplicates concurrent identical requests · allows new request after previous completes · does not deduplicate different keys … |
| `src/test/scheduled-report-executions.test.tsx` | 6 | useScheduledReportsPage - execucoes · carrega o historico de report_logs com o nome do agendamento · filtra report_logs pelos agendamentos visiveis · nao consulta report_logs quando nao existe agendamento … |
| `src/test/screen-privacy-wiring.test.ts` | 6 | modo privacy-first das capturas · migration cria as colunas que o agente e a UI usam · agente aplica a política antes de enviar e não manda a tela crua se falhar · a política vem do servidor: edge devolve blur_sensitive e o agente consome … |
| `src/test/screenshot-viewer-dialog.test.tsx` | 6 | ScreenshotViewerDialog · usa a URL já assinada (data.url), não o caminho bruto do bucket · chama o hook com o id recebido, e nenhuma consulta direta · passa null para o hook quando não há captura selecionada, e o diálogo fecha … |
| `src/test/slack-observability-cards.test.tsx` | 6 | observabilidade Slack - cards ligados a tabela real · integracoes le slack_integrations e mostra o nome da integracao · DLQ le slack_notification_dlq · uptime le slack_delivery_events e slack_integrations … |
| `src/test/sso-empresarial-wiring.test.ts` | 6 | SSO empresarial · a tela de SSO está registrada na rota protegida de admin e no menu · a edge function scim-v2 está publicada, no catálogo do painel e aceita o token sem JWT · o endpoint SCIM autentica pelo token e nunca aceita token revogado … |
| `src/test/sso-login-wiring.test.ts` | 6 | login federado ponta a ponta · a tela de login oferece o botao de SSO · o botao descobre o provedor pelo dominio e entrega o login ao IdP · a edge espelha o provedor no Auth e respeita a empresa … |
| `desktop-agent/src/services/fileTransferWatcher.print.test.ts` | 5 | canal print no fileTransferWatcher · monta o evento com canal, destino e nome do documento · leva impressora, paginas e dono do trabalho para o metadado · sem nome de impressora cai no rotulo generico … |
| `desktop-agent/src/services/modoOculto.test.ts` | 5 | E031/D05 - modo oculto retirado do agente · nao sobra nenhuma marca de modo oculto no codigo nem no manual · a bandeja e sempre criada e nunca fica com menu vazio · nao ha atalho global, IPC de ocultar nem senha guardada de ocultar … |
| `desktop-agent/src/services/dlp/fingerprintMatcher.test.ts` | 5 | paridade cliente -> desktop · constantes iguais as do cliente · normalizeText colapsa espacos e apara pontas · hashes identicos: ${name} … |
| `src/components/__tests__/AIInsightsPanel.test.tsx` | 5 | AIInsightsPanel · gera insights ao abrir pedindo apenas os tipos suportados · lista o insight com tipo, severidade, confiança e permite dispensar · mostra o erro e permite tentar de novo … |
| `src/components/__tests__/AnomalyDetectionPanel.test.tsx` | 5 | AnomalyDetectionPanel · analisa ao abrir e mostra o estado vazio · lista a anomalia com severidade, confiança e permite dispensar · mostra o erro e permite tentar de novo … |
| `src/components/__tests__/StatCard.sparkline.test.tsx` | 5 | StatCard — mini grafico de tendencia · desenha o sparkline quando ha serie com mais de um ponto · nao desenha nada com um unico ponto, que nao forma tendencia · segue sem sparkline quando a serie nao e informada … |
| `src/components/__tests__/StatCard.valor-exato.test.tsx` | 5 | StatCard — valor exato depois da contagem · %s termina como %s · nunca passa do alvo no meio da contagem · leitor de tela recebe o valor final e nao cada quadro … |
| `src/components/ui/__tests__/input.test.tsx` | 5 | Input · nao apaga o que se digita quando a tela so informa o valor no primeiro render · mostra o valor salvo que a tela informa · esvazia o campo pelo botao de limpar mesmo sem value … |
| `src/hooks/__tests__/useActivityTimeline.test.tsx` | 5 | useActivityTimeline · le do settings_audit_log, nao do activity_logs obsoleto · filtra pelo colaborador e por entity_type employees · com data, recorta o dia inteiro no fuso de Sao Paulo … |
| `src/hooks/__tests__/useLocalStorage.test.ts` | 5 | useLocalStorage · usa o valor inicial quando a chave nao existe · le o valor ja gravado no localStorage · grava no localStorage e atualiza o estado … |
| `src/lib/__tests__/sentry-itens.test.ts` | 5 | Sentry: o que sai pela rede · código de link, Referer e query não saem · rótulo de elemento não sai no clique nem no span; usuário só com id · objeto lançado, linha do banco, arquivo e campos de segredo … |
| `src/lib/__tests__/uebaLevels.test.ts` | 5 | uebaLevels - cada nivel de risco tem cor propria · medium e high nao compartilham a mesma cor (E085: fonte unica de severidade) · low usa o tom neutro e nao o verde, igual a fonte unica de severidade · as quatro cores sao distintas entre si … |
| `src/lib/__tests__/webVitals.rating.test.ts` | 5 | webVitals — faixas de nota · LCP: 2500ms e bom, 2501 pede melhoria, 4001 e ruim · FID: 100ms e bom, 101 pede melhoria, 301 e ruim · CLS: 0.05 e bom, 0.2 pede melhoria, 0.3 e ruim … |
| `src/pages/__tests__/Monitoring.test.tsx` | 5 | MonitoringPage · renders correctly · renders stats · renders employee grid … |
| `src/services/__tests__/analyticsService.test.ts` | 5 | analyticsService · calcula produtividade a partir dos tempos produtivo e improdutivo · retorna zeros quando não há registros · agrupa top performers por colaborador … |
| `src/test/agent-onboarding-downloads.test.tsx` | 5 | E015 - instalador ainda nao publicado · nenhum endereco de download e anunciado enquanto o instalador nao for publicado · endereco preenchido passa a ser publicado · a pagina nao promete endereco inexistente nem formatos que nao existem … |
| `src/test/app-sidebar-drawer.test.tsx` | 5 | AppSidebar no drawer mobile · sem embedded continua fixed na viewport · embedded nao usa fixed e ocupa a largura do drawer · embedded ignora o colapso do desktop e mostra os rotulos … |
| `src/test/app-sidebar-feature-flags.test.tsx` | 5 | AppSidebar governada por feature flags · padrao do modulo liga relatorios avancados (advanced_reports) · esconde os itens avancados quando as flags estao desligadas · mostra os itens quando as flags estao ligadas … |
| `src/test/color-blind-mode.test.tsx` | 5 | useColorBlindMode · comeca em none e expoe os cinco modos · aplica o filtro SVG no root e persiste no localStorage · ColorBlindModePanel … |
| `src/test/dashboard-operational-widgets.test.ts` | 5 | widgets operacionais do dashboard (wiring) · o dashboard renderiza os quatro widgets · cada widget orfao ganhou um consumidor no wrapper · os widgets apontam para a fonte real, nao para estado local … |
| `src/test/data-contract.test.ts` | 5 | Contrato de dados front x banco · os nomes extraidos do tipo gerado e das migrations sao plausiveis · toda tabela consultada pelo front existe no banco · toda funcao RPC chamada pelo front existe no banco … |
| `src/test/e030-sem-detalhe-teclas.test.ts` | 5 | E030/D16 - a tela de detalhe de digitacao nao existe mais · pagina, hook e teste foram retirados · a rota antiga leva para /activities e o item saiu do menu · os manuais deixam claro que so a contagem e guardada … |
| `src/test/employee-gamification.test.tsx` | 5 | Gamificacao por funcionario · carrega funcionarios ativos para o seletor · soma o historico do periodo e lista as conquistas do funcionario · concede conquista inserindo em employee_badges … |
| `src/test/encoding.test.ts` | 5 | Codificação dos textos · a própria guarda detecta mojibake · Mês · ao vivo — ok · não há texto duplamente codificado nos arquivos de origem … |
| `src/test/gamification-award-badge.test.tsx` | 5 | gamificação - conceder medalha · bloqueia medalha repetida para o mesmo colaborador · concede a medalha quando o colaborador ainda não tem · gamificação - contador de medalhas … |
| `src/test/keyboard-shortcuts-dialog.test.tsx` | 5 | KeyboardShortcutsDialog · mostra os atalhos que existem, formatados · nao documenta atalho que nao existe · KeyboardShortcutsProvider … |
| `src/test/mfa-guard.test.tsx` | 5 | MFAGuard · libera o app quando a conta nao tem fator cadastrado · pede o codigo quando existe fator verificado e a sessao esta em aal1 · libera o app quando a sessao ja passou pelo segundo fator … |
| `src/test/notificacoes-leitura.test.ts` | 5 | sino de notificacoes: leitura persistente · seleciona a coluna read de security_violations · grava a leitura no banco em vez de guardar so em memoria · nao inventa read no mapa da resposta … |
| `src/test/policy-acknowledgment-insert.test.ts` | 5 | insertAcknowledgment · grava um aceite por politica vigente, vinculado pela policy_id · regrava sem policy_id quando a coluna ainda nao existe no banco · propaga erro que nao seja de coluna ausente … |
| `src/test/rate-limit-violations-contract.test.tsx` | 5 | rate_limit_violations - contrato com o banco · le a tabela rate_limit_violations com as colunas que existem · propaga erro do banco em vez de devolver lista vazia · useRateLimitStats - fonte dos bloqueios … |
| `src/test/regras-honestas-e029.test.tsx` | 5 | E029 - regras de aplicativo e internet nao prometem bloqueio · a tela de internet diz que apenas registra e nao mostra cartoes de bloqueio · o rotulo do status proibido nao usa a palavra bloqueado · a aba de aplicativos avisa que a regra nao e aplicada na estacao … |
| `src/test/reset-password-page.test.tsx` | 5 | ResetPasswordPage · mostra link invalido quando nao existe sessao de recovery · mostra erro quando o hash traz link expirado · troca a senha quando existe sessao de recovery … |
| `src/test/rota-politicas-monitoramento.test.ts` | 5 | rota publica /monitoring-policies · registra a rota publica fora dos guards · a rota publica nao esta dentro do bloco protegido por AuthGuard · a pagina nao importa supabase: precisa abrir sem sessao … |
| `src/test/sanitize-html.test.ts` | 5 | sanitizeHtml · remove o que executa codigo ou imita a tela · mantem a formatacao do relatorio · aceita texto puro (resumo sem HTML) … |
| `src/test/violation-rules-page.test.tsx` | 5 | ViolationRulesPage · oferece os tipos aceitos pelo banco e nenhum tipo inexistente · abre o formulario de criacao e so salva com valor preenchido · lista a regra com severidade e permite alternar o status … |
| `e2e/auth.spec.ts` | 4 | deve exibir o formulario de login · deve barrar o envio com campos vazios · deve rejeitar email com formato invalido · deve alternar a visibilidade da senha |
| `e2e/verify-report.spec.ts` | 4 | exibe o formulario de verificacao sem exigir login · botao de verificar so habilita com ID preenchido · ID so com espacos mantem o botao desabilitado · a assinatura SHA-256 e opcional |
| `src/components/__tests__/AlertSettingsPanel.test.tsx` | 4 | AlertSettingsPanel · mostra o aviso de sucesso que o painel agenda ao salvar severidade · mostra o erro quando o email repetido nao entra na lista · mostra o erro que o servidor devolveu ao remover destinatario |
| `src/components/__tests__/StatCard.countup.test.tsx` | 4 | StatCard — contagem crescente do numero · mostra valor parcial antes de chegar ao alvo, com o sufixo intacto · nao anima valor que nao e numerico · mostra zero direto, sem depender de quadro de animacao |
| `src/components/skeletons/__tests__/table-skeletons.test.tsx` | 4 | skeletons de tabela · TableSkeleton desenha a grade de colunas pedida · TableSkeleton cresce com o numero de linhas · ListSkeleton nao mostra texto de carregamento |
| `src/components/ui/__tests__/return-focus.test.tsx` | 4 | foco devolvido ao botão que abriu a janela · volta ao gatilho ao fechar o Dialog com Esc · volta ao gatilho ao fechar o Sheet com Esc · volta ao gatilho ao confirmar a exclusão no AlertDialog |
| `src/components/ui/__tests__/search-input.test.tsx` | 4 | SearchInput · expõe o campo com nome acessível · limpa o texto pelo botão quando há conteúdo · não mostra botão de limpar com o campo vazio |
| `src/hooks/__tests__/activity-trilha-oficial.test.ts` | 4 | trilha de auditoria oficial · useRealtimeActivity nao le a tabela obsoleta activity_logs · useEmployeeActivity nao le a tabela obsoleta activity_logs · useEmployeeDetailPage usa entity_type plural como o trigger grava |
| `src/hooks/__tests__/useAlertSettings.test.tsx` | 4 | useAlertSettings.testNotification · chama a edge de envio com um email de teste · propaga o erro do envio em vez de dizer que enviou · recusa enviar teste sem destinatario configurado |
| `src/hooks/__tests__/useDebounce.test.ts` | 4 | useDebounce · devolve o valor inicial imediatamente · so propaga o valor depois do atraso · cancelar o timer anterior evita propagar valor intermediario |
| `src/hooks/__tests__/useForm.test.ts` | 4 | useForm · comeca com os valores iniciais · handleChange atualiza apenas o campo informado · handleSubmit previne o padrao e envia os valores atuais |
| `src/lib/__tests__/error-boundary.test.tsx` | 4 | ErrorBoundary global · mostra mensagem em portugues e nao vaza detalhe tecnico ao usuario · reporta o erro mesmo com DEV=false (producao) · reexport de ui/error-boundary aponta para o mesmo componente |
| `src/lib/__tests__/securityHeaders.test.ts` | 4 | applySecurityHeaders · aplica a CSP e nao autoriza scripts de terceiros · libera o envio de erros para o Sentry da organizacao · nao duplica a meta ao ser chamado duas vezes |
| `src/pages/__tests__/Activities.test.tsx` | 4 | ActivitiesPage · renders correctly · liga os heatmaps na pagina com a serie agregada · leva a distribuicao horaria e os aplicativos do resumo para os graficos |
| `src/pages/__tests__/Auth.test.tsx` | 4 | Auth Page · renders login mode by default · switches to register mode · redirects if authenticated |
| `src/pages/__tests__/Devices.test.tsx` | 4 | DevicesPage · renders correctly · renders stats and reveals charts from the Graficos button · calls handleRefresh on button click |
| `src/pages/__tests__/ForgotPassword.test.tsx` | 4 | ForgotPasswordPage · renders correctly · shows error for invalid email · calls supabase resetPasswordForEmail on valid submit |
| `src/pages/__tests__/HelpPage.test.tsx` | 4 | HelpPage · renderiza a central de ajuda · nao cria link para rota morta · lista os atalhos reais do sistema |
| `src/pages/__tests__/Settings.test.tsx` | 4 | Settings Page · renders tabs correctly · renders policies by default · filters applications by search |
| `src/pages/__tests__/Users.test.tsx` | 4 | UsersPage · renders users list correctly · filters users by search · links de convidar e de detalhe apontam para rotas que existem |
| `src/test/analysis-report-pdf.test.ts` | 4 | analysisReportPdf · gera o PDF com os dados do relatorio sem lancar · lida com relatorio sem summary, insights nem recommendations · nao quebra quando as datas sao invalidas |
| `src/test/api-docs-page.test.tsx` | 4 | ApiDocsPage · avisa que a API publica v1 nao esta publicada · mostra o caminho de integracao disponivel hoje · marca os endpoints como previstos, nao como disponiveis |
| `src/test/coaching-nudges-wiring.test.ts` | 4 | E021 - empresa do usuario vem de user_companies · nenhum hook de coaching/mineracao le profiles.company_id · nenhum arquivo do src consulta profiles com company_id · useEmpresaDoUsuario existe uma unica vez e le user_companies |
| `src/test/command-palette-search.test.tsx` | 4 | CommandPalette - busca em dados · nao chama a busca para termo curto · mostra o resultado da busca e fecha a paleta ao selecionar · ignora resultado de tipo desconhecido |
| `src/test/compliance-frameworks.test.ts` | 4 | frameworks de conformidade · todo check_key do seed tem checador no hook · todo checador do hook esta referenciado no catalogo · a migration e reexecutavel e protege a evidencia |
| `src/test/compliance-policy-gate.test.tsx` | 4 | CompliancePage · oferece o aceite de politicas com o nome do usuario logado · explica que o aceite muda a regra LGPD de parcial para conforme · leva o gestor ao caminho de exclusao de dados do titular |
| `src/test/custom-metrics-page.test.tsx` | 4 | CustomMetricsPage · comeca sem indicador calculado · calcula o indicador e mostra o valor devolvido pelo hook · mostra loading durante o calculo |
| `src/test/daily-journey-clicks.test.tsx` | 4 | Jornada do dia - detalhe dos cliques · devolve o detalhe de cada clique do dia · marca cada clique na jornada do dia · nao quebra a jornada quando a funcao nao tem nome |
| `src/test/department-detail-dados-reais.test.tsx` | 4 | DepartmentDetailPage — metricas reais · mostra funcionarios ativos do departamento em vez de employee_count inexistente · consulta as estatisticas do departamento na janela do dia · mostra ausencia de registro quando nao ha produtividade no dia |
| `src/test/e036-sla-sem-promessas.test.ts` | 4 | SLA sem promessas que ninguem mede (E036) · nao promete percentual de disponibilidade, 24/7, telefone, credito nem pagina de status · diz que nada foi medido e que nao ha compromisso com cliente · MONITORING registra o vigia externo, o que olha, quem recebe e como pausar |
| `src/test/edge-rate-limit-guard.test.ts` | 4 | rate limit das edge functions · declara os campos esperados em RateLimitResult · encontra as edge functions que aplicam rate limit · consome o resultado de checkRateLimit apenas por campos existentes |
| `src/test/error-tracker.test.ts` | 4 | captureError · captures error without throwing · accepts severity levels · accepts context metadata |
| `src/test/file-transfers-channels.test.tsx` | 4 | FileTransfersPage - canais que o agente enxerga · lista exatamente os quatro canais detectados · os canais nao detectados continuam no schema, so nao aparecem na tela · avisa que upload, anexo de e-mail e pasta de rede nao sao detectados |
| `src/test/header-feedback.test.tsx` | 4 | Header - feedback · o item de ajuda abre o formulario de feedback · envia nota e texto ao backend e fecha o dialogo · mostra o erro quando o envio falha |
| `src/test/integrations-health-edges.test.tsx` | 4 | IntegrationsHealthPage · verifica no gateway toda funcao de push monitorada · mostra o canal de funcoes fora do ar e expoe quais quebraram · confere no gateway todas as funções publicadas do catálogo |
| `src/test/monitoring-policies-system-keys.test.tsx` | 4 | useMonitoringPoliciesPage ? chaves do sistema · nao lista chaves do sistema como politicas · salvar a politica preserva chaves desconhecidas do setting_value · recusa criar politica com nome de chave do sistema |
| `src/test/policy-acknowledgment-upload.test.tsx` | 4 | PolicyAcknowledgmentDialog - caminho do upload · envia a foto para a pasta do usuario autenticado · grava a URL assinada, e nao a URL publica de um bucket privado · grava o user_id do funcionario, senao o aceite fica anonimo e o gate nunca destrava |
| `src/test/registro-de-envio-real.test.ts` | 4 | registro de envio real · linha anterior ao gravador (sem id do provedor) nao aparece · so o id devolvido pela Meta conta · Slack so conta 200; 503 com webhook_timeout nao |
| `src/test/saved-filters-default.test.tsx` | 4 | useSavedFilters - um unico filtro padrao · salvar como padrao limpa o padrao anterior antes de inserir · salvar sem marcar como padrao nao mexe nos outros filtros · definir padrao limpa so os filtros do proprio usuario e da mesma entidade |
| `src/test/scheduled-reports-aviso-manual.test.tsx` | 4 | E019 - relatorio agendado avisa que o envio e manual · avisa no topo, uma vez, que o envio automatico nao esta ligado · nao oferece formato que a execucao nao le · nao promete mais envio automatico por e-mail |
| `src/test/session-timeout-guard.test.tsx` | 4 | useSecurity - inatividade · avisa faltando 5 min e nao desloga cedo demais · desloga uma unica vez ao expirar (antes chamava signOut duas vezes) · atividade do usuario desfaz o aviso |
| `src/test/users-management.test.tsx` | 4 | Gestao de usuarios - papeis reais e convite · useUsers mostra o papel de user_roles em vez do  · useInviteUser chama a edge admin-invite-user com o payload do formulario · useInviteUser propaga a mensagem real da edge (nao a generica do SDK) |
| `src/test/violation-acknowledge.test.tsx` | 4 | ViolationAcknowledgeDialog · registra a ciência chamando a edge acknowledge-violation · avisa o usuário quando a edge recusa o registro · não oferece confirmar quando a ciência já foi registrada |
| `src/test/whatsapp-saude-config.test.tsx` | 4 | saude do WhatsApp - tabela de configuracao · le whatsapp_config e nunca whatsapp_notification_settings · nao pede nenhuma coluna de segredo no select do navegador · identifica a instancia da Evolution quando nao ha numero da Meta |
| `desktop-agent/src/services/rendererAssets.test.ts` | 3 | html carregado pelo main no app empacotado · nenhum codigo do main sobe dois niveis para achar o renderer · todo html citado no main existe em renderer/ ou src/renderer/ |
| `e2e/forgot-password.spec.ts` | 3 | exibe o formulario de recuperacao de senha · barra o envio com email vazio · rejeita email com formato invalido |
| `e2e/layout.spec.ts` | 3 | cabe na largura: ${rota} em ${tamanho.nome} · cabe na largura: ${rota} em ${tamanho.nome} · mostra 8 linhas: ${rota} em notebook 1366x768 |
| `src/components/charts/__tests__/AreaChart.test.tsx` | 3 | BaseAreaChart · renders correctly with data · renders empty state when data is empty |
| `src/components/charts/__tests__/Heatmap.test.tsx` | 3 | BaseHeatmap · renders correctly with data · renders empty state when data is empty |
| `src/components/charts/__tests__/PieChart.test.tsx` | 3 | BasePieChart · renders correctly with data · renders empty state when data is empty |
| `src/components/charts/__tests__/RadarChart.test.tsx` | 3 | BaseRadarChart · renders correctly with data · renders empty state when data is empty |
| `src/components/charts/__tests__/ScatterChart.test.tsx` | 3 | BaseScatterChart · renders correctly with data · renders empty state when data is empty |
| `src/components/layout/__tests__/PageHeader.test.tsx` | 3 | PageHeader backFallback · leva ao fallback informado quando nao ha historico · usa /dashboard quando nao recebe fallback |
| `src/components/skeletons/__tests__/skeletons.test.tsx` | 3 | skeletons de carregamento · ChartSkeleton desenha blocos animados em vez de texto de carregamento · ListSkeleton cresce com o numero de linhas pedido |
| `src/components/ui/__tests__/SkipLinks.test.tsx` | 3 | SkipLinks · renderiza os alvos com os rotulos traduzidos · move o foco para o alvo e libera o tabindex ao sair |
| `src/components/ui/__tests__/state-stubs.test.tsx` | 3 | estados de erro e carregamento · ErrorFallback nao renderiza texto placeholder e traz acao de tentar de novo · LoadingOverlay usa a implementacao real com spinner e mensagem |
| `src/components/ui/__tests__/toast-a11y.test.tsx` | 3 | toast acessivel · anuncia erro de forma assertiva para leitores de tela · anuncia sucesso de forma educada |
| `src/hooks/__tests__/useExport.test.ts` | 3 | useExport · exporta CSV com BOM e nome de arquivo · nao carrega script de CDN externo (dado do cliente nao sai do app) |
| `src/pages/__tests__/AuditLog.test.tsx` | 3 | AuditLogPage · renders correctly after loading · shows empty state when no events |
| `src/pages/__tests__/Geofencing.test.tsx` | 3 | GeofencingPage · renders correctly · opens create dialog |
| `src/pages/__tests__/Reports.test.tsx` | 3 | ReportsPage · renders correctly · shows empty state when no reports |
| `src/test/auth-textos-verdadeiros.test.tsx` | 3 | E025 - cartao do login fala a verdade · nao promete criptografia ponta a ponta nem 24/7 · descreve o que o sistema faz de fato |
| `src/test/edge-function-dashboard-metricas.test.tsx` | 3 | EdgeFunctionDashboard · deriva a taxa de sucesso dos logs em vez do literal 99.9% · mostra tracos em vez de NaN quando nao ha nenhum log |
| `src/test/gamification-period.test.tsx` | 3 | useGamificationPage -- recorte por periodo · semana e mes somam points_history e reordenam o ranking · periodo Geral usa total_points acumulado e nao consulta points_history |
| `src/test/geofence-occupancy-map.test.tsx` | 3 | GeofenceOccupancyMap · plota quem esta dentro usando a ultima coordenada do evento · explica quando quem esta dentro nao tem coordenada registrada |
| `src/test/internet-access-rules-contract.test.tsx` | 3 | internet_access_rules - contrato com o banco · grava somente colunas que existem na tabela · le a tabela de regras e nao a tabela por colaborador |
| `src/test/language-switcher.test.tsx` | 3 | LanguageSwitcher · normaliza variante fora do mapa para o idioma suportado · lista os 6 idiomas e troca o idioma do i18n gravando a preferencia |
| `src/test/lightbox-screenshot.test.tsx` | 3 | ScreenshotDetailPage · abre a captura num lightbox com zoom · descreve a imagem para quem nao ve a foto |
| `src/test/monitoring-policies-contrato.test.ts` | 3 | E014 - politicas de monitoramento so com o que o agente respeita · o agente le exatamente screen_capture e keystroke_monitoring · captura desligada zera o intervalo e teclado desligado nao coleta |
| `src/test/report-runs-panel.test.tsx` | 3 | Painel de execucoes do gerador de relatorios · lista as execucoes da tabela reports com status e estatisticas · dispara o gerador cria registro em reports e invoca a edge generate-report |
| `src/test/roles-crud.test.tsx` | 3 | funcoes e permissoes - cadastro · cria uma funcao nova com nome e descricao · nao oferece excluir para funcao do sistema |
| `src/test/route-error-boundary.test.tsx` | 3 | RouteErrorBoundary · mostra o aviso e preserva o resto da tela · tentar novamente remove apenas as consultas inativas |
| `src/test/security-posture-card.test.tsx` | 3 | SecurityPostureCard · mostra a nota e o nivel calculados · lista os controles e aponta os pendentes |
| `src/test/security-provider-singleton.test.tsx` | 3 | SecurityProvider - instancia unica do useSecurity · desloga e avisa uma unica vez com aviso e badge consumindo o mesmo estado · expoe o mesmo estado (mesma referencia) para todos os consumidores |
| `src/test/sentiment-page-abas.test.tsx` | 3 | SentimentPage · a aba Evolução diária mostra a série, nao um painel vazio · o cartao de criticos sai em vermelho |
| `src/test/teams-rename.test.tsx` | 3 | TeamsPage - renomear equipe · o menu da equipe oferece Renomear e o submit chama useUpdateTeam com o novo nome · bloqueia o submit quando o nome ja existe em outra equipe |
| `src/test/violations-bulk-resolve.test.tsx` | 3 | useViolationsPage - resolução em lote · resolve todas as violações selecionadas em uma única chamada · descarta sem preencher resolved_at quando o status é dismissed |
| `e2e/not-found.spec.ts` | 2 | rota inexistente mostra a pagina 404 · 404 oferece caminho de volta para o dashboard |
| `src/lib/__tests__/sentry-envio.test.ts` | 2 | Sentry: envio real pelo SDK instalado · o que chega ao transporte não leva dado de pessoa nem gravação de tela |
| `src/test/avisos-use-toast-visiveis.test.tsx` | 2 | avisos da fila do useToast · aviso emitido pelo useToast aparece na tela |
| `src/test/header-help-center.test.tsx` | 2 | Header - central de ajuda alcancavel · o menu do usuario abre a central de ajuda em /help |
| `src/test/laudo-rotulos.test.ts` | 2 | rotulos do laudo · batem com os da tela |
| `src/test/sem-bitrix24.test.ts` | 2 | dependência de Bitrix24 · não há referência a Bitrix em src/, supabase/functions ou docs/ |
| `e2e/a11y.spec.ts` | 1 | acessibilidade: ${tela.nome} |

## L. Eventos de webhook tratados (contratos com sistemas externos)

| Evento | Arquivo |
|---|---|
| `totp` | `src/components/MFAEnroll.tsx` |
| `Feature` | `src/components/geofence/PolygonUpload.tsx` |
| `FeatureCollection` | `src/components/geofence/PolygonUpload.tsx` |
| `Polygon` | `src/components/geofence/PolygonUpload.tsx` |
| `polygon` | `src/hooks/useGeofencingPage.ts` |
| `delete` | `supabase/functions/sso-provision/index.ts` |

## M. Efeitos colaterais (e-mail, SMS, cobrança, fila — não são idempotentes por padrão)

| Chamada | Arquivo |
|---|---|
| `notifyRecording` | `desktop-agent/src/main.ts` |
| `notifyRecordingConsentPending` | `desktop-agent/src/main.ts` |
| `invoke(` | `desktop-agent/src/preload.ts` |
| `enqueue(` | `desktop-agent/src/services/fileTransferWatcher.ts` |
| `notifyState` | `desktop-agent/src/services/liveView.ts` |
| `notify` | `src/components/AlertSettingsPanel.tsx` |
| `notify_critical` | `src/components/AlertSettingsPanel.tsx` |
| `notify_high` | `src/components/AlertSettingsPanel.tsx` |
| `notify_low` | `src/components/AlertSettingsPanel.tsx` |
| `notify_medium` | `src/components/AlertSettingsPanel.tsx` |
| `invoke(` | `src/components/ScreenCapturesCard.tsx` |
| `invoke(` | `src/components/admin/SlackDlqCard.tsx` |
| `notify` | `src/components/admin/SlackFallbackHistoryCard.tsx` |
| `invoke(` | `src/components/admin/SlackFallbackSettingsCard.tsx` |
| `notify_critical` | `src/components/admin/SlackFallbackSettingsCard.tsx` |
| `notify_high` | `src/components/admin/SlackFallbackSettingsCard.tsx` |
| `notify_low` | `src/components/admin/SlackFallbackSettingsCard.tsx` |
| `notify_medium` | `src/components/admin/SlackFallbackSettingsCard.tsx` |
| `invoke(` | `src/components/admin/SlackIntegrationsCard.tsx` |
| `notify` | `src/components/admin/SlackIntegrationsCard.tsx` |
| `slack.com` | `src/components/admin/SlackIntegrationsCard.tsx` |
| `invoke(` | `src/components/admin/SlackWebhookMttrCard.tsx` |
| `invoke(` | `src/components/violations/ViolationAcknowledgeDialog.tsx` |
| `notify` | `src/config/edge-functions.ts` |
| `invoke(` | `src/hooks/useAIAnalysisPage.ts` |
| `invoke(` | `src/hooks/useAIInsights.ts` |
| `invoke(` | `src/hooks/useActivitySummary.ts` |
| `invoke(` | `src/hooks/useAlertSettings.ts` |
| `notify_critical` | `src/hooks/useAlertSettings.ts` |
| `notify_high` | `src/hooks/useAlertSettings.ts` |
| `notify_low` | `src/hooks/useAlertSettings.ts` |
| `notify_medium` | `src/hooks/useAlertSettings.ts` |
| `invoke(` | `src/hooks/useAnomalyDetection.ts` |
| `invoke(` | `src/hooks/useBehaviorPatterns.ts` |
| `invoke(` | `src/hooks/useCommandSearch.ts` |
| `invoke(` | `src/hooks/useDeleteSubjectData.ts` |
| `invoke(` | `src/hooks/useDeviceDetection.ts` |
| `notify` | `src/hooks/useDeviceDetection.ts` |
| `notifyError` | `src/hooks/useDeviceDetection.ts` |
| `invoke(` | `src/hooks/useEdrConsole.ts` |
| `invoke(` | `src/hooks/useGamificationPage.ts` |
| `invoke(` | `src/hooks/useMapboxToken.ts` |
| `invoke(` | `src/hooks/useMobileDevices.ts` |
| `invoke(` | `src/hooks/usePasswordResetRequests.ts` |
| `invoke(` | `src/hooks/usePolicyAckPendings.ts` |
| `invoke(` | `src/hooks/usePolicyAcknowledgments.ts` |
| `invoke(` | `src/hooks/useReportsPage.ts` |
| `invoke(` | `src/hooks/useScheduledReportsPage.ts` |
| `notify_critical` | `src/hooks/useSettings.ts` |
| `notify_high` | `src/hooks/useSettings.ts` |
| `notify_low` | `src/hooks/useSettings.ts` |
| `notify_medium` | `src/hooks/useSettings.ts` |
| `invoke(` | `src/hooks/useSsoProviders.ts` |
| `invoke(` | `src/hooks/useUsers.ts` |
| `invoke(` | `src/hooks/useViolationDisputes.ts` |
| `notify` | `src/hooks/useViolationDisputes.ts` |
| `notify_admin` | `src/hooks/useViolationRulesPage.ts` |
| `notify_employee` | `src/hooks/useViolationRulesPage.ts` |
| `invoke(` | `src/hooks/useWhatsAppIntegrationPage.ts` |
| `notify_admin` | `src/integrations/supabase/types.ts` |
| `notify_critical` | `src/integrations/supabase/types.ts` |
| `notify_employee` | `src/integrations/supabase/types.ts` |
| `notify_high` | `src/integrations/supabase/types.ts` |
| `notify_low` | `src/integrations/supabase/types.ts` |
| `notify_medium` | `src/integrations/supabase/types.ts` |
| `notify` | `src/lib/feature-flags/index.ts` |
| `invoke(` | `src/pages/CustomReportsPage.tsx` |
| `notify_critical` | `src/pages/NotificationSettingsPage.tsx` |
| `notify_high` | `src/pages/NotificationSettingsPage.tsx` |
| `notify_low` | `src/pages/NotificationSettingsPage.tsx` |
| `notify_medium` | `src/pages/NotificationSettingsPage.tsx` |
| `invoke(` | `src/pages/admin/DisputeEscalationAuditPage.tsx` |
| `notify` | `src/pages/admin/IntegrationsHealthPage.tsx` |
| `notifying` | `src/pages/admin/MobileMonitoringPage.tsx` |
| `sendPush` | `src/pages/admin/MobileMonitoringPage.tsx` |
| `notify` | `src/pages/admin/ViolationRulesPage.tsx` |
| `notify_admin` | `src/pages/admin/ViolationRulesPage.tsx` |
| `notify_employee` | `src/pages/admin/ViolationRulesPage.tsx` |
| `invoke(` | `src/pages/admin/ueba/UEBADashboardPage.tsx` |
| `invoke(` | `src/services/geofenceService.ts` |
| `invoke(` | `src/services/webhookService.ts` |
| `sendNotification` | `src/types/import.ts` |
| `notify` | `src/types/rule.types.ts` |
| `notify` | `supabase/functions/_shared/auth_test.ts` |
| `invoke(` | `supabase/functions/_shared/dlpAlert.ts` |
| `notify_managers` | `supabase/functions/_shared/dlpAlert.ts` |
| `notify_managers` | `supabase/functions/_shared/dlpAlert_test.ts` |
| `notify` | `supabase/functions/_shared/env.ts` |
| `notify_channels` | `supabase/functions/_shared/schemas.ts` |
| `sendPush` | `supabase/functions/_shared/schemas.ts` |
| `sendWhatsAppSchema` | `supabase/functions/_shared/schemas.ts` |
| `notify_channels` | `supabase/functions/_shared/validation.ts` |
| `sendPush` | `supabase/functions/_shared/validation.ts` |
| `sendWhatsAppSchema` | `supabase/functions/_shared/validation.ts` |
| `notify_channels` | `supabase/functions/_shared/validation_test.ts` |
| `sendWhatsAppSchema` | `supabase/functions/_shared/validation_test.ts` |
| `invoke(` | `supabase/functions/check-geofence/index.ts` |
| `invoke(` | `supabase/functions/dlp-incident-report/index.ts` |
| `fcm.` | `supabase/functions/escalate-dispute-sla/index.ts` |
| `notify` | `supabase/functions/escalate-dispute-sla/index.ts` |
| `invoke(` | `supabase/functions/ingest-file-transfer/index.ts` |
| `fcm.` | `supabase/functions/notify-dispute-decision/index.ts` |
| `notify` | `supabase/functions/notify-dispute-decision/index.ts` |
| `notify` | `supabase/functions/notify-new-device/index.ts` |
| `invoke(` | `supabase/functions/ocr-screenshot/index.ts` |
| `invoke(` | `supabase/functions/process-violation-alert/index.ts` |
| `notify` | `supabase/functions/process-violation-alert/index.ts` |
| `notifyError` | `supabase/functions/process-violation-alert/index.ts` |
| `notify_managers` | `supabase/functions/process-violation-alert/index.ts` |
| `notify_critical` | `supabase/functions/process-violation-alert/violationRules.ts` |
| `notify_high` | `supabase/functions/process-violation-alert/violationRules.ts` |
| `notify_low` | `supabase/functions/process-violation-alert/violationRules.ts` |
| `notify_medium` | `supabase/functions/process-violation-alert/violationRules.ts` |
| `notify_critical` | `supabase/functions/process-violation-alert/violationRules_test.ts` |
| `notify_high` | `supabase/functions/process-violation-alert/violationRules_test.ts` |
| `notify_low` | `supabase/functions/process-violation-alert/violationRules_test.ts` |
| `notify_medium` | `supabase/functions/process-violation-alert/violationRules_test.ts` |
| `invoke(` | `supabase/functions/ri[REDACTED]/index.ts` |
| `notify_managers` | `supabase/functions/ri[REDACTED]/riskRules.ts` |
| `notify_managers` | `supabase/functions/ri[REDACTED]/riskRules_test.ts` |
| `fcm.` | `supabase/functions/send-push-notification/index.ts` |
| `invoke(` | `supabase/functions/send-scheduled-report/index.ts` |
| `notifyError` | `supabase/functions/send-scheduled-report/index.ts` |
| `slack.com` | `supabase/functions/send-slack-notification/slackRules.ts` |
| `slack.com` | `supabase/functions/send-slack-notification/slackRules_test.ts` |
| `slack.com` | `supabase/functions/send-webhook/behavior_test.ts` |
| `slack.com` | `supabase/functions/send-webhook/webhookRules_test.ts` |
| `slack.com` | `supabase/functions/slack-dlq-bulk-replay/behavior_test.ts` |
| `notify` | `supabase/functions/slack-mttr-monitor/index.ts` |
| `notifyRes` | `supabase/functions/slack-mttr-monitor/index.ts` |
| `notify_status` | `supabase/functions/slack-mttr-monitor/index.ts` |
| `notify` | `supabase/functions/slack-mttr-monitor/mttrRules.ts` |
| `notify` | `supabase/functions/slack-notify/index.ts` |
| `notify_critical` | `supabase/functions/slack-notify/index.ts` |
| `notify_high` | `supabase/functions/slack-notify/index.ts` |
| `notify_low` | `supabase/functions/slack-notify/index.ts` |
| `notify_medium` | `supabase/functions/slack-notify/index.ts` |
| `notify` | `supabase/functions/slack-notify/slackRules.ts` |
| `notify` | `supabase/functions/slack-weekly-digest/digestRules.ts` |
| `notify` | `supabase/functions/slack-weekly-digest/index.ts` |
| `notify_admin` | `supabase/migrations/20251217231614_f25792d2-2bd5-45e0-acb1-f1378cb11556.sql` |
| `notify_employee` | `supabase/migrations/20251217231614_f25792d2-2bd5-45e0-acb1-f1378cb11556.sql` |
| `notify_critical` | `supabase/migrations/20251218181011_cb0774eb-dc82-4592-b023-eed1681f9360.sql` |
| `notify_high` | `supabase/migrations/20251218181011_cb0774eb-dc82-4592-b023-eed1681f9360.sql` |
| `notify_low` | `supabase/migrations/20251218181011_cb0774eb-dc82-4592-b023-eed1681f9360.sql` |
| `notify_medium` | `supabase/migrations/20251218181011_cb0774eb-dc82-4592-b023-eed1681f9360.sql` |
| `notify_critical` | `supabase/migrations/20251219152952_3b94a55b-9574-438e-9036-5d69b26dc555.sql` |
| `notify_high` | `supabase/migrations/20251219152952_3b94a55b-9574-438e-9036-5d69b26dc555.sql` |
| `notify_low` | `supabase/migrations/20251219152952_3b94a55b-9574-438e-9036-5d69b26dc555.sql` |
| `notify_medium` | `supabase/migrations/20251219152952_3b94a55b-9574-438e-9036-5d69b26dc555.sql` |
| `notify` | `supabase/migrations/20261126223000_slack_integrations_escopo_empresa.sql` |
| `notify` | `supabase/migrations/20261202090000_alert_settings_por_empresa.sql` |

## N. Regras citadas em comentários do código

| Comentário | Arquivo |
|---|---|
| no-undef é ruído em TypeScript: o compilador já cobre isso, e a regra | `eslint.config.js` |
| A regra olha o conteúdo das strings, não o nome do arquivo. | `eslint.config.js` |
| no maximo um trecho; a retencao do servidor e de 7 dias | `desktop-agent/src/config.ts` |
| Data sender (must be first - other services depend on it) | `desktop-agent/src/main.ts` |
| (`aceite_captura_vigente` via agent-collector). A regra e a mesma do | `desktop-agent/src/services/consentGate.ts` |
| - O veredito final é SEMPRE do servidor. O agente apenas reporta o fato; | `desktop-agent/src/services/fileTransferWatcher.ts` |
| - Hash SHA-256 é calculado somente até MAX_HASH_BYTES para não travar o | `desktop-agent/src/services/fileTransferWatcher.ts` |
| * Arquivos maiores que isto têm apenas o prefixo hasheado. */ | `desktop-agent/src/services/fileTransferWatcher.ts` |
| * Tamanho máximo do lote enviado por requisição. */ | `desktop-agent/src/services/fileTransferWatcher.ts` |
| * Limite defensivo da fila local para não consumir memória sem limite. */ | `desktop-agent/src/services/fileTransferWatcher.ts` |
| 4xx de validação é permanente: descartar evita fila envenenada. | `desktop-agent/src/services/fileTransferWatcher.ts` |
| O agente nao pode desistir: sem handshake nao existe convite, entao tenta de novo. | `desktop-agent/src/services/liveView.ts` |
| * Captura de tela depende de permissao de midia na janela de sinal — e so nela. */ | `desktop-agent/src/services/liveView.ts` |
| * Metricas sao apenas escalares: o backend recusa objeto aninhado e o canal nao deve crescer. */ | `desktop-agent/src/services/liveViewProtocol.ts` |
| * Regra de honestidade igual ao resto do pipeline: falha aqui NAO derruba a | `desktop-agent/src/services/ocrCloud.ts` |
| nao pode segurar o pipeline de screenshot para sempre. | `desktop-agent/src/services/ocrCloud.ts` |
| * Regra de honestidade, igual a `screenRedaction`: quando nao da para ler | `desktop-agent/src/services/ocrService.ts` |
| * Reconhece o buffer. Deve lancar em falha; quem chama trata. */ | `desktop-agent/src/services/ocrService.ts` |
| * Instrucoes de onboarding por permissao (US-MAC-02). | `desktop-agent/src/services/onboarding.ts` |
| * Nome da permissao como aparece no painel do macOS. */ | `desktop-agent/src/services/onboarding.ts` |
| * URL do painel de Ajustes que o botao "Abrir Ajustes" deve abrir. */ | `desktop-agent/src/services/onboarding.ts` |
| * Texto unico para o log quando ainda falta permissao. */ | `desktop-agent/src/services/onboarding.ts` |
| * Windows e Linux nao pedem permissao para capturar tela: o agente so precisa | `desktop-agent/src/services/permissions.ts` |
| `interactive: true` como padrao; `false` exige permissao previa do usuario. | `desktop-agent/src/services/portalScreenshot.ts` |
| * Regra de negocio (LGPD art. 7, I / art. 8): a gravacao so pode comecar | `desktop-agent/src/services/recordingConsent.ts` |
| inicio: a sessao nao pode nascer expirada. | `desktop-agent/src/services/screenRecorder.ts` |
| 4xx de validacao nao se resolve com retry; so reagenda erros transitorios | `desktop-agent/src/services/screenRecorder.ts` |
| overlay window; user must acknowledge to close. | `desktop-agent/src/services/violationNotifier.ts` |
| fatias cujo inicio e uma palavra e cujo fim e o limite de uma palavra. Cobre | `desktop-agent/src/services/dlp/fingerprintMatcher.ts` |
| * Regra de honestidade: quando nao da para identificar nada, devolve lista | `desktop-agent/src/services/privacy/screenRedaction.ts` |
| * Regra que este arquivo segue: **nada de cache para requisicao autenticada.** | `public/sw-enhanced.js` |
| Serial para não estourar rate limit da API de auth | `src/components/MFASettings.tsx` |
| A RPC responde apenas pelo proprio usuario (security definer). Ler a tabela | `src/components/PolicyGate.tsx` |
| chamada impura (regra react-hooks/purity). | `src/components/ScreenCapturesCard.tsx` |
| * Número que pode ser animado, ou null quando o valor deve aparecer como veio. | `src/components/StatCard.tsx` |
| * Etiqueta curta no canto do rotulo (ex.: prazo do pedido). */ | `src/components/StatCard.tsx` |
| * Prazo vencido sem conclusao: o caso esta atrasado. */ | `src/components/admin/ForensicCasesTab.tsx` |
| prazo e conclusão. A timeline diz o que aconteceu; o caso diz quem respondeu, | `src/components/admin/ForensicCasesTab.tsx` |
| `useId` nao pode ficar depois do return condicional, entao o id do | `src/components/charts/Sparkline.tsx` |
| prazo. Aqui o proprio titular abre o pedido e acompanha. | `src/components/compliance/MyDsarRequestsCard.tsx` |
| Deterministic, rule-based insights generated from current KPIs. | `src/components/dashboard/AIInsights.tsx` |
| titular (LGPD art. 18) com prazo legal correndo. Antes o widget so existia | `src/components/dashboard/DashboardOperationalWidgets.tsx` |
| * Por que existe: os dois subsistemas gravavam e exibiam apenas em | `src/components/dashboard/SecurityPostureCard.tsx` |
| ocupacao vai desenhar depois — antes o formulario exibia apenas JSON. | `src/components/geofence/PolygonPreview.tsx` |
| Basic coordinate validation | `src/components/geofence/PolygonUpload.tsx` |
| Closure validation | `src/components/geofence/PolygonUpload.tsx` |
| O Sentinela mantém apenas o histórico (somente leitura). | `src/components/ponto/PontoNoDp.tsx` |
| * Offset (em segundos desde o início) para o qual o player deve saltar. */ | `src/components/recordings/RecordingPlayer.tsx` |
| Permission Request Button */} | `src/components/security/NotificationSettings.tsx` |
| guarda o que foi digitado. internalValue apenas espelha para o | `src/components/ui/input.tsx` |
| * Regra da casa: nenhuma tela mostra o código do banco. Quando o valor não | `src/constants/labels.ts` |
| * Regra do padrao: acentuado e so a primeira letra maiuscula. | `src/constants/route-names.ts` |
| * Exige uma permissao da matriz granular (role_permissions -> permissions). | `src/guards/index.tsx` |
| /admin/roles, que e o que o negocio realmente controla. | `src/guards/index.tsx` |
| * O RLS de `settings_audit_log` libera SELECT apenas para admin (policy | `src/hooks/useActivityHeatmap.ts` |
| Persist rate limit state in localStorage to survive page refreshes | `src/hooks/useAuthPage.ts` |
| * Regra desta tela: **cada item diz de onde veio**. Antes, 4 dos 10 itens eram | `src/hooks/useCompliance.ts` |
| erro de permissao, e o item aparece como nao verificavel em vez de conforme. | `src/hooks/useCompliance.ts` |
| 6 — trilha de auditoria de negocio | `src/hooks/useCompliance.ts` |
| A cadeia existe no banco desde a migration 20261202050000; esta regra e o | `src/hooks/useCompliance.ts` |
| * Regra de honestidade (a mesma de `useCompliance`): controle automatico que nao | `src/hooks/useComplianceFrameworks.ts` |
| "Sem departamento" tem de usar a MESMA regra do donut | `src/hooks/useDashboard.ts` |
| A mensagem util vem no corpo da resposta (ex.: "Apenas admin pode excluir | `src/hooks/useDeleteSubjectData.ts` |
| registrado. O conteudo do documento nao sai do navegador -- apenas os hashes | `src/hooks/useDlpFingerprintsPage.ts` |
| sem fila, sem prazo, sem responsavel e sem prova de atendimento. Numa | `src/hooks/useDsarRequests.ts` |
| * Status em que o prazo legal ainda corre. */ | `src/hooks/useDsarRequests.ts` |
| * Dias restantes do prazo legal. Negativo = vencido. | `src/hooks/useDsarRequests.ts` |
| tem esse pedido na fila, e reabrir reiniciaria o prazo legal. | `src/hooks/useDsarRequests.ts` |
| mesmo endereco nao pode ser apagado ao gravar outro. | `src/hooks/useDsarRequests.ts` |
| "open" junta os dois status em que o prazo corre: e a fila de trabalho. | `src/hooks/useDsarRequests.ts` |
| `ingest-file-transfer`; o front apenas lê e reclassifica. | `src/hooks/useFileTransfers.ts` |
| a tela não pode forjar nem apagar histórico. | `src/hooks/useForensicCases.ts` |
| * Filtros da lista. `atrasados` usa o prazo vencido, não a data de criação. */ | `src/hooks/useForensicCases.ts` |
| `last_activity`). A RLS de cada tabela continua valendo: fonte sem permissao | `src/hooks/useForensicTimeline.ts` |
| Allowlist ligada sem nenhuma entrada 'allow' nao protege nada: a regra | `src/hooks/useGeoBlocking.ts` |
| , permission:permissions(*)") | `src/hooks/useGranularPermissions.ts` |
| Toggle permission for role | `src/hooks/useGranularPermissions.ts` |
| Check if current user has permission | `src/hooks/useGranularPermissions.ts` |
| linha da empresa e a global (20261202090000), e a lista deve mostrar | `src/hooks/useIntegrations.ts` |
| * Validade da RESPOSTA: quando o cliente deve pedir outro token. */ | `src/hooks/useMapboxToken.ts` |
| O token publico do Mapbox nao expira; pedir outro a cada navegacao so | `src/hooks/useMapboxToken.ts` |
| gastaria rate limit da edge. | `src/hooks/useMapboxToken.ts` |
| Isencao e opcional: tabela ausente nao pode derrubar o relatorio inteiro. | `src/hooks/usePolicyAckPendings.ts` |
| * `true` quando o banco de limite falhou e a chamada passou sem controle. */ | `src/hooks/useRateLimit.ts` |
| * Consome uma unidade do balde. Fail-open: se o banco de limite não responder, | `src/hooks/useRateLimit.ts` |
| limite da empresa e do limite global, sem importar o plano. | `src/hooks/useRateLimitDashboardPage.ts` |
| rate_limit_logs e somente service_role por RLS, entao a leitura passa pela | `src/hooks/useRateLimitDashboardPage.ts` |
| edge rate-limit-logs, que exige usuario admin (ou a propria service_role). | `src/hooks/useRateLimitDashboardPage.ts` |
| O teto efetivo tem tres niveis configuraveis: override da empresa, limite da | `src/hooks/useRateLimitDashboardPage.ts` |
| empresa e limite global. Sem a lista de empresas o formulario so conseguia | `src/hooks/useRateLimitDashboardPage.ts` |
| company_id nulo = limite global, igual ao default da tabela. | `src/hooks/useRateLimitDashboardPage.ts` |
| limite configurado" quando a consulta tinha falhado. | `src/hooks/useRateLimitDashboardPage.ts` |
| Reauth required every 5 minutes for sensitive actions | `src/hooks/useReauthentication.ts` |
| - RLS por company_id no banco; aqui apenas consultamos. | `src/hooks/useRecordingSessions.ts` |
| `20261221120000_limpezas_automaticas_fora_da_agenda.sql` (regra: guardar para | `src/hooks/useRetentionPoliciesPage.ts` |
| sempre; no maximo soft delete). A tela continua lendo e gravando os prazos que | `src/hooks/useRetentionPoliciesPage.ts` |
| * Regra de precedencia (identica a das edges): politica ativa da empresa vence a | `src/hooks/useRetentionPoliciesPage.ts` |
| Com o expurgo pausado, nenhum job aplica o prazo: a tela nao pode nomear | `src/hooks/useRetentionPoliciesPage.ts` |
| Request notification permission | `src/hooks/useSecurityNotifications.ts` |
| A janela e varrida POR PAGINAS. Antes era um `.limit(500)` unico, e o | `src/hooks/useSecurityPosture.ts` |
| Antes isto era UMA consulta com `.limit(1000)` e `total: rows.length`: | `src/hooks/useSecurityPosture.ts` |
| O status já foi gravado; falha de histórico não pode desfazer a operação. | `src/hooks/useSecurityViolations.ts` |
| na tela). A tabela public.sensitive_keywords tem apenas keyword/is_active; | `src/hooks/useSensitiveKeywordsPage.ts` |
| a leitura e liberada para autenticados e a escrita somente para admin por | `src/hooks/useSensitiveKeywordsPage.ts` |
| Antes: `.select('*').limit(1)` sem filtro nenhum — devolvia uma linha | `src/hooks/useSettings.ts` |
| O tabindex sintetico nao pode sobreviver ao foco: sem isto o alvo | `src/hooks/useSkipLinks.ts` |
| * Regra de segurança: o token SCIM é devolvido pelo RPC `create_scim_token` uma | `src/hooks/useSsoProviders.ts` |
| * A collection e funcao determinista da empresa (mesma regra da edge em | `src/hooks/useThreatIntel.ts` |
| `taxiiRules.ts`). Duplicado aqui porque a edge roda no Deno e nao pode | `src/hooks/useThreatIntel.ts` |
| A mensagem util vem no corpo da resposta (ex.: "Apenas admin pode | `src/hooks/useUsers.ts` |
| * Centralized Zod validation schemas for all major forms. | `src/lib/schemas.ts` |
| INTERNET ACCESS RULE | `src/lib/schemas.ts` |
| (organização `promobrindes`, dados na Europa). Regra da casa: nenhuma | `src/lib/sentryPrivacidade.ts` |
| * Limite conhecido: a máscara reconhece FORMATO (e-mail, CPF, telefone, token, | `src/lib/sentryPrivacidade.ts` |
| não é reconhecido — por isso mensagem de erro não deve carregar nome. | `src/lib/sentryPrivacidade.ts` |
| sistemas e não tem limite de taxa por projeto (isso é do plano Business). | `src/lib/sentryPrivacidade.ts` |
| * - O MESMO erro sai no máximo `tetoRepeticao` vezes enquanto a aba estiver | `src/lib/sentryPrivacidade.ts` |
| - Erros DIFERENTES saem no máximo `tetoTotal` vezes por janela; a janela zera | `src/lib/sentryPrivacidade.ts` |
| * Limite de assinaturas lembradas; acima disso a aba para de enviar. */ | `src/lib/sentryPrivacidade.ts` |
| * Defaults das flags historicas. Sao apenas o valor inicial enquanto o banco nao | `src/lib/feature-flags/index.ts` |
| regra do painel) as indexa. Com camelCase o lookup nunca casava e toda flag | `src/lib/feature-flags/index.ts` |
| * O painel grava o nome normalizado; sem a mesma regra aqui, uma flag chamada | `src/lib/feature-flags/index.ts` |
| (enroll → verify → unenroll) com timers, rate-limit e falhas. | `src/lib/mfa/mfaSimulator.ts` |
| * Deterministic OTP the caller must submit to succeed. */ | `src/lib/mfa/mfaSimulator.ts` |
| ') \|\| perms.includes(permission); | `src/lib/permissions/index.ts` |
| * Primeiras letras do nome (maximo 2), para avatar. | `src/lib/utils/string.ts` |
| Validation utilities | `src/lib/utils/validation.ts` |
| * Senha forte: minimo 8 caracteres com maiuscula, minuscula e digito. | `src/lib/utils/validation.ts` |
| O erro NAO pode ser descartado: `data: null` com `error` preenchido | `src/pages/AuditLogPage.tsx` |
| (falta de permissao na RLS, por exemplo) fazia a tela dizer "Nenhum | `src/pages/AuditLogPage.tsx` |
| nao pode ver os eventos" sao coisas diferentes, e confundir as duas e | `src/pages/AuditLogPage.tsx` |
| Somente tabelas com policy de SELECT para `authenticated` nas migrations. | `src/pages/CustomMetricsPage.tsx` |
| permissao — por isso o widget so existe para admin. | `src/pages/DashboardPage.tsx` |
| em monitoring_settings, visível apenas para administradores. | `src/pages/MonitoringPoliciesPage.tsx` |
| Antes: `.select("*").limit(1)` sem filtro nenhum — devolvia uma linha | `src/pages/NotificationSettingsPage.tsx` |
| `companies.id` e `companies.name` sao NOT NULL, entao o tipo nao pode ser opcional. | `src/pages/OrgChartPage.tsx` |
| rota; edicao apenas para admin (as policies de roles/role_permissions no | `src/pages/RolesPage.tsx` |
| O campo prometia "Buscar por aplicação" e o valor era lido apenas no | `src/pages/ScreenshotsPage.tsx` |
| * Vermelho no prazo vencido: e o unico estado com consequencia legal. */ | `src/pages/admin/DsarRequestsPage.tsx` |
| * Ordenada por prazo, nao por data de criacao: o que importa aqui e o que vence | `src/pages/admin/DsarRequestsPage.tsx` |
| A evidencia e o que fecha o prazo legal: sem ela o pedido fica sem prova. | `src/pages/admin/DsarRequestsPage.tsx` |
| Valor do Select para o limite global: o Radix nao aceita string vazia. | `src/pages/admin/RateLimitDashboardPage.tsx` |
| A unicidade e por (endpoint, empresa): o limite global e o da empresa A convivem. | `src/pages/admin/RateLimitDashboardPage.tsx` |
| O tom vem do metadado estruturado (reação, tom declarado, prazo, bloqueio). | `src/pages/admin/SentimentPage.tsx` |
| Recomputar em nova serialização deve gerar mesmo hash (JSON estável no mesmo objeto). | `src/pages/dev/VerifyReportSimulatorPage.tsx` |
| Simular validação como o portal /verify-report faria: | `src/pages/dev/VerifyReportSimulatorPage.tsx` |
| `order('role').limit(1)` mantem 1 linha quando o usuario acumula mais de | `src/providers/AuthProvider.tsx` |
| para sempre. Aqui ele e limpo apenas quando o fluxo termina de fato. | `src/providers/AuthProvider.tsx` |
| Audit nao tem permissao propria no seed; exige admin como as demais telas de auditoria. */} | `src/routes/AppRoutes.tsx` |
| dlp_fingerprints guarda apenas hashes SHA-256 dos chunks, escrita | `src/routes/AppRoutes.tsx` |
| Permission Types | `src/types/auth.types.ts` |
| from './permission'; | `src/types/index.ts` |
| from './validation.types'; | `src/types/index.ts` |
| auth.types.ts — skip Permission, PermissionAction, PermissionCondition, Role, SessionFilters, UserSession (conflict with permission.ts, role.ts, session.ts) | `src/types/index.ts` |
| rule.types.ts — skip RuleSchedule | `src/types/index.ts` |
| Permission types for Sentinela v17 | `src/types/permission.ts` |
| * A regra de "online" e a MESMA da edge que autoriza | `src/utils/agenteAoVivo.ts` |
| `Error`. Sem este ramo, uma falha de permissao na RLS virava | `src/utils/error.ts` |
| * Shared Zod validation schemas for frontend and backend. | `src/validators/schemas.ts` |
| Single source of truth for data validation. | `src/validators/schemas.ts` |
| APPLICATION RULE | `src/validators/schemas.ts` |
| * `login` grava `actual_start` apenas na PRIMEIRA vez do dia: o agente reinicia | `supabase/functions/_shared/agentEvents.ts` |
| renovacao - 12 meses ou mais de casa (10). Cada sinal entra no maximo uma | `supabase/functions/_shared/attrition.ts` |
| * A service_role nao pode ser reconhecida so por comparacao com | `supabase/functions/_shared/auth.ts` |
| proposito: nada menos que a credencial de servidor deve alcancar funcoes | `supabase/functions/_shared/auth.ts` |
| publicavel embutida no bundle do front nao pode servir de credencial. | `supabase/functions/_shared/auth.ts` |
| * A regra que este arquivo impoe: **uma funcao unica gera as duas pontas**. | `supabase/functions/_shared/behavioralFeatures.ts` |
| * Features que sao RAZAO em [0,1]. Desvio zero nelas nao pode virar 1: com | `supabase/functions/_shared/behavioralFeatures.ts` |
| "Sem dado" nao pode ser 0: com 0, work_hours_start/end significam "jornada | `supabase/functions/_shared/behavioralFeatures_test.ts` |
| notificacao nao pode derrubar a ingestao do incidente, que ja esta gravado. | `supabase/functions/_shared/dlpAlert.ts` |
| // Regra que atravessa o arquivo: NUNCA expor o nome do colaborador. Deteccao | `supabase/functions/_shared/edr.ts` |
| navegador recebe o conteudo pronto e apenas desenha o PDF. Assinatura | `supabase/functions/_shared/forensicReport.ts` |
| Sem variacao nao existe referencia: o valor nao pode virar anomalia. | `supabase/functions/_shared/halfSpaceTrees_test.ts` |
| Modelo nao treinado nao pode acusar ninguem. | `supabase/functions/_shared/halfSpaceTrees_test.ts` |
| updateNode/scoreNode caem em 0.5 quando o indice nao existe: nao pode lancar. | `supabase/functions/_shared/halfSpaceTrees_test.ts` |
| vetor tem que ser identicos (o resultado nao pode oscilar entre chamadas). | `supabase/functions/_shared/halfSpaceTrees_test.ts` |
| nao pode continuar com score alto indefinidamente. | `supabase/functions/_shared/halfSpaceTrees_test.ts` |
| * Falha aberta (devolve `false`) em erro de RPC, igual ao rate limit em | `supabase/functions/_shared/ipGuard.ts` |
| `rateLimiting.ts`: indisponibilidade do banco nao pode derrubar a coleta | `supabase/functions/_shared/ipGuard.ts` |
| A distincao importa: erro de FK ou de permissao TEM de continuar sendo falha, | `supabase/functions/_shared/lgpdPurge_test.ts` |
| faria a maquina do colaborador abrir a tela para quem nao tem permissao. | `supabase/functions/_shared/liveViewSessions.ts` |
| do isolate — o limite efetivo era `N x (numero de isolates vivos)`, nao `N`. | `supabase/functions/_shared/rateLimitTiered.ts` |
| * Regra de falha: se o banco de limite nao responder, **libera** (fail-open) e | `supabase/functions/_shared/rateLimitTiered.ts` |
| * `true` quando o banco de limite falhou e o request passou sem controle. */ | `supabase/functions/_shared/rateLimitTiered.ts` |
| * Isencao de rate limit por IP (`whitelisted_ips.bypass_rate_limit`). | `supabase/functions/_shared/rateLimitTiered.ts` |
| "isento de rate limit" na tela nao tinha efeito nenhum. | `supabase/functions/_shared/rateLimitTiered.ts` |
| o lado permissivo significaria liberar o limite para qualquer um durante a | `supabase/functions/_shared/rateLimitTiered.ts` |
| Sem await de proposito: registrar nao pode atrasar a resposta 429. | `supabase/functions/_shared/rateLimitTiered.ts` |
| Plano fora do CHECK caia em 'free' no banco; a mesma regra vale aqui, senao | `supabase/functions/_shared/rateLimitTiered_test.ts` |
| Fail-open testado: se o RPC de limite falha, o collector continua. O custo | `supabase/functions/_shared/rateLimitTiered_test.ts` |
| O admin marcava "isento de rate limit" na tela e nada acontecia: a edge nunca | `supabase/functions/_shared/rateLimitTiered_test.ts` |
| RATE LIMIT RESPONSE HELPERS | `supabase/functions/_shared/rateLimiting.ts` |
| Esgotar A nao pode bloquear B. | `supabase/functions/_shared/rateLimiting_test.ts` |
| Mesmo usuario em endpoints diferentes nao pode dividir o mesmo balde. | `supabase/functions/_shared/rateLimiting_test.ts` |
| status dele. A regra abaixo espelha a policy da tabela: admin gerencia todos, | `supabase/functions/_shared/reportAccess.ts` |
| * A verificacao passa a ser feita por uma edge publica que responde APENAS o | `supabase/functions/_shared/reportVerification.ts` |
| Nenhuma delas abre permissao, entao um erro de severidade causa atrito, | `supabase/functions/_shared/responsePlaybook.ts` |
| * Isencao vale se nao tem prazo ou se o prazo ainda nao passou. */ | `supabase/functions/_shared/responsePlaybook.ts` |
| `file_transfers`), mas apenas dois tinham efeito em producao — | `supabase/functions/_shared/retention.ts` |
| `security_violations` cresciam sem limite e a politica cadastrada pelo admin | `supabase/functions/_shared/retention.ts` |
| apagar nao pode depender de um teste de integracao que ninguem roda. | `supabase/functions/_shared/retention.ts` |
| RATE LIMIT ALERT SCHEMAS | `supabase/functions/_shared/schemas.ts` |
| metadado: reacao, tom declarado pelo proprio usuario, prazo estourado, | `supabase/functions/_shared/sentiment.ts` |
| * Regra de honestidade: sinal ausente NAO vira `neutro`. Devolvemos `null`. | `supabase/functions/_shared/sentiment.ts` |
| * Prazo estourado no item vinculado (issue/comment). */ | `supabase/functions/_shared/sentiment.ts` |
| dominar a media (um evento com 5 reacoes negativas nao deve zerar o mes). | `supabase/functions/_shared/sentiment.ts` |
| 4 eventos no periodo, so 2 tem sinal: cobertura 0.5 -> confiavel no limite. | `supabase/functions/_shared/sentiment_test.ts` |
| * Limite do Slack para o texto de um `header` block. */ | `supabase/functions/_shared/slackReplay.ts` |
| * Limite do Slack para `plain_text` de um botao. */ | `supabase/functions/_shared/slackReplay.ts` |
| * Limite do Slack para um elemento `mrkdwn`. */ | `supabase/functions/_shared/slackReplay.ts` |
| * Limite do Slack para `text` de topo (usado na notificacao do push). */ | `supabase/functions/_shared/slackReplay.ts` |
| * Quantos campos viram `section.fields` (limite do Slack e 10). */ | `supabase/functions/_shared/slackReplay.ts` |
| * Corta respeitando o limite do Slack, com reticencias quando houver corte. */ | `supabase/functions/_shared/slackReplay.ts` |
| o texto passar do limite do tipo de bloco — e ai a notificacao nunca chega. | `supabase/functions/_shared/slackReplay.ts` |
| * Regra de privacidade que vale para todo o arquivo: **nada de dado pessoal | `supabase/functions/_shared/stix.ts` |
| caminho correto (`Use internalErrorResponse(err, req) de _shared/validation.ts | `supabase/functions/_shared/validation.ts` |
| permissao). Isso vazava. | `supabase/functions/_shared/validation.ts` |
| RATE LIMIT ALERT SCHEMAS | `supabase/functions/_shared/validation.ts` |
| VALIDATION HELPER | `supabase/functions/_shared/validation.ts` |
| LID tem 14+ digitos: nao pode virar numero de celular. | `supabase/functions/_shared/whatsapp-evolution_test.ts` |
| Um envelope com key vazia nao pode mascarar o id que vem depois. | `supabase/functions/_shared/whatsapp-evolution_test.ts` |
| provider, entao falha de log nao pode virar erro de envio para quem chamou. | `supabase/functions/_shared/whatsappLog.ts` |
| ciencia, entao ela nao pode ser reescrita. | `supabase/functions/acknowledge-violation/ackRules.ts` |
| // Prova o efeito do handler offline: supabase-js, zod, serve, auth, rate limit e | `supabase/functions/admin-invite-user/behavior_test.ts` |
| a regra de IP sao trocados por stubs via import map, sem rede e sem credencial. | `supabase/functions/admin-invite-user/behavior_test.ts` |
| // A cota real vale entre os casos (o stub de rate limit nao alcanca o import do | `supabase/functions/admin-invite-user/behavior_test.ts` |
| handler), por isso a execucao eleva o limite via INVITE_RATE_LIMIT. | `supabase/functions/admin-invite-user/behavior_test.ts` |
| `deno test` sem --allow-env (a varredura de unitarios) nao pode explodir aqui. | `supabase/functions/admin-invite-user/behavior_test.ts` |
| sem permissao de ambiente: segue com o limite padrao | `supabase/functions/admin-invite-user/behavior_test.ts` |
| cliente controla, e todo mundo atras do mesmo NAT dividia o limite. | `supabase/functions/admin-invite-user/index.ts` |
| cliente manda; trocando o header o convite furava o limite. Pior: na mesma | `supabase/functions/admin-invite-user/inviteRules.ts` |
| * Limite efetivo: o padrao pode ser ajustado por `INVITE_RATE_LIMIT` sem novo | `supabase/functions/admin-invite-user/inviteRules.ts` |
| * Nome de exibicao: colapsa espacos e corta no limite da coluna. */ | `supabase/functions/admin-invite-user/inviteRules.ts` |
| antes de qualquer regra generica de e-mail. | `supabase/functions/admin-invite-user/inviteRules_test.ts` |
| Subconjunto de `_shared/rateLimiting.ts`. O comportamento da cota (limite, | `supabase/functions/admin-invite-user/test_stubs/rate_limiting.ts` |
| Stub minimo de zod@v3.22.4: cobre o subconjunto usado por mobile-collector e | `supabase/functions/admin-invite-user/test_stubs/zod.ts` |
| por `_shared/validation.ts`. Refinamentos que nao mudam o resultado devolvem | `supabase/functions/admin-invite-user/test_stubs/zod.ts` |
| validation.error.flatten() no corpo do 400. | `supabase/functions/admin-invite-user/test_stubs/zod.ts` |
| zod, serve, auth e rate limit) sao trocadas por stubs via import map, sem | `supabase/functions/admin-remove-user/behavior_test.ts` |
| `deno test` sem --allow-env (a varredura de unitarios) nao pode explodir aqui. | `supabase/functions/admin-remove-user/behavior_test.ts` |
| do mesmo NAT dividiam o limite. | `supabase/functions/admin-remove-user/index.ts` |
| * Limite de remocoes por usuario por minuto. */ | `supabase/functions/admin-remove-user/removeRules.ts` |
| Stub minimo de zod@v3.22.4: cobre o subconjunto usado por mobile-collector e | `supabase/functions/admin-remove-user/test_stubs/zod.ts` |
| por `_shared/validation.ts`. Refinamentos que nao mudam o resultado devolvem | `supabase/functions/admin-remove-user/test_stubs/zod.ts` |
| validation.error.flatten() no corpo do 400. | `supabase/functions/admin-remove-user/test_stubs/zod.ts` |
| captura a cada minuto mais teclado e atividade consumia o limite e passava a | `supabase/functions/agent-collector/collectorRules.ts` |
| na validacao, antes de chegar ao switch. | `supabase/functions/agent-collector/contract_test.ts` |
| VALIDATION SCHEMAS | `supabase/functions/agent-collector/index.ts` |
| `limit(1)` em vez de `.single()`: homonimo na mesma empresa devolvia | `supabase/functions/agent-collector/index.ts` |
| Stub minimo de zod@v3.22.4: cobre o subconjunto usado por mobile-collector e | `supabase/functions/agent-collector/test_stubs/zod.ts` |
| por `_shared/validation.ts`. Refinamentos que nao mudam o resultado devolvem | `supabase/functions/agent-collector/test_stubs/zod.ts` |
| validation.error.flatten() no corpo do 400. | `supabase/functions/agent-collector/test_stubs/zod.ts` |
| * Anomalias que o analista humano precisa ver. Regra explicita, porque o | `supabase/functions/analyze-activity/analysisRules.ts` |
| mao. Antes `analysis_type: 'anomalies'` (ou 'patterns') devolvia apenas | `supabase/functions/analyze-activity/analysisRules.ts` |
| zod, serve, auth e rate limit) sao trocadas por stubs via import map, sem | `supabase/functions/analyze-activity/behavior_test.ts` |
| `deno test` sem --allow-env (a varredura de unitarios) nao pode explodir aqui. | `supabase/functions/analyze-activity/behavior_test.ts` |
| Stub minimo de zod@v3.22.4: cobre o subconjunto usado por mobile-collector e | `supabase/functions/analyze-activity/test_stubs/zod.ts` |
| por `_shared/validation.ts`. Refinamentos que nao mudam o resultado devolvem | `supabase/functions/analyze-activity/test_stubs/zod.ts` |
| validation.error.flatten() no corpo do 400. | `supabase/functions/analyze-activity/test_stubs/zod.ts` |
| consulta aborta com 22P02, derrubando a checagem de permissao inteira. | `supabase/functions/award-gamification-points/gamificationRules_test.ts` |
| * Falha de escrita nao pode derrubar a analise: o painel mostra o risco mesmo | `supabase/functions/behavior-pattern/index.ts` |
| desse bloco, nao o maximo global. | `supabase/functions/behavior-pattern/patternRules.ts` |
| a regra disparava sozinha (falso positivo de "burnout"). Agora a comparacao | `supabase/functions/behavior-pattern/patternRules.ts` |
| * Mantem apenas as linhas cujo `employee_name` e do colaborador. */ | `supabase/functions/behavioral-baseline-builder/baselineRules.ts` |
| * Nome vazio nao identifica ninguem: nao pode virar baseline nem consulta. */ | `supabase/functions/behavioral-baseline-builder/baselineRules.ts` |
| Fonte ilegivel nao pode virar "sem atividade": pular o colaborador | `supabase/functions/behavioral-baseline-builder/index.ts` |
| estava no limite. | `supabase/functions/check-geofence/geoRules.ts` |
| * Regra que faltava: a distancia de uma violacao de cerca OBRIGATORIA e medida | `supabase/functions/check-geofence/geoRules.ts` |
| // Regra de nao repetir: o nudge e upsert por (company_id, employee_id, | `supabase/functions/coaching-nudge/index.ts` |
| Usuario sem empresa nao pode escolher uma pelo corpo do pedido. | `supabase/functions/coaching-nudge/index.ts` |
| * Antes desta funcao, dos seis `data_type` aceitos pela tabela apenas dois | `supabase/functions/data-retention-enforcer/index.ts` |
| e `security_violations` cresciam sem limite, e a politica que o admin | `supabase/functions/data-retention-enforcer/index.ts` |
| Seleciona os ids antes de apagar: `delete().select('id')` sem limite | `supabase/functions/data-retention-enforcer/index.ts` |
| - O log gravava sempre `200`, entao uma falha sistematica de permissao ou de | `supabase/functions/data-retention-enforcer/retentionRules.ts` |
| * Uma linha por (tipo, empresa, cutoff): o plano nao pode aplicar a mesma coisa duas vezes. */ | `supabase/functions/data-retention-enforcer/retentionRules.ts` |
| rate limit compartilhados) sao trocadas por stubs via import map | `supabase/functions/delete-user-data/behavior_test.ts` |
| Jornada de trabalho tem guarda legal propria: NAO deve ser apagada. | `supabase/functions/delete-user-data/behavior_test.ts` |
| Erro real (permissao, FK) TEM de continuar reprovando: senao o titular recebe | `supabase/functions/delete-user-data/behavior_test.ts` |
| A validacao acontece somente fora do dry_run. | `supabase/functions/delete-user-data/contract_test.ts` |
| Stub minimo de zod@v3.22.4: cobre o subconjunto usado por mobile-collector e | `supabase/functions/delete-user-data/test_stubs/zod.ts` |
| por `_shared/validation.ts`. Refinamentos que nao mudam o resultado devolvem | `supabase/functions/delete-user-data/test_stubs/zod.ts` |
| validation.error.flatten() no corpo do 400. | `supabase/functions/delete-user-data/test_stubs/zod.ts` |
| * Fatias de `TAMANHO_DO_BLOCO` para o INSERT nao estourar o limite da edge. */ | `supabase/functions/dlp-incident-report/incidentRules.ts` |
| Erro de leitura nao pode devolver politica "aberta" silenciosamente: o | `supabase/functions/dlp-policy-sync/index.ts` |
| patologicamente longa travava o matcher a cada arquivo, sem limite. | `supabase/functions/dlp-policy-sync/policySyncRules.ts` |
| - `chunk_hash` sem validacao: o agente compara hash exato, entao linha com | `supabase/functions/dlp-policy-sync/policySyncRules.ts` |
| SSRF: o endpoint e digitado pelo admin. Sem esta validacao, um admin (ou | `supabase/functions/edr-sync/edrRules.ts` |
| mudando o schema nao pode impedir importar o resto. | `supabase/functions/edr-sync/edrRules.ts` |
| Deteccao sem hostname nao pode ser gravada (hostname e NOT NULL) e nao | `supabase/functions/edr-sync/edrRules.ts` |
| desligado, Slack fora do ar) nao pode bloquear a reescalada — senao a | `supabase/functions/escalate-dispute-sla/disputeRules.ts` |
| * Disputa encerrada nao pode ser escalada, mesmo com a linha vinda da consulta. */ | `supabase/functions/escalate-dispute-sla/disputeRules.ts` |
| Data invalida nao pode virar NaN: `severidadeDeSla(NaN)` devolvia null e | `supabase/functions/escalate-dispute-sla/index.ts` |
| (push, Slack ou email). Rodada sem entrega nao pode bloquear a reescalada. | `supabase/functions/escalate-dispute-sla/index.ts` |
| mobile_devices não tem vínculo com usuário (apenas employee_name), então os | `supabase/functions/escalate-dispute-sla/index.ts` |
| slack falha não deve bloquear o resto */ | `supabase/functions/escalate-dispute-sla/index.ts` |
| 2. Expira sessões que passaram da retenção e apaga os binários | `supabase/functions/expire-recordings/index.ts` |
| Remove em lotes de 100 para não estourar o limite da API de storage | `supabase/functions/expire-recordings/index.ts` |
| * Regra de negocio: `company_id IS NULL` e a politica global. Empresa que tem | `supabase/functions/expire-recordings/retention.ts` |
| longa teria dado apagado pela regra global mais curta. | `supabase/functions/expire-recordings/retention.ts` |
| e recusada — e a copia do titular deixa rastro na fila legal, com prazo. | `supabase/functions/export-data/exportRules.ts` |
| … +160 linhas — lista completa em `context.json` | |
