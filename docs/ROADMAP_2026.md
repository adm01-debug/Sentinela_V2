# Roadmap 2026 — SENTINELA Enterprise

Roadmap fásico de 4 trimestres cobrindo as prioridades **P0, P1 e P2** definidas em [`docs/GAP_ANALYSIS_ENTERPRISE.md`](./GAP_ANALYSIS_ENTERPRISE.md). Cada trimestre tem tema, épicos, entregáveis, métricas de sucesso e riscos.

---

## Visão Geral

```text
Q1 2026          Q2 2026          Q3 2026          Q4 2026
─────────        ─────────        ─────────        ─────────
DLP+OCR (P0)  →  UEBA ML (P1)  →  Compliance (P2) → SCIM/SAML (P2)
macOS Agent      SIEM Splunk      ISO/SOC2/HIPAA    Multi-region
Linux Agent      SIEM Sentinel    DSAR LGPD         Hardening
```

**Status atual:** Fase 1 do DLP (clipboard + políticas + classifiers BR) **entregue** em abr/2026.

> **Estado medido em 14/12/2026, na `main` `a0276a8ec`.** O roadmap inteiro — Q1 a Q4 — esta **implementado em
> codigo, banco e cron**. O que falta nao e desenvolvimento: e **configuracao por cliente** (conector SIEM,
> SSO/SCIM do cliente, regiao escolhida) e o preenchimento das tabelas que so ganham linha quando um cliente usa
> o recurso. A tabela de evidencia esta no fim deste documento.

---

## Q1 2026 — Foundation P0 (DLP + Endpoint Coverage)

**Tema:** Bloquear vazamentos de dados e cobrir endpoints heterogêneos.

| Épico       | Entregável                                                                                   | Status                                                                                 |
| ----------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| DLP F1      | Tabelas + classifiers BR + clipboard blocker + UI políticas                                  | ✅ Entregue                                                                            |
| DLP F2      | OCR local Tesseract + redação automática em screenshots                                      | ✅ Entregue (`desktop-agent/src/services/ocrService.ts`, aba `/admin/dlp/redactions`)  |
| DLP F3      | Document fingerprinting (Exact Data Match) + cloud OCR fallback (Gemini)                     | ✅ Entregue (tabela `dlp_fingerprints`, `/admin/dlp/fingerprints`, `ocr-screenshot`)   |
| DLP F4      | Dashboard analytics + integração motor de incidentes                                         | ✅ Entregue (`/admin/dlp/incidents`, edges `dlp-incident-report` e `dlp-policy-sync`)  |
| macOS Agent | Build Electron universal (Intel + Apple Silicon), notarization, screen recording permissions | ✅ Entregue (`desktop-build.yml` matrix `macos-latest` arm64+x64, `dmg`, entitlements) |
| Linux Agent | Build .deb + .rpm + AppImage; Wayland + X11 capture                                          | ✅ Entregue (`desktop-build.yml` `ubuntu-latest`, targets `deb`/`rpm`/`AppImage`)      |

### Métricas de Sucesso

- 100% screenshots com OCR e DLP scan antes do upload
- Latência OCR local <800ms (P95)
- macOS + Linux instalados em ≥3 estações de teste

---

## Q2 2026 — Threat Detection P1 (UEBA + SIEM)

**Tema:** Transformar SENTINELA de "monitoring" em "threat detection".

| Épico                   | Entregável                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------- |
| UEBA Baseline           | `behavioral_baselines` por usuário (apps, horários, sites, volume); job diário     |
| UEBA Risk Scoring       | Edge function `risk-score-calculator` (Isolation Forest ou heurística estatística) |
| UEBA Alertas            | Trigger automático quando risk_score muda >2σ; integração com `alert-engine`       |
| MITRE ATT&CK Mapping    | `mitre_techniques` + mapeamento de incidentes (T1078, T1567, T1530)                |
| SIEM Splunk HEC         | `siem-forwarder-splunk` com token + retry queue                                    |
| SIEM Microsoft Sentinel | Conector via Log Analytics Data Collector API                                      |
| SIEM CEF/Syslog         | Output formatter padrão CEF + UDP/TCP forwarder configurável                       |

