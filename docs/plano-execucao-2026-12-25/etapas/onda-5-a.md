# Onda 5: Avisos, rotinas e integrações (parte 1 de 3)

O aviso certo chega a alguém, e a rotina prometida roda sozinha. Etapas E108 a E129. Só começa com a onda 4 fechada; etapa ⛔ por decisão não segura as outras.

Leia antes as regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

```mermaid
flowchart LR
  E022 --> E109
  E108 --> E109
  E024 --> E110
  E019 --> E111
  E110 --> E111
  E006 --> E112
  E024 --> E117
  E117 --> E118
  E118 --> E119
  E024 --> E120
  E020 --> E121
  E006 --> E122
  E123 --> E124
  E006 --> E128
  E109 --> E129
  E111 --> E129
  E112 --> E129
  E119 --> E129
  E120 --> E129
  E121 --> E129
  E122 --> E129
  E124 --> E129
  E128 --> E129
  livres["Sem dependência entre si: E113, E114, E115, E116, E125, E126, E127"] --> E129
```

### E108 — Corrigir o catálogo de chaves do servidor e registrar o mapa no OpenStreetMap

- **Rastreio:** DI-0060, LB-0165, LB-1423, LB-2553, EA-0548
- **Onda / ordem:** Onda 5 · depois de E107 · paralelizável com E113, E115, E117, E118
- **Objetivo de negócio:** Quem cadastra uma chave usa o nome que o sistema lê, e o mapa fica resolvido sem custo.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D03 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `supabase/functions/_shared/env.ts:38-48` lista `MAPBOX_SECRET_TOKEN`, que ninguém lê (a edge usa `MAPBOX_PUBLIC_TOKEN`), e não lista `WHATSAPP_*`, `EVOLUTION_*`, `CONNECTOR_TOKEN_*` nem `SIEM_TOKEN_*`. O mapa das cercas já funciona com OpenStreetMap sem token (`src/lib/map/tileProvider.ts:35`).
- **Escopo, fazer:**
  1. Trocar o nome do Mapbox em SEGREDOS e acrescentar `WHATSAPP_*`, `EVOLUTION_*`, `CONNECTOR_TOKEN_*` e `SIEM_TOKEN_*`.
  2. Usar credencialAusente nas funções de e-mail, Slack, WhatsApp e push, com resposta 503 e o nome da chave.
  3. Atualizar `env_test.ts`.
  4. Em `deploy-infra.md`, completar a tabela e registrar: o mapa fica no OpenStreetMap e o token do Mapbox é opcional.
- **Escopo, NÃO fazer:** Não cadastrar nenhuma chave nem remover get-mapbox-token; sem token ela só cai no OpenStreetMap.
- **Arquivos/objetos:** `supabase/functions/_shared/env.ts`, `supabase/functions/_shared/env_test.ts`, `supabase/functions/send-email-notification/index.ts`, `supabase/functions/send-whatsapp/index.ts`, `docs/agentes/deploy-infra.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D03, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -c MAPBOX_SECRET_TOKEN supabase/functions/_shared/env.ts` → 0
  - [ ] `deno test supabase/functions/_shared/env_test.ts` → passa
  - [ ] `rg -n 'CONNECTOR_TOKEN_|SIEM_TOKEN_' docs/agentes/deploy-infra.md` → ao menos 2 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: POST em send-whatsapp sem configuração responde 503 com o nome das chaves que faltam
  - [ ] Inventário atualizado: DI-0060, LB-0165, LB-1423, LB-2553, EA-0548 → resolvido (E108)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E109 — Ligar o WhatsApp de alertas com um número só para avisos internos

- **Rastreio:** LB-0149a, PI-0223b, EA-0547, DI-0065
- **Onda / ordem:** Onda 5 · depois de E022, E108 · paralelizável com E110, E113, E115, E117
- **Objetivo de negócio:** A violação crítica chega no canal que a equipe mais usa.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D01 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `whatsapp_config` tem 0 linhas e não há `EVOLUTION_*` nem `WHATSAPP_*` nos segredos: todo envio responde 'não configurado' (`supabase/functions/send-whatsapp/index.ts:37-46` e 188). A função aceita Meta ou Evolution. A tela /integrations/whatsapp cadastra a configuração e envia teste.
- **Escopo, fazer:**
  1. Dono escolhe o número e a instância na Evolution que a empresa já usa.
  2. Com o sim dele: gravar `EVOLUTION_API_URL`, `EVOLUTION_API_KEY` e `EVOLUTION_INSTANCE_NAME` nos segredos.
  3. Marcar a configuração como ativa na tela, sem repetir a chave nela.
  4. Enviar 1 teste para o número do dono e registrar em `docs/agentes/deploy-infra.md` os nomes das variáveis.
