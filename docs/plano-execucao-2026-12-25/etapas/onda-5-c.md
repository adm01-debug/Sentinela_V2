# Onda 5: Avisos, rotinas e integrações (parte 3 de 3)

### E122 — Deixar o SIEM pausado e fora do menu até haver destino, sem perder evento quando houver

- **Rastreio:** LB-0763, RM-0057, RM-0058, GA-0033
- **Onda / ordem:** Onda 5 · depois de E006 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Nada roda à toa e, no dia em que houver um destino, nenhum alerta se perde.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D03 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O job 37 roda a cada 5 minutos com 0 conectores. A tela não diz qual segredo cadastrar (`SIEM_TOKEN_``<NOME>`, `_shared/siemFormat.ts:71`). O tipo Microsoft Sentinel usa token fixo que vence (:213). A função `enqueue_siem_event` descarta o evento enquanto o conector está em pausa.
- **Escopo, fazer:**
  1. Migration: tirar o filtro `paused_until` de `enqueue_siem_event` (o envio já filtra), conferir a empresa do evento e pausar o job 37.
  2. Ajustar `scripts/sql-tests/siem-fila.sql` com o caso do conector em pausa.
  3. Na tela, mostrar o nome exato do segredo ao digitar o nome do conector e esconder o tipo Microsoft Sentinel.
  4. Pôr /admin/siem no menu atrás da flag siem, desligada por padrão.
- **Escopo, NÃO fazer:** Não implementar o login do Azure nem apagar tabela, função ou conector.
- **Arquivos/objetos:** `supabase/migrations/20270101130000_siem_fila_e_pausa.sql` (novo), `scripts/sql-tests/siem-fila.sql`, `src/pages/admin/SIEMPage.tsx`, `src/components/AppSidebar.tsx`, `src/lib/feature-flags/index.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D03, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `select active from cron.job where jobname='siem-forwarder-every-5min'` → false
  - [ ] Teste SQL: conector em pausa e violação nova → 1 linha pending na fila
  - [ ] `npx vitest run src/test/siem-page.test.tsx` → a tela mostra `SIEM_TOKEN_SPLUNK_HEC` para o nome 'Splunk HEC'
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: o menu não mostra SIEM e o job 37 não tem execução nova após a pausa
  - [ ] Inventário atualizado: LB-0763, RM-0057, RM-0058, GA-0033 → resolvido (E122)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Migration que reativa o job e volta a função anterior; ligar a flag siem.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E123 — Ler funcionários do Departamento Pessoal pela API assinada, sem a chave geral

- **Rastreio:** LB-2453, BX-0070
- **Onda / ordem:** Onda 5 · depois de E107 · paralelizável com E119, E120, E125, E127
- **Objetivo de negócio:** O Sentinela passa a receber do Departamento Pessoal só o que precisa.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D12 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** sync-fonte-externa lê `vw_colaboradores_completo` com `DP_SERVICE_KEY` (`syncRules.ts:73`, `index.ts:341-355`). O DP tem a edge colaboradores-api, que respondia '`sem_segredo`' em dezembro (`docs/auditoria/bitrix24-dependencias.md:70-77`). Falta o segredo nos dois projetos. ⚠ o lado do DP não foi conferido em 31/12.
- **Escopo, fazer:**
  1. Escrever o leitor assinado de colaboradores-api e escolher por variável: com `DP_COLABORADORES_API_SECRET` usa a API, sem ele usa o caminho atual.
  2. Teste de contrato com resposta de exemplo da API.
  3. Com o sim do dono: gravar o par de segredos no DP e no Sentinela.
  4. Comparar o espelho antes e depois (quantidade e ids) e, após 24 h de sucesso, remover `DP_SERVICE_KEY` e o caminho antigo.
- **Escopo, NÃO fazer:** Não remover `DP_SERVICE_KEY` antes de 4 execuções seguidas com sucesso pela API.
- **Arquivos/objetos:** `supabase/functions/sync-fonte-externa/index.ts`, `supabase/functions/sync-fonte-externa/syncRules.ts`, `supabase/functions/sync-fonte-externa/contract_test.ts`, `docs/auditoria/bitrix24-dependencias.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D12, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] GET assinado em colaboradores-api → 200
  - [ ] 4 últimas linhas de `fonte_sync_runs` do `departamento_pessoal` → status sucesso
  - [ ] `select count(*) from colaboradores_espelho where ativo` → igual ao de antes da troca
  - [ ] `rg -n DP_SERVICE_KEY supabase/functions` → vazio ao final
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: a sincronização das 6 horas registra sucesso e a lista de segredos não tem `DP_SERVICE_KEY`
  - [ ] Inventário atualizado: LB-2453, BX-0070 → resolvido (E123)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Nas primeiras 24 h, apagar o segredo novo; depois, regravar `DP_SERVICE_KEY` e reverter.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E124 — Trocar as chaves gerais do Singu e do Promo Gifts por leitura restrita