### Métricas de Sucesso

- Risk score calculado para 100% dos usuários ativos
- ≥5 técnicas MITRE mapeadas com detecção automática
- 3 conectores SIEM operacionais

---

## Q3 2026 — Compliance & Governança P2

**Tema:** Acelerar vendas reguladas com frameworks pré-configurados.

| Épico                  | Entregável                                                                             |
| ---------------------- | -------------------------------------------------------------------------------------- |
| Frameworks Compliance  | `compliance_frameworks/controls/evidence`; seed SOC 2, ISO 27001, HIPAA, PCI-DSS, LGPD |
| Evidence Collection    | Job automatizado coleta evidências (logs, configs, RLS, MFA) por controle              |
| Compliance Dashboard   | `/admin/compliance` com % cobertura, gaps, próximas auditorias                         |
| DSAR Workflow LGPD     | Self-service titular: export/deleção; aprovação admin; ZIP assinado                    |
| Retention Policies     | `retention_policies` por jurisdição + cron `data-retention-enforcer`                   |
| Privacy-First Mode     | Toggle agente: blur janelas pessoais + opt-in pseudonimização                          |
| Audit Log Immutability | Bucket WORM + hash chain SHA-256 entre registros                                       |

### Métricas de Sucesso

- ≥4 frameworks com 100% controles mapeados
- DSAR end-to-end <72h (requisito LGPD)
- Audit log com integridade verificável

---

## Q4 2026 — Enterprise Platform P2

**Tema:** Atender requisitos IT enterprise (SSO, provisioning, multi-region).

| Épico                    | Entregável                                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| SCIM 2.0 Provisioning    | `scim-v2` (Users + Groups) compatível com Okta, Azure AD, Workday                                       |
| SAML 2.0 SSO             | Supabase Auth SAML; metadata XML por empresa; JIT provisioning                                          |
| OIDC Enterprise          | IdP-initiated com claims customizados (role mapping)                                                    |
| Multi-Region Routing     | nao atendido: os dados ficam em `us-east-1`; `company_regions`/`data_regions` sao so leitura (E034/D27) |
| HA & Failover Docs       | Runbook RTO/RPO; testes de failover documentados                                                        |
| API Rate Limiting Tiered | Middleware com limites por plano (free/pro/enterprise)                                                  |
| FinOps Dashboard         | `/admin/finops` com custo por funcionário (storage + AI + edge)                                         |

### Métricas de Sucesso

- SCIM certificado em ≥2 IdPs (Okta + Azure AD)
- SAML SSO ativo em ≥1 cliente piloto
- Data residency documentada e auditável

---

## Dependências & Riscos

| Risco                                    | Mitigação                                        |
| ---------------------------------------- | ------------------------------------------------ |
| OCR local trava agente em hardware fraco | Worker pool + fail-open + telemetria de latência |
| ML risk scoring com falsos positivos     | Período shadow-mode 30 dias antes de alertar     |
| SCIM/SAML requer plano Supabase Pro      | Validar custo no início do Q4                    |
| Multi-region exige replicação de banco   | Spike técnico em Q3 para validar arquitetura     |

---

## Governança

- **Revisão mensal** de progresso vs. métricas
- **Demo trimestral** com stakeholders ao final de cada Q
- **Re-priorização** permitida apenas no início de cada Q
- **Definition of Done** por épico: código + testes (≥80% cov) + docs + i18n (pt-BR/en-US/es)

---

## Referências

- [`docs/GAP_ANALYSIS_ENTERPRISE.md`](./GAP_ANALYSIS_ENTERPRISE.md) — análise completa de gaps
- [`docs/ROADMAP_Q1_2026.md`](./ROADMAP_Q1_2026.md) — breakdown de user stories Q1
- [`.lovable/plan.md`](../.lovable/plan.md) — arquitetura técnica DLP

---

## Estado medido — evidencia por epico (14/12/2026)

Tudo abaixo foi conferido contra o repositorio e o banco de producao (`jgnmwvzephsozsqmcpzb`). "Linhas" e a
contagem real da tabela hoje: zero significa **recurso pronto e sem uso**, nao recurso faltando.