- **Escopo, NÃO fazer:** Não usar o número de atendimento a clientes nem mandar teste a funcionário.
- **Arquivos/objetos:** `supabase/functions/send-whatsapp/index.ts`, `src/pages/WhatsAppIntegrationPage.tsx`, `docs/agentes/deploy-infra.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D01, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] POST em send-whatsapp de teste → 200 com success=true
  - [ ] `select status, whatsapp_message_id is not null from whatsapp_message_logs order by created_at desc limit 1` → sent, true
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: o botão de teste em /integrations/whatsapp entrega a mensagem no telefone do dono
  - [ ] Inventário atualizado: LB-0149a, PI-0223b, EA-0547 → resolvido (E109)
  - [ ] Inventário atualizado: DI-0065 → parcial, fecha em E112
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Remover os 3 segredos e desativar a configuração na tela.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E110 — Ligar o e-mail do sistema pelo Resend com remetente único da empresa

- **Rastreio:** LB-0151a, EA-0549, LB-1155b, DI-0065, R1-0088
- **Onda / ordem:** Onda 5 · depois de E024 · paralelizável com E109, E112, E113, E115
- **Objetivo de negócio:** Violação grave, relatório e redefinição de senha passam a chegar por e-mail.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D01 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `RESEND_API_KEY` não existe nos segredos, então nenhum e-mail sai. Os remetentes padrão estão em dois domínios que não são da empresa (`send-email-notification/emailRules.ts:29` e `slack-notify/index.ts:488`, com o nome SecureWatch). O login usa o remetente padrão do Supabase, limitado a 2 e-mails por hora.
- **Escopo, fazer:**
  1. PR: remetente único lido de `RESEND_FROM_EMAIL` em todas as edges de e-mail; sem ele, resposta 503 em vez de domínio de terceiros.
  2. Trocar o nome 'SecureWatch' por 'Sentinela' e ajustar os testes.
  3. Dono: validar no Resend um subdomínio só para avisos e criar a chave.
  4. Com o sim dele: gravar `RESEND_API_KEY` e `RESEND_FROM_EMAIL` e configurar o SMTP do Auth.
  5. Enviar 1 violação de teste e 1 redefinição de senha para e-mail interno.
- **Escopo, NÃO fazer:** Não escrever chave em código, PR ou log e não usar o domínio principal de e-mail da empresa.
- **Arquivos/objetos:** `supabase/functions/send-email-notification/emailRules.ts`, `supabase/functions/send-email-notification/emailRules_test.ts`, `supabase/functions/slack-notify/index.ts`, `supabase/functions/notify-new-device/index.ts`, `supabase/functions/send-password-reset/index.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D01, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `rg -n 'securewatch|noreply@sentinela.app' supabase/functions` → vazio
  - [ ] `deno test supabase/functions/send-email-notification/emailRules_test.ts` → passa
  - [ ] POST em send-email-notification com corpo válido → 200 e e-mail recebido
  - [ ] `select notified_admin from security_violations` da violação de teste → true
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: uma violação crítica de teste gera e-mail na caixa do gestor em até 2 minutos
  - [ ] Inventário atualizado: LB-0151a, EA-0549 → resolvido (E110)
  - [ ] Inventário atualizado: LB-1155b → parcial, fecha em E112; DI-0065 → parcial, fecha em E112; R1-0088 → parcial, fecha em E120
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Remover `RESEND_API_KEY` dos segredos e voltar o SMTP do Auth ao padrão.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E111 — Criar a rotina de hora em hora que envia só os relatórios vencidos

