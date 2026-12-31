# Onda 1: Verdade na tela, nos guias e no ar (parte 3 de 4)

### E022 — Tirar das telas os registros de WhatsApp e Slack que o sistema não enviou

- **Rastreio:** LB-0149b, PI-0223
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E020, E021, E023, E024
- **Objetivo de negócio:** O painel de integrações deixa de contar como envio real mensagens que a empresa pode nunca ter mandado.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `whatsapp_message_logs` tem cerca de 480 linhas e `slack_delivery_events` cerca de 500, sem configuração ativa de envio. O gravador do WhatsApp só surgiu depois (comentário em `supabase/functions/send-whatsapp/index.ts:350`). As linhas antigas aparecem no histórico e nas métricas. Origem não confirmada.
- **Escopo, fazer:**
  1. Consultar, só leitura, min/max de `created_at`, status, `message_type` e quantas têm `whatsapp_message_id`; repetir em `slack_delivery_events`.
  2. Se nenhuma tiver id do provedor: criar uma data de corte única e filtrar as duas telas por ela.
  3. Se alguma tiver id real: filtrar só as sem id e registrar a origem das demais.
  4. Anotar o resultado em `docs/pendencias/_linha-de-base.md`, só com contagens.
- **Escopo, NÃO fazer:** Não apagar nem alterar linhas e não copiar telefone ou mensagem para documento nem PR.
- **Arquivos/objetos:** `src/hooks/useWhatsAppIntegrationPage.ts`, `src/pages/admin/IntegrationsHealthPage.tsx`, `src/test/whatsapp-saude-config.test.tsx`, `docs/pendencias/_linha-de-base.md`
- **Checklist de conclusão:**
  - [ ] `select count(*), count(whatsapp_message_id), min(created_at), max(created_at) from whatsapp_message_logs` → números anotados na linha de base
  - [ ] `npx vitest run src/test/whatsapp-saude-config.test.tsx` → caso 'linha anterior ao corte não aparece' passa
  - [ ] `select count(*) from whatsapp_message_logs` → mesmo total de antes
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: /integrations/whatsapp não lista mensagem anterior à data de corte
  - [ ] Inventário atualizado: LB-0149b, PI-0223 → resolvido (E022)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; as linhas seguem no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E023 — Mostrar na linha do tempo forense as mudanças feitas no cadastro do funcionário

- **Rastreio:** GA-0040
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E021, E022, E024, E025
- **Objetivo de negócio:** O jurídico deixa de ler 'nada mudou no cadastro' quando houve alteração.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** A fonte Ações lê `settings_audit_log` com `entity_type`='employees' (`src/hooks/useForensicTimeline.ts:49-55`), mas a mudança de funcionário é gravada em `audit_logs` pelo gatilho `audit_employees`. A aba Forense do funcionário mostra 'sem eventos' em vez da alteração.
- **Escopo, fazer:**
  1. Ler `audit_logs` filtrando a entidade employees e o id do funcionário; conferir os nomes das colunas no retrato do banco.
  2. Manter `settings_audit_log` como fonte das decisões sobre violações do funcionário.
  3. Traduzir a ação (criou, alterou, excluiu) e mostrar quem fez.
  4. Ajustar o teste do hook com uma linha de `audit_logs`.
