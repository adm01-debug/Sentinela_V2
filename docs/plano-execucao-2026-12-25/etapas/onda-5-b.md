# Onda 5: Avisos, rotinas e integrações (parte 2 de 3)

### E115 — Retirar do ar a função send-slack-notification, que ninguém chama

- **Rastreio:** LB-1148, LB-2061c, EA-0482, PI-0180, LB-0151b, R1-0088
- **Onda / ordem:** Onda 5 · depois de E107 · paralelizável com E112, E113, E117, E118
- **Objetivo de negócio:** Fica um só caminho de envio para o Slack e uma função pública a menos para manter.
- **Tipo:** limpeza · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** send-slack-notification só aparece em `supabase/config.toml:97`, no catálogo `src/config/edge-functions.ts:71` e em `src/test/gap-audit.test.ts:207`. Todo o Slack do sistema passa por slack-notify. A linha de base afirma que não há função sem chamador, o que não confere.
- **Escopo, fazer:**
  1. Confirmar 0 chamadas recentes nos logs da função.
  2. Apagar a pasta, o bloco do `config.toml`, o item do catálogo e a linha do `gap-audit.test.ts`.
  3. Corrigir `docs/INTEGRATIONS.md:8` e a afirmação em `docs/pendencias/_linha-de-base.md`.
  4. Conferir se a publicação automática retira a função do ar.
- **Escopo, NÃO fazer:** Não mexer em slack-notify nem nas funções de fila do Slack.
- **Arquivos/objetos:** `supabase/functions/send-slack-notification/index.ts`, `supabase/config.toml`, `src/config/edge-functions.ts`, `src/test/gap-audit.test.ts`, `docs/INTEGRATIONS.md`
- **Checklist de conclusão:**
  - [ ] `rg -l send-slack-notification src supabase docs/INTEGRATIONS.md` → vazio
  - [ ] `node scripts/ci/edge-functions-covered.mjs` → sai com código 0
  - [ ] `npx vitest run src/test/gap-audit.test.ts` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: POST em /functions/v1/send-slack-notification → 404
  - [ ] Inventário atualizado: LB-1148, LB-2061c, EA-0482, LB-0151b → resolvido (E115)
  - [ ] Inventário atualizado: PI-0180 → parcial, fecha em E116; R1-0088 → parcial, fecha em E120
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; o deploy publica a função de novo.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E116 — Medir o uso da consulta externa mcp-query e retirá-la se ninguém usar

- **Rastreio:** LB-0285, PI-0180
- **Onda / ordem:** Onda 5 · depois de E107 · paralelizável com E113, E117, E118, E119
- **Objetivo de negócio:** O sistema mantém só as portas de consulta que alguém da empresa realmente usa.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D12 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** A edge mcp-query está publicada para automação externa, com segredo próprio (`MCP_SECRET`), e nenhum código do repositório a chama. É citada só no catálogo, em `scripts/ci/edge-gate-baseline.json` e em `docs/agentes/deploy-infra.md:75`.
- **Escopo, fazer:**
  1. Ver nos logs de invocação do Supabase as chamadas no período disponível (⚠ a retenção pode ser curta).
  2. Sem chamada e com o sim do dono: apagar a pasta, o catálogo, a exceção do guarda, a linha do documento e o segredo.
  3. Com chamada: manter, gravar cada uso em `edge_function_logs` e trocar o segredo com quem usa.
  4. Só avaliar o uso da RPC `exec_sql` e anotar o resultado.