- **Rastreio:** LB-0183, LB-2061a, EA-0463, AF-0135, PQ-0161
- **Onda / ordem:** Onda 5 · depois de E019, E110 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Quem agenda um relatório semanal passa a recebê-lo sozinho, uma vez por período.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D01 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** send-scheduled-report aceita o segredo da rotina (`index.ts:61-69`), mas não existe job. Do jeito que está, cada chamada processaria todos os relatórios ativos: a consulta (113-119) ordena por `next_run_at` e não filtra os vencidos. O tipo presença retorna antes do envio e nunca manda e-mail.
- **Escopo, fazer:**
  1. Filtrar `next_run_at` nulo ou vencido quando a chamada vier da rotina; o botão segue sem filtro.
  2. Fazer o relatório de presença passar pelo mesmo envio dos outros tipos.
  3. Migration: segredo send-scheduled-report em `cron_secrets` e job horário no molde da 20261212233000.
  4. Teste SQL do job em scripts/sql-tests e teste deno do filtro.
  5. Retirar da tela o aviso de envio manual.
- **Escopo, NÃO fazer:** Não mergear antes do e-mail funcionando e do sim do dono; não gerar Excel nem CSV.
- **Arquivos/objetos:** `supabase/functions/send-scheduled-report/index.ts`, `supabase/functions/send-scheduled-report/scheduledReportRules_test.ts`, `supabase/migrations/20270101110000_cron_relatorio_agendado.sql` (novo), `scripts/sql-tests/run.sh`, `src/pages/ScheduledReportsPage.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D01, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `select count(*) from cron.job where active and command like '%send-scheduled-report%'` → 1
  - [ ] Teste deno: 1 vencido e 1 futuro → só o vencido é processado
  - [ ] Agendamento vencido → 1 linha em `report_logs` com manual=false e `next_run_at` no futuro
  - [ ] Segunda execução na mesma hora → 0 linhas novas em `report_logs`
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Relatório de teste vencido chega por e-mail na hora cheia seguinte e não se repete na próxima
  - [ ] Inventário atualizado: LB-0183, LB-2061a, EA-0463, AF-0135, PQ-0161 → resolvido (E111)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Migration com cron.unschedule do job; o botão continua funcionando.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E112 — Ligar o aviso no navegador com um par de chaves próprio, sem custo

- **Rastreio:** LB-0186, EA-0550, LB-1155b, DI-0065
- **Onda / ordem:** Onda 5 · depois de E006 · paralelizável com E110, E113, E115, E117
- **Objetivo de negócio:** O gestor recebe o aviso na tela do computador na hora, sem pagar nada.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D01 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O cartão em Configurações, a edge e o service worker estão prontos, mas faltam `VAPID_PUBLIC_KEY` e `VAPID_PRIVATE_KEY` nas edges (`_shared/webPush.ts:74-75`) e `VITE_VAPID_PUBLIC_KEY` no site (`src/hooks/usePWAPushNotifications.ts:19`). `push_subscriptions` tem 0 linhas.
- **Escopo, fazer:**
  1. Gerar o par com `scripts/generate-vapid-keys.ts` fora do repositório.
  2. Com o sim do dono: gravar as duas chaves e `VAPID_SUBJECT` (e-mail da empresa) nos segredos do Supabase.
  3. Gravar `VITE_VAPID_PUBLIC_KEY` na Vercel (projeto sentinela-v2) e publicar de novo.
  4. Assinar em Configurações > Notificações com o usuário do gestor e enviar um teste.
- **Escopo, NÃO fazer:** Não gravar a chave privada no site, em arquivo, PR ou log.
- **Arquivos/objetos:** `scripts/generate-vapid-keys.ts`, `supabase/functions/_shared/webPush.ts`, `src/hooks/usePWAPushNotifications.ts`, `src/components/settings/BrowserPushCard.tsx`, `docs/agentes/deploy-infra.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D01, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Lista de segredos do Supabase → contém os 2 nomes VAPID e `VAPID_SUBJECT`
  - [ ] `select count(*) from push_subscriptions` → 1 ou mais
  - [ ] POST em send-push-notification com `user_ids` → 200 e sent maior ou igual a 1
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Em produção: o teste enviado aparece como notificação no navegador do gestor
  - [ ] Inventário atualizado: LB-0186, EA-0550, LB-1155b, DI-0065 → resolvido (E112)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Apagar as 3 variáveis; o cartão volta a dizer que o push não está configurado.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E113 — Mandar os avisos de contestação pelo navegador em vez do push antigo de celular

