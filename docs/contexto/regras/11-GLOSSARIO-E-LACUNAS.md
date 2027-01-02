# 11 · GLOSSÁRIO, DADOS DE REFERÊNCIA E LACUNAS

> Gerado automaticamente por AI Context Sync v1.3.2 · commit `07ff9c415f` · branch `main` · 2027-01-02 02:20 UTC
> Não edite à mão — regras humanas vão em `manual/`.

## Glossário do domínio (entidades do sistema)

| Termo | Significado / valores | Tamanho | Origem |
|---|---|---|---|
| `_arquivo_gamification_leaderboard` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | types.ts |
| `_arquivo_productivity_metrics` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | types.ts |
| `achievements` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `activity_logs` | OBSOLETA: segunda trilha de auditoria criada em 20260102000000, nunca ligada (nenhum CREATE TRIGGER usa auto_log_activity e nenhum consumidor vivo le). A trilha oficial e audit_logs, com triggers em employees/teams/violation_rules/work_schedules/geofences/webhooks/user_roles e tela em AuditLogPage. Mantida apenas com os dados historicos; escrita restrita a service_role. | 11 colunas | migration |
| `agent_keys` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `ai_analysis_reports` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `alert_notification_settings` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `app_categories` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `app_config` | _(sem COMMENT ON TABLE — significado não documentado)_ | 15 colunas | migration |
| `application_rules` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `attendance_records` | _(sem COMMENT ON TABLE — significado não documentado)_ | 15 colunas | migration |
| `attrition_risk_snapshots` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `audit_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 23 colunas | migration |
| `backup_probes` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `badges` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `behavioral_baselines` | _(sem COMMENT ON TABLE — significado não documentado)_ | 17 colunas | migration |
| `benchmark_settings` | _(sem COMMENT ON TABLE — significado não documentado)_ | 4 colunas | migration |
| `blocked_ips` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `click_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `click_logs_partitioned` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2025_12` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2026_01` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2026_02` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2026_03` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2026_04` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2026_05` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2026_06` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2026_07` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2026_08` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2026_09` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2026_10` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2026_11` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2026_12` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2027_01` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2027_02` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2027_03` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2027_04` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2027_05` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `click_logs_partitioned_2027_06` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | types.ts |
| `coaching_nudges` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `colaboradores_espelho` | Espelho somente-leitura de colaboradores (Departamento_Pessoal_V3). CPF sempre mascarado. | 17 colunas | migration |
| `collaboration_connectors` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `collaboration_events` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `collaboration_settings` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | migration |
| `companies` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `company_rate_limit_overrides` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `company_region_history` | Trilha de auditoria de troca de regiao — exigencia de "data residency auditavel". | 7 colunas | migration |
| `company_regions` | Onde os binarios da empresa ficam. Sem linhas, a empresa usa a regiao padrao (`is_default`). | 9 colunas | migration |
| `compliance_controls` | Catalogo global de controles por norma. `check_key` liga o controle a medicao automatica do app. | 10 colunas | migration |
| `compliance_evidence` | Situacao de cada controle NA EMPRESA. Escrita pelo admin da propria empresa. | 11 colunas | migration |
| `compliance_frameworks` | Catalogo global de normas (SOC 2, ISO 27001, LGPD, ...). Sem tenant por desenho. | 11 colunas | migration |
| `contatos_empresa_espelho` | _(sem COMMENT ON TABLE — significado não documentado)_ | 18 colunas | migration |
| `cost_rates` | Preco por unidade de cada categoria de custo. `company_id` NULL = preco global. | 7 colunas | migration |
| `cron_secrets` | Segredos de cron: RLS ligada sem policy. Acesso somente por service_role. | 3 colunas | migration |
| `dashboard_layouts` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | migration |
| `data_regions` | Regioes de residencia de dados oferecidas. `storage_endpoint` NULL significa o bucket do projeto atual. | 6 colunas | migration |
| `data_retention_policies` | Retencao por tipo de dado. recordings = 7 dias: gravacao continua de tela do agente de desktop. | 8 colunas | migration |
| `departments` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | types.ts |
| `devices` | _(sem COMMENT ON TABLE — significado não documentado)_ | 15 colunas | migration |
| `dlp_classifiers` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `dlp_fingerprints` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `dlp_incidents` | _(sem COMMENT ON TABLE — significado não documentado)_ | 18 colunas | migration |
| `dlp_policies` | _(sem COMMENT ON TABLE — significado não documentado)_ | 14 colunas | migration |
| `dlp_redaction_log` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `dr_drills` | _(sem COMMENT ON TABLE — significado não documentado)_ | 18 colunas | migration |
| `dr_objectives` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `dsar_requests` | Pedidos do titular dos dados (LGPD art. 18). due_at nasce com o prazo legal de 15 dias; a triagem e do admin em /admin/dsar. | 16 colunas | migration |
| `edge_function_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `edr_acoes` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `edr_consoles` | _(sem COMMENT ON TABLE — significado não documentado)_ | 18 colunas | migration |
| `edr_deteccoes` | _(sem COMMENT ON TABLE — significado não documentado)_ | 19 colunas | migration |
| `employee_badges` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `employee_devices` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `employee_geofences` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | migration |
| `employee_locations` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | types.ts |
| `employee_points` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `employee_schedules` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `employee_status` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `employees` | _(sem COMMENT ON TABLE — significado não documentado)_ | 16 colunas | migration |
| `empresas_espelho` | Espelho somente-leitura de companies (Singu_V2). Fonte da verdade permanece no Singu; nunca editar aqui. | 21 colunas | migration |
| `entity_versions` | Armazena versões históricas de entidades para auditoria e rollback | 8 colunas | migration |
| `error_reports` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `evidence_export_items` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `evidence_exports` | _(sem COMMENT ON TABLE — significado não documentado)_ | 19 colunas | migration |
| `feature_flags` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `file_transfers` | _(sem COMMENT ON TABLE — significado não documentado)_ | 27 colunas | migration |
| `finops_monthly_snapshots` | Fechamento mensal do custo por empresa, para tendencia. O valor ao vivo vem de compute_company_finops. | 14 colunas | migration |
| `focus_settings` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | migration |
| `fonte_sync_runs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `forensic_case_activity` | Trilha append-only do caso forense: quem abriu, atribuiu, mudou prazo, fechou. | 7 colunas | migration |
| `forensic_case_events` | Evento vinculado a um caso forense. `source_id` e texto porque as fontes tem chaves de tipos diferentes. | 9 colunas | migration |
| `forensic_cases` | Caso forense: agrupa eventos de origens diferentes num incidente com dono, prazo e conclusao. | 15 colunas | migration |
| `geo_blocking_settings` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `geo_blocks` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `geofence_events` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | types.ts |
| `geofence_states` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | types.ts |
| `geofence_violations` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `geofences` | _(sem COMMENT ON TABLE — significado não documentado)_ | 18 colunas | migration |
| `incident_mitre_mapping` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `indicadores_360_chaves` | Chaves de leitura da porta indicadores-360 (Q70). Uma por consumidor; guarda so o hash sha256. | 7 colunas | migration |
| `indicadores_360_leituras` | Uma linha por chamada da porta indicadores-360. Prova da vigilia de 1 dia exigida pela E318. | 7 colunas | migration |
| `internet_access_rules` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `internet_access_settings` | _(sem COMMENT ON TABLE — significado não documentado)_ | 14 colunas | migration |
| `keystroke_details` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `keystroke_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `keystroke_logs_partitioned` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2025_12` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2026_01` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2026_02` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2026_03` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2026_04` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2026_05` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2026_06` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2026_07` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2026_08` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2026_09` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2026_10` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2026_11` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2026_12` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2027_01` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2027_02` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2027_03` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2027_04` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2027_05` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `keystroke_logs_partitioned_2027_06` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `live_view_audit` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `live_view_sessions` | _(sem COMMENT ON TABLE — significado não documentado)_ | 17 colunas | migration |
| `login_security_events` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `message_templates` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `mitre_techniques` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `mobile_activity_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `mobile_activity_logs_partitioned` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2025_12` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2026_01` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2026_02` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2026_03` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2026_04` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2026_05` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2026_06` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2026_07` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2026_08` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2026_09` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2026_10` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2026_11` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2026_12` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2027_01` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2027_02` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2027_03` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2027_04` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2027_05` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_activity_logs_partitioned_2027_06` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | types.ts |
| `mobile_devices` | _(sem COMMENT ON TABLE — significado não documentado)_ | 15 colunas | migration |
| `monitoring_settings` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `overtime_requests` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `password_reset_requests` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `permissions` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `plan_change_requests` | Solicitacoes de mudanca de plano criadas em /settings/billing e triadas pelo admin. | 12 colunas | migration |
| `plan_rate_limits` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `points_history` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `policy_acknowledgments` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `policy_exemptions` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `process_mining_settings` | _(sem COMMENT ON TABLE — significado não documentado)_ | 4 colunas | migration |
| `product_feedback` | Feedback de produto enviado pelo usuario (menu da conta). Somente insercao. | 9 colunas | migration |
| `productivity_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `productivity_logs_partitioned` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2025_12` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2026_01` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2026_02` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2026_03` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2026_04` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2026_05` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2026_06` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2026_07` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2026_08` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2026_09` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2026_10` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2026_11` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2026_12` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2027_01` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2027_02` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2027_03` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2027_04` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2027_05` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `productivity_logs_partitioned_2027_06` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | types.ts |
| `produto_tecnicas_espelho` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `produtos_espelho` | Espelho somente-leitura do catalogo de produtos (Promo_Gifts_V4), com tecnicas de personalizacao. | 12 colunas | migration |
| `profiles` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `projects` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `push_subscriptions` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `query_telemetry` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `rate_limit_alerts` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `rate_limit_buckets` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `rate_limit_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `rate_limit_settings` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `rate_limit_violations` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `recording_chunks` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `recording_sessions` | _(sem COMMENT ON TABLE — significado não documentado)_ | 21 colunas | migration |
| `report_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `report_signatures` | Assinaturas de laudo conferidas em /verify-report. Escrita so por service_role (edge issue-forensic-report). | 10 colunas | migration |
| `reports` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `risk_score_factors` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `role_permissions` | _(sem COMMENT ON TABLE — significado não documentado)_ | 4 colunas | migration |
| `roles` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `saved_filters` | Armazena filtros de busca salvos por usuário para cada tipo de entidade | 8 colunas | migration |
| `scheduled_reports` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `scim_tokens` | Token Bearer para o endpoint SCIM 2.0. Apenas o SHA-256 e guardado; o valor cru aparece uma vez. | 11 colunas | migration |
| `screen_captures` | _(sem COMMENT ON TABLE — significado não documentado)_ | 22 colunas | migration |
| `security_policies` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `security_violations` | _(sem COMMENT ON TABLE — significado não documentado)_ | 28 colunas | migration |
| `sensitive_keywords` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | migration |
| `session_recordings` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `settings_audit_log` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `siem_connectors` | _(sem COMMENT ON TABLE — significado não documentado)_ | 20 colunas | migration |
| `siem_delivery_log` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `siem_event_outbox` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `slack_delivery_events` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `slack_integrations` | _(sem COMMENT ON TABLE — significado não documentado)_ | 17 colunas | migration |
| `slack_notification_dlq` | _(sem COMMENT ON TABLE — significado não documentado)_ | 16 colunas | migration |
| `sso_group_role_mappings` | Traduz grupo do IdP (claim groups / SCIM Group) em papel do Sentinela no login e no push do SCIM. | 7 colunas | migration |
| `sso_identity_providers` | Provedor de identidade (SAML 2.0 ou OIDC) configurado por empresa para login federado. | 22 colunas | migration |
| `sso_provider_domains` | Dominios de e-mail por IdP. RLS habilitada; leitura so pelo admin da propria empresa. | 4 colunas | migration |
| `station_block_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `subscriptions` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `sync_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `tasks` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `team_members` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | migration |
| `teams` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `threat_intel_settings` | Collection TAXII 2.1 por empresa. Desligado por padrao: ligar e decisao do admin. | 8 colunas | migration |
| `time_entries` | _(sem COMMENT ON TABLE — significado não documentado)_ | 14 colunas | migration |
| `timesheets` | _(sem COMMENT ON TABLE — significado não documentado)_ | 15 colunas | migration |
| `user_companies` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | migration |
| `user_known_devices` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `user_risk_scores` | _(sem COMMENT ON TABLE — significado não documentado)_ | 14 colunas | migration |
| `user_roles` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | migration |
| `user_sessions` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `violation_actions` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `violation_comments` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `violation_disputes` | _(sem COMMENT ON TABLE — significado não documentado)_ | 18 colunas | migration |
| `violation_rules` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `webauthn_challenges` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `webauthn_credentials` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `webhook_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `webhooks` | _(sem COMMENT ON TABLE — significado não documentado)_ | 16 colunas | migration |
| `whatsapp_config` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `whatsapp_message_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `whatsapp_notification_settings` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `whatsapp_templates` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `whitelisted_ips` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `work_schedules` | _(sem COMMENT ON TABLE — significado não documentado)_ | 15 colunas | migration |
| `app_role` (enum) | admin, user, Admin, Analyst, Manager, User |  | banco |
| `siem_connector_type` (enum) | splunk_hec, microsoft_sentinel, syslog_cef, generic_webhook |  | banco |
| `siem_event_type` (enum) | security_violation, dlp_incident, ueba_anomaly, auth_event, policy_change |  | banco |
| `siem_outbox_status` (enum) | pending, sent, failed, dead_letter |  | banco |
| `user_role_type` (enum) | viewer, supervisor, manager, admin, super_admin |  | banco |
| `violation_rule_type` (enum) | blocked_site, blocked_keyword, blocked_app, blocked_file_extension, work_hours |  | banco |
| `DisplayServer` (TS) | x11 \| wayland \| not-linux |  | `desktop-agent/src/services/displayServer.ts` |
| `END_REASONS` (TS) | "user_stopped", "viewer_stopped", "os_stopped", "max_duration", "agent_shutdown", "error", |  | `desktop-agent/src/services/liveViewProtocol.ts` |
| `CloudFallbackReason` (TS) | sem_motor_local \| imagem_grande \| confianca_baixa |  | `desktop-agent/src/services/ocrCloud.ts` |
| `PermissionKind` (TS) | screen \| accessibility |  | `desktop-agent/src/services/permissions.ts` |
| `PermissionStatus` (TS) | granted \| denied \| not-applicable \| unknown |  | `desktop-agent/src/services/permissions.ts` |
| `EmptyStateType` (TS) | no-data \| no-results \| no-users \| no-files \| no-activity \| no-violations \| no-reports \| no-settings \| error \| offline \| no-permission \| coming-soon \| no-database \| no-filters \| no-schedule \| custom |  | `src/components/EmptyStates.tsx` |
| `HeatmapColorScale` (TS) | info \| success \| warning |  | `src/components/dashboard/heatmaps.tsx` |
| `ChartType` (TS) | line \| bar \| area \| pie |  | `src/components/dashboard/chart/ChartTypeSwitcher.tsx` |
| `AlertSeverity` (TS) | critical \| high \| medium \| low |  | `src/components/security/SecurityAlertsTab.tsx` |
| `LoginEventType` (TS) | login_success \| login_failed \| new_device \| logout |  | `src/components/security/SessionHistoryTab.tsx` |
| `StatusType` (TS) | active \| inactive \| pending \| success \| error \| warning \| info \| loading \| paused \| stopped \| online \| offline \| visible \| hidden \| locked \| unlocked \| secure \| insecure \| verified \| idle \| busy \| default |  | `src/components/ui/StatusBadge.tsx` |
| `PUBLIC_ROUTES` (TS) | ROUTES.LOGIN, ROUTES.REGISTER, ROUTES.FORGOT_PASSWORD, ROUTES.RESET_PASSWORD, ROUTES.VERIFY_EMAIL, |  | `src/constants/routes.ts` |
| `ADMIN_ROUTES` (TS) | ROUTES.ADMIN, ROUTES.ADMIN_USERS, ROUTES.ADMIN_ROLES, ROUTES.ADMIN_DEPARTMENTS, ROUTES.ADMIN_TEAMS, ROUTES.ADMIN_AUDIT, ROUTES.ADMIN_SECURITY, ROUTES.ADMIN_COMPLIANCE_FRAMEWORKS, ROUTES.ADMIN_SCREEN_PRIVACY, ROUTES.ADMIN_FINOPS, ROUTES.ADMIN_DISASTER_RECOVERY, ROUTES.ADMIN_FORENSICS, ROUTES.ADMIN_BE … |  | `src/constants/routes.ts` |
| `SETTINGS_ROUTES` (TS) | ROUTES.SETTINGS, ROUTES.SETTINGS_PROFILE, ROUTES.SETTINGS_SECURITY, ROUTES.SETTINGS_NOTIFICATIONS, ROUTES.SETTINGS_INTEGRATIONS, ROUTES.SETTINGS_BILLING, ROUTES.SETTINGS_API, |  | `src/constants/routes.ts` |
| `ToastVariant` (TS) | default \| destructive \| success \| warning \| info |  | `src/hooks/use-toast.ts` |
| `AIInsightType` (TS) | anomaly \| trend \| recommendation \| prediction |  | `src/hooks/useAIInsights.ts` |
| `AnomalySeverity` (TS) | low \| medium \| high \| critical |  | `src/hooks/useAnomalyDetection.ts` |
| `ProductivityCategory` (TS) | productive \| neutral \| unproductive |  | `src/hooks/useAppCategories.ts` |
| `AppType` (TS) | application \| website \| domain |  | `src/hooks/useAppCategories.ts` |
| `LANGUAGES` (TS) | "pt-BR", "en", "es" |  | `src/hooks/useAppConfigPage.ts` |
| `AppRuleStatus` (TS) | allowed \| blocked \| monitored |  | `src/hooks/useApplicationRules.ts` |
| `AppRuleCategory` (TS) | productivity \| communication \| entertainment \| development \| other |  | `src/hooks/useApplicationRules.ts` |
| `AUDIT_QUERY_KEY` (TS) | "audit-trail" |  | `src/hooks/useAuditTrail.ts` |
| `AUDIT_ACTIONS` (TS) | "create", "update", "delete", "view", "export" |  | `src/hooks/useAuditTrail.ts` |
| `BurnoutLevel` (TS) | low \| moderate \| high |  | `src/hooks/useBehaviorPatterns.ts` |
| `AttritionLevel` (TS) | low \| moderate \| high |  | `src/hooks/useBehaviorPatterns.ts` |
| `BulkActionType` (TS) | delete \| archive \| restore \| update \| export \| duplicate \| assign \| tag \| status |  | `src/hooks/useBulkActions.ts` |
| `NudgeTom` (TS) | pausa \| foco \| conversa |  | `src/hooks/useCoachingNudges.ts` |
| `SentimentoTom` (TS) | positivo \| neutro \| tensionado \| critico |  | `src/hooks/useCollaborationSentiment.ts` |
| `ColorBlindMode` (TS) | none \| protanopia \| deuteranopia \| tritanopia \| achromatopsia |  | `src/hooks/useColorBlindMode.tsx` |
| `CommandSearchResultType` (TS) | employee \| violation \| activity |  | `src/hooks/useCommandSearch.ts` |
| `ComplianceStatus` (TS) | compliant \| non-compliant \| partial |  | `src/hooks/useCompliance.ts` |
| `ComplianceSource` (TS) | medido \| plataforma \| nao_verificavel |  | `src/hooks/useCompliance.ts` |
| `EvidenceStatus` (TS) | pending \| met \| not_met \| not_applicable |  | `src/hooks/useComplianceFrameworks.ts` |
| `FingerprintAction` (TS) | alert \| redact \| block |  | `src/hooks/useDlpFingerprintsPage.ts` |
| `FingerprintSeverity` (TS) | low \| medium \| high \| critical |  | `src/hooks/useDlpFingerprintsPage.ts` |
| `DsarStatus` (TS) | pending \| in_progress \| fulfilled \| rejected \| cancelled |  | `src/hooks/useDsarRequests.ts` |
| `DSAR_TYPES` (TS) | { value: "access", label: "Acesso aos meus dados", artigo: "art. 18, II" }, { value: "portability", label: "Portabilidade", artigo: "art. 18, V" }, { value: "erasure", label: "Eliminação dos meus dados", artigo: "art. 18, VI" }, { value: "rectification", label: "Correção de dados", artigo: "art. 18, … |  | `src/hooks/useDsarRequests.ts` |
| `EdrFornecedor` (TS) | crowdstrike \| sentinelone \| defender |  | `src/hooks/useEdrConsole.ts` |
| `EdrAcao` (TS) | isolar_host \| liberar_host \| coletar_triagem \| varrer_host |  | `src/hooks/useEdrConsole.ts` |
| `PeriodoPontos` (TS) | 7 \| 30 \| all |  | `src/hooks/useEmployeeGamification.ts` |
| `SituacaoAtribuicao` (TS) | vigente \| futura \| encerrada \| substituida |  | `src/hooks/useEmployeeSchedules.ts` |
| `SEVERIDADES_VIOLACAO` (TS) | "critical", "high", "medium", "low" |  | `src/hooks/useEmployeeViolations.ts` |
| `ExportFormat` (TS) | csv \| excel \| pdf \| json |  | `src/hooks/useExport.ts` |
| `FeedbackCategory` (TS) | geral \| bug \| sugestao \| elogio |  | `src/hooks/useFeedback.ts` |
| … +215 linhas — lista completa em `context.json` | | | |

## Dados de referência (seed — planos, categorias, perfis fixos)

_nenhum item encontrado_

## Auditoria de consistência (código × schema) — trate como NÃO VERIFICADO

> `status`: inclui estados só de UI/realtime (ex.: `uploading`, `SUBSCRIBED`) que nunca vão ao banco — confira o arquivo antes de concluir que falta valor no enum.

| Tipo | Problema | Onde |
|---|---|---|
| status | valor `succeeded` para `state` usado no código não existe em nenhum enum do banco/TS | `compara:src/hooks/useLiveViewSession.ts` |
| status | valor `installed` para `state` usado no código não existe em nenhum enum do banco/TS | `compara:src/hooks/useServiceWorker.ts` |
| status | valor `half-open` para `state` usado no código não existe em nenhum enum do banco/TS | `compara:src/lib/circuitBreaker.ts` |
| status | valor `redacted` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/ScreenCapturesCard.tsx` |
| status | valor `no-text` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/ScreenCapturesCard.tsx` |
| status | valor `operational` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:src/components/dashboard/SystemStatusWidget.tsx`<br>`escreve:src/hooks/useDashboardWidgets.ts` |
| status | valor `SUBSCRIBED` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/hooks/useRealtime.ts` |
| status | valor `CHANNEL_ERROR` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/hooks/useViolationsRealtime.ts` |
| status | valor `TIMED_OUT` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/hooks/useViolationsRealtime.ts` |
| status | valor `configured` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/IntegrationSettingsPage.tsx`<br>`compara:src/pages/IntegrationsPage.tsx` |
| status | valor `done` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/ProjectsPage.tsx` |
| status | valor `mismatch` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/VerifyReportPage.tsx` |
| status | valor `strict_ok` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/VerifyReportPage.tsx` |
| status | valor `found_only` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/VerifyReportPage.tsx` |
| status | valor `restore_falhou` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/admin/DisasterRecoveryPage.tsx` |
| status | valor `Ativo` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:src/pages/dev/DesignSystemPage.tsx` |
| status | valor `Pendente` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:src/pages/dev/DesignSystemPage.tsx` |
| status | valor `Inativo` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:src/pages/dev/DesignSystemPage.tsx` |
| status | valor `pass` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:src/types/api.types.ts` |
| status | valor `failure` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:supabase/functions/siem-forwarder/index.ts` |
| status | valor `desligado` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:supabase/functions/sync-fonte-externa/index.ts`<br>`escreve:supabase/functions/sync-fonte-externa/behavior_test.ts` |
| status | valor `afastado` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:supabase/functions/sync-fonte-externa/behavior_test.ts` |
| status | valor `choose` para `step` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/MFAEnroll.tsx` |
| status | valor `qrcode` para `step` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/MFAEnroll.tsx` |
| status | valor `intro` para `step` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/PolicyAcknowledgmentDialog.tsx` |
| status | valor `camera` para `step` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/PolicyAcknowledgmentDialog.tsx` |
| status | valor `confirm` para `step` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/PolicyAcknowledgmentDialog.tsx` |
| status | valor `verify` para `step` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/security/MFAPhoneEnroll.tsx` |
| coluna | coluna `role` usada no código não existe no schema de `reports` |  |
| coluna | coluna `company_id` usada no código não existe no schema de `slack_notification_dlq` |  |
| coluna | coluna `full_name` usada no código não existe no schema de `employees` |  |
| coluna | coluna `user_id` usada no código não existe no schema de `employees` |  |
| tabela | tabela `a` usada no código não existe nas migrations/types do repo | `scripts/ai-context/cenarios.mjs` |
| tabela | tabela `contacts` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `dashboard_table` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `emails` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `fantasma` usada no código não existe nas migrations/types do repo | `scripts/ai-context/cenarios.mjs` |
| tabela | tabela `fixture_table` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `ghost_table` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `monitoring_policies` usada no código não existe nas migrations/types do repo | `src/hooks/useMonitoringPolicyConsent.ts` |
| tabela | tabela `monitoring_policy_consents` usada no código não existe nas migrations/types do repo | `src/hooks/useMonitoringPolicyConsent.ts` |
| tabela | tabela `payments` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `runtime_table` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `so_teste` usada no código não existe nas migrations/types do repo | `scripts/ai-context/cenarios.mjs` |
| tabela | tabela `t` usada no código não existe nas migrations/types do repo | `scripts/ai-context/cenarios.mjs` |
| tabela | tabela `t1` usada no código não existe nas migrations/types do repo | `scripts/ai-context/cenarios.mjs` |
| tabela | tabela `tabela` usada no código não existe nas migrations/types do repo | `scripts/inventario/gerar-banco.mjs`<br>`scripts/inventario/gerar-repo.mjs` |
| tabela | tabela `tools_runtime` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `tx` usada no código não existe nas migrations/types do repo | `scripts/ai-context/cenarios.mjs` |
| tabela | tabela `x` usada no código não existe nas migrations/types do repo | `scripts/ci/check-edge-error-exposure.unit.mjs` |
| rls | `cron_secrets`: RLS ligado sem nenhuma política → só service_role acessa |  |
| rls | `indicadores_360_leituras`: RLS ligado sem nenhuma política → só service_role acessa |  |
| rls | `security_policies`: front faz DELETE mas nenhuma política RLS permite DELETE → vai falhar/retornar vazio para usuários | `src/hooks/usePolicies.ts`<br>`src/hooks/usePolicyAcknowledgments.ts` |
| edge | edge function `dashboard-edge` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| edge | edge function `fixture-edge` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| edge | edge function `ghost-edge` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| edge | edge function `inexistente` invocada mas não existe em supabase/functions/ | `scripts/ai-context/cenarios.mjs` |
| edge | edge function `orphan-fn` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| edge | edge function `other` invocada mas não existe em supabase/functions/ | `scripts/ai-context/cenarios.mjs` |
| edge | edge function `runtime-fn` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| edge | edge function `runtime-missing` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| edge | edge function `send-email` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| edge | edge function `tools-edge` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `aceite_captura_vigente` chamada mas não definida nas migrations/types | `supabase/functions/agent-collector/consentRules.ts` |
| rpc | RPC `dashboard_rpc` chamada mas não definida nas migrations/types | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `demo` chamada mas não definida nas migrations/types | `scripts/supabase_snapshot/test_snapshot.py` |
| rpc | RPC `fixture_rpc` chamada mas não definida nas migrations/types | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `fn` chamada mas não definida nas migrations/types | `scripts/supabase_snapshot/snapshot.py` |
| rpc | RPC `ghost_rpc` chamada mas não definida nas migrations/types | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `is_admin` chamada mas não definida nas migrations/types | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `nome` chamada mas não definida nas migrations/types | `scripts/supabase_snapshot/snapshot.py` |
| rpc | RPC `r1` chamada mas não definida nas migrations/types | `scripts/ai-context/cenarios.mjs` |
| rpc | RPC `retry_talkx_recipient` chamada mas não definida nas migrations/types | `scripts/ci/check-edge-error-exposure.unit.mjs` |
| rpc | RPC `runtime_rpc` chamada mas não definida nas migrations/types | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `tools_rpc` chamada mas não definida nas migrations/types | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `transition` chamada mas não definida nas migrations/types | `scripts/ci/check-edge-error-exposure.unit.mjs` |
| rpc | RPC `transition_multiplix_dispatch` chamada mas não definida nas migrations/types | `scripts/ci/check-edge-error-exposure.unit.mjs` |
| rpc | RPC `transition_talkx_campaign` chamada mas não definida nas migrations/types | `scripts/ci/check-edge-error-exposure.unit.mjs` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `scripts/inventario/gerar-banco.mjs` |
| dinâmico | 2 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `scripts/regras_negocio/generate.py` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `src/components/LiveViewCard.tsx` |
| dinâmico | 7 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `src/hooks/useBulkActions.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `src/hooks/useMetrics.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `src/hooks/useRecordingSessions.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `src/hooks/useScreenshots.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `src/hooks/useVersions.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `src/test/data-contract.test.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `src/test/dataexport-wiring.test.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/analyze-activity/index.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/behavioral-baseline-builder/index.ts` |
| dinâmico | 2 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/data-retention-enforcer/index.ts` |
| dinâmico | 2 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/delete-user-data/index.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/export-data/index.ts` |
| dinâmico | 2 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/sync-fonte-externa/index.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/upload-recording-chunk/index.ts` |
| segurança | função `audit_trigger_func` é SECURITY DEFINER sem `set search_path` (risco de escalação) | `supabase/migrations/20261127090000_auditoria_integridade_e_user_roles.sql` |
| segurança | função `create_audit_log` é SECURITY DEFINER sem `set search_path` (risco de escalação) | `supabase/migrations/20251219190000_complete_audit_system.sql` |
| segurança | função `add_employee_points` é SECURITY DEFINER sem `set search_path` (risco de escalação) | `supabase/migrations/20251219210000_gamification.sql` |
| segurança | função `award_badge` é SECURITY DEFINER sem `set search_path` (risco de escalação) | `supabase/migrations/20251219210000_gamification.sql` |
| segurança | função `log_activity` é SECURITY DEFINER sem `set search_path` (risco de escalação) | `supabase/migrations/20260102000000_activity_logs.sql` |
| segurança | função `auto_log_activity` é SECURITY DEFINER sem `set search_path` (risco de escalação) | `supabase/migrations/20260102000000_activity_logs.sql` |
| webhook | edge function `sso-provision` processa eventos de webhook sem sinal de idempotência (evento duplicado = efeito duplicado) | `supabase/functions/sso-provision/index.ts` |

## Lacunas — o que este contexto NÃO consegue responder (perguntas para o dono do negócio)

- Nenhuma regra manual em `manual/`: prazos, limites, exceções comerciais, quem aprova o quê — só o negócio sabe.
- `security_violations.status` tem valores ['dismissed', 'investigating', 'open', 'resolved'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `security_violations.dispute_status` tem valores ['approved', 'pending', 'rejected', 'under_review', 'withdrawn'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `employees.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `webhooks.last_status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `password_reset_requests.status` tem valores ['approved', 'pending', 'rejected'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `projects.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `plan_change_requests.status` tem valores ['approved', 'cancelled', 'contacted', 'pending', 'rejected'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `dsar_requests.status` tem valores ['cancelled', 'fulfilled', 'in_progress', 'pending', 'rejected'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `evidence_exports.status` tem valores ['adulterado', 'pendente', 'selado', 'verificado'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `fonte_sync_runs.status` tem valores ['em_andamento', 'falha', 'parcial', 'sucesso'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `recording_sessions.status` tem valores ['completed', 'expired', 'failed', 'recording'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `application_rules.status` tem valores ['allowed', 'blocked', 'monitored'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `overtime_requests.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `webhook_logs.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `whatsapp_message_logs.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `violation_actions.previous_status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `violation_actions.new_status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `tasks.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `time_entries.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `employee_status.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `timesheets.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `attendance_records.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `siem_event_outbox.status` tem valores ['pending', 'sent', 'failed', 'dead_letter'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `siem_delivery_log.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `edge_function_logs.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `live_view_sessions.status` tem valores ['active', 'denied', 'ended', 'error', 'pending'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `live_view_sessions.consent_state` tem valores ['denied', 'granted', 'not_required', 'pending', 'timeout'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `violation_disputes.status` tem valores ['approved', 'pending', 'rejected', 'under_review', 'withdrawn'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `slack_notification_dlq.last_status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `whatsapp_templates.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `reports.status` tem valores ['completed', 'failed', 'generating', 'pending'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `report_logs.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `sync_logs.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `subscriptions.status` tem valores ['active', 'cancelled', 'inactive', 'past_due', 'trialing'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `compliance_evidence.status` tem valores ['met', 'not_applicable', 'not_met', 'pending'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `colaboradores_espelho.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `forensic_cases.status` tem valores ['closed', 'investigating', 'open', 'pending_action'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- `edr_acoes.status` tem valores ['enviada', 'falhou', 'pendente', 'recusada'] mas nenhum mapa de transições foi encontrado no código — a ordem permitida (ex.: pago → cancelado?) não está declarada.
- 219/249 tabelas sem `COMMENT ON TABLE` — o significado de negócio não está no schema: `security_policies`, `security_violations`, `settings_audit_log`, `keystroke_logs`, `agent_keys`, `click_logs`, `policy_acknowledgments`, `policy_exemptions`, `session_recordings`, `screen_captures`, `teams`, `employees` …
- Há tabelas usadas no código sem migration no repo — o schema real pode ter sido alterado pelo painel.

## Regras manuais presentes

_nenhuma — copie `manual/TEMPLATE-regras-de-negocio.md`_