- **Escopo, NÃO fazer:** Não remover função do banco nesta etapa e não registrar o conteúdo das consultas no PR.
- **Arquivos/objetos:** `supabase/functions/mcp-query/index.ts`, `src/config/edge-functions.ts`, `scripts/ci/edge-gate-baseline.json`, `docs/agentes/deploy-infra.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D12, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Sem uso: `rg -l mcp-query src supabase scripts/ci` → vazio; com uso: `select count(*) from edge_function_logs where function_name='mcp-query'` → 1 ou mais
  - [ ] `node scripts/ci/edge-gate-guard.mjs` → sai com código 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: POST em /functions/v1/mcp-query → 404, ou cada chamada aparece em `edge_function_logs` se for mantida
  - [ ] Inventário atualizado: LB-0285, PI-0180 → resolvido (E116)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR e gravar um segredo novo.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E117 — Fazer USB, print e DLP detectados pelo agente passarem pelo alerta, com origem gravada

- **Rastreio:** EA-0416, R1-0086, PI-0482
- **Onda / ordem:** Onda 5 · depois de E024 · paralelizável com E112, E113, E115, E116
- **Objetivo de negócio:** O gestor é avisado de pen drive ou dado sensível na tela, e a conformidade sabe de onde veio.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** agent-collector grava direto em `security_violations` e `dlp_incidents` (`index.ts`, casos activity e `dlp_incident`) e não chama process-violation-alert: sem e-mail, webhook ou resposta. O USB é reenviado a cada 10 s. A coluna source existe, ninguém grava, e o painel procura 'device' no texto (`useComplianceFrameworks.ts:276-280`).
- **Escopo, fazer:**
  1. No caso activity, trocar o insert direto pela chamada a process-violation-alert, que já insere a linha.
  2. No caso `dlp_incident`, chamar dispatchDlpAlerts depois do insert.
  3. Agrupar: mesma violação, estação e funcionário em 10 minutos gera 1 alerta; atenção ao limite de 50 chamadas por minuto.
  4. Aceitar e gravar source em process-violation-alert; mandar o valor nas edges que o chamam.
  5. No painel, filtrar por source e usar o texto só como reserva.
- **Escopo, NÃO fazer:** Não mudar o agente instalado nem o contrato que ele usa.
- **Arquivos/objetos:** `supabase/functions/agent-collector/index.ts`, `supabase/functions/agent-collector/behavior_test.ts`, `supabase/functions/process-violation-alert/index.ts`, `supabase/functions/_shared/dlpAlert.ts`, `src/hooks/useComplianceFrameworks.ts`
- **Checklist de conclusão:**
  - [ ] Teste deno: evento `USB_VIOLATION` → 1 chamada a process-violation-alert e 1 linha de violação
  - [ ] Teste deno: 10 eventos iguais em 1 minuto → 1 alerta
  - [ ] Teste deno: `dlp_incident` de severidade high → 1 alerta; low → 0
  - [ ] `rg -n 'nao tem coluna' src/hooks/useComplianceFrameworks.ts` → vazio
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Evento de USB enviado com chave de estação de teste cria 1 linha em `security_violations` com source preenchido
  - [ ] Inventário atualizado: EA-0416, R1-0086, PI-0482 → resolvido (E117)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E118 — Fazer as regras de aplicativo, palavra e site gerarem violação de verdade

- **Rastreio:** LB-0378, EA-0419
- **Onda / ordem:** Onda 5 · depois de E117 · paralelizável com E113, E115, E116, E120
- **Objetivo de negócio:** A regra que o gestor cria passa a detectar e avisar, em vez de só ficar cadastrada.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** A tela /admin/violation-rules grava em `violation_rules`, mas nenhuma edge ou agente lê a tabela; só `ScreenCapturesCard.tsx:126` usa a palavra para destacar texto. O agent-collector já recebe aplicativo, título da janela e site (casos application e url), dado suficiente para comparar.
- **Escopo, fazer:**
  1. Criar `_shared/ruleMatcher.ts`: função pura que compara evento e regras ativas (`blocked_app`, `blocked_keyword` no título, `blocked_site`).
  2. Chamar nos casos application e url do agent-collector, com as regras da empresa em cache de 1 minuto.
  3. Mandar o casamento a process-violation-alert com a severidade da regra e `notify_managers` = `notify_admin`.
  4. Gerar 1 violação por regra, funcionário e estação a cada 30 minutos.
- **Escopo, NÃO fazer:** Só detectar: nada de bloquear na máquina. Extensão, horário e tela são da próxima etapa.
- **Arquivos/objetos:** `supabase/functions/_shared/ruleMatcher.ts` (novo), `supabase/functions/_shared/ruleMatcher_test.ts` (novo), `supabase/functions/agent-collector/index.ts`, `supabase/functions/agent-collector/behavior_test.ts`
- **Checklist de conclusão:**
  - [ ] Teste deno: aplicativo que casa com `blocked_app` → 1 violação com o nome da regra
  - [ ] Teste deno: regra `is_active`=false → 0 violações
  - [ ] Teste deno: 5 eventos iguais em 30 minutos → 1 violação
  - [ ] `rg -l violation_rules supabase/functions` → ao menos 1 arquivo
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: Regra ativa de aplicativo e evento de estação de teste geram 1 linha em `security_violations` com o nome da regra
  - [ ] Inventário atualizado: LB-0378 → parcial, fecha em E119; EA-0419 → parcial, fecha em E119
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; as regras voltam a ser só cadastro.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E119 — Avaliar extensão de arquivo e horário e mostrar na tela quanto cada regra disparou

- **Rastreio:** LB-0378, EA-0419
- **Onda / ordem:** Onda 5 · depois de E118 · paralelizável com E115, E116, E120, E123
- **Objetivo de negócio:** O gestor vê quais regras funcionam, quantas vezes dispararam e quais ainda não têm dado.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `RULE_TYPES` tem 5 tipos (`src/hooks/useViolationRulesPage.ts:35`). Extensão depende de ingest-file-transfer, que recebe `file_extension` (:46), e horário depende da hora do evento no agent-collector. O agente ainda não envia sites (EA-0408b). `notify_employee` é oferecido na tela e nada o entrega.
- **Escopo, fazer:**
  1. Em ingest-file-transfer, comparar a extensão com as regras `blocked_file_extension`.
  2. No agent-collector, comparar a hora do evento, em horário de Brasília, com as regras `work_hours`.
  3. Na tela, mostrar os disparos de cada regra nos últimos 30 dias.
  4. Marcar o tipo site como 'aguardando o agente enviar sites' e retirar o interruptor de avisar funcionário.
  5. Um teste por tipo de regra.
- **Escopo, NÃO fazer:** Não criar coleta de sites no agente: isso é do EA-0408b.
- **Arquivos/objetos:** `supabase/functions/ingest-file-transfer/index.ts`, `supabase/functions/agent-collector/index.ts`, `supabase/functions/_shared/ruleMatcher.ts` (novo), `src/pages/admin/ViolationRulesPage.tsx`, `src/hooks/useViolationRulesPage.ts`
- **Checklist de conclusão:**
  - [ ] Teste deno: arquivo .zip com regra ativa → 1 violação; .pdf sem regra → 0
  - [ ] Teste deno: evento às 23h com regra 08:00-18:00 → 1 violação
  - [ ] `npx vitest run src/test/violation-rules-page.test.tsx` → caso da contagem de disparos passa
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: /admin/violation-rules mostra a coluna de disparos e o tipo site com o aviso
  - [ ] Inventário atualizado: LB-0378, EA-0419 → resolvido (E119)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E120 — Escolher na tela por qual canal sai cada gravidade e enviar por ele

- **Rastreio:** EA-0416b, R1-0088, PI-0222
- **Onda / ordem:** Onda 5 · depois de E024 · paralelizável com E116, E118, E119, E123
- **Objetivo de negócio:** O alerta grave sai pelos canais que o gestor escolheu, e fica registrado qual entregou.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D01 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** process-violation-alert só manda e-mail e webhook (`index.ts:355-456`). `whatsapp_notification_settings` guarda números e gravidades (8 linhas antigas), mas ninguém lê nem grava. `alert_notification_settings` controla só o e-mail. slack-notify e send-push-notification já existem e não são chamados por violação.
- **Escopo, fazer:**
  1. Em process-violation-alert, chamar push (administradores), Slack (se houver integração ativa) e WhatsApp (números e gravidades da tabela antiga).
  2. Padrão: push para alta e crítica, WhatsApp só para crítica; canal sem credencial é pulado e anotado.
  3. Contar os 4 canais em deveMarcarComoNotificada e guardar no log qual entregou.
  4. Em Configurações > Notificações, editar números e gravidades do WhatsApp; as 8 linhas antigas entram desligadas.
- **Escopo, NÃO fazer:** Não enviar para os números antigos sem o dono confirmar e não apagar a tabela.
- **Arquivos/objetos:** `supabase/functions/process-violation-alert/index.ts`, `supabase/functions/process-violation-alert/violationRules.ts`, `supabase/functions/process-violation-alert/violationRules_test.ts`, `src/pages/NotificationSettingsPage.tsx`, `src/hooks/useSettings.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D01, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Teste deno: crítica com os 4 canais prontos → 4 chamadas; alta → 0 de WhatsApp
  - [ ] Teste deno: canal sem credencial → pulado, notificada=true se outro entregou
  - [ ] `rg -n whatsapp_notification_settings src supabase/functions` → leitura na edge e escrita na tela
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Violação crítica de teste chega por todos os canais com credencial, e o log da função cita os que foram pulados
  - [ ] Inventário atualizado: EA-0416b, R1-0088, PI-0222 → resolvido (E120)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR; volta a sair só e-mail e webhook.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E121 — Calcular a pontuação de risco todo dia, em calibração nos primeiros 30 dias

