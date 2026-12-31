# Apêndice: excluídos do plano

## Itens em aberto que ficam sem etapa

<!-- prettier-ignore-start -->

| ID | Item | Motivo |
| --- | --- | --- |
| LB-1277 | Camada de serviço webhookService continua sem consumidor | conferido em 31/12, o serviço está em uso: `src/hooks/useWebhooks.ts:4,69-138` o chama e `WebhooksPage.tsx:28` usa o hook |
| RM-0059 | Syslog por UDP/TCP não existe: o endereço é aceito no cadastro e… | já resolvido no código. O formulário recusa udp:// e tcp:// (`src/hooks/useSIEMPage.ts:282-291`); a frase do GAP sai com o GA-0106 (pacote F). |

<!-- prettier-ignore-end -->

## Planejados que já terminaram ou não serão feitos

204 linhas dos documentos de origem, cada uma com o motivo. Onde o ID traz intervalo, a linha agrupa um bloco do documento.

<!-- prettier-ignore-start -->

| ID | Item | Motivo |
| --- | --- | --- |
| AA-0001..0006 | ADR 001 a 006 (React, Supabase, Tailwind, Zustand, React… | decisões vigentes; numeração tratada em AD-0008 |
| AE-0017 | Ampliar canais de DLP | vai em EA-0425 |
| AE-0076 | Integração com SIEM | concluído; ver EA-0552 |
| AE-0077 | App móvel nativo | decisão registrada em `docs/MOBILE_APP.md`; restos em EA-0403 |
| AF-0001 | Linhas ✅ de telas existentes em AUDITORIA e FUNCIONALIDADES | Conferidas por amostra ou cobertas por outro item |
| AG-0010..0102 | Postura, comunicação e fluxo Git | regra permanente de trabalho, não é pendência |
| AJ-0067 | Partição de tabelas de alto volume | abandonado de propósito em 22/12 (20261222210000), sem resíduo além dos tipos (BD-0056) |
| AK-0001..0039 | Chaves de API | conferido: `agent_keys` e validate-agent-key existem; sem promessa falsa |
| AR-0012..0026 | Detalhe da violação, testes de guard e chaves de API | concluídos: rotas em `AppRoutes.tsx:262` e :268 |
| BD-0075..0106 | Regras de DDL e leitura do ledger | regra vigente; ledger 202 x 202 em 31/12 |
| BD-0214..0230 | Trilha oficial `audit_logs` e escrita fechada | concluído: triggers e grants no retrato |
| BX-0034 | 2 contatos com o nome do CRM antigo | dado comercial do Singu, não é dependência |
| DI-0163..0169 | Regras de infraestrutura | regra permanente |
| DK-0057..0071 | Regras do agente desktop | regra permanente; caminho dos HTML guardado por `rendererAssets.test.ts` |
| DO-0001..0076 | Docker e Compose | conferido: documento coerente com Dockerfile, composes e k8s |
| DR-0107..0148 | Checklists de failover e de simulado (12 caixas) | processo repetível; o que falta executar está em DR-0016 |
| EA-0361 | Página AlertRuleCreatePage sem rota | concluído: arquivo não existe e /alerts/rules/new está em `AppRoutes.tsx` |
| EA-0363 | HeroMetrics com números sorteados | concluído: arquivo removido |
| EA-0364 | Páginas de simulação | concluído: só entram com `import.meta.env`.DEV (`AppRoutes.tsx:159`) |
| EA-0367 | 350 hooks sem consumidor | fora deste pacote: tratado em orfaos-src/orfaos-decisoes; hoje há 180 arquivos em src/hooks |
| EA-0393 | Departamentos sem RLS | concluído como descrito (4 políticas); ver privado |
| EA-0417 | Ações e comentários em violação | concluído: `useViolationActions.ts:114` e `useViolationComments.ts:74` gravam; vazio por falta de uso |
| EA-0418 | Disputas e escalonamento | concluído: job 32 ativo a cada 15 min e tela grava em `violation_disputes` |
| EA-0420..0421 | Políticas e incidentes DLP vazios | fluxo existe (dlp-policy-sync, dlp-incident-report, agent-collector); depende de EA-0402 |
| EA-0424 | Fingerprint de documento | concluído: `useDlpFingerprintsPage.ts:291` grava e `dlp-policy-sync/index.ts:129` entrega ao agente |
| EA-0428 | Eventos e estados de cerca | concluído: `check-geofence/index.ts:214,227` grava os dois; fonte de posição está em EA-0427 |
| EA-0429 | Log de auditoria apontando para tabela vazia | concluído: 11 gatilhos `audit_*` e `audit_logs` com 3 linhas |
| EA-0430 | Aceite de políticas | concluído: PolicyGate e `PolicyAcknowledgmentDialog.tsx:66-85` gravam; vazio por falta de uso |
| EA-0431 / EA-0633 | Trilha imutável com encadeamento | concluído: `audit_logs_seal`, `audit_logs_worm` e `verify_audit_chain` no banco |
| EA-0438..0439 | Folhas e escalas | concluído: `TimesheetsPage.tsx:115` e `useEmployeeSchedules.ts:103` gravam |
| EA-0442 | Projetos e tarefas | concluído: `ProjectsPage.tsx:141,169` |
| EA-0449 | Perfil de risco individual | depende só de EA-0448 e EA-0402; tela lê a fonte certa |
| EA-0452..0453 | Insights no painel e busca em linguagem natural | concluído: AIInsightsPanel em `AIAnalysisPage.tsx:177` e `useCommandSearch.ts` chama a edge |
| EA-0461..0462 | Relatórios gerados e customizados | concluído: tabela reports, generate-report e CustomReportsPage ligados |
| EA-0465 / EA-0630 | DSAR | concluído: /admin/dsar, export-data e delete-user-data com chamador |
| EA-0483 | 38 edges sem chamador | concluído: removidas na #305 e #312 |
| EA-0484 | 2 edges invocadas e ausentes | concluído: award-gamification-points e sync-whatsapp-templates estão ACTIVE |
| EA-0516 / §5.3 | Banco fora do repositório | concluído: 202 migrations = 202 aplicadas |
| EA-0521 | Particionamento | encerrado de propósito em 22/12 (migration 20261222210000) |
| EA-0523 | Buckets sem objeto | vazio por falta de coleta; ver EA-0402 |
| EA-0530 / EA-0573..0578 | CI vermelho, testes e e2e sem execução | concluído: jobs quality, test, deno e e2e em `ci.yml` |
| EA-0532..0533, 0535 | Deploy AWS, workflow móvel e varredura diária falhando | concluído: `cd.yml` e `mobile-build.yml` não existem; security-scan ativo |
| EA-0540 | Husky | concluído: prepare = husky |
| EA-0551 | Webhooks de saída | concluído: tela com evento, teste e log; vazio por falta de cadastro |
| EA-0552 / EA-0625..0627 | SIEM Splunk, Sentinel e CEF | concluído: siem-forwarder com job a cada 5 min; vazio por falta de conector |
| EA-0554..0555, 0557 | Teams, banco externo e licenciamento | edges removidas na #305; o banco externo foi substituído por sync-fonte-externa |
| EA-0621..0624 | Linha de base, risco, alerta e MITRE do roteiro | existem; pendências em EA-0448 e EA-0450 |
| EA-0629 | Coleta automática de evidências | concluído: checadores em `useComplianceFrameworks.ts` e `compliance_evidence` |
| EA-0634 | SCIM 2.0 | concluído: scim-v2 e tokens em SsoSettingsPage; sem uso |
| EA-0639 | Limite por plano | existe no banco; alcance real em EA-0381 |
| EA-0641 | Perícia e cadeia de custódia | concluído: /admin/forensics, `evidence_exports` e casos forenses |
| EA-0973 | Limite de bundle irreal | concluído: guarda novo mede caminho crítico e total (`scripts/check-bundle-size.sh:14-15`) |
| GA7-0003..0039 | Guia de integração por API | já corrigido e coerente com o código; a API v1 planejada pertence a outra fonte |
| GA-0078 | Helm / on-premises | Entregue; nunca implantado, sem demanda |
| GC-0009..0072 | Correções históricas do perímetro e do deploy | histórico; o que ficou falso está em AG-0127 |
| GI-0034 | Contagem animada dos indicadores | entrou pela #1057 |
| GI-0036 | Cabeçalho único nas telas de segurança (E090) | marcada [x] no `PLANO-150.md:157`; design tem plano próprio |
| GI-0037 | Etapas E041-E047 (#1001 e #1044) | escopo do plano de design; marcas já na main |
| GI-0039..0042 | PRs antigas de CI, workflows e dependências | incorporadas ou superadas |
| GI-0055 | Ramo contexto | ramo de serviço, não apagar |
| GI-0067..0076 | Andaime de outro produto e remoções deliberadas | nada a resgatar |
| GI-0084..0092 | TODO, testes desligados e migrations só no repositório | nenhum achado |
| GI-0115..6214 | 6.102 arquivos apagados na história | A ou D no inventário; a exceção (100 que existem) está em GI-0111 |
| GI-6216..6326 | Lista nominal de PRs e complemento | histórico; correção de rótulo em GI-0111 |
| GN-0007 | Instalação por Docker | correta; só o bun install entra em MR-0063 |
| IR-0033..0171 | Quadros de triagem, resposta e pós-incidente | modelo de processo; o arquivo já declara que os papéis são alvo |
| LB-0020 | Banco: `entity_versions`, `whatsapp_templates`, `check_permission` | concluído: tabelas vivas em tables/public; `check_permission` removida (20261210030000) |
| LB-0050..0055 | Contratos front x banco (#189 a #195) | concluído: OrgChartPage não consulta `company_id` em departments (`src/pages/OrgChartPage.tsx:162-163`) |
| LB-0070 | 6 hooks mortos em tabela inexistente | concluído: useWhatsAppSettings e useRateLimitSettings não existem mais; os demais têm tela |
| LB-0116 | Migrations automáticas no deploy | concluído: `deploy.yml:41-92` |
| LB-0170 | Segredo literal nos comandos do cron | concluído: `cron.md`, todos leem `cron_secrets` |
| LB-0185 | 'Encerrar dispositivo' não derruba o login | limite conhecido e avisado na tela: `SessionDevicesPanel.tsx:57-60` |
| LB-0196 | 49 erros de tipo congelados nas edges | concluído: `scripts/ci/deno-check-baseline.json` issues [] |
| LB-0231..0268 | 132 componentes órfãos e cartões de equipe | concluído: UserMenu, SessionPlayback, SimulateViolationButton e DashboardTooltip não existem; 4 cartões em… |
| LB-0305 | `search_path` em funções SECURITY DEFINER | concluído: 20261212230000 |
| LB-0329 | PolicyGate e aceite com `user_id` | concluído; falha aberta é desenho deliberado |
| LB-0427 | Falsos órfãos | histórico; arquivos duplicados já removidos |
| LB-0490 | 3 edges sem gate de autenticação | concluído: requireUserOrServiceRole em `process-violation-alert/index.ts:265` |
| LB-0551 | break do verify-production-deploy e PR #255 | concluído: `deploy.yml` reescrito |
| LB-0559..0608 | 38 funções sem referência | concluído: removidas; as mantidas têm chamador, menos mcp-query (LB-0285) |
| LB-0633 | Ordem do deploy sem needs | concluído: `deploy.yml:102` e 140 |
| LB-0643 | 42 a 46 edges sem gate para decidir | concluído: `scripts/ci/edge-gate-baseline.json` só tem 5 exceções justificadas |
| LB-0756 | Filas de SIEM e de incidente DLP sem consumidor | concluído: siem-forwarder job 37; `_shared/dlpAlert.ts:115` |
| LB-0765 | Endereço udp/tcp aceito no cadastro de SIEM | concluído: `src/hooks/useSIEMPage.ts:275-289` recusa |
| LB-0768 | Dados fictícios no bundle | concluído: SimulateViolationButton removido |
| LB-0795 | OCR e fingerprint no agente | já existia; não reimplementar |
| LB-0812 | 5 hooks `use*Page` sem consumidor | concluído: os 5 não existem mais |
| LB-0817..0842 | Reauditoria dos 575 órfãos | histórico; ver LB-0417 |
| LB-0844 | DepartmentDetailPage com N/A fixo | concluído em 08/12 |
| LB-0880 | Menu do celular morto no dashboard | concluído: `src/layouts/MainLayout.tsx:55` |
| LB-0898 | SecurityBadge órfão | concluído: `Header.tsx:31,240` com SecurityProvider |
| LB-0929..0963 | `capture_url` bruto em 5 pontos | concluído na main; sobra só o LB-0948 |
| LB-0965..0987 | não religar o gravador | superado: ligado em 12/12 e com aceite desde 22/12; o que resta está em LB-1089a |
| LB-1026..1072 | 18 worktrees e PRs #449-#583 | histórico, nada perdido |
| LB-1096..1143 | 22 branches classificadas | histórico; todas arquivadas em tag |
| LB-1162..1191 | JWT antigas desativadas e crons migrados | concluído; `cron.md` sem chave no comando |
| LB-1253 | RecentActivityWidget e RecentViolations | os arquivos não existem mais em src |
| LB-1279 | AddEmployeeDialog e SecurityAuditLog | os arquivos não existem mais em src |
| LB-1290..1317 | 27 PRs fechadas sem merge | histórico, conteúdo incorporado |
| LB-1322 | RLS nas tabelas | concluído na data; os avisos atuais são de outro pacote |
| LB-1360..1410 | 84 PRs antigas e os 54 arquivos da #12 | histórico; SessionPlayback substituído por `RecordingPlayer.tsx` |
| LB-1419..1422 | `API_URL`, testes com grep, token Vercel, workflow Sicoob | feitos ou obsoletos |
| LB-1434..1451 | replay das migrations | concluído: 202 no repo = 202 aplicadas |
| LB-1453 | `_arquivo_gamification_leaderboard` (7 linhas) | mantida de propósito pela regra 'guardar tudo'; já coberta pelo expurgo LGPD |
| LB-1474..1548 | 125 refs, 33 PRs fechadas | histórico, nada perdido |
| LB-1551..1577 | 178 caixas dos `PLANO_*` | planos históricos com aviso no topo; reais aproveitados em LB-1564, 1566 e 1569 |
| LB-1567 | 8 idiomas novos | produto novo, nunca começado; já há 6 idiomas |
| LB-1568 | clustering, NLP e previsão extras | produto novo; predict-anomaly e trend-forecasting já existem |
| LB-1570 | Notion e Zapier | produto novo; Slack, Teams e Jira entraram na #861 (outro pacote) |
| LB-1595..1667 | 942 commits inalcançáveis e 254 stashes | histórico, nada perdido |
| LB-1669..1689 | 9 docs que citam arquivo inexistente | citações históricas legítimas |
| LB-1747 | ComposedChart, Treemap, FunnelChart, GaugeChart | nenhuma tela pede; escrever só sob demanda |
| LB-1748 | 19 `Form*` do v20 | nunca existiram aqui; primitivos equivalentes em src/components/ui |
| LB-1750 | FeatureFlag/Subscription/Onboarding/Maintenance/Role/OwnerGu… | sem plano de cobrança ou manutenção; flags já governam telas (#1026-#1029) |
| LB-1781 | Varredura de segredo no código | Histórico; sem pendência descrita |
| LB-1839 | Avisos de documento histórico nos 6 relatórios | Concluído: avisos presentes e datados |
| LB-1869 | 19 tabelas da `AUDITORIA_FUNCIONALIDADES` | Concluído: conferência de existência |
| LB-1906 | 261 a 289 referências arquivo/vigia e 29 componentes da… | Histórico preservado; não apagar |
| LB-1958 | MITRE com 5 técnicas | Meta de 5 atingida; ampliar seria melhoria genérica |
| LB-2004 | Experimentos visuais css-utility e dark-bgstripes | Abandonados de propósito, sem resíduo |
| LB-2020 | Cinco rotas sem link | Falso alarme já provado |
| LB-2086 | Caixas dos dois planos históricos (214 + 18) | Tratadas nas fontes próprias; aqui são registro |
| LB-2124 | Auditoria de branches e PRs de 16, 21 e 24/12 | Concluído: branches arquivadas com tag |
| LB-2176 | 6 tabelas sem CREATE TABLE no histórico | Resolvido pela #614 e #615 |
| LB-2212 | 178 itens do `PLANO_IMPLEMENTACAO_COMPLETO` | Declarados cumpridos; conferência pertence a outro pacote |
| LB-2232 | Storybook e src/design-system | Não fazer: ninguém pediu |
| LB-2241 | Edge dlp-fingerprint-upload | Não fazer: decisão de segurança, o hash roda no navegador |
| LB-2326 | Empacotar Windows dentro do WSL | Limitação de ambiente; o CI usa runner Windows |
| LB-2394 | isTokenExpired sem consumidor | Não ligar; sai junto com os órfãos (LB-2379) |
| LB-2400 | Correção das 4 passagens sobre gravação desligada | Concluído no próprio documento |
| LB-2461 | 11 branches antigas no remoto | Concluído em 24/12 |
| LB-2513 | Flags sem nenhum consumidor | Superado pelas #1026 a #1029; o que restou está em LB-2515a, b e c |
| MG-0017..0250 | SQL do plano de migração | tudo criado por migrations próprias; o arquivo em si é o item MG-0001 |
| MO-0015 | Requisitos do app móvel | Dependem da decisão MO-0003 |
| OD-0007 | circuitBreaker sem consumidor | ligado em `useMapboxToken.ts:79` |
| OS-0098..0202 (46) | 46 dos 105 órfãos | já apagados do repositório (conferidos um a um) |
| OS-0106,0108,0164,0117,0119,0159,0176,0180 | Órfãos que ganharam uso | alcançáveis de `main.tsx` em 31/12 |
| OS-0285..0287 | Itens A: idiomas, editar equipe e aviso de monitoramento | ligados; o alcance da tradução está em PI-0227 |
| PC-0043..0081 | Documentação (13), configuração Playwright e estrutura e2e | concluído com outros nomes; conferido em docs/, `playwright.config.ts` e e2e/ |
| PC-0083..0100 | Storybook (12 itens e 157+ stories), PV 122-147, PF… | não fazer: escolha de ferramenta; design system em `docs/DESIGN_SYSTEM.md` e galeria em src/pages/dev |
| PC-0102..0117 | Pasta src/design-system (10), PX 41-50 | existe por variáveis CSS, Tailwind e components/ui; pasta paralela duplicaria o tema |
| PC-0119..0135 | Testes de hooks (127), PX 67-319 (253), PQ 133-249 (117) | histórico: a maioria dos hooks foi removida; 219 arquivos de teste hoje |
| PC-0137..0155 | Gráficos: 9 tipos existem em components/charts; Gauge… | concluído no essencial; os 4 que faltam não têm tela que peça |
| PC-0157..0177 | Componentes `Form*` (13), PW 21-40 | existe via react-hook-form e `components/ui/form.tsx` |
| PC-0181..0192 | Segurança (10): CSP, limite no front, refresh, aviso de… | existem; ressalvas nos itens SA-0052 e RL-0090 e na lista privada |
| PC-0194..0205 | Performance: divisão por rota, virtualização, análise de… | concluído (lazy em AppRoutes, bundle-check no CI); web vitals virou PC-0204 |
| PC-0207..0218 | Acessibilidade (10), PW 221-245, PQ 481-500 | skip link, foco, movimento reduzido e axe existem; resto em AA-0031 e AA-0033; alto contraste é visual (fora… |
| PC-0220..0231 | PWA avançada: background sync, Share Target, Badge… | não fazer: sem caso de uso; push e página offline existem |
| PC-0233..0254 | 8 a 12 idiomas extras (japonês, chinês, árabe etc.), PW… | não fazer: decisão de idioma está em IN-0003 |
| PC-0256..0267 | IA (10): agrupamento, busca semântica, assistente, preditivo | entregue em parte por predict-anomaly, trend-forecasting, sentimento e coaching; o resto é produto novo |
| PC-0269..0280 | GA4, Mixpanel, Amplitude, teste A/B, funil | não fazer: decisão de negócio, sem começo |
| PC-0282..0293 | Teams, Jira, GitHub, GitLab, Azure DevOps, Notion, Zapier… | não fazer: integrações novas; webhook genérico e Slack existem |
| PC-0295..0306 | CI/CD (10), PX 1-20 e 418-422, PQ 401-412 | concluído: 14 workflows, Docker e helm; sobras em PQ-0742, KU-0013 e SP-0052 |
| PC-0310..0507 | Fases, horas, métricas e checklist final (32 caixas) | histórico, repete as categorias acima |
| PD-0018 | Migrations repetidas entre PRs | sem conflito; todas aplicadas |
| PD-0098 | Quatro decisões pedidas ao dono | todas tomadas e aplicadas |
| PF-0061..0277 | Testes de utils, services, contexts, 54 páginas e 168… | histórico: lista de outro repositório; nomes não existem aqui |
| PF-0315..0346 | 26 documentos enterprise (itens 275-300), PV 148-167 | existem, exceto `LOAD_TESTING` e `PENETRATION_TESTING` (não fazer: sem teste executado) |
| PF-0350..0375 | 20 specs E2E (301-320) | 2FA, papéis e reset cobertos; fluxos com valor foram para PX-0403 |
| PF-0411..0431 | Testes de libs (15) | histórico: a maior parte dos arquivos não existe aqui |
| PF-0452..0466 | App móvel (9) e PW-0335..0364 (17) | não fazer aqui: app não existe; decisão já registrada em `docs/MOBILE_APP.md` |
| PF-0470..0487 | Testes de 113 edge functions, PX 356-380, PQ 320-380 | histórico: hoje são 64, com guard de cobertura (`edge-functions-covered.mjs`) |
| PF-0491..0507 | K8s, Helm e Terraform (11 arquivos) | não fazer antes da decisão KU-0013 |
| PI-0072 | Terminar o particionamento mensal | dono encerrou em 22/12 (20261222210000); refazer só com volume |
| PI-0087..0124 | 50 PRs fechadas sem merge | histórico: nenhuma perda; a #786 entrou |
| PI-0170..0181 | Contagens de tabelas, funções e edges de 18/12 | substituídas pela varredura de 31/12 nos itens PI-0179, PI-0180 e PI-0183 |
| PI-0253..0323 | 18 branches e 17 PRs fechadas | histórico: tudo na main ou pior que ela |
| PI-0343c | Agendar `cleanup_old_activity_logs(90)` | não fazer: regra do dono de guardar tudo (20261221120000) |
| PI-0353 | Restaurar de novo o ranking de gamificação | concluído: `employee_points` e `points_history` com 7 linhas |
| PI-0369..0445 | 102 PRs fechadas sem merge | histórico; dois pontos da #12 recusados com motivo técnico |
| PI-0456..0468 | Seis PRs abertas em 18/12 | todas incorporadas ou superadas (#786, #787, #798 no log da main) |
| PI-0484..0503 | RPC órfã e buraco de RLS nas 235 tabelas | nenhum achado na época; histórico |
| PI-0512..0599 | Teste de completude, 51 bumps e branches | histórico sem resíduo |
| PI-0601..0635 | Linha de base negava a gravação ligada | corrigido: `_linha-de-base.md:1158` e :1346 |
| PI-0647..0666 | Regressão por revert (PolicyGate e cron do SLA) | os dois pares religados; job 32 ativo em `cron.md` |
| PM-0042 | Riscos de terminar ou encerrar o particionamento | decisão executada |
| PP-0001..0206 | Prompt de continuação v14 | histórico: aponta para o repositório arquivado |
| PQ-0066..0103 | Limpeza de i18n, services e types (1-20) | concluído ou desfeito de propósito: src/locales não existe e authService saiu como órfão |
| PQ-0105..0299 | Testes de 112 páginas (21-132) | histórico: metade das páginas não existe neste repositório |
| PQ-0670..0712 | Services, stores, contexts, utils (381-400) | histórico |
| PQ-0753..0805 | Documentação e ADRs (421-450) | concluído: docs/adr, `docs/ADR.md` e catálogos existem |
| PQ-0856..0874 | Índices, paginação, SEO (473-480) | concluído ou tratado por outras fontes (lints fora do escopo) |
| PR-0090 | PRs #613 a #631 | histórico: todas anteriores à main atual; abertas hoje são só #957, #958, #1052 e #1058 |
| PR-0119..0150 | Anexos 5, 6 e 7 | histórico; o próprio documento os marca como desatualizados |
| PR-0137 | Mesclar a PR #132 | concluído em 14/11 |
| PV-0269..0298 | Jest, Cypress, SonarQube, Stylelint e 10 benchmarks | não fazer: Vitest, Playwright e CodeQL cobrem |
| PW-0079..0189 | Charts, forms, data-display, types e guards nomeados (1-75) | histórico, já medido na linha de base (atualização 13) |
| PW-0212..0267 | Guias, tutoriais e exemplos em docs/ (88-120) | existem em docs/guides, docs/tutorials e docs/examples (conteúdo fora deste pacote) |
| PW-0286..0301 | Pasta templates/ (10) | não fazer: não existe e ninguém pede |
| PW-0303..0331 | 23 atualizações de dependência | concluído ou de outro repositório; Dependabot ativo |
| PW-0368..0381 | AutoUpdater, DeepLinks, AppUsage, BrowserHistory, Clipboard | existem (autoUpdater, appTracker, clipboardDLP) ou sem uso (deep link) |
| PW-0380 | Registro do texto digitado (keylogger) | não fazer: o agente só conta teclas; mudar a coleta é decisão do dono |
| PW-0515..0555 | E2E avançado: carga, memória, toque, XSS, CSRF (251-270) | não fazer agora; largura e papéis já cobertos |
| QA-0177..0182, QV-0130..0135, IC-0087..0093 | Recomendações finais dos relatórios de janeiro | genéricas ou já cobertas pelo CI; sem ação própria |
| R1-0051 | Edge dlp-fingerprint-upload | Desnecessária: o hash é feito no navegador |
| R1-0136 | Cronograma do Q1 | Histórico |
| RM-0113 | Governança e riscos do ROADMAP | Texto de gestão, sem ação própria |
| SA-0023..0071 | Fases 1 e 2 do contexto e do inventário | portadas; defeito restante no item AG-0161 |
| SA-0087 | check-test-inventory do Zapp | não fazer: depende de estrutura que este repositório não tem |
| SA-0090 | commit-msg-lint do Zapp | não fazer: commitlint já cumpre o papel |
| SA-0130..0136 | Trocar hooks `*Page` pelos canônicos | não fazer: os duplicados foram apagados (useGeofences e outros não existem mais) |
| SA-0188..0197 | Armadilhas do Zapp | histórico de outro repositório |
| SC-0018..0043 | Checklist de auditoria (17 caixas) | modelo genérico, com veredito medido no próprio arquivo |
| TP-0003 | Triagem do passivo, linhas 3 a 87 | Histórico concluído |

<!-- prettier-ignore-end -->