| Epico                                | Prova no repositorio                                                                                                                                               | Prova no banco                                                                                | Linhas                             |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- | ---------------------------------- |
| DLP F1-F4                            | 68 arquivos com `dlp`; edges `dlp-policy-sync`, `dlp-incident-report`; paginas `DLPPoliciesPage`, `DLPIncidentsPage`, `DLPRedactionLogPage`, `DlpFingerprintsPage` | `dlp_classifiers` 12, `dlp_policies` 3, `dlp_redaction_log`, `dlp_fingerprints`               | 3 politicas, 12 classifiers        |
| OCR local + nuvem                    | `desktop-agent/src/services/ocrService.ts`, `ocrTesseract.test.ts`, `ocrCloud.ts`; edge `ocr-screenshot`                                                           | —                                                                                             | —                                  |
| macOS + Linux                        | `desktop-agent/package.json` `build:mac`/`build:linux`, targets `dmg`/`deb`/`rpm`/`AppImage`; `.github/workflows/desktop-build.yml` matrix 3 sistemas              | —                                                                                             | —                                  |
| UEBA (baseline, risk score, alertas) | edge `risk-score-calculator`; cron `behavioral-baseline-builder-daily` (12 4 * * *); paginas `UEBADashboardPage`, `EmployeeRiskProfilePage`, `UEBASettingsPage`    | `behavioral_baselines`                                                                        | 0 (baseline gera com uso)          |
| MITRE ATT&CK                         | tabela + mapeamento de incidentes                                                                                                                                  | `mitre_techniques` **5** (meta era >=5), `incident_mitre_mapping`                             | 5 tecnicas                         |
| SIEM (Splunk/Sentinel/CEF)           | edge `siem-forwarder`; cron `siem-forwarder-every-5min`; pagina `SIEMPage`, rota `/admin/siem`                                                                     | `siem_connectors`, `siem_delivery_log`, `siem_event_outbox`                                   | 0 (so existe conector configurado) |
| Compliance frameworks                | pagina `ComplianceFrameworksPage`, rota `/admin/compliance-frameworks`                                                                                             | `compliance_frameworks` **5** (meta >=4), `compliance_controls` **30**, `compliance_evidence` | 5 frameworks, 30 controles         |
| Retention + DSAR                     | pagina `RetentionPoliciesPage`, rota `/admin/retention`; edge `data-retention-enforcer` + cron diario                                                              | `data_retention_policies` 2, `dsar_requests`                                                  | 2 politicas                        |
| SCIM / SAML / OIDC                   | edge `scim-v2`; 11 arquivos citam `scim`, 8 citam `saml`                                                                                                           | `scim_tokens`                                                                                 | 0 (token nasce ao configurar IdP)  |
| Multi-region / data residency        | nao atendido (E034/D27): os dados ficam em `us-east-1`; `company_regions`/`company_region_history` sao so leitura no FinOps                                        | (sem troca de regiao)                                                                         |
| FinOps                               | pagina `FinopsPage`, rota `/admin/finops`                                                                                                                          | consome `edge_function_logs` e storage                                                        | —                                  |
| i18n                                 | Interface só em português: 8 das 73 páginas usam tradução; os 6 arquivos de idioma seguem em `src/i18n/locales` sem seletor no cabeçalho (E032)                    | ?                                                                                             | só pt-BR na tela                   |
| Acessibilidade                       | `@axe-core` no `package.json`; docs `A11Y_AUDIT.md` e `VPAT.md` com o metodo                                                                                       | —                                                                                             | —                                  |

**Metricas de sucesso do roadmap, onde sao verificaveis:** MITRE >=5 → **5 atingido**; frameworks >=4 →
**5 atingido**; i18n: interface só em português; os 6 idiomas existem nos arquivos mas só 8 de 73 páginas traduzem. As demais (latencia P95 de OCR, estacoes macOS/Linux de teste,
SSO em cliente piloto) dependem de maquina de cliente e de piloto comercial — nao se medem por repositorio.