- **Rastreio:** LB-0720, EA-0448, RM-0055
- **Onda / ordem:** Onda 5 · depois de E020 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Mudança brusca de comportamento aparece sozinha, sem depender de alguém clicar em Recalcular.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** A linha de base roda às 04h12 UTC (job 36), mas risk-score-calculator só é chamada pelo botão (`UEBADashboardPage.tsx:37`) e recusa o segredo da rotina (`index.ts:320`). A troca de aplicativo usa `click_logs`, que não recebe esse dado; `productivity_logs` recebe.
- **Escopo, fazer:**
  1. Trocar requireUserOrServiceRole por requireCronOrServiceRole com allowUser, mantendo o recorte por empresa no botão.
  2. Não repetir alerta do mesmo funcionário no mesmo dia.
  3. Em behavioral-baseline-builder, ler a troca de aplicativo de `productivity_logs`.
  4. Migration: segredo risk-score-calculator e job diário às 04h42 UTC, no molde da 20261212233000.
- **Escopo, NÃO fazer:** Não desligar a calibração: sair dela é escolha do gestor na tela, depois de 30 dias com dado real.
- **Arquivos/objetos:** `supabase/functions/risk-score-calculator/index.ts`, `supabase/functions/behavioral-baseline-builder/index.ts`, `supabase/functions/_shared/behavioralFeatures.ts`, `supabase/migrations/20270101120000_cron_risco_diario.sql` (novo)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `select count(*) from cron.job where active and command like '%risk-score-calculator%'` → 1
  - [ ] POST com x-cron-secret válido → 200; sem segredo e sem login → 401
  - [ ] `rg -n click_logs supabase/functions/behavioral-baseline-builder` → vazio
  - [ ] `deno test supabase/functions/risk-score-calculator supabase/functions/_shared/behavioralFeatures_test.ts` → passa
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Em produção: Depois das 04h42 UTC, `cron.job_run_details` mostra sucesso e, havendo coleta, `user_risk_scores` tem linhas do dia
  - [ ] Inventário atualizado: LB-0720, EA-0448, RM-0055 → resolvido (E121)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Migration com cron.unschedule do job; o botão segue valendo.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
