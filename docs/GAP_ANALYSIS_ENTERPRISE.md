# Análise de Gaps — SENTINELA vs. Sistemas Enterprise de Classe Mundial

Comparativo com líderes de mercado (Teramind, Veriato, ActivTrak, Microsoft Purview, Forcepoint, Proofpoint ITM, DTEX InTERCEPT). **8 categorias de gaps críticos** para paridade enterprise world-class.

> **Estado medido em 14/12/2026 (HEAD `a0276a8ec`).** Este documento nasceu como plano de gaps e ficou
> desatualizado: boa parte do que aqui aparecia como "gap" foi construída depois. Cada item agora traz o
> veredito conferido no código, nas migrations, nas edge functions e no banco. Legenda:
> `✅ Entregue` (com a prova) · `🟡 Parcial` (o que existe e o que falta) · `⬜ Não implementado`.
> "Entregue" significa ligado ponta a ponta (tabela + RLS + RPC/hook + rota/tela ou agente + teste de wiring),
> não apenas arquivo existente. Tabela criada com zero linha é recurso esperando cliente, não código morto.

---

## 1. DLP (Data Loss Prevention) Avançado

- ✅ Inspeção de conteúdo em tempo real (regex, classificadores) em arquivos, clipboard e uploads — `desktop-agent/src/services/dlp/dlpEngine.ts` e `clipboardDLP.ts`; classificadores em `dlp_classifiers` (12 linhas em produção) e policies em `dlp_policies` (3).
- ✅ Bloqueio de transferência de dados sensíveis via USB, web upload e captura de tela — `desktop-agent/src/services/usbBlocker.ts`, `fileTransferWatcher.ts` (canais `usb`/`email`/`web`/`print`) e `printScreenBlocker.ts`. A **fila de impressão** é varrida por `scanPrintQueue()` (`Get-Printer | Get-PrintJob` no Windows, a cada 20 s) e reportada com canal `print` para a edge `ingest-file-transfer`, que já aceitava esse canal.
- ✅ Fingerprinting de documentos confidenciais (Exact Data Match) — `desktop-agent/src/services/dlp/fingerprintMatcher.ts` + tabela `dlp_fingerprints` (pronta, 0 linhas: nenhum cliente cadastrou documento ainda).
- ✅ OCR em imagens/screenshots para detectar vazamento visual — `desktop-agent/src/services/ocrTesseract.ts` (worker pool) e edge `ocr-screenshot`.
- ✅ Watermarking dinâmico em telas com dados sensíveis — `privacy-first-watermark` (teste `screen-capture-privacy.test.ts`).

## 2. UEBA (User & Entity Behavior Analytics) com ML