- **Rastreio:** BX-0074
- **Onda / ordem:** Onda 5 · depois de E123 · paralelizável com E120, E125, E127, E128
- **Objetivo de negócio:** Cada sistema entrega ao Sentinela só as colunas usadas de empresas, contatos e produtos.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D12 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** sync-fonte-externa usa `SINGU_SERVICE_KEY` e `PROMO_GIFTS_SERVICE_KEY` (`syncRules.ts:69-76`) para ler empresas, contatos e produtos a cada 6 horas (jobs 43 e 45). São chaves de administrador dos dois sistemas. Depende do modelo provado antes com o Departamento Pessoal.
- **Escopo, fazer:**
  1. Listar as tabelas e colunas que sync-fonte-externa lê de cada fonte.
  2. Preparar em cada sistema de origem um acesso só de leitura a essas colunas e entregar como PR lá.
  3. Com o sim do dono: gravar o segredo novo e trocar uma fonte por vez, com o Singu primeiro.
  4. Conferir a sincronização e só então remover a chave antiga.
- **Escopo, NÃO fazer:** Não trocar as duas fontes no mesmo dia nem mudar o que é copiado.
- **Arquivos/objetos:** `supabase/functions/sync-fonte-externa/syncRules.ts`, `supabase/functions/sync-fonte-externa/index.ts`, `supabase/functions/sync-fonte-externa/syncRules_test.ts`, `docs/guides/SINCRONIZACAO_FONTES_EXTERNAS.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D12, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Lista de segredos do Sentinela → 0 nomes terminados em `_SERVICE_KEY` de fonte externa
  - [ ] `fonte_sync_runs`: última execução de singu e de `promo_gifts` → sucesso
  - [ ] `deno test supabase/functions/sync-fonte-externa` → passa
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: as duas sincronizações seguintes à troca registram sucesso e a mesma ordem de grandeza de linhas
  - [ ] Inventário atualizado: BX-0074 → resolvido (E124)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Regravar a chave antiga da fonte trocada e reverter o PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E125 — Ligar o limite configurado na tela às 8 funções que têm teto cadastrado

- **Rastreio:** LB-2003, EA-0381, RM-0102, RL-0090
- **Onda / ordem:** Onda 5 · depois de E107 · paralelizável com E123, E124, E127, E128
- **Objetivo de negócio:** Mudar um teto em /admin/rate-limits passa a mudar o comportamento do sistema.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `plan_rate_limits` tem teto para 9 funções, mas só upload-recording-chunk o consome (`index.ts:112`). agent-collector, mobile-collector, ocr-screenshot, analyze-activity, send-whatsapp, process-violation-alert e send-webhook usam número fixo em memória (`_shared/rateLimiting.ts:66-76`); generate-report (teto "report") não usa. `rate_limit_logs` não tem gravador e a tela a lê.
- **Escopo, fazer:**
  1. Antes de trocar, comparar o teto do plano da empresa (companies.plan) com o número fixo de hoje; se for menor, propor exceção por empresa e relatar.
  2. Trocar checkRateLimit por consumeTieredRateLimit nas 7 funções e ligar generate-report no teto "report", com o mesmo nome de endpoint da tabela.
  3. Isentar chamadas internas (service role e rotinas) e manter a chave por agente ou usuário.
  4. Apagar checkRateLimitDB; na edge rate-limit-logs ler `rate_limit_buckets`, e em `useRateLimitLogs.ts` só `rate_limit_violations`, no lugar de `rate_limit_logs`.
  5. Mostrar em /admin/rate-limits quais funções obedecem ao teto e corrigir `docs/RATE_LIMITING.md` e `GAP_ANALYSIS_ENTERPRISE.md:84`.
- **Escopo, NÃO fazer:** Não criar teto para as análises por regra, que não custam por chamada. Não bloquear a coleta se o banco de limite falhar.
- **Arquivos/objetos:** `supabase/functions/_shared/rateLimitTiered.ts`, `supabase/functions/_shared/rateLimiting.ts`, `supabase/functions/agent-collector/index.ts`, `supabase/functions/mobile-collector/index.ts`, `supabase/functions/ocr-screenshot/index.ts`, `supabase/functions/analyze-activity/index.ts`, `supabase/functions/send-whatsapp/index.ts`, `supabase/functions/process-violation-alert/index.ts`, `supabase/functions/send-webhook/index.ts`, `supabase/functions/generate-report/index.ts`, `supabase/functions/rate-limit-logs/index.ts`, `src/hooks/useRateLimitLogs.ts`, `src/pages/admin/RateLimitDashboardPage.tsx`, `src/test/edge-rate-limit-guard.test.ts`, `docs/RATE_LIMITING.md`, `docs/GAP_ANALYSIS_ENTERPRISE.md`
- **Checklist de conclusão:**
  - [ ] `rg -l consumeTieredRateLimit supabase/functions --glob index.ts | wc -l` → 9
  - [ ] `rg -n 'checkRateLimitDB' supabase src` → 0 linhas
  - [ ] `npx vitest run src/test/edge-rate-limit-guard.test.ts` → passa com o caso: toda função de `plan_rate_limits` consome o teto
  - [ ] Exceção de 1/min para send-webhook na empresa de teste → 2ª chamada responde 429
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Com exceção de 1 por minuto em analyze-activity, a 2ª chamada devolve 429 e aparece uma linha em `rate_limit_violations`; remover a exceção no fim
  - [ ] Inventário atualizado: LB-2003, EA-0381, RM-0102, RL-0090 → resolvido (E125)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; o deploy republica as funções com o limite fixo anterior.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E126 — Validar com Zod o corpo recebido nas funções que ainda não validam

- **Rastreio:** AA-0011
- **Onda / ordem:** Onda 5 · depois de E107 · paralelizável com E112, E128
- **Objetivo de negócio:** Pedido malformado recebe resposta clara em vez de erro interno.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** G · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** A decisão de arquitetura 007 pede Zod em toda função que recebe dado (`docs/adr/007-edge-functions-pattern.md:10-14`). Hoje 18 das 64 funções usam zod; cerca de 34 leem corpo sem ele (⚠ confirmar: a contagem inclui resposta de fetch). `_shared/validation.ts` já traz validateInput e createValidationErrorResponse.
- **Escopo, fazer:**
  1. Listar as funções que leem `req.json()` ou req.text() sem validateInput; tirar da lista as que só recebem chamada de rotina sem corpo.
  2. Criar o esquema de cada uma a partir do que a tela ou o agente envia hoje, aceitando campos extras.
  3. Aplicar validateInput antes de qualquer leitura ou gravação e responder 400 pela função comum.
  4. Criar `src/test/edge-validacao-entrada.test.ts`, que reprova função nova sem validação; exceções com motivo escrito.
- **Escopo, NÃO fazer:** Não mudar regra de negócio, autenticação nem formato de resposta com sucesso. Não trocar CORS aqui.
- **Arquivos/objetos:** `supabase/functions/_shared/validation.ts`, `supabase/functions/_shared/schemas.ts`, `supabase/functions/*/index.ts`, `src/test/edge-validacao-entrada.test.ts` (novo), `docs/adr/007-edge-functions-pattern.md`
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/test/edge-validacao-entrada.test.ts` → passa com 0 função fora da lista de exceções
  - [ ] `node scripts/ci/deno-check-ratchet.mjs` → 0 erro novo
  - [ ] Corpo que não é JSON em generate-report com usuário válido → 400
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: em produção, generate-report com corpo que não é JSON e usuário válido → 400 (hoje cai no 500, `index.ts:56,303`); com corpo válido → 200 como antes
  - [ ] Inventário atualizado: AA-0011 → parcial, fecha em E171
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; o deploy republica as funções anteriores.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E127 — Trocar os contatos @sentinela.app por endereço que alguém da empresa lê

- **Rastreio:** SL-0059
- **Onda / ordem:** Onda 5 · depois de E107 · paralelizável com E120, E123, E124, E125
- **Objetivo de negócio:** Aviso de segurança, resposta de e-mail e suporte chegam a uma caixa da empresa.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D36 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `SECURITY.md:13` e 38, `CODE_OF_CONDUCT.md:23` e `COMPLIANCE_GUIDE.md:18` dão contato @sentinela.app. O remetente padrão é noreply@sentinela.app (`emailRules.ts:29`) e o do push é suporte@sentinela.app (`webPush.ts:77`). `docs/API.md:10` e `RUNBOOK.md:7-9` registram o domínio estacionado; não há prova de que alguém receba.
- **Escopo, fazer:**
  1. Registrar a resposta do dono: domínio da empresa ou não, e qual endereço usar em cada caso.
  2. Trocar `REMETENTE_PADRAO` em `emailRules.ts:29`, o teste `emailRules_test.ts:76` e o padrão de `VAPID_SUBJECT` em `webPush.ts:77`.
  3. Trocar os contatos em `SECURITY.md`, `CODE_OF_CONDUCT.md`, `COMPLIANCE_GUIDE.md` e `deploy-infra.md:70`.
  4. Se houver chave do Resend, conferir que o domínio do remetente novo está verificado antes do merge.
- **Escopo, NÃO fazer:** Não mexer em releases.sentinela.app nem api.sentinela.app (outras etapas). Não enviar e-mail a funcionário como teste.
- **Arquivos/objetos:** `supabase/functions/send-email-notification/emailRules.ts`, `supabase/functions/send-email-notification/emailRules_test.ts`, `supabase/functions/_shared/webPush.ts`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `docs/COMPLIANCE_GUIDE.md`, `docs/agentes/deploy-infra.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D36, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n '@sentinela\.app' SECURITY.md CODE_OF_CONDUCT.md docs/COMPLIANCE_GUIDE.md supabase/functions/send-email-notification supabase/functions/_shared` → 0 linhas
  - [ ] `deno test supabase/functions/send-email-notification/emailRules_test.ts` → 0 falhas
  - [ ] E-mail enviado de fora ao novo contato de segurança → recebido na caixa da empresa
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: o `SECURITY.md` do repositório mostra o contato novo e a edge publicada usa o remetente novo
  - [ ] Inventário atualizado: SL-0059 → resolvido (E127)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; os textos e o remetente antigos voltam.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E128 — Ligar o Sentry no site publicado e provar que um erro de tela chega traduzido

- **Rastreio:** DI-0159
- **Onda / ordem:** Onda 5 · depois de E006 · paralelizável com E123, E124, E125, E126
- **Objetivo de negócio:** Erro na tela do usuário avisa quem corrige, com o arquivo e a linha certos.
- **Tipo:** código-front · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `errorTracker.ts:58-71` só liga o Sentry se `VITE_SENTRY_DSN` existir na Vercel, o que não dá para ver pelo repositório. `vite.config.ts` não gera mapas de código nem usa o @sentry/vite-plugin instalado, então o erro chegaria ilegível. sentry.properties cita organização e projeto que nada lê (`deploy-infra.md:159`).
- **Escopo, fazer:**
  1. Conferir na Vercel se `VITE_SENTRY_DSN` existe; se não, o dono cria o projeto no plano gratuito e cadastra a variável.
  2. Ligar o @sentry/vite-plugin só quando houver token de envio no build, apagando os mapas do dist depois de enviar.
  3. Apagar sentry.properties e corrigir `deploy-infra.md:159` com o que passou a valer.
  4. Publicar e provocar 1 erro de teste com usuário de teste.
- **Escopo, NÃO fazer:** Não publicar mapas de código, não pôr token em `VITE_*` e não enviar nome, e-mail, IP ou gravação de tela.
- **Arquivos/objetos:** `src/lib/errorTracker.ts`, `vite.config.ts`, `sentry.properties`, `docs/agentes/deploy-infra.md`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Sentry, erro de teste → arquivo `.tsx` e linha originais, sem e-mail nem IP
  - [ ] Curl -s -o /dev/null -w "%{`content_type`}" `<arquivo .js do site>`.map → text/html ou 404, nunca o mapa
  - [ ] Npm run build sem o token → exit 0, sem envio
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: o erro de teste feito no site publicado aparece no Sentry em até 5 minutos
  - [ ] Inventário atualizado: DI-0159 → resolvido (E128)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Apagar a variável na Vercel, publicar de novo e reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E129 — Verificar a onda 5 em produção

- **Rastreio:** IDs das etapas E108 a E128 (52 itens, ver a matriz)
- **Onda / ordem:** Onda 5 · depois de E108 a E128 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O aviso certo chega a alguém, e a rotina prometida roda sozinha.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Fecha a onda 5. O item "Em produção" de cada etapa tem de ser visto funcionando junto, na mesma versão.
- **Escopo, fazer:**
  1. Confirmar que o site, as funções e o banco no ar contêm o merge de todas as etapas concluídas da onda.
  2. Repetir o item "Em produção" de: E108, E109, E110, E111, E112, E113, E114, E115, E116, E117, E118, E119, E120, E121, E122, E123, E124, E125, E126, E127, E128.
  3. Falhou: reabrir a etapa de origem com a evidência. Sem decisão do dono: ⛔ com o número da decisão.
- **Escopo, NÃO fazer:** Não corrigir nada aqui e não gravar dado de teste além do que cada etapa autoriza.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/plano_200_etapas.csv`
- **Checklist de conclusão:**
  - [ ] Tabela com 21 linhas, uma por etapa da lista → cada uma com "ok" e evidência, ou ⛔ e motivo
  - [ ] 17 checks obrigatórios no HEAD da `main` → todos success
  - [ ] Etapas da onda sem status no CSV → 0
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Não há o que desfazer: só leitura.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