- **Escopo, NÃO fazer:** Não criar gatilho nem mudar permissão de leitura da trilha.
- **Arquivos/objetos:** `src/hooks/useForensicTimeline.ts`, `src/components/employees/ForensicTimelineTab.tsx`, `src/hooks/__tests__/useForensicTimeline.test.tsx`
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/hooks/__tests__/useForensicTimeline.test.tsx` → 0 falhas, com caso de `audit_logs`
  - [ ] `rg -n 'audit_logs' src/hooks/useForensicTimeline.ts` → ao menos 1 linha
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Editar o cargo de um funcionário de teste faz a alteração aparecer na aba Forense dele
  - [ ] Inventário atualizado: GA-0040 → resolvido (E023)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E024 — Marcar 'gestor avisado' só quando o aviso foi de fato entregue

- **Rastreio:** LB-0143
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E022, E023, E025, E026
- **Objetivo de negócio:** O painel só diz que alguém foi avisado quando algum canal confirmou a entrega.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** process-violation-alert soma a entrega do webhook sem ler o retorno (`index.ts:448-462`) e grava `notified_admin`=true (:467-473). invoke não lança erro em 4xx/5xx, então falha vira sucesso. `check-geofence/index.ts:266-279` e `ocr-screenshot/index.ts:311-321` também chamam o alerta sem conferir a resposta.
- **Escopo, fazer:**
  1. Ler { data, error } do send-webhook e contar só quando não houver erro e success=true.
  2. Em check-geofence e ocr-screenshot, registrar no log da função quando o alerta voltar com erro.
  3. Extrair a contagem para `violationRules.ts`, para ser testada sem rede.
  4. Testes: webhook 502 sem e-mail; webhook 200.
- **Escopo, NÃO fazer:** Não acrescentar canal novo nem reprocessar violações antigas.
- **Arquivos/objetos:** `supabase/functions/process-violation-alert/index.ts`, `supabase/functions/process-violation-alert/violationRules.ts`, `supabase/functions/process-violation-alert/violationRules_test.ts`, `supabase/functions/check-geofence/index.ts`, `supabase/functions/ocr-screenshot/index.ts`
- **Checklist de conclusão:**
  - [ ] `deno test supabase/functions/process-violation-alert/violationRules_test.ts` → webhook 502 sem e-mail dá notificada=false; webhook 200 dá true
  - [ ] `rg -n 'await supabase.functions.invoke\("process-violation-alert"' supabase/functions/check-geofence supabase/functions/ocr-screenshot` → toda chamada captura error
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: Violação de teste com webhook apontando para endereço que responde 500 fica com `notified_admin`=false
  - [ ] Inventário atualizado: LB-0143 → resolvido (E024)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; o deploy republica a versão anterior.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E025 — Trocar "Criptografia de ponta a ponta" na tela de login pelo que existe

- **Rastreio:** EC-0074
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E023, E024, E026, E027
- **Objetivo de negócio:** Quem entra no sistema lê só promessas verdadeiras sobre a proteção dos dados.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O cartão "Segurança Avançada" do login diz "Criptografia de ponta a ponta" (`src/pages/Auth.tsx:29`). O que existe é conexão cifrada (TLS) e disco cifrado do provedor; painel e servidor leem o conteúdo (`docs/ENCRYPTION.md:28-36,74`). Os outros dois cartões estão nas linhas 28 e 30.
- **Escopo, fazer:**
  1. Em `Auth.tsx:29`, trocar a descrição por "Conexão cifrada e acesso por perfil".
  2. Na linha 28, trocar "Monitoramento 24/7 / Proteção contínua" por "Monitoramento da equipe / Atividade registrada pelo agente instalado".
  3. Na linha 30, trocar "Conformidade LGPD / Dados protegidos por lei" por "LGPD / Política de monitoramento aberta para consulta" (página pública /monitoring-policies).
  4. Criar teste que abre a tela de login e reprova os três textos antigos.
- **Escopo, NÃO fazer:** Não mudar layout, cor nem fluxo de login. Não implementar cifra nova.
- **Arquivos/objetos:** `src/pages/Auth.tsx`, `src/test/auth-textos-verdadeiros.test.tsx` (novo)
- **Checklist de conclusão:**
  - [ ] `rg -n -i 'ponta a ponta|Dados protegidos por lei|24/7' src/pages/Auth.tsx` → 0 linhas
  - [ ] `npx vitest run src/test/auth-textos-verdadeiros.test.tsx` → passa
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Abrir /auth no site → o cartão mostra "Conexão cifrada e acesso por perfil" e a página não contém "ponta a ponta"
  - [ ] Inventário atualizado: EC-0074 → resolvido (E025)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; é só texto.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E026 — Retirar a tela Telemetria de consultas e o indicador Bloqueios (24h)

- **Rastreio:** PI-0215b, EA-0455
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E024, E025, E027, E028
- **Objetivo de negócio:** O painel deixa de mostrar zero como se fosse medição.
- **Tipo:** limpeza · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Nada grava em `query_telemetry` nem em `station_block_logs` (0 linhas nas duas). Mesmo assim /admin/telemetria lê a primeira (`AdminTelemetriaPage.tsx:96,113`) e /work-schedules mostra "Bloqueios (24h)" pela segunda (`WorkSchedulesPage.tsx:167`; `useOvertimeRequests.ts:92-98`). O agente não bloqueia estação. Consulta lenta já aparece no painel do Supabase.
- **Escopo, fazer:**
  1. Apagar `AdminTelemetriaPage.tsx`, `TelemetryTable.tsx` e `TelemetryComponents.tsx`; tirar rota, `ADMIN_TELEMETRY`, item do menu e `route-names.ts:74`.
  2. Redirecionar /admin/telemetria para /admin/integrations-health, para links antigos.
  3. Remover o cartão Bloqueios (24h), useRecentStationBlocks e recentBlocks em `useWorkSchedulesPage.ts:130`.
  4. Apagar `src/test/telemetry.test.ts` (testa funções próprias, não a tela) e ajustar os testes de rota e de escala.
- **Escopo, NÃO fazer:** Não apagar as tabelas nem tirar os nomes de `_shared/lgpdPurge.ts`. Não mexer em OcrTelemetriaCard, que tem dado.
- **Arquivos/objetos:** `src/pages/AdminTelemetriaPage.tsx`, `src/pages/admin/TelemetryTable.tsx`, `src/pages/admin/TelemetryComponents.tsx`, `src/pages/WorkSchedulesPage.tsx`, `src/hooks/useWorkSchedulesPage.ts`, `src/hooks/useOvertimeRequests.ts`, `src/routes/AppRoutes.tsx`, `src/components/AppSidebar.tsx`, `src/constants/routes.ts`, `src/constants/route-names.ts`, `src/test/telemetry.test.ts`
- **Checklist de conclusão:**
  - [ ] `rg -n 'station_block_logs|query_telemetry' src --glob '!**/types.ts'` → 0 linhas
  - [ ] `npx vitest run src/test/route-names.test.ts src/test/work-schedules-operations.test.tsx` → passa
  - [ ] `node scripts/ci/orphan-guard.mjs` → sem órfão novo
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: no site, /work-schedules não mostra "Bloqueios (24h)" e o menu não tem "Telemetria de consultas"
  - [ ] Inventário atualizado: PI-0215b, EA-0455 → resolvido (E026)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; as tabelas continuam no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E027 — Fazer o painel de flags mostrar e cumprir o efeito de cada flag

- **Rastreio:** LB-2515b, LB-2515c
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E025, E026, E028, E029
- **Objetivo de negócio:** O administrador sabe o que cada chave desliga e a mudança vale na hora, por empresa.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** /admin/feature-flags avisa que "Nenhuma tela do app lê estas flags" (`FeatureFlagsPage.tsx:136-141`), mas `dark_mode`, `real_time_updates`, `advanced_reports` e `mobile_app` governam telas. A carga roda uma vez, antes do login (`provider.tsx:29-31`), e ignora `company_id` e conditions (`index.ts:58-75`). `new_dashboard` e `export_pdf` não têm uso.
- **Escopo, fazer:**
  1. Criar em `src/lib/feature-flags/catalogo.ts` a lista única: nome, efeito em uma frase e padrão; retirar `new_dashboard` e `export_pdf`.
  2. Trocar o aviso da tela pelo efeito de cada linha; nome fora do catálogo mostra "sem efeito".
  3. Ler `company_id` em initFeatureFlags: linha da empresa vence a global.
  4. Recarregar as flags quando o usuário muda e depois de salvar no painel; chamar resetFeatureFlags ao sair.
  5. Esconder o campo "Condições (JSON)", que nada lê, preservando o valor já gravado.
- **Escopo, NÃO fazer:** Não criar regra de condições nem apagar a coluna conditions.
- **Arquivos/objetos:** `src/lib/feature-flags/catalogo.ts` (novo), `src/lib/feature-flags/index.ts`, `src/lib/feature-flags/provider.tsx`, `src/providers/AuthDependentProviders.tsx`, `src/hooks/useFeatureFlagsPage.ts`, `src/pages/admin/FeatureFlagsPage.tsx`, `src/test/feature-flags.test.tsx`
- **Checklist de conclusão:**
  - [ ] `rg -n 'Nenhuma tela do app lê|flag-conditions' src/pages/admin/FeatureFlagsPage.tsx` → 0 linhas
  - [ ] `rg -n 'export_pdf|new_dashboard' src/lib/feature-flags` → 0 linhas
  - [ ] `npx vitest run src/test/feature-flags.test.tsx` → passa com: login depois de montar aplica a flag; global true + empresa false → desligada; logout volta ao padrão
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: em /admin/feature-flags, desligar `dark_mode` faz o botão de tema sumir do cabeçalho sem recarregar a página; religar devolve
  - [ ] Inventário atualizado: LB-2515b, LB-2515c → resolvido (E027)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; sem linhas em `feature_flags` valem os padrões do código.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E028 — Corrigir os manuais do agente de desktop: sistemas, instalação e tela de download

- **Rastreio:** DK-0047, DA-0013, AM-0016, GM-0003, LV-0060
- **Onda / ordem:** Onda 1 · depois de E005 · paralelizável com E026, E027, E029, E030
- **Objetivo de negócio:** Quem instala o agente encontra a tela certa e um comando que funciona.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `desktop-agent/README.md:3,18` diz só Windows e :41 ensina `/AGENT_KEY`=, que nenhum script do instalador lê. `AGENTE_MACOS_LINUX.md:16,24` usa a pasta com espaço (o pacote é Sentinela-Agent). `guides/MONITORING_SETUP.md:3-5` cita 'Settings > Downloads', que não existe. `live-view.md:60` erra a chave; `agentes/desktop-agent.md:30,47` tem rotina e linha vencidas.
- **Escopo, fazer:**
  1. README do agente: Windows, macOS e Linux; incluir gravação, visão ao vivo, arquivos e termo de aceite; tirar `/AGENT_KEY`= de :41.
  2. `AGENTE_MACOS_LINUX.md:16,24`: /opt/Sentinela-Agent, conferindo o nome em `desktop-agent/package.json` (productName).
  3. `MONITORING_SETUP.md:3-5`: tela Onboarding do Agente (`AgentOnboardingPage.tsx:122-266`), chave gerada e aceite da gravação.
  4. `live-view.md:60`: o handshake usa a chave do agente e o canal usa a chave publicável que ele devolve (:72-74).
  5. `agentes/desktop-agent.md`: :47 vira `AppRoutes.tsx:744` e :30 diz que expire-recordings está fora da agenda.
- **Escopo, NÃO fazer:** Não prometer .rpm, assinatura nem atualização automática: são de DK-0050 e DK-0014.
- **Arquivos/objetos:** `desktop-agent/README.md`, `docs/DESKTOP_AGENT.md`, `docs/AGENTE_MACOS_LINUX.md`, `docs/guides/MONITORING_SETUP.md`, `docs/agent/live-view.md`, `docs/agentes/desktop-agent.md`
- **Checklist de conclusão:**
  - [ ] `rg -n '/AGENT_KEY=|Windows, construído' desktop-agent/README.md` → 0 linhas
  - [ ] `rg -n 'Settings > Downloads' docs/guides/MONITORING_SETUP.md` → 0 linhas
  - [ ] `rg -n 'opt/Sentinela( |\\ )Agent' docs/AGENTE_MACOS_LINUX.md` → 0 linhas
  - [ ] `sed -n 60p docs/agent/live-view.md` → cita a chave publicável
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: DK-0047, DA-0013, AM-0016, GM-0003, LV-0060 → resolvido (E028)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert do commit de squash; só documento, nada muda no site nem no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E029 — Avisar que regras de aplicativo e de internet ainda não bloqueiam nada

- **Rastreio:** LB-0375, EA-0408, EA-0415, AF-0197
- **Onda / ordem:** Onda 1 · depois de E006 · paralelizável com E025, E027, E028, E031
- **Objetivo de negócio:** O gestor para de acreditar que um site ou programa marcado como bloqueado está mesmo bloqueado.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D04 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `application_rules` (~20 linhas) só é usada em `useApplicationRules.ts:26-71` e `internet_access_rules` (0 linhas) só em `useInternetAccessPage.ts:71-139`. Nenhuma edge entrega as regras e o agente não lê endereço nem fecha programa. `InternetAccessPage.tsx:114-129` mostra 'Bloqueios' e 'Total Bloqueados', que nunca saem de 0.
- **Escopo, fazer:**
  1. Em Configurações, aba de aplicativos, trocar 'bloqueado' por 'proibido' e avisar que a regra ainda não é aplicada na estação.
  2. Em /internet-access, pôr aviso fixo no topo: as regras são só registro e nenhum site é bloqueado; retirar os cartões 'Bloqueios' e 'Total Bloqueados'.
  3. Se o dono aprovou retirar a tela de internet: tirar o item de `AppSidebar.tsx:132` e `CommandPalette.tsx:75` e redirecionar a rota para /violations.
  4. Atualizar os textos nos testes das duas telas.
- **Escopo, NÃO fazer:** Não implementar bloqueio no agente; não apagar `internet_access_rules` nem `internet_access_settings`.
- **Arquivos/objetos:** `src/pages/Settings.tsx`, `src/pages/InternetAccessPage.tsx`, `src/hooks/useInternetAccessPage.ts`, `src/components/AppSidebar.tsx`, `src/components/CommandPalette.tsx`, `src/routes/AppRoutes.tsx`, `src/test/internet-access-rules-contract.test.tsx`, `src/pages/__tests__/Settings.test.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D04, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n 'Total Bloqueados' src/pages/InternetAccessPage.tsx` → 0 linhas
  - [ ] `npx vitest run src/test/internet-access-rules-contract.test.tsx src/pages/__tests__/Settings.test.tsx` → 0 falhas, com um caso que exige o aviso
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Abrir /internet-access mostra o aviso de que nada é bloqueado (ou redireciona para /violations, se a retirada foi aprovada)
  - [ ] Inventário atualizado: EA-0408, AF-0197 → resolvido (E029)
  - [ ] Inventário atualizado: LB-0375 → parcial, fecha em E093; EA-0415 → parcial, fecha em E093
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