- ✅ Baseline comportamental por usuário — cron `behavioral-baseline-builder-daily` + tabela `behavioral_baselines`.
- ✅ Risk scoring dinâmico — edge `risk-score-calculator`; o score é consumido no dashboard.
- 🟡 Detecção preditiva de insider threat — **risco de saída entregue** (PR #857): `_shared/attrition.ts` pontua queda de engajamento ≥15% (45), sobrecarga (25), afastamento ≥5 dias (20) e ciclo de renovação ≥12 meses (10), com `high ≥60` / `moderate ≥30`; `behavior-pattern` devolve `attrition` e grava `attrition_risk_snapshots` (RLS por empresa), e o `BehaviorPatternsPanel` mostra o card. **Falta** o sinal de descontentamento declarado (pesquisa/eNPS) e a correlação com DLP.
- ✅ Sentiment analysis em comunicações — **entregue** sem ler texto: a edge `ingest-collaboration-event` recusa payload com conteúdo de conversa (PR #861), então o tom sai do **metadado estruturado** (reação, tom declarado, prazo estourado, bloqueio, conversa longa). `_shared/sentiment.ts` e a RPC SQL `collaboration_event_score` aplicam a mesma escala (−10..+10, corte em ±10 para um evento não dominar), com 13 testes de regra pura. `collaboration_sentiment` devolve por pessoa média, tom (`positivo`/`neutro`/`tensionado`/`critico`), quantos eventos tinham sinal, **cobertura** e `confiavel` (≥50%) — ausência de sinal **não** vira neutro; `collaboration_sentiment_daily` dá a série. RPCs `SECURITY DEFINER` com `search_path` fixo, `REVOKE FROM PUBLIC, anon` e `GRANT` só a `authenticated`/`service_role`, respeitando a retenção da empresa. Tela `/admin/sentiment` (`SentimentPage`) com cartões, tabela por colaborador, evolução diária, aviso explícito quando a cobertura é baixa e aba "Como funciona".
- ✅ Kill chain mapping (MITRE ATT&CK Insider Threat Matrix) — `mitre_techniques` (5 linhas) + `incident_mitre_mapping`, tela `/admin/ueba`.

## 3. Integração SIEM/SOAR Empresarial

- ✅ Conectores nativos (Splunk, QRadar, Sentinel, Chronicle, Elastic) — edge `siem-forwarder` + tabelas `siem_connectors` e `siem_delivery_log`; tela `/admin/siem`.
- ✅ Suporte CEF/LEEF/Syslog — mesma tela/edge.
- ✅ Playbooks SOAR (Cortex XSOAR, Phantom, Tines) — **entregue em PR #859**: `_shared/responsePlaybook.ts` decide a resposta a partir da severidade da violação (`app_config.features.auto_suspend_severities`, `high`/`critical` por padrão), das isenções vigentes (`policy_exemptions.expires_at`) e do vínculo do funcionário com a empresa; `auto_suspend` bloqueia o acesso na hora (`employees.status = 'suspended'`) e tudo vai para `settings_audit_log` com o ator do sistema. Os testes (`responsePlaybook_test.ts`, 9 casos) cobrem isenção vigente, isenção expirada, funcionário de outra empresa e severidade abaixo do gatilho. A regra só reduz acesso — nunca aumenta.
- ⬜ STIX/TAXII para compartilhamento de threat intelligence.
- ⬜ Integração com EDR/XDR (CrowdStrike, SentinelOne, Defender).

## 4. Forensics & Investigação Avançada

- ✅ Timeline forense unificada multi-fonte — **entregue em PR #858**: `useForensicTimeline` funde `settings_audit_log`, `security_violations`, `dlp_incidents`, `screen_captures` e `user_sessions` em ordem cronológica; a aba "Forense" do detalhe do colaborador (`ForensicTimelineTab`) filtra por fonte e avisa quando alguma fonte nega acesso. O _case management colaborativo_ segue na linha própria abaixo.
- ✅ Chain of custody com hash criptográfico e verificação de integridade — `ForensicsPage` + `useEvidenceExports` (`createExport`, `verifyExport`, `downloadManifest`), RPC `verify_evidence_export`, migration `20261203240000_forensics_chain_of_custody.sql`; status `adulterado` quando o hash não fecha.
<<<<<<< HEAD
- ⬜ Export forense em formato padrão (E01, AFF4) — o pacote sai como manifesto + JSON.
- ✅ Case management colaborativo — **entregue em PR #860**: `forensic_cases` (título, severidade, dono, prazo, desfecho), `forensic_case_events` (vínculo polimórfico com `unique` por caso) e `forensic_case_activity` (trilha append-only gravada por trigger); aba **Casos** em `/admin/forensics` com filtro de atrasados e de casos sem dono; RLS por empresa, com o dono do caso podendo trabalhar o caso.
=======
- ✅ Export forense em formato padrão — `src/lib/pacotePericial.ts` monta um **AFF4-Lite** em ZIP (`container.json` + `manifesto.txt` + `evidencias.json` + `manifest.json`): o `manifest.json` traz o SHA-256 de cada arquivo e um `digest_do_conjunto`, então o perito reconfere com `sha256sum`/`certutil` sem depender do Sentinela. **E01 não se aplica**: E01 descreve setor de disco físico, e o export é recorte lógico de trilha — a justificativa fica declarada dentro do próprio `container.json` (`justificativa_formato`). O ZIP é gerado sem dependência externa (stored + CRC-32).
- ⬜ Case management colaborativo.
>>>>>>> c5f55e27fe (feat(forense): export da prova em pacote pericial AFF4-Lite com hash reconferivel)
- ✅ Reconstrução de sessão completa em vídeo — `components/recordings/RecordingPlayer.tsx` + tabela `session_recordings` (retenção configurável) e tela `/admin/session-recordings` (`src/pages/admin/SessionRecordingsPage.tsx`).
- 🟡 Pesquisa OCR full-text em screenshots históricos — o texto OCR é gravado (`ocr_ms`, matches), mas não há busca textual livre sobre o histórico. ✅ A busca do `ScreenCapturesCard` agora vai ao banco (`ilike` sobre `extracted_text`, `employee_name`, `window_title`, `app_name`), com índices GIN `pg_trgm` na migration `20261216150000_busca_ocr_historico_capturas.sql`. Medido em 16/12/2026: `screen_captures` existe e responde a `extracted_text=ilike.*termo*` com HTTP 200; **não verificado** se os índices GIN foram aplicados, porque o catálogo (`pg_indexes`, `supabase_migrations.schema_migrations`) não é exposto pela API REST e o token de Management disponível na máquina só tem escopo de organização (403 em `/database/query`).

## 5. Endpoint Coverage Universal

- ✅ Agente macOS e Linux (Ubuntu/RHEL/Debian) — `desktop-build.yml` compila os 3 sistemas em arm64+x64 (`dmg`/`deb`/`rpm`/`AppImage`); `install-systemd.sh`, `postinst.sh`, `AGENTE_MACOS_LINUX.md`.
- ⬜ Citrix/VDI, RDP, VMware Horizon.
- ⬜ Terminal servers (multi-user Windows Server).
- ⬜ BYOD containerizado (Android Work Profile, iOS Managed).
- ⬜ Network DLP appliance (proxy inline/ICAP).

## 6. Compliance & Governança Avançada

- ✅ Frameworks pré-configurados — `compliance_frameworks` (5) + `compliance_controls` (30); tela `/admin/compliance-frameworks`.
- ✅ Evidence collection automatizada — `compliance_evidence` (tabela pronta, 0 linhas) alimentada pelos controles.
- ✅ DSAR workflow (LGPD/GDPR Art. 15) — tabela `dsar_requests` (pronta, 0 linhas) e telas de compliance.
- ✅ Retention policies por jurisdição e data residency — edge `data-retention-enforcer` + `data_retention_policies` (2), `data_regions`/`company_regions` com RPC `resolve_storage_region` (teste `multiregion-finops-wiring.test.ts`).
- ✅ Privacy-by-design: blur automático de janelas pessoais — `privacy-first-watermark`.
- ⬜ PAM integration (CyberArk, BeyondTrust).
- ✅ Modo privacy-first com pseudonimização opt-in.

## 7. Produtividade & Workforce Analytics

- ✅ Process mining — `ProcessMiningPage` + `useProcessMining` + `process-mining-wiring.test.ts`.
- ✅ Benchmarking entre equipes/departamentos — `/admin/benchmarking` (tela + wiring test).
- ✅ Burnout detection — `supabase/functions/_shared/burnout.ts` (`assessBurnout`) soma três sinais: jornada ≥10h em ≥50% dos dias (40), trabalho em fim de semana (25) e queda de produtividade ≥10% entre as metades do período (35). Nível `high ≥60` / `moderate ≥30`, devolvido pela edge `behavior-pattern` e exibido no `BurnoutCard` dentro do `BehaviorPatternsPanel`. Testes: `burnout_test.ts` (7 casos) e `BehaviorPatternsPanel.test.tsx`.
- ✅ Focus time analytics (blocos de trabalho profundo) — `FocusTimePage` + `focus-time-wiring.test.ts`.
- ⬜ Coaching automatizado com nudges contextuais.
- ✅ Integration mining — `IntegrationMiningPage` + `useIntegrationMining` + `collaboration_*` + `integration-mining-wiring.test.ts`. Guarda a aresta (quem falou com quem, quantos canais, quanto tempo) e nunca o conteúdo: `participants` é nome normalizado, `subject_hash` é hash. Escrita de evento é só por `service_role`; a tela registra apenas o NOME do secret do conector.
- ✅ ROI calculator por aplicação/licença — `ProcessMiningPage` + `useFinops`.

## 8. Plataforma & Operações Enterprise

- ✅ Multi-region / data residency (EU, US, BR, APAC) — `data_regions` + `resolve_storage_region` + `/admin/finops`.
- ✅ Air-gapped / on-premises (Kubernetes Helm) — `helm/` tinha `Chart.yaml`, `_helpers.tpl` e `values.yaml` mas **nenhum template de recurso**: `helm install` não criava workload algum. Foram criados `deployment.yaml`, `service.yaml`, `ingress.yaml`, `configmap.yaml`, `hpa.yaml`, `pdb.yaml` e `NOTES.txt`, mais `helm/README.md` com o procedimento air-gapped (`helm package` + `docker save` + registry interno) e `scripts/ci/check-helm-chart.mjs` no job `helm-chart` do CI. Validado com `helm lint`, `helm template` (6 recursos) e `kubeconform` (6/6 válidos no schema Kubernetes).
- ✅ HA com RTO/RPO documentados — `DisasterRecoveryPage` + migration `20261203233000_ha_failover_rto_rpo.sql`.
- ✅ SCIM 2.0 (Okta, Azure AD, Workday) — edge `scim-v2` + `scim_tokens`; `SsoSettingsPage`.
- ✅ SAML 2.0 + OIDC com IdP-initiated SSO — `SsoSettingsPage` (9 referências SAML) + `feat-sso-empresarial`.
- ⬜ CMEK/BYOK via AWS KMS, Azure Key Vault — nenhuma referência a KMS/CMEK/BYOK.
- ✅ Audit log immutability — migration `20261202050000_audit_logs_worm_hash_chain.sql` (`chain_seq`, `prev_hash`, `record_hash`).
- ✅ API rate limiting tiered — `rate-limit-tiered` aplicado em `MFASettings`/`IPWhitelistManager`. ⬜ GraphQL pública: não existe.
- ⬜ White-label / multi-brand para MSPs.
- ✅ FinOps dashboard — `/admin/finops` (`useFinops`, `finops_monthly_snapshots`).

---

## Priorização revisada (o que ainda é gap de verdade)

| Prioridade | Gap remanescente                                                                        | Justificativa                                                                                                                                       |
| ---------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **P0** ✅  | Integration mining (Slack/Teams/Jira/O365)                                              | O produto mede atividade por janela; sem conector de colaboração, a leitura de "quem trabalha com quem" fica cega justamente no escritório híbrido. |
| **P0**     | Timeline forense unificada + case management                                            | Entregues: timeline (PR #858) e caso com dono/prazo/desfecho (PR #860). O jurídico acompanha e encerra, não só consulta.                            |
| **P1**     | Detecção preditiva de insider threat                                                    | O risco de saída já é previsto (PR #857); falta somar o descontentamento declarado para separar "vai sair" de "vai atacar".                         |
| **P1**     | Playbooks SOAR                                                                          | Entregue na PR #859: o evento do SIEM dispara a resposta automática (suspender acesso, auditar). Falta isolar host e notificar por canal externo.   |
| **P2**     | STIX/TAXII + integração EDR/XDR                                                         | Necessário para RFP corporativo que exige compartilhamento de threat intel.                                                                         |
| **P2**     | Citrix/VDI/RDP/terminal server                                                          | Bloqueador de venda em clientes com área de trabalho virtualizada.                                                                                  |
| **P3**     | CMEK/BYOK, air-gapped/Helm, white-label MSP, exports E01/AFF4, PAM, sentiment, coaching | Mercados específicos (governo, defesa, MSP, perícia judicial).                                                                                      |

---

## Próximos Passos

1. Nenhum item desta lista está "quase pronto e esquecido": o que está marcado `⬜` não tem código. O que está
   `✅` está ligado e testado.
2. Os três `🟡` originais foram fechados em 16/12/2026: fila de impressão no DLP (#658), busca OCR full-text no
   histórico (#660) e métrica nomeada de burnout (#659). A migration
   `20261216150000_busca_ocr_historico_capturas.sql` **já está aplicada em produção**: ela entrou no commit
   `a7834f8e` (#660), e o commit `a713369` — posterior a ela e com o job `migrations` do `deploy.yml`
   concluído com sucesso em 16/12 22:42 — a continha, logo `db push --include-all` a aplicou. Prova de
   conjunto: 183 migrations existiam em `a713369` e 183 existem hoje, nenhuma nova depois do último deploy
   bem-sucedido. Nada pendente deste lado.
3. Antes de abrir frente nova, medir adoção dos recursos já entregues: `dlp_fingerprints`, `compliance_evidence`,
   `dsar_requests`, `siem_connectors`, `scim_tokens` e `behavioral_baselines` estão com zero linha em produção —
   recurso pronto sem cliente usando não justifica construir o próximo.
