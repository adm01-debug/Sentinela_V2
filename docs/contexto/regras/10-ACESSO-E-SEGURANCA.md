# 10 · ACESSO E SEGURANÇA — quem pode o quê

> Gerado automaticamente por AI Context Sync v1.3.2 · commit `07ff9c415f` · branch `main` · 2027-01-02 08:19 UTC
> Não edite à mão — regras humanas vão em `manual/`.

## Perfis / roles identificados

`Admin`, `Analyst`, `Manager`, `User`, `admin`, `default`, `denied`, `granted`, `inactive`, `manager`, `media`, `owner`, `p`, `papel`, `permission`, `super_admin`, `supervisor`, `user`, `viewer`

- Tabelas de perfil/permissão: `permissions`, `user_roles`, `team_members`, `role_permissions`, `roles`, `sso_group_role_mappings`
- Colunas de perfil: `user_roles.role` (TEXT NOT NULL DEFAULT 'user'), `team_members.role` (TEXT DEFAULT 'member'), `user_companies.role` (TEXT DEFAULT 'member'), `contatos_empresa_espelho.papel` (TEXT)
- Claims do JWT usados em políticas/funções: `email`
- Funções usadas dentro de políticas RLS (a regra real está no corpo delas — veja `06`): `get_user_company_id`, `has_role`, `is_company_admin`, `user_in_company`

## Matriz tabela × operação → quem pode (derivada das políticas RLS)