- **Rastreio:** LB-0151d, LB-1566
- **Onda / ordem:** Onda 5 · depois de E107 · paralelizável com E110, E112, E115, E116
- **Objetivo de negócio:** Prazo estourando e decisão de contestação chegam a quem precisa, sem depender de aplicativo de celular.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D01 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `notify-dispute-decision/index.ts:27` e `escalate-dispute-sla/index.ts:34` chamam o endereço antigo do Firebase com `FCM_SERVER_KEY`, que não existe nos segredos, e buscam aparelhos em `mobile_devices`, sem aplicativo que os cadastre. A documentação atual do Firebase usa outra API (HTTP v1). ⚠ confirmar o vínculo funcionário e login.
- **Escopo, fazer:**
  1. Em escalate-dispute-sla, chamar send-push-notification com os `user_ids` dos administradores.
  2. Em notify-dispute-decision, achar o login do funcionário; sem login, devolver '`sem_canal`' em vez de sucesso.
  3. Contar como entregue só o que send-push-notification devolver em sent.
  4. Atualizar `disputeRules.ts` e os testes das duas funções.
- **Escopo, NÃO fazer:** Não remover ainda o ramo FCM de send-push-notification: sai em E147.
- **Arquivos/objetos:** `supabase/functions/notify-dispute-decision/index.ts`, `supabase/functions/notify-dispute-decision/disputeRules.ts`, `supabase/functions/escalate-dispute-sla/index.ts`, `supabase/functions/escalate-dispute-sla/disputeRules.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D01, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n 'fcm.googleapis.com' supabase/functions/notify-dispute-decision supabase/functions/escalate-dispute-sla` → vazio
  - [ ] `deno test supabase/functions/notify-dispute-decision supabase/functions/escalate-dispute-sla` → passa, com caso 'sem login'
  - [ ] `rg -n 'send-push-notification' supabase/functions/escalate-dispute-sla/index.ts` → 1 linha ou mais
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: a rotina de 15 minutos, com contestação de teste perto do prazo, avisa no navegador do administrador; sem as chaves de push, responde `sem_entrega`
  - [ ] Inventário atualizado: LB-0151d → resolvido (E113)
  - [ ] Inventário atualizado: LB-1566 → parcial, fecha em E147
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E114 — Pausar as 2 rotinas do Slack que rodam sem ter para onde enviar

- **Rastreio:** LB-0151b
- **Onda / ordem:** Onda 5 · depois de E107 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O sistema para de rodar rotina à toa e fica claro se o Slack é ou não um canal da empresa.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D01 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** slack-mttr-monitor-hourly (job 34) roda de hora em hora e slack-weekly-digest-monday (job 35) toda segunda, sem `SLACK_WEBHOOK_URL`. `slack_integrations` tem 3 linhas de origem não confirmada, e slack-notify envia para as que estiverem ativas.
- **Escopo, fazer:**
  1. Conferir, só leitura, se as 3 linhas de `slack_integrations` são reais ou de exemplo, sem copiar o endereço.
  2. Se a empresa não usa Slack: migration com `cron.alter_job`(active := false) nos dois jobs, achados pelo nome.
  3. Se usa: gravar o webhook na integração, testar por slack-fallback-test e fechar sem migration.
  4. Registrar a decisão em `docs/agentes/deploy-infra.md`.
- **Escopo, NÃO fazer:** Não apagar as funções do Slack nem as linhas de `slack_integrations`.
- **Arquivos/objetos:** `supabase/migrations/20270101100000_pausa_rotinas_slack.sql` (novo), `docs/agentes/deploy-infra.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D01, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `select jobname, active from cron.job where jobname like 'slack-%'` → active=false nos dois (sem uso) ou true com integração ativa
  - [ ] `rg -n 'Slack' docs/agentes/deploy-infra.md` → linha com a decisão e a data
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` → success
  - [ ] Em produção: `cron.job_run_details` não tem execução nova dos jobs 34 e 35 nas 2 horas seguintes à pausa
  - [ ] Inventário atualizado: LB-0151b → parcial, fecha em E115
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Migration com `cron.alter_job`(active := true) nos dois jobs.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