| Tabela | RLS | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|---|
| `_arquivo_gamification_leaderboard` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `_arquivo_productivity_metrics` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `achievements` | enabled | — | — | — | — |
| `activity_logs` | enabled | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) OR user_id = auth.uid() OR ( public.get_user_company_id(user_id) IS NOT | — | — | — |
| `agent_keys` | enabled | public: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |
| `ai_analysis_reports` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | authenticated: public.has_role(auth.uid(), 'admin'::app_role) | — | public: has_role(auth.uid(), 'admin'::app_role) |
| `alert_notification_settings` | enabled | public: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) AND ( company_id IS NULL OR public.user_in_company(auth.uid(), company_<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) AND ( public.user_in_company(auth.uid(), company_id) OR (company_id IS  | authenticated: public.has_role(auth.uid(), 'admin'::app_role)<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) AND ( public.user_in_company(auth.uid(), company_id) OR (company_id IS  | public: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) AND ( public.user_in_company(auth.uid(), company_id) OR (company_id IS  | public: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) AND ( public.user_in_company(auth.uid(), company_id) OR (company_id IS  |
| `app_categories` | enabled | authenticated: public.user_in_company(auth.uid(), company_id) | authenticated: public.user_in_company(auth.uid(), company_id) | authenticated: public.user_in_company(auth.uid(), company_id) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin') |
| `app_config` | enabled | authenticated: public.has_role(auth.uid(), 'admin') OR company_id IS NOT DISTINCT FROM public.get_user_company_id(auth.uid())<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `application_rules` | enabled | public: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin'::app_role) | public: public.has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin'::app_role) |
| `attendance_records` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) OR EXISTS ( SELECT 1 FROM public.employees e WHERE e.id = attendance_records.employee | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `attrition_risk_snapshots` | enabled | authenticated: user_in_company(auth.uid(), company_id) | — | — | — |
| `audit_logs` | enabled | authenticated: EXISTS ( SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin') ) | service_role: true | — | — |
| `backup_probes` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) | — | — |
| `badges` | enabled | authenticated: true<br>public: has_role(auth.uid(), 'admin')<br>public: true | public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') |
| `behavioral_baselines` | enabled | public: has_role(auth.uid(), 'admin')<br>public: company_id IS NULL OR user_in_company(auth.uid(), company_id) | public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') |
| `benchmark_settings` | enabled | authenticated: public.user_in_company(auth.uid(), company_id)<br>authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) |
| `blocked_ips` | enabled | public: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin'::app_role) | public: public.has_role(auth.uid(), 'admin') | public: public.has_role(auth.uid(), 'admin') |
| `click_logs` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | — | — |
| `click_logs_partitioned` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | — | — |
| `click_logs_partitioned_2025_12` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2026_01` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2026_02` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2026_03` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2026_04` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `click_logs_partitioned_2026_05` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `click_logs_partitioned_2026_06` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2026_07` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2026_08` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2026_09` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2026_10` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2026_11` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2026_12` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2027_01` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2027_02` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2027_03` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2027_04` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2027_05` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `click_logs_partitioned_2027_06` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `coaching_nudges` | enabled | authenticated: public.user_in_company(auth.uid(), company_id) | — | authenticated: public.user_in_company(auth.uid(), company_id) AND EXISTS ( SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid()  | — |
| `colaboradores_espelho` | enabled | authenticated: true | — | — | — |
| `collaboration_connectors` | enabled | authenticated: public.user_in_company(auth.uid(), company_id)<br>authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) |
| `collaboration_events` | enabled | authenticated: public.user_in_company(auth.uid(), company_id) | — | — | — |
| `collaboration_settings` | enabled | authenticated: public.user_in_company(auth.uid(), company_id)<br>authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) |
| `companies` | enabled | public: EXISTS ( SELECT 1 FROM public.user_companies WHERE user_companies.company_id = companies.id AND user_companies.user_id = auth.uid()  | public: has_role(auth.uid(), 'admin'::app_role) | public: EXISTS ( SELECT 1 FROM public.user_companies WHERE user_companies.company_id = companies.id AND user_companies.user_id = auth.uid()  | public: has_role(auth.uid(), 'admin'::app_role) |
| `company_rate_limit_overrides` | enabled | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role)<br>authenticated: public.user_in_company(auth.uid(), company_id) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) |
| `company_region_history` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | — | — | — |
| `company_regions` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id)<br>authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) |
| `compliance_controls` | enabled | authenticated: true | — | — | — |
| `compliance_evidence` | enabled | authenticated: public.user_in_company(auth.uid(), company_id) | authenticated: public.is_company_admin(company_id) | authenticated: public.is_company_admin(company_id) | authenticated: public.is_company_admin(company_id) |
| `compliance_frameworks` | enabled | authenticated: true | — | — | — |
| `contatos_empresa_espelho` | enabled | authenticated: true | — | — | — |
| `cost_rates` | enabled | authenticated: company_id IS NULL OR (has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))<br>authenticated: company_id IS NOT NULL AND has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | authenticated: company_id IS NOT NULL AND has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | authenticated: company_id IS NOT NULL AND has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | authenticated: company_id IS NOT NULL AND has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) |
| `cron_secrets` | enabled | — | — | — | — |
| `dashboard_layouts` | enabled | authenticated: user_id = auth.uid() | authenticated: user_id = auth.uid() | authenticated: user_id = auth.uid() | authenticated: user_id = auth.uid() |
| `data_regions` | enabled | authenticated: true | — | — | — |
| `data_retention_policies` | enabled | authenticated: company_id IS NULL OR public.user_in_company(auth.uid(), company_id)<br>authenticated: (company_id IS NULL) OR public.user_in_company(auth.uid(), company_id) | authenticated: (company_id IS NOT NULL) AND public.is_company_admin(company_id) | authenticated: (company_id IS NOT NULL) AND public.is_company_admin(company_id) | authenticated: (company_id IS NOT NULL) AND public.is_company_admin(company_id) |
| `departments` | enabled | authenticated: public.get_user_company_id(auth.uid()) IS NOT NULL | authenticated: public.get_user_company_id(auth.uid()) IS NOT NULL | authenticated: public.get_user_company_id(auth.uid()) IS NOT NULL | authenticated: public.get_user_company_id(auth.uid()) IS NOT NULL |
| `devices` | enabled | public: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |
| `dlp_classifiers` | enabled | authenticated: true<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `dlp_fingerprints` | enabled | authenticated: public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id)<br>authenticated: public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id) | authenticated: public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id) | authenticated: public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id) | authenticated: public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id) |
| `dlp_incidents` | enabled | authenticated: public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id) | — | authenticated: public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id) | — |
| `dlp_policies` | enabled | authenticated: public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id)<br>authenticated: public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id) | authenticated: public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id) | authenticated: public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id) | authenticated: public.has_role(auth.uid(), 'admin') AND public.user_in_company(auth.uid(), company_id) |
| `dlp_redaction_log` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) AND (company_id IS NULL OR user_in_company(auth.uid(), company_id)) | — | — | — |
| `dr_drills` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) |
| `dr_objectives` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) |
| `dsar_requests` | enabled | authenticated: requested_by = auth.uid() OR public.has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: requested_by = auth.uid() AND status = 'pending' AND handled_by IS NULL AND handled_at IS NULL<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: requested_by = auth.uid() AND status IN ('pending', 'in_progress')<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `edge_function_logs` | enabled | public: company_id IN ( SELECT company_id FROM public.user_companies WHERE user_id = auth.uid() ) OR EXISTS ( SELECT 1 FROM public.user_role | — | — | — |
| `edr_acoes` | enabled | public: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | — | — | — |
| `edr_consoles` | enabled | public: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | public: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | public: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | public: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) |
| `edr_deteccoes` | enabled | public: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | — | — | — |
| `employee_badges` | enabled | public: has_role(auth.uid(), 'admin')<br>public: has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) OR employee_id IN ( SELECT e.id FROM public.employees e WHERE e.company<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | public: has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | public: has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | public: has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) |
| `employee_devices` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |
| `employee_geofences` | enabled | authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: has_role(auth.uid(), 'admin'::app_role) OR EXISTS ( SELECT 1 FROM public.employees e WHERE e.id = employee_geofences.employee | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `employee_locations` | enabled | — | — | — | — |
| `employee_points` | enabled | public: has_role(auth.uid(), 'admin')<br>public: has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) OR employee_id IN ( SELECT e.id FROM public.employees e WHERE e.company<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | public: has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | public: has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | public: has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) |
| `employee_schedules` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |
| `employee_status` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) OR EXISTS ( SELECT 1 FROM public.employees e WHERE e.id = employee_status.employee_id | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `employees` | enabled | public: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |
| `empresas_espelho` | enabled | authenticated: true | — | — | — |
| `entity_versions` | enabled | public: auth.role() = 'authenticated' | authenticated: auth.uid() = changed_by | — | — |
| `error_reports` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: auth.uid() IS NOT NULL | — | — |
| `evidence_export_items` | enabled | authenticated: EXISTS ( SELECT 1 FROM public.evidence_exports e WHERE e.id = export_id AND has_role(auth.uid(), 'admin'::app_role) AND (e.co | — | — | — |
| `evidence_exports` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) AND (company_id IS NULL OR user_in_company(auth.uid(), company_id)) | — | — | — |
| `feature_flags` | enabled | authenticated: company_id IS NULL OR company_id IS NOT DISTINCT FROM public.get_user_company_id(auth.uid())<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `file_transfers` | enabled | authenticated: public.has_role(auth.uid(), 'admin') OR (company_id IS NOT NULL AND public.user_in_company(auth.uid(), company_id)) | service_role: true | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `finops_monthly_snapshots` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | — | — | — |
| `focus_settings` | enabled | authenticated: user_in_company(auth.uid(), company_id)<br>authenticated: user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role) | authenticated: user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role) | authenticated: user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role) | authenticated: user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role) |
| `fonte_sync_runs` | enabled | authenticated: true | — | — | — |
| `forensic_case_activity` | enabled | authenticated: public.user_in_company(auth.uid(), company_id) | authenticated: false | — | — |
| `forensic_case_events` | enabled | authenticated: public.user_in_company(auth.uid(), company_id) | authenticated: public.user_in_company(auth.uid(), company_id) and exists ( select 1 from public.forensic_cases c where c.id = forensic_case_ | — | authenticated: public.user_in_company(auth.uid(), company_id) and ( public.has_role(auth.uid(), 'admin'::public.app_role) or exists ( select |
| `forensic_cases` | enabled | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) and public.user_in_company(auth.uid(), company_id) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) and public.user_in_company(auth.uid(), company_id) | authenticated: public.user_in_company(auth.uid(), company_id) and ( public.has_role(auth.uid(), 'admin'::public.app_role) or owner_user_id = | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) and public.user_in_company(auth.uid(), company_id) |
| `geo_blocking_settings` | enabled | authenticated: EXISTS ( SELECT 1 FROM public.user_companies uc WHERE uc.user_id = auth.uid() AND public.has_role(auth.uid(), 'admin'::public | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | — |
| `geo_blocks` | enabled | authenticated: EXISTS ( SELECT 1 FROM public.user_companies uc WHERE uc.user_id = auth.uid() AND public.has_role(auth.uid(), 'admin'::public | authenticated: public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) |
| `geofence_events` | enabled | authenticated: EXISTS ( SELECT 1 FROM public.geofences g WHERE g.id = geofence_events.geofence_id AND ( g.company_id IS NULL OR COALESCE(pub | service_role: true | — | — |
| `geofence_states` | enabled | authenticated: EXISTS ( SELECT 1 FROM public.geofences g WHERE g.id = geofence_states.geofence_id AND ( g.company_id IS NULL OR COALESCE(pub | — | — | — |
| `geofence_violations` | enabled | public: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: company_id IS NULL OR COALESCE(public.has_role(auth.uid(), 'admin'), false) OR COALESCE(public.user_in_company(auth.uid(), co | public: has_role(auth.uid(), 'admin'::app_role) | — | — |
| `geofences` | enabled | authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `incident_mitre_mapping` | enabled | public: has_role(auth.uid(), 'admin')<br>public: company_id IS NULL OR user_in_company(auth.uid(), company_id) | public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') |
| `indicadores_360_chaves` | enabled | — | — | — | — |
| `indicadores_360_leituras` | enabled | — | — | — | — |
| `internet_access_rules` | enabled | authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `internet_access_settings` | enabled | public: has_role(auth.uid(), 'admin'::app_role)<br>public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |
| `keystroke_details` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | — | — |
| `keystroke_logs` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | — | — |
| `keystroke_logs_partitioned` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | — | — |
| `keystroke_logs_partitioned_2025_12` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2026_01` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2026_02` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2026_03` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2026_04` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `keystroke_logs_partitioned_2026_05` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `keystroke_logs_partitioned_2026_06` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2026_07` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2026_08` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2026_09` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2026_10` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2026_11` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2026_12` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2027_01` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2027_02` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2027_03` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2027_04` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2027_05` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `keystroke_logs_partitioned_2027_06` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `live_view_audit` | enabled | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin') | authenticated: public.user_in_company(auth.uid(), company_id) | — | — |
| `live_view_sessions` | enabled | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin') | authenticated: requested_by = auth.uid() AND public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin') | authenticated: requested_by = auth.uid() OR public.has_role(auth.uid(), 'admin') | — |
| `login_security_events` | enabled | public: auth.uid() = user_id | service_role: true | — | — |
| `message_templates` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: is_default = false AND public.has_role(auth.uid(), 'admin'::app_role) |
| `mitre_techniques` | enabled | authenticated: true<br>public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') |
| `mobile_activity_logs` | enabled | public: public.has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin'::app_role) | — | — |
| `mobile_activity_logs_partitioned` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | — | — |
| `mobile_activity_logs_partitioned_2025_12` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2026_01` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2026_02` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2026_03` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2026_04` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `mobile_activity_logs_partitioned_2026_05` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `mobile_activity_logs_partitioned_2026_06` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2026_07` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2026_08` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2026_09` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2026_10` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2026_11` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2026_12` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2027_01` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2027_02` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2027_03` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2027_04` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2027_05` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_activity_logs_partitioned_2027_06` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `mobile_devices` | enabled | public: public.has_role(auth.uid(), 'admin')<br>public: public.has_role(auth.uid(), 'admin')<br>authenticated: company_id IS NULL OR COALESCE(public.has_role(auth.uid(), 'admin'), false) OR COALESCE(public.user_in_company(auth.uid(), co | public: public.has_role(auth.uid(), 'admin') | public: public.has_role(auth.uid(), 'admin') | public: public.has_role(auth.uid(), 'admin') |
| `monitoring_settings` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | authenticated: public.has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | — |
| `overtime_requests` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |
| `password_reset_requests` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | anon, authenticated: user_email IS NOT NULL AND length(user_email) BETWEEN 3 AND 320 AND user_email LIKE '%_@_%' | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |
| `permissions` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') | authenticated: has_role(auth.uid(), 'admin') | authenticated: has_role(auth.uid(), 'admin') | authenticated: has_role(auth.uid(), 'admin') |
| `plan_change_requests` | enabled | authenticated: user_id = auth.uid()<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: user_id = auth.uid() AND status = 'pending' AND reviewed_by IS NULL AND reviewed_at IS NULL<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: user_id = auth.uid() AND status = 'pending'<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `plan_rate_limits` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) |
| `points_history` | enabled | public: has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) OR employee_id IN ( SELECT e.id FROM public.employees e WHERE e.company<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | public: has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) |
| `policy_acknowledgments` | enabled | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) OR user_id = auth.uid() OR user_id IN ( SELECT uc.user_id FROM public.u | anon, authenticated: (employee_name is not null and length(employee_name) > 0) and (user_id is null or user_id = auth.uid()) | — | — |
| `policy_exemptions` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role)<br>public: employee_name = (auth.jwt() ->> 'email')::text | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: has_role(auth.uid(), 'admin'::app_role) |
| `process_mining_settings` | enabled | authenticated: public.user_in_company(auth.uid(), company_id)<br>authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) |
| `product_feedback` | enabled | authenticated: user_id = auth.uid()<br>authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | authenticated: user_id = auth.uid() AND public.user_in_company(auth.uid(), company_id) | — | — |
| `productivity_logs` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | — | — |
| `productivity_logs_partitioned` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | — | — |
| `productivity_logs_partitioned_2025_12` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2026_01` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2026_02` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2026_03` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2026_04` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `productivity_logs_partitioned_2026_05` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `productivity_logs_partitioned_2026_06` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2026_07` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2026_08` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2026_09` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2026_10` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2026_11` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2026_12` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2027_01` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2027_02` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2027_03` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2027_04` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2027_05` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `productivity_logs_partitioned_2027_06` | não encontrado | sem RLS | sem RLS | sem RLS | sem RLS |
| `produto_tecnicas_espelho` | enabled | authenticated: true | — | — | — |
| `produtos_espelho` | enabled | authenticated: true | — | — | — |
| `profiles` | enabled | public: auth.uid() = id<br>authenticated: auth.uid() = id OR ( EXISTS ( SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role::text IN ('admin', | — | public: auth.uid() = id | — |
| `projects` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) OR company_id = get_user_company_id(auth.uid()) | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `push_subscriptions` | enabled | authenticated: user_id = auth.uid() | authenticated: user_id = auth.uid() OR user_id IS NULL | authenticated: user_id = auth.uid() | authenticated: user_id = auth.uid() |
| `query_telemetry` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: auth.uid() IS NOT NULL | — | authenticated: public.has_role(auth.uid(), 'admin') |
| `rate_limit_alerts` | enabled | authenticated: EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','Admin')) | — | — | — |
| `rate_limit_buckets` | enabled | — | — | — | — |
| `rate_limit_logs` | enabled | public: false<br>public: has_role(auth.uid(), 'admin'::app_role) | public: false | public: false | public: false |
| `rate_limit_settings` | enabled | authenticated: public.has_role(auth.uid(), 'admin') OR company_id IS NOT DISTINCT FROM public.get_user_company_id(auth.uid())<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `rate_limit_violations` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) AND (company_id IS NULL OR user_in_company(auth.uid(), company_id)) | — | — | — |
| `recording_chunks` | enabled | authenticated: company_id IS NULL OR public.user_in_company(auth.uid(), company_id)<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `recording_sessions` | enabled | authenticated: company_id IS NULL OR public.user_in_company(auth.uid(), company_id)<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `report_logs` | enabled | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | — | — | — |
| `report_signatures` | enabled | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) OR company_id = public.get_user_company_id(auth.uid()) | authenticated: generated_by = auth.uid() | — | — |
| `reports` | enabled | authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: requested_by = auth.uid() | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `risk_score_factors` | enabled | authenticated: true<br>public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') |
| `role_permissions` | enabled | authenticated: true<br>authenticated: EXISTS ( SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'super_admin' )<br>authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') | authenticated: EXISTS ( SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'super_admin' )<br>authenticated: has_role(auth.uid(), 'admin') | authenticated: EXISTS ( SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'super_admin' )<br>authenticated: has_role(auth.uid(), 'admin') | authenticated: EXISTS ( SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'super_admin' )<br>authenticated: has_role(auth.uid(), 'admin') |
| `roles` | enabled | authenticated: true<br>authenticated: has_role(auth.uid(), 'admin') | authenticated: has_role(auth.uid(), 'admin') | authenticated: has_role(auth.uid(), 'admin') | authenticated: has_role(auth.uid(), 'admin') |
| `saved_filters` | enabled | authenticated: user_id = auth.uid() OR is_shared = true<br>public: auth.uid() = user_id<br>authenticated: auth.uid() = user_id | authenticated: user_id = auth.uid()<br>public: auth.uid() = user_id<br>authenticated: auth.uid() = user_id | authenticated: user_id = auth.uid()<br>public: auth.uid() = user_id<br>authenticated: auth.uid() = user_id | authenticated: user_id = auth.uid()<br>public: auth.uid() = user_id<br>authenticated: auth.uid() = user_id |
| `scheduled_reports` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `scim_tokens` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | — | — | — |
| `screen_captures` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |
| `security_policies` | enabled | public: public.has_role(auth.uid(), 'admin')<br>authenticated: (company_id IS NULL) OR public.user_in_company(auth.uid(), company_id) OR public.has_role(auth.uid(), 'admin'::public.app_rol | authenticated: (company_id IS NULL AND public.has_role(auth.uid(), 'admin'::public.app_role)) OR public.is_company_admin(company_id) | authenticated: (company_id IS NULL AND public.has_role(auth.uid(), 'admin'::public.app_role)) OR public.is_company_admin(company_id) | — |
| `security_violations` | enabled | public: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role)<br>authenticated: company_id IS NULL OR COALESCE(public.has_role(auth.uid(), 'admin'), false) OR COALESCE(public.user_in_company(auth.uid(), co | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |
| `sensitive_keywords` | enabled | authenticated: EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','Admin'))<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','Admin')) | authenticated: EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','Admin')) | authenticated: EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','Admin')) |
| `session_recordings` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | — | public: has_role(auth.uid(), 'admin'::app_role) |
| `settings_audit_log` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | — | — | — |
| `siem_connectors` | enabled | authenticated: public.has_role(auth.uid(), 'admin') AND (company_id IS NULL OR public.user_in_company(auth.uid(), company_id)) | authenticated: public.has_role(auth.uid(), 'admin') AND (company_id IS NULL OR public.user_in_company(auth.uid(), company_id)) | authenticated: public.has_role(auth.uid(), 'admin') AND (company_id IS NULL OR public.user_in_company(auth.uid(), company_id)) | authenticated: public.has_role(auth.uid(), 'admin') AND (company_id IS NULL OR public.user_in_company(auth.uid(), company_id)) |
| `siem_delivery_log` | enabled | authenticated: public.has_role(auth.uid(), 'admin') AND (company_id IS NULL OR public.user_in_company(auth.uid(), company_id)) | — | — | — |
| `siem_event_outbox` | enabled | authenticated: public.has_role(auth.uid(), 'admin') AND (company_id IS NULL OR public.user_in_company(auth.uid(), company_id)) | — | — | — |
| `slack_delivery_events` | enabled | authenticated: public.has_role(auth.uid(), 'admin') OR (company_id IS NOT NULL AND public.user_in_company(auth.uid(), company_id)) | service_role: true | — | — |
| `slack_integrations` | enabled | public: public.has_role(auth.uid(), 'admin')<br>authenticated: company_id IS NULL OR COALESCE(public.user_in_company(auth.uid(), company_id), false) | public: public.has_role(auth.uid(), 'admin')<br>authenticated: company_id IS NULL OR COALESCE(public.user_in_company(auth.uid(), company_id), false) | public: public.has_role(auth.uid(), 'admin')<br>authenticated: company_id IS NULL OR COALESCE(public.user_in_company(auth.uid(), company_id), false) | public: public.has_role(auth.uid(), 'admin')<br>authenticated: company_id IS NULL OR COALESCE(public.user_in_company(auth.uid(), company_id), false) |
| `slack_notification_dlq` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | — | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `sso_group_role_mappings` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) |
| `sso_identity_providers` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) |
| `sso_provider_domains` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id) | — | — | — |
| `station_block_logs` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | — | — |
| `subscriptions` | enabled | authenticated: user_id = auth.uid()<br>authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `sync_logs` | enabled | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) OR employee_id IN ( SELECT e.id FROM public.employees e WHERE e.company | — | — | — |
| `tasks` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) OR EXISTS ( SELECT 1 FROM public.projects p WHERE p.id = tasks.project_id AND p.compa | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `team_members` | enabled | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |
| `teams` | enabled | public: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |
| `threat_intel_settings` | enabled | public: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | public: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | public: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin'::app_role) | — |
| `time_entries` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) OR EXISTS ( SELECT 1 FROM public.employees e WHERE e.id = time_entries.employee_id AN | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `timesheets` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) OR EXISTS ( SELECT 1 FROM public.employees e WHERE e.id = timesheets.employee_id AND  | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `user_companies` | enabled | public: user_id = auth.uid()<br>public: EXISTS ( SELECT 1 FROM public.user_companies uc WHERE uc.company_id = user_companies.company_id AND uc.user_id = auth.uid() AND uc.r | public: EXISTS ( SELECT 1 FROM public.user_companies uc WHERE uc.company_id = user_companies.company_id AND uc.user_id = auth.uid() AND uc.r | public: EXISTS ( SELECT 1 FROM public.user_companies uc WHERE uc.company_id = user_companies.company_id AND uc.user_id = auth.uid() AND uc.r | public: EXISTS ( SELECT 1 FROM public.user_companies uc WHERE uc.company_id = user_companies.company_id AND uc.user_id = auth.uid() AND uc.r |
| `user_known_devices` | enabled | public: auth.uid() = user_id | public: auth.uid() = user_id | public: auth.uid() = user_id | public: auth.uid() = user_id |
| `user_risk_scores` | enabled | public: has_role(auth.uid(), 'admin')<br>public: company_id IS NULL OR user_in_company(auth.uid(), company_id) | public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') | public: has_role(auth.uid(), 'admin') |
| `user_roles` | enabled | public: auth.uid() = user_id<br>public: public.has_role(auth.uid(), 'admin')<br>public: public.has_role(auth.uid(), 'admin') | public: public.has_role(auth.uid(), 'admin') | public: public.has_role(auth.uid(), 'admin') | public: public.has_role(auth.uid(), 'admin') |
| `user_sessions` | enabled | authenticated: user_id = auth.uid() | authenticated: user_id = auth.uid() | authenticated: user_id = auth.uid() | authenticated: user_id = auth.uid() |
| `violation_actions` | enabled | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) OR violation_id IN ( SELECT v.id FROM public.security_violations v WHER | authenticated: user_id = auth.uid() | — | — |
| `violation_comments` | enabled | authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) OR violation_id IN ( SELECT v.id FROM public.security_violations v WHER | authenticated: user_id = auth.uid() | authenticated: user_id = auth.uid() | authenticated: user_id = auth.uid() |
| `violation_disputes` | enabled | authenticated: public.user_in_company(auth.uid(), company_id) | authenticated: public.user_in_company(auth.uid(), company_id) | authenticated: public.user_in_company(auth.uid(), company_id) AND public.has_role(auth.uid(), 'admin') | — |
| `violation_rules` | enabled | public: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |
| `webauthn_challenges` | enabled | service_role: true | service_role: true | service_role: true | service_role: true |
| `webauthn_credentials` | enabled | public: auth.uid() = user_id | public: auth.uid() = user_id | public: auth.uid() = user_id | public: auth.uid() = user_id |
| `webhook_logs` | enabled | public: EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin') | public: EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin') | — | — |
| `webhooks` | enabled | public: EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')<br>authenticated: company_id IS NULL OR COALESCE(public.has_role(auth.uid(), 'admin'), false) OR COALESCE(public.user_in_company(auth.uid(), co | public: EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin') | public: EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin') | public: EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin') |
| `whatsapp_config` | enabled | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | — |
| `whatsapp_message_logs` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin') | — | — |
| `whatsapp_notification_settings` | enabled | authenticated: has_role(auth.uid(), 'admin'::app_role) | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | — |
| `whatsapp_templates` | enabled | authenticated: public.has_role(auth.uid(), 'admin')<br>authenticated: public.has_role(auth.uid(), 'admin'::public.app_role) | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') | authenticated: public.has_role(auth.uid(), 'admin') |
| `whitelisted_ips` | enabled | authenticated: has_role(auth.uid(), 'admin') | authenticated: has_role(auth.uid(), 'admin') | authenticated: has_role(auth.uid(), 'admin') | authenticated: has_role(auth.uid(), 'admin') |
| `work_schedules` | enabled | public: has_role(auth.uid(), 'admin'::app_role)<br>authenticated: company_id IS NULL OR company_id = public.get_user_company_id(auth.uid()) OR public.has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) | public: has_role(auth.uid(), 'admin'::app_role) |

> `—` com RLS ligado = ninguém além de service_role. `sem RLS` = qualquer chave anon lê/escreve tudo.

## Onde o RLS é IGNORADO (service_role) — 212 arquivo(s)

- `docs/contexto/supabase/functions/public/assert_company_access__1e3a0e24ae48d77c.sql`
- `docs/contexto/supabase/functions/public/verify_audit_chain__d0f9956e7f092a47.sql`
- `docs/contexto/supabase/migrations/20251220135659_8e8993a0-f57f-4df1-a68e-17b56ca74359.sql`
- `docs/contexto/supabase/migrations/20260102120000_views_funcoes_e_particoes_ausentes.sql`
- `docs/contexto/supabase/migrations/20261123220000_cron_secrets_auth_jobs.sql`
- `docs/contexto/supabase/migrations/20261125193000_company_id_tabelas_sem_tenant.sql`
- `docs/contexto/supabase/migrations/20261125200000_trigger_company_id_automatico.sql`
- `docs/contexto/supabase/migrations/20261126120000_habilitar_rls_policies_inertes.sql`
- `docs/contexto/supabase/migrations/20261126223000_slack_integrations_escopo_empresa.sql`
- `docs/contexto/supabase/migrations/20261127090000_auditoria_integridade_e_user_roles.sql`
- `docs/contexto/supabase/migrations/20261127120000_fechar_gamificacao_e_ack_por_empresa.sql`
- `docs/contexto/supabase/migrations/20261202050000_audit_logs_worm_hash_chain.sql`
- `docs/contexto/supabase/migrations/20261202070000_verify_audit_chain_admin_e_resumo.sql`
- `docs/contexto/supabase/migrations/20261202090000_alert_settings_por_empresa.sql`
- `docs/contexto/supabase/migrations/20261202100000_escopo_empresa_logs_volume.sql`
- `docs/contexto/supabase/migrations/20261203200000_frameworks_conformidade.sql`
- `docs/contexto/supabase/migrations/20261203220000_sso_empresarial_saml_oidc_scim.sql`
- `docs/contexto/supabase/migrations/20261203223000_multiregion_finops.sql`
- `docs/contexto/supabase/migrations/20261203230000_rate_limiting_tiered.sql`
- `docs/contexto/supabase/migrations/20261203233000_ha_failover_rto_rpo.sql`
- `docs/contexto/supabase/migrations/20261203244000_sso_provider_domains_rls.sql`
- `docs/contexto/supabase/migrations/20261203245000_revoga_truncate_api.sql`
- `docs/contexto/supabase/migrations/20261206250000_product_feedback.sql`
- `docs/contexto/supabase/migrations/20261207020000_sincronizacao_fontes_externas.sql`
- `docs/contexto/supabase/migrations/20261207040000_vincular_espelhos_em_lote.sql`
- `docs/contexto/supabase/migrations/20261212233000_cron_secrets_fora_do_job.sql`
- `docs/contexto/supabase/migrations/20261213160000_revoke_anon_rpc_sensiveis.sql`
- `docs/contexto/supabase/migrations/20261214120000_guarda_de_escopo_de_empresa_nas_rpc.sql`
- `docs/contexto/supabase/migrations/20261214180000_rate_limit_settings_no_teto_efetivo.sql`
- `scripts/ai-context/cenarios.mjs`
- `scripts/ai-context/gerar.unit.mjs`
- `scripts/ci/checar-cron.mjs`
- `scripts/ci/checar-cron.unit.mjs`
- `scripts/ci/check-bundle-secrets.mjs`
- `scripts/ci/check-bundle-secrets.unit.mjs`
- `scripts/inventario/gerar-banco.mjs`
- `scripts/regras_negocio/generate.py`
- `scripts/sql-tests/aceite-para-captura-de-tela.sql`
- `scripts/sql-tests/assinatura-de-laudo.sql`
- `scripts/sql-tests/e661-ponto-somente-dp.sql`
- `scripts/sql-tests/recusa-chave-360.sql`
- `scripts/supabase_snapshot/snapshot.py`
- `sql/create_missing_rpcs.sql`
- `src/hooks/useDeleteSubjectData.ts`
- `src/hooks/useRateLimitDashboardPage.ts`
- `src/hooks/useUsers.ts`
- `src/test/escopo-service-role.test.ts`
- `src/test/sentiment-wiring.test.ts`
- `src/test/threat-intel-wiring.test.ts`
- `supabase/functions/_shared/auth.ts`
- `supabase/functions/_shared/auth_test.ts`
- `supabase/functions/_shared/reportAccess.ts`
- `supabase/functions/_shared/reportAccess_test.ts`
- `supabase/functions/_shared/siemFormat.ts`
- `supabase/functions/_shared/siemFormat_test.ts`
- `supabase/functions/acknowledge-violation/index.ts`
- `supabase/functions/admin-invite-user/index.ts`
- `supabase/functions/admin-remove-user/index.ts`
- `supabase/functions/agent-collector/behavior_test.ts`
- `supabase/functions/agent-collector/index.ts`
- `supabase/functions/agent-collector/test_stubs/db.ts`
- `supabase/functions/analyze-activity/index.ts`
- `supabase/functions/analyze-activity/test_stubs/auth.ts`
- `supabase/functions/analyze-activity/test_stubs/db.ts`
- `supabase/functions/award-gamification-points/gamificationRules.ts`
- `supabase/functions/award-gamification-points/index.ts`
- `supabase/functions/behavior-pattern/index.ts`
- `supabase/functions/behavioral-baseline-builder/index.ts`
- `supabase/functions/check-geofence/index.ts`
- `supabase/functions/coaching-nudge/index.ts`
- `supabase/functions/data-retention-enforcer/index.ts`
- `supabase/functions/delete-user-data/contract_test.ts`
- `supabase/functions/delete-user-data/index.ts`
- `supabase/functions/dlp-incident-report/index.ts`
- `supabase/functions/dlp-policy-sync/index.ts`
- `supabase/functions/edr-sync/index.ts`
- `supabase/functions/escalate-dispute-sla/index.ts`
- `supabase/functions/expire-recordings/index.ts`
- `supabase/functions/export-data/exportRules.ts`
- `supabase/functions/export-data/index.ts`
- `supabase/functions/generate-report/index.ts`
- `supabase/functions/get-mapbox-token/index.ts`
- `supabase/functions/health-check/index.ts`
- `supabase/functions/indicadores-360/index.ts`
- `supabase/functions/ingest-collaboration-event/index.ts`
- `supabase/functions/ingest-file-transfer/index.ts`
- `supabase/functions/live-view-agent/index.ts`
- `supabase/functions/live-view-authorize/index.ts`
- `supabase/functions/mcp-query/index.ts`
- `supabase/functions/mcp-query/mcpRules.ts`
- `supabase/functions/mobile-collector/behavior_test.ts`
- `supabase/functions/mobile-collector/index.ts`
- `supabase/functions/natural-language-query/index.ts`
- `supabase/functions/notify-dispute-decision/index.ts`
- `supabase/functions/notify-new-device/index.ts`
- `supabase/functions/ocr-screenshot/behavior_test.ts`
- `supabase/functions/ocr-screenshot/index.ts`
- `supabase/functions/ocr-screenshot/ocrRules.ts`
- `supabase/functions/ocr-screenshot/test_stubs/db.ts`
- `supabase/functions/pending-employee-violations/behavior_test.ts`
- `supabase/functions/pending-employee-violations/index.ts`
- `supabase/functions/pending-employee-violations/test_stubs/db.ts`
- `supabase/functions/predict-anomaly/index.ts`
- `supabase/functions/process-violation-alert/index.ts`
- `supabase/functions/rate-limit-logs/index.ts`
- `supabase/functions/ri[REDACTED]/index.ts`
- `supabase/functions/ri[REDACTED]/riskRules.ts`
- `supabase/functions/scim-v2/index.ts`
- `supabase/functions/scim-v2/provisionRules.ts`
- `supabase/functions/send-email-notification/index.ts`
- `supabase/functions/send-password-reset/index.ts`
- `supabase/functions/send-password-reset/mailRules.ts`
- `supabase/functions/send-push-notification/index.ts`
- `supabase/functions/send-push-notification/pushRules.ts`
- `supabase/functions/send-scheduled-report/index.ts`
- `supabase/functions/send-webhook/behavior_test.ts`
- `supabase/functions/send-webhook/index.ts`
- `supabase/functions/send-webhook/test_stubs/db.ts`
- `supabase/functions/send-webhook/webhookRules.ts`
- `supabase/functions/send-whatsapp/index.ts`
- `supabase/functions/siem-forwarder/index.ts`
- `supabase/functions/slack-dlq-bulk-replay/behavior_test.ts`
- `supabase/functions/slack-dlq-bulk-replay/index.ts`
- `supabase/functions/slack-dlq-bulk-replay/test_stubs/db.ts`
- `supabase/functions/slack-dlq-replay/index.ts`
- `supabase/functions/slack-fallback-test/fallbackRules.ts`
- `supabase/functions/slack-fallback-test/index.ts`
- `supabase/functions/slack-mttr-monitor/index.ts`
- `supabase/functions/slack-notify/index.ts`
- `supabase/functions/slack-weekly-digest/index.ts`
- `supabase/functions/smart-recommendations/index.ts`
- `supabase/functions/sso-provision/index.ts`
- `supabase/functions/stix-taxii/index.ts`
- `supabase/functions/summarize-activity/index.ts`
- `supabase/functions/sync-fonte-externa/behavior_test.ts`
- `supabase/functions/sync-fonte-externa/index.ts`
- `supabase/functions/sync-whatsapp-templates/index.ts`
- `supabase/functions/trend-forecasting/index.ts`
- `supabase/functions/upload-recording-chunk/index.ts`
- `supabase/functions/validate-agent-key/behavior_test.ts`
- `supabase/functions/validate-agent-key/index.ts`
- `supabase/functions/validate-agent-key/test_stubs/db.ts`
- `supabase/functions/verify-report/index.ts`
- `supabase/functions/vigia-360/index.ts`
- `supabase/functions/webrtc-ice-config/index.ts`
- `supabase/migrations/20251220135659_8e8993a0-f57f-4df1-a68e-17b56ca74359.sql`
- `supabase/migrations/20260102120000_views_funcoes_e_particoes_ausentes.sql`
- `supabase/migrations/20260712221249_6575793a-aedb-4453-976c-5442908c2c88.sql`
- `supabase/migrations/20260712221350_e223ef83-4e39-49fb-9cd6-a2851658729d.sql`
- `supabase/migrations/20260715180708_a1179abe-d769-4d5b-90d7-42b8d446e3ea.sql`
- … +62 (lista completa em `context.json`)

## Funções SQL `SECURITY DEFINER` (rodam com privilégio do dono, ignoram RLS)

- `add_employee_points`
- `aplicar_plano_aprovado`
- `assert_company_access`
- `audit_chain_status`
- `audit_logs_seal`
- `audit_trigger_func`
- `auto_log_activity`
- `award_badge`
- `backup_health`
- `benchmark_sector_series`
- `benchmark_sectors`
- `benchmark_settings_for`
- `check_rate_limit`
- `cleanup_expired_webauthn_challenges`
- `cleanup_old_edge_function_logs`
- `cleanup_rate_limit_logs`
- `cleanup_slack_dlq_old_items`
- `collaboration_network`
- `collaboration_people`
- `collaboration_purge`
- `collaboration_sentiment`
- `collaboration_sentiment_daily`
- `collaboration_settings_for`
- `company_plan`
- `compute_company_finops`
- `consume_rate_limit`
- `create_audit_log`
- `create_entity_version`
- `create_evidence_export`
- `create_scim_token`
- `dr_drill_status`
- `dr_fill_metrics`
- `edr_expurgar_antigas`
- `edr_resumo`
- `edr_violacoes_correlacionaveis`
- `enqueue_siem_event`
- `evidence_manifest_for`
- `exec_sql`
- `fn_vincular_contatos_espelho`
- `fn_vincular_tecnicas_espelho`
- `focus_blocks_for_day`
- `focus_daily_summary`
- `focus_thresholds`
- `forensic_cases_registrar_activity`
- `get_company_finops`
- `get_geo_blocking_info`
- `get_ip_whitelist_info`
- `get_user_company_id`
- `get_user_permissions`
- `handle_new_user`
- `has_permission`
- `has_role`
- `indicadores_360_sentinela`
- `indicadores_360_vigia`
- `ip_bypasses_rate_limit`
- `is_company_admin`
- `is_country_blocked`
- `is_ip_blocked`
- `is_ip_whitelisted`
- `log_activity`
- `log_company_region_change`
- `log_rate_limit_violation`
- `my_policy_acknowledgment_status`
- `preenche_company_id_do_chamador`
- `preenche_company_id_do_criador`
- `preenche_company_id_do_funcionario`
- `process_funnel`
- `process_incident_paths`
- `process_mining_settings_for`
- `process_risk_alerts`
- `process_roi`
- `record_backup_probe`
- `redact_audit_log_pii`
- `registrar_vigia_indicadores_360`
- `resolve_rate_limit`
- `resolve_sso_provider`
- `resolve_storage_region`
- `revoke_scim_token`
- `snapshot_company_finops`
- `sso_sync_provider_domains`
- `sync_violation_dispute_status`
- `threat_intel_resumo`
- `threat_intel_violacoes`
- `user_in_company`
- `verify_audit_chain`
- `verify_evidence_export`

## Edge functions públicas (sem JWT — qualquer um chama)

- `acknowledge-violation`
- `behavioral-baseline-builder`
- `data-retention-enforcer`
- `dlp-incident-report`
- `dlp-policy-sync`
- `generate-report`
- `health-check`
- `verify-report`
- `indicadores-360`
- `ingest-file-transfer`
- `ingest-collaboration-event`
- `live-view-agent`
- `live-view-authorize`
- `pending-employee-violations`
- `process-violation-alert`
- `scim-v2`
- `send-whatsapp`
- `siem-forwarder`
- `upload-recording-chunk`
- `webrtc-ice-config`

## Rotas protegidas no front

| Rota | Guard | Roles | Arquivo |
|---|---|---|---|
| /app | ProtectedRoute |  | `scripts/ai-context/gerar.unit.mjs` |

Guards usados: AuthGuard, Protected, ProtectedRoute

Middleware matcher (Next.js): nenhum

## Grants / Revokes (agrupados por role e privilégio)

| Ação | Para/De | Privilégios | Objetos |
|---|---|---|---|
| grant | anon | insert | `password_reset_requests`, `policy_acknowledgments` |
| grant | anon, authenticated | execute | `resolve_sso_provider`, `indicadores_360_sentinela`, `indicadores_360_sentinela` |
| grant | authenticated | execute | `log_activity`, `has_role`, `has_permission`, `user_in_company`, `get_user_company_id`, `get_user_permissions`, `get_geo_blocking_info`, `get_ip_whitelist_info`, `is_ip_blocked`, `is_ip_whitelisted`, `is_country_blocked`, `ip_bypasses_rate_limit`, `has_permission`, `get_user_permissions`, `get_geo_blocking_info` … +30 |
| grant | authenticated | insert, update, delete | `time_entries`, `employee_status`, `timesheets`, `attendance_records` |
| grant | authenticated | select | `recent_activities`, `default_filters`, `latest_versions`, `slack_webhook_mttr`, `slack_delivery_events`, `latest_versions`, `latest_versions`, `geofence_events`, `geofence_states`, `departments`, `dlp_redaction_log`, `scim_tokens`, `sso_provider_domains`, `data_regions`, `company_region_history` … +16 |
| grant | authenticated | select, insert | `activity_logs`, `entity_versions`, `report_signatures`, `live_view_audit`, `entity_versions`, `entity_versions`, `backup_probes`, `product_feedback` |
| grant | authenticated | select, insert, delete | `forensic_case_events` |
| grant | authenticated | select, insert, update | `live_view_sessions`, `violation_disputes`, `focus_settings`, `threat_intel_settings` |
| grant | authenticated | select, insert, update, delete | `saved_filters`, `app_categories`, `saved_filters`, `slack_integrations`, `recording_sessions`, `recording_chunks`, `data_retention_policies`, `file_transfers`, `departments`, `sso_identity_providers`, `sso_group_role_mappings`, `company_regions`, `cost_rates`, `plan_rate_limits`, `company_rate_limit_overrides` … +9 |
| grant | authenticated | select, update | `coaching_nudges` |
| grant | authenticated | select, update, delete | `slack_notification_dlq` |
| grant | authenticated, anon, service_role | execute | `has_role`, `ponto_somente_dp` |
| grant | authenticated, service_role | execute | `get_user_company_id`, `user_in_company`, `get_user_permissions`, `is_country_blocked`, `get_geo_blocking_info`, `has_role`, `get_user_company_id`, `user_in_company`, `log_activity`, `record_violation_action`, `get_user_permissions`, `has_permission`, `verify_audit_chain`, `verify_audit_chain`, `audit_chain_status` … +15 |
| grant | authenticated, service_role | select | `activities`, `violations`, `compliance_frameworks`, `compliance_controls` |
| grant | authenticated, service_role | select, insert, update, delete | `sensitive_keywords`, `productivity_metrics`, `report_logs`, `rate_limit_alerts`, `sync_logs`, `compliance_evidence` |
| grant | service_role | all | `app_categories`, `saved_filters`, `report_signatures`, `live_view_sessions`, `live_view_audit`, `violation_disputes`, `slack_integrations`, `slack_notification_dlq`, `slack_delivery_events`, `recording_sessions`, `recording_chunks`, `data_retention_policies`, `file_transfers`, `sso_identity_providers`, `scim_tokens` … +10 |
| grant | service_role | execute | `exec_sql`, `cleanup_expired_webauthn_challenges`, `cleanup_rate_limit_logs`, `create_monthly_partition`, `check_rate_limit`, `cleanup_expired_webauthn_challenges`, `cleanup_rate_limit_logs`, `create_monthly_partition`, `check_rate_limit`, `is_ip_blocked`, `is_ip_whitelisted`, `ip_bypasses_rate_limit`, `get_ip_whitelist_info`, `is_country_blocked`, `get_geo_blocking_info` … +11 |
| grant | service_role | select | `slack_webhook_mttr`, `cron_secrets`, `rate_limit_buckets`, `indicadores_360_leituras` |
| grant | service_role, postgres | execute | `cleanup_slack_dlq_old_items` |
| revoke | PUBLIC | all | `redact_audit_log_pii`, `verify_audit_chain`, `verify_audit_chain`, `audit_chain_status`, `resolve_sso_provider`, `assert_company_access`, `indicadores_360_sentinela`, `indicadores_360_sentinela`, `indicadores_360_vigia`, `ponto_somente_dp` |
| revoke | PUBLIC | execute | `is_company_admin` |
| revoke | PUBLIC, anon | all | `create_scim_token`, `revoke_scim_token`, `resolve_storage_region`, `get_company_finops`, `snapshot_company_finops`, `edr_violacoes_correlacionaveis`, `edr_resumo` |
| revoke | PUBLIC, anon | execute | `has_role`, `has_permission`, `user_in_company`, `get_user_company_id`, `get_user_permissions`, `get_geo_blocking_info`, `get_ip_whitelist_info`, `is_ip_blocked`, `is_ip_whitelisted`, `is_country_blocked`, `ip_bypasses_rate_limit`, `has_permission`, `get_user_permissions`, `preenche_company_id_do_chamador` |
| revoke | PUBLIC, anon, authenticated | all | `compute_company_finops`, `fn_vincular_contatos_espelho`, `fn_vincular_tecnicas_espelho`, `collaboration_event_score`, `collaboration_sentiment`, `collaboration_sentiment_daily`, `ip_vira_indicador`, `threat_intel_violacoes`, `threat_intel_resumo`, `edr_consoles`, `edr_expurgar_antigas`, `registrar_vigia_indicadores_360`, `indicadores_360_registrar_recusa` |
| revoke | PUBLIC, anon, authenticated | execute | `cleanup_expired_webauthn_challenges`, `cleanup_rate_limit_logs`, `create_monthly_partition`, `check_rate_limit`, `update_updated_at_column`, `update_roles_updated_at`, `handle_new_user`, `enqueue_siem_event`, `cleanup_expired_webauthn_challenges`, `cleanup_rate_limit_logs`, `create_monthly_partition`, `check_rate_limit`, `is_ip_blocked`, `is_ip_whitelisted`, `ip_bypasses_rate_limit` … +7 |
| revoke | anon | all | `activities`, `internet_access_rules`, `push_subscriptions`, `reports`, `scheduled_reports`, `user_sessions`, `sensitive_keywords`, `productivity_metrics`, `report_logs`, `rate_limit_alerts`, `sync_logs`, `departments`, `violations`, `app_config`, `feature_flags` … +23 |
| revoke | anon | execute | `exec_sql`, `get_user_company_id`, `user_in_company`, `has_role`, `log_activity`, `record_violation_action`, `is_company_admin` |
| revoke | anon | select | `session_recordings` |
| revoke | anon, PUBLIC | execute | `get_geo_blocking_info`, `is_country_blocked` |
| revoke | anon, authenticated | all | `entity_versions`, `cron_secrets`, `redact_audit_log_pii`, `collaboration_connectors`, `collaboration_events`, `collaboration_settings`, `collaboration_purge`, `coaching_nudges`, `indicadores_360_chaves`, `indicadores_360_leituras`, `monitoring_policy_consents` |
| revoke | anon, authenticated, PUBLIC | execute | `auto_log_activity`, `enqueue_siem_event`, `cleanup_old_activity_logs`, `create_entity_version`, `ensure_single_default_filter`, `handle_new_user`, `set_sensitive_keywords_updated_at`, `update_roles_updated_at`, `update_saved_filters_updated_at`, `update_violation_comment_updated_at` |
| revoke | authenticated | execute | `exec_sql` |
| revoke | authenticated | insert, update, delete | `sso_provider_domains` |
| revoke | authenticated | insert, update, delete, truncate | `compliance_frameworks`, `compliance_controls` |
| revoke | authenticated | references, trigger, truncate | `departments` |
| revoke | authenticated, anon | execute | `cleanup_rate_limit_logs`, `cleanup_expired_webauthn_challenges`, `create_monthly_partition`, `check_rate_limit` |
| revoke | authenticated, anon | insert, update, delete, truncate | `report_signatures` |
| revoke | authenticated, anon | update, delete | `forensic_case_activity` |
| revoke | public | all | `cron_secrets`, `revogar_aceite_captura` |
| revoke | public | execute | `exec_sql`, `get_user_company_id`, `user_in_company`, `has_role`, `log_activity`, `record_violation_action` |
| revoke | public, anon | all | `is_country_blocked`, `get_geo_blocking_info`, `my_policy_acknowledgment_status` |
| revoke | public, anon | execute | `audit_logs_seal`, `backup_health`, `benchmark_sector_series`, `benchmark_sectors`, `benchmark_settings_for`, `company_plan`, `consume_rate_limit`, `create_evidence_export`, `dr_drill_status`, `dr_fill_metrics`, `evidence_manifest_for`, `focus_blocks_for_day`, `focus_daily_summary`, `focus_thresholds`, `log_company_region_change` … +12 |
| revoke | public, anon, authenticated | all | `exec_sql`, `aceite_captura_vigente` |

## Riscos de acesso detectados

| Tabela | Problema | Arquivos |
|---|---|---|
| `cron_secrets` | RLS ligado sem nenhuma política → só service_role acessa |  |
| `indicadores_360_leituras` | RLS ligado sem nenhuma política → só service_role acessa |  |
| `security_policies` | front faz DELETE mas nenhuma política RLS permite DELETE → vai falhar/retornar vazio para usuários | `src/hooks/usePolicies.ts`<br>`src/hooks/usePolicyAcknowledgments.ts` |

## Multi-tenancy

- Chave de tenant: **`company_id`** presente em 76 tabela(s): `security_policies`, `security_violations`, `keystroke_logs`, `agent_keys`, `click_logs`, `screen_captures`, `teams`, `employees`, `work_schedules`, `geofences`, `alert_notification_settings`, `webhooks`, `devices`, `projects`, `behavioral_baselines`, `plan_change_requests`, `dsar_requests`, `sso_identity_providers`, `evidence_exports`, `focus_settings`, `benchmark_settings`, `process_mining_settings`, `product_feedback`, `recording_sessions`, `productivity_logs`, `monitoring_settings`, `violation_rules`, `geofence_violations`, `mobile_devices`, `user_companies`, `dlp_policies`, `dlp_fingerprints`, `dlp_incidents`, `dlp_redaction_log`, `user_risk_scores`, `incident_mitre_mapping`, `siem_connectors`, `siem_event_outbox`, `siem_delivery_log`, `edge_function_logs`, `app_categories`, `report_signatures`, `live_view_sessions`, `live_view_audit`, `violation_disputes`, `slack_integrations`, `slack_delivery_events`, `recording_chunks`, `data_retention_policies`, `file_transfers`, `app_config`, `feature_flags`, `rate_limit_settings`, `subscriptions`, `compliance_evidence`, `sso_provider_domains`, `scim_tokens`, `sso_group_role_mappings`, `company_regions`, `company_region_history`, `cost_rates`, `finops_monthly_snapshots`, `company_rate_limit_overrides`, `rate_limit_violations`, `attrition_risk_snapshots`, `forensic_cases`, `forensic_case_events`, `forensic_case_activity`, `collaboration_connectors`, `collaboration_events`, `collaboration_settings`, `coaching_nudges`, `threat_intel_settings`, `edr_consoles`, `edr_deteccoes`, `edr_acoes`
- Cobertura: 31% das tabelas. Abaixo de 60% — isolamento provavelmente por usuário (auth.uid()) ou misto; não flagado por tabela.

## Soft delete (registros 'apagados' continuam na tabela — filtre!)

| Tabela | Coluna |
|---|---|
| `agent_keys` | `is_active` |
| `geofences` | `is_active` |
| `blocked_ips` | `is_active` |
| `webhooks` | `is_active` |
| `message_templates` | `is_active` |
| `badges` | `is_active` |
| `companies` | `is_active` |
| `devices` | `is_active` |
| `whitelisted_ips` | `is_active` |
| `dlp_classifiers` | `is_active` |
| `whatsapp_config` | `is_active` |
| `compliance_frameworks` | `is_active` |
| `sso_identity_providers` | `is_active` |
| `data_regions` | `is_active` |
| `dr_objectives` | `is_active` |
| `violation_rules` | `is_active` |
| `mobile_devices` | `is_active` |
| `dlp_policies` | `is_active` |
| `dlp_fingerprints` | `is_active` |
| `siem_connectors` | `is_active` |
| `slack_integrations` | `is_active` |
| `data_retention_policies` | `is_active` |
| `internet_access_rules` | `is_active` |
| `scheduled_reports` | `is_active` |
| `sensitive_keywords` | `is_active` |
| `rate_limit_settings` | `is_active` |
| `empresas_espelho` | `ativo` |
| `contatos_empresa_espelho` | `ativo` |
| `colaboradores_espelho` | `ativo` |
| `produtos_espelho` | `ativo` |
| `edr_consoles` | `ativo` |
| `indicadores_360_chaves` | `ativo` |
| `achievements` | `is_active` |
| `geo_blocks` | `is_active` |

## Auditoria (colunas de rastreio)

| Tabela | Colunas |
|---|---|
| `security_policies` | `created_at`, `updated_at` |
| `security_violations` | `created_at` |
| `settings_audit_log` | `created_at` |
| `keystroke_logs` | `created_at` |
| `agent_keys` | `created_at`, `created_by` |
| `click_logs` | `created_at` |
| `policy_exemptions` | `created_at` |
| `session_recordings` | `created_at` |
| `screen_captures` | `created_at` |
| `teams` | `created_at`, `created_by`, `updated_at` |
| `employees` | `created_at`, `created_by`, `updated_at` |
| `work_schedules` | `created_at`, `created_by`, `updated_at` |
| `geofences` | `created_at`, `created_by`, `updated_at` |
| `alert_notification_settings` | `created_at`, `created_by`, `updated_at` |
| `rate_limit_logs` | `created_at` |
| `blocked_ips` | `created_at` |
| `webhooks` | `created_at`, `created_by`, `updated_at` |
| `whatsapp_notification_settings` | `created_at`, `created_by`, `updated_at` |
| `message_templates` | `created_at`, `created_by`, `updated_at` |
| `audit_logs` | `created_at` |
| `saved_filters` | `created_at`, `updated_at` |
| `badges` | `created_at`, `updated_at` |
| `violation_comments` | `created_at`, `updated_at` |
| `companies` | `created_at`, `updated_at` |
| `devices` | `created_at`, `updated_at` |
| `user_known_devices` | `created_at` |
| `webauthn_credentials` | `created_at` |
| `permissions` | `created_at` |
| `whitelisted_ips` | `created_at`, `created_by` |
| `password_reset_requests` | `created_at` |
| `activity_logs` | `created_at` |
| `dashboard_layouts` | `created_at`, `updated_at` |
| `projects` | `created_at`, `created_by`, `updated_at` |
| `query_telemetry` | `created_at` |
| `error_reports` | `created_at` |
| `dlp_classifiers` | `created_at`, `updated_at` |
| `behavioral_baselines` | `created_at`, `updated_at` |
| `whatsapp_config` | `created_at`, `updated_at` |
| `cron_secrets` | `created_at` |
| `plan_change_requests` | `created_at`, `updated_at` |
| `dsar_requests` | `created_at`, `updated_at` |
| `compliance_frameworks` | `created_at`, `updated_at` |
| `sso_identity_providers` | `created_at`, `created_by`, `updated_at` |
| `data_regions` | `created_at` |
| `plan_rate_limits` | `created_at`, `updated_at` |
| `dr_objectives` | `created_at`, `updated_at` |
| `evidence_exports` | `created_at`, `created_by` |
| `focus_settings` | `created_at`, `updated_at` |
| `benchmark_settings` | `updated_at` |
| `process_mining_settings` | `updated_at` |
| `product_feedback` | `created_at` |
| `recording_sessions` | `created_at`, `updated_at` |
| `profiles` | `created_at`, `updated_at` |
| `user_roles` | `created_at` |
| `application_rules` | `created_at`, `updated_at` |
| `productivity_logs` | `created_at` |
| `monitoring_settings` | `created_at`, `updated_at` |
| `violation_rules` | `created_at`, `created_by`, `updated_at` |
| `keystroke_details` | `created_at` |
| `internet_access_settings` | `created_at`, `updated_at`, `updated_by` |
| `ai_analysis_reports` | `created_at` |
| `employee_schedules` | `created_at` |
| `overtime_requests` | `created_at` |
| `geofence_violations` | `created_at` |
| `mobile_devices` | `created_at`, `updated_at` |
| `mobile_activity_logs` | `created_at` |
| `webhook_logs` | `created_at` |
| `whatsapp_message_logs` | `created_at` |
| `role_permissions` | `created_at` |
| `employee_points` | `created_at`, `updated_at` |
| `points_history` | `created_at` |
| `violation_actions` | `created_at` |
| `user_companies` | `created_at` |
| `login_security_events` | `created_at` |
| `webauthn_challenges` | `created_at` |
| `roles` | `created_at`, `updated_at` |
| `tasks` | `created_at`, `created_by`, `updated_at` |
| `time_entries` | `created_at`, `created_by`, `updated_at` |
| `employee_status` | `updated_at` |
| `timesheets` | `created_at`, `updated_at` |
| `attendance_records` | `created_at`, `updated_at` |
| `dlp_policies` | `created_at`, `created_by`, `updated_at` |
| `dlp_fingerprints` | `created_at`, `created_by` |
| `dlp_incidents` | `created_at` |
| `dlp_redaction_log` | `created_at` |
| `user_risk_scores` | `created_at` |
| `risk_score_factors` | `created_at`, `updated_at` |
| `mitre_techniques` | `created_at` |
| `incident_mitre_mapping` | `created_at` |
| `siem_connectors` | `created_at`, `created_by`, `updated_at` |
| `edge_function_logs` | `created_at` |
| `app_categories` | `created_at`, `created_by`, `updated_at` |
| `report_signatures` | `created_at` |
| `live_view_sessions` | `created_at`, `updated_at` |
| `live_view_audit` | `created_at` |
| `violation_disputes` | `created_at`, `updated_at` |
| `slack_integrations` | `created_at`, `created_by`, `updated_at` |
| `slack_notification_dlq` | `created_at` |
| `slack_delivery_events` | `created_at` |
| `recording_chunks` | `created_at` |
| `data_retention_policies` | `created_at`, `updated_at`, `updated_by` |
| `file_transfers` | `created_at`, `updated_at` |
| `whatsapp_templates` | `created_at`, `updated_at` |
| `internet_access_rules` | `created_at`, `created_by`, `updated_at` |
| `push_subscriptions` | `created_at`, `updated_at` |
| `reports` | `created_at`, `updated_at` |
| `scheduled_reports` | `created_at`, `created_by`, `updated_at` |
| `user_sessions` | `created_at` |
| `sensitive_keywords` | `created_at`, `updated_at` |
| `report_logs` | `created_at` |
| `sync_logs` | `created_at` |
| `app_config` | `created_at`, `updated_at`, `updated_by` |
| `feature_flags` | `created_at`, `updated_at` |
| `rate_limit_settings` | `created_at`, `updated_at` |
| `subscriptions` | `created_at`, `updated_at` |
| `compliance_controls` | `created_at` |
| `compliance_evidence` | `created_at`, `updated_at` |
| `sso_provider_domains` | `created_at` |
| `scim_tokens` | `created_at`, `created_by` |
| `sso_group_role_mappings` | `created_at` |
| `company_regions` | `created_at`, `created_by`, `updated_at` |
| `cost_rates` | `created_at` |
| `company_rate_limit_overrides` | `created_at`, `updated_at` |
| `rate_limit_buckets` | `created_at` |
| `rate_limit_violations` | `created_at` |
| `dr_drills` | `created_at` |
| `backup_probes` | `created_at` |
| `evidence_export_items` | `created_at` |
| `forensic_cases` | `created_at`, `created_by`, `updated_at` |
| `forensic_case_events` | `created_at` |
| `forensic_case_activity` | `created_at` |
| `collaboration_connectors` | `created_at`, `updated_at` |
| `collaboration_events` | `created_at` |
| `collaboration_settings` | `updated_at` |
| `coaching_nudges` | `created_at`, `updated_at` |
| `threat_intel_settings` | `atualizado_em` |
| `edr_consoles` | `atualizado_em`, `criado_em`, `criado_por` |
| `indicadores_360_chaves` | `criado_em` |
| `_arquivo_gamification_leaderboard` | `updated_at` |
| `_arquivo_productivity_metrics` | `created_at` |
| `achievements` | `created_at` |
| `click_logs_partitioned` | `created_at` |
| `click_logs_partitioned_2025_12` | `created_at` |
| `click_logs_partitioned_2026_01` | `created_at` |
| `click_logs_partitioned_2026_02` | `created_at` |
| `click_logs_partitioned_2026_03` | `created_at` |
| `click_logs_partitioned_2026_04` | `created_at` |
| `click_logs_partitioned_2026_05` | `created_at` |
| `click_logs_partitioned_2026_06` | `created_at` |
| `click_logs_partitioned_2026_07` | `created_at` |
| `click_logs_partitioned_2026_08` | `created_at` |
| `click_logs_partitioned_2026_09` | `created_at` |
| `click_logs_partitioned_2026_10` | `created_at` |
| `click_logs_partitioned_2026_11` | `created_at` |
| `click_logs_partitioned_2026_12` | `created_at` |
| `click_logs_partitioned_2027_01` | `created_at` |
| `click_logs_partitioned_2027_02` | `created_at` |
| `click_logs_partitioned_2027_03` | `created_at` |
| `click_logs_partitioned_2027_04` | `created_at` |
| `click_logs_partitioned_2027_05` | `created_at` |
| `click_logs_partitioned_2027_06` | `created_at` |
| `departments` | `created_at`, `updated_at` |
| `employee_locations` | `updated_at` |
| `geo_blocking_settings` | `created_at`, `updated_at` |
| `geo_blocks` | `created_at`, `created_by`, `updated_at` |
| `geofence_events` | `created_at` |
| `keystroke_logs_partitioned` | `created_at` |
| `keystroke_logs_partitioned_2025_12` | `created_at` |
| `keystroke_logs_partitioned_2026_01` | `created_at` |
| `keystroke_logs_partitioned_2026_02` | `created_at` |
| `keystroke_logs_partitioned_2026_03` | `created_at` |
| `keystroke_logs_partitioned_2026_04` | `created_at` |
| `keystroke_logs_partitioned_2026_05` | `created_at` |
| `keystroke_logs_partitioned_2026_06` | `created_at` |
| `keystroke_logs_partitioned_2026_07` | `created_at` |
| `keystroke_logs_partitioned_2026_08` | `created_at` |
| `keystroke_logs_partitioned_2026_09` | `created_at` |
| `keystroke_logs_partitioned_2026_10` | `created_at` |
| `keystroke_logs_partitioned_2026_11` | `created_at` |
| `keystroke_logs_partitioned_2026_12` | `created_at` |
| `keystroke_logs_partitioned_2027_01` | `created_at` |
| `keystroke_logs_partitioned_2027_02` | `created_at` |
| `keystroke_logs_partitioned_2027_03` | `created_at` |
| `keystroke_logs_partitioned_2027_04` | `created_at` |
| `keystroke_logs_partitioned_2027_05` | `created_at` |
| `keystroke_logs_partitioned_2027_06` | `created_at` |
| `mobile_activity_logs_partitioned` | `created_at` |
| `mobile_activity_logs_partitioned_2025_12` | `created_at` |
| `mobile_activity_logs_partitioned_2026_01` | `created_at` |
| `mobile_activity_logs_partitioned_2026_02` | `created_at` |
| `mobile_activity_logs_partitioned_2026_03` | `created_at` |
| `mobile_activity_logs_partitioned_2026_04` | `created_at` |
| `mobile_activity_logs_partitioned_2026_05` | `created_at` |
| `mobile_activity_logs_partitioned_2026_06` | `created_at` |
| `mobile_activity_logs_partitioned_2026_07` | `created_at` |
| `mobile_activity_logs_partitioned_2026_08` | `created_at` |
| `mobile_activity_logs_partitioned_2026_09` | `created_at` |
| `mobile_activity_logs_partitioned_2026_10` | `created_at` |
| `mobile_activity_logs_partitioned_2026_11` | `created_at` |
| `mobile_activity_logs_partitioned_2026_12` | `created_at` |
| `mobile_activity_logs_partitioned_2027_01` | `created_at` |
| `mobile_activity_logs_partitioned_2027_02` | `created_at` |
| `mobile_activity_logs_partitioned_2027_03` | `created_at` |
| `mobile_activity_logs_partitioned_2027_04` | `created_at` |
| `mobile_activity_logs_partitioned_2027_05` | `created_at` |
| `mobile_activity_logs_partitioned_2027_06` | `created_at` |
| `productivity_logs_partitioned` | `created_at` |
| `productivity_logs_partitioned_2025_12` | `created_at` |
| `productivity_logs_partitioned_2026_01` | `created_at` |
| `productivity_logs_partitioned_2026_02` | `created_at` |
| `productivity_logs_partitioned_2026_03` | `created_at` |
| `productivity_logs_partitioned_2026_04` | `created_at` |
| `productivity_logs_partitioned_2026_05` | `created_at` |
| `productivity_logs_partitioned_2026_06` | `created_at` |
| `productivity_logs_partitioned_2026_07` | `created_at` |
| `productivity_logs_partitioned_2026_08` | `created_at` |
| `productivity_logs_partitioned_2026_09` | `created_at` |
| `productivity_logs_partitioned_2026_10` | `created_at` |
| `productivity_logs_partitioned_2026_11` | `created_at` |
| `productivity_logs_partitioned_2026_12` | `created_at` |
| `productivity_logs_partitioned_2027_01` | `created_at` |
| `productivity_logs_partitioned_2027_02` | `created_at` |
| `productivity_logs_partitioned_2027_03` | `created_at` |
| `productivity_logs_partitioned_2027_04` | `created_at` |
| `productivity_logs_partitioned_2027_05` | `created_at` |
| `productivity_logs_partitioned_2027_06` | `created_at` |

## Dados pessoais / sensíveis (LGPD — cuidado em logs, exports, prompts de IA)

| Tabela | Coluna |
|---|---|
| `security_violations` | `ip_address` |
| `policy_acknowledgments` | `ip_address` |
| `policy_acknowledgments` | `latitude` |
| `policy_acknowledgments` | `longitude` |
| `employees` | `email` |
| `employees` | `phone` |
| `geofences` | `latitude` |
| `geofences` | `longitude` |
| `geofences` | `address` |
| `blocked_ips` | `ip_address` |
| `audit_logs` | `ip_address` |
| `devices` | `ip_address` |
| `user_known_devices` | `ip_address` |
| `whitelisted_ips` | `ip_address` |
| `password_reset_requests` | `ip_address` |
| `activity_logs` | `ip_address` |
| `profiles` | `email` |
| `geofence_violations` | `latitude` |
| `geofence_violations` | `longitude` |
| `mobile_activity_logs` | `latitude` |
| `mobile_activity_logs` | `longitude` |
| `login_security_events` | `ip_address` |
| `user_sessions` | `ip_address` |
| `empresas_espelho` | `cnpj` |
| `empresas_espelho` | `email` |
| `empresas_espelho` | `telefone` |
| `empresas_espelho` | `endereco` |
| `contatos_empresa_espelho` | `email` |
| `contatos_empresa_espelho` | `telefone` |
| `contatos_empresa_espelho` | `whatsapp` |
| `colaboradores_espelho` | `celular` |
| `employee_locations` | `latitude` |
| `employee_locations` | `longitude` |
| `mobile_activity_logs_partitioned` | `latitude` |
| `mobile_activity_logs_partitioned` | `longitude` |
| `mobile_activity_logs_partitioned_2025_12` | `latitude` |
| `mobile_activity_logs_partitioned_2025_12` | `longitude` |
| `mobile_activity_logs_partitioned_2026_01` | `latitude` |
| `mobile_activity_logs_partitioned_2026_01` | `longitude` |
| `mobile_activity_logs_partitioned_2026_02` | `latitude` |
| `mobile_activity_logs_partitioned_2026_02` | `longitude` |
| `mobile_activity_logs_partitioned_2026_03` | `latitude` |
| `mobile_activity_logs_partitioned_2026_03` | `longitude` |
| `mobile_activity_logs_partitioned_2026_04` | `latitude` |
| `mobile_activity_logs_partitioned_2026_04` | `longitude` |
| `mobile_activity_logs_partitioned_2026_05` | `latitude` |
| `mobile_activity_logs_partitioned_2026_05` | `longitude` |
| `mobile_activity_logs_partitioned_2026_06` | `latitude` |
| `mobile_activity_logs_partitioned_2026_06` | `longitude` |
| `mobile_activity_logs_partitioned_2026_07` | `latitude` |
| `mobile_activity_logs_partitioned_2026_07` | `longitude` |
| `mobile_activity_logs_partitioned_2026_08` | `latitude` |
| `mobile_activity_logs_partitioned_2026_08` | `longitude` |
| `mobile_activity_logs_partitioned_2026_09` | `latitude` |
| `mobile_activity_logs_partitioned_2026_09` | `longitude` |
| `mobile_activity_logs_partitioned_2026_10` | `latitude` |
| `mobile_activity_logs_partitioned_2026_10` | `longitude` |
| `mobile_activity_logs_partitioned_2026_11` | `latitude` |
| `mobile_activity_logs_partitioned_2026_11` | `longitude` |
| `mobile_activity_logs_partitioned_2026_12` | `latitude` |
| `mobile_activity_logs_partitioned_2026_12` | `longitude` |
| `mobile_activity_logs_partitioned_2027_01` | `latitude` |
| `mobile_activity_logs_partitioned_2027_01` | `longitude` |
| `mobile_activity_logs_partitioned_2027_02` | `latitude` |
| `mobile_activity_logs_partitioned_2027_02` | `longitude` |
| `mobile_activity_logs_partitioned_2027_03` | `latitude` |
| `mobile_activity_logs_partitioned_2027_03` | `longitude` |
| `mobile_activity_logs_partitioned_2027_04` | `latitude` |
| `mobile_activity_logs_partitioned_2027_04` | `longitude` |
| `mobile_activity_logs_partitioned_2027_05` | `latitude` |
| `mobile_activity_logs_partitioned_2027_05` | `longitude` |
| `mobile_activity_logs_partitioned_2027_06` | `latitude` |
| `mobile_activity_logs_partitioned_2027_06` | `longitude` |

## Colunas de dinheiro (tipo importa: numeric ✅ / float ❌)

| Tabela | Coluna | Tipo |
|---|---|---|
| `process_mining_settings` | `custo_hora` | `numeric(10,` |
| `recording_sessions` | `total_bytes` | `BIGINT` |
| `employee_points` | `total_points` | `INTEGER` |
| `employee_status` | `total_today_minutes` | `NUMERIC` |
| `timesheets` | `total_hours` | `NUMERIC` |
| `attendance_records` | `total_worked_minutes` | `INTEGER` |
| `dlp_policies` | `custom_pattern` | `TEXT` |
| `dlp_fingerprints` | `total_chunks` | `INTEGER` |
| `finops_monthly_snapshots` | `total_usd` | `numeric(14,` |
| `finops_monthly_snapshots` | `cost_per_employee_usd` | `numeric(14,` |
| `_arquivo_productivity_metrics` | `total_minutes` | `number` |
