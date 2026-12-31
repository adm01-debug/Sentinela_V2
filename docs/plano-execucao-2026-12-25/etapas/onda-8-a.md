# Onda 8: Limpeza e documentos (parte 1 de 2)

O repositório fica menor e os documentos dizem o que existe. Etapas E171 a E190. Só começa com a onda 7 fechada; etapa ⛔ por decisão não segura as outras.

Leia antes as regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

```mermaid
flowchart LR
  E126 --> E171
  E034 --> E173
  E159 --> E173
  E008 --> E175
  E175 --> E176
  E008 --> E177
  E017 --> E179
  E018 --> E179
  E046 --> E179
  E047 --> E179
  E048 --> E179
  E049 --> E179
  E162 --> E181
  E008 --> E184
  E184 --> E185
  E185 --> E186
  E006 --> E187
  E175 --> E187
  E185 --> E187
  E010 --> E188
  E166 --> E188
  E008 --> E189
  E011 --> E189
  E188 --> E189
  E171 --> E190
  E173 --> E190
  E176 --> E190
  E177 --> E190
  E179 --> E190
  E181 --> E190
  E186 --> E190
  E187 --> E190
  E189 --> E190
  livres["Sem dependência entre si: E172, E174, E178, E180, E182, E183"] --> E190
```

### E171 — Trocar o CORS repetido em 47 funções pelo módulo comum

- **Rastreio:** AA-0011
- **Onda / ordem:** Onda 8 · depois de E126 · paralelizável com E172, E174, E175, E176
- **Objetivo de negócio:** Uma correção de cabeçalho passa a ser feita em um arquivo, não em 47.
- **Tipo:** limpeza · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** 47 das 64 funções declaram os cabeçalhos CORS no próprio arquivo e só 5 importam `_shared/cors.ts`, embora `docs/agentes/banco.md:162-164` mande usar o comum. 10 usam o Logger de `_shared/logger.ts`. Os cabeçalhos aceitos variam: as funções do agente aceitam chave própria (⚠ confirmar caso a caso).
- **Escopo, fazer:**
  1. Comparar os cabeçalhos das 47 funções e listar as que aceitam algo além do comum.
  2. Dar a `_shared/cors.ts` uma função que recebe cabeçalhos extras, sem ampliar o padrão de todas.
  3. Trocar o bloco local pelo import, em 5 commits de até 10 funções, mantendo o mesmo resultado por função.
  4. Onde a função só usa console solto em erro 5xx, trocar por internalErrorResponse; não ligar o Logger a tudo.
  5. Criar teste que reprova "Access-Control-Allow-Origin" escrito fora de `_shared`.
- **Escopo, NÃO fazer:** Não mudar origem permitida, autenticação nem resposta. Não misturar com validação de entrada.
- **Arquivos/objetos:** `supabase/functions/_shared/cors.ts`, `supabase/functions/_shared/cors_test.ts`, `supabase/functions/*/index.ts`, `src/test/edge-cors-comum.test.ts` (novo)
- **Checklist de conclusão:**
  - [ ] `rg -l 'Access-Control-Allow-Origin' supabase/functions --glob index.ts` → 0 arquivos, ou só exceções listadas no teste
  - [ ] `npx vitest run src/test/edge-cors-comum.test.ts` → passa
  - [ ] `node scripts/ci/deno-check-ratchet.mjs` → 0 erro novo
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: OPTIONS em agent-collector, generate-report e upload-recording-chunk → mesmo status e mesmos cabeçalhos permitidos de antes
  - [ ] Inventário atualizado: AA-0011 → resolvido (E171)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit do lote com problema; o deploy republica a versão anterior.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E172 — Usar no cartão Ao vivo a mesma função de imagem do restante do painel

- **Rastreio:** LB-0948
- **Onda / ordem:** Onda 8 · depois de E170 · paralelizável com E171, E174, E175, E176
- **Objetivo de negócio:** Correção em imagem de captura vale para todos os cartões de uma vez.
- **Tipo:** limpeza · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `LiveViewCard.tsx:47-57` tem uma função própria, resolverUrl, para transformar o caminho da captura em endereço que o navegador abre. A versão comum já existe em `useScreenshots.ts:79-104` (resolveDisplayUrls) e é usada por `ScreenCapturesCard.tsx:95`.
- **Escopo, fazer:**
  1. Trocar as chamadas de resolverUrl por resolveDisplayUrls([`capture_url`]) e ler o resultado pelo caminho sem espaços.
  2. Apagar resolverUrl, `SIGNED_URL_SECONDS` e os imports que sobrarem no cartão.
  3. Manter o estado de falha do cartão quando o endereço vier vazio e cobrir esse caso no teste.
- **Escopo, NÃO fazer:** Não mudar a assinatura em tempo real nem o prazo de 1 hora do endereço.
- **Arquivos/objetos:** `src/components/LiveViewCard.tsx`, `src/hooks/useScreenshots.ts`, `src/test/live-view-card.test.tsx`
- **Checklist de conclusão:**
  - [ ] `rg -n 'createSignedUrl|resolverUrl' src/components/LiveViewCard.tsx` → 0 linhas
  - [ ] `npx vitest run src/test/live-view-card.test.tsx` → passa, com o caso de endereço vazio
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: no painel, o cartão Ao vivo mostra a última captura de um funcionário que tenha captura
  - [ ] Inventário atualizado: LB-0948 → resolvido (E172)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E173 — Dar destino às tabelas e funções do banco que nenhum código usa

- **Rastreio:** PI-0183, PI-0179, PI-0348, EA-0517, PI-0220, PI-0342, PI-0344, PI-0345
- **Onda / ordem:** Onda 8 · depois de E034, E159 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Quem mantém o banco sabe o que está vivo, e nenhum dado guardado some sem ordem.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D22 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** Só a exclusão LGPD cita `sync_logs`, `session_recordings`, `employee_locations` (1), `internet_access_settings` (5) e `team_members` (~30). Também paradas: `rate_limit_alerts` (0), `whatsapp_notification_settings` (8), achievements (~10) e 2 `_arquivo_` (7 e 0). Das 10 funções sem chamador no produto, `exec_sql` é da mcp-query e 2 dependem de geobloqueio e EDR.
- **Escopo, fazer:**
  1. Remedir em produção: linhas, última gravação e chamadores de cada tabela e função; tirar da lista o que ganhou uso.
  2. Comparar as 7 linhas de `_arquivo_gamification_leaderboard` com `employee_points` e anotar o resultado.
  3. Migration com COMMENT "sem uso desde 12/2026, guardado por ordem do dono" em cada tabela parada.
  4. Na mesma migration, remover `auto_log_activity`, 3 `cleanup_*`, `collaboration_purge`, `edr_expurgar_antigas` e `resolve_storage_region`, com rollback.
  5. Regerar `types.ts` e ajustar `integration-mining-wiring.test.ts` e `multiregion-finops-wiring.test.ts`.
- **Escopo, NÃO fazer:** Não apagar tabela nem linha sem a opção (B) aprovada. Não tocar em `edr_resumo`, `get_geo_blocking_info` nem `exec_sql`.
- **Arquivos/objetos:** `supabase/migrations/<data>_objetos_sem_uso.sql` (novo), `src/integrations/supabase/types.ts`, `src/test/integration-mining-wiring.test.ts`, `src/test/multiregion-finops-wiring.test.ts`, `docs/agentes/banco.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D22, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `obj_description` das 10 tabelas → contém 'sem uso desde 12/2026'
  - [ ] Select count(*) from `pg_proc` com os 7 nomes removidos → 0
  - [ ] Contagem de linhas das 10 tabelas antes e depois → igual
  - [ ] Npx vitest run dos 2 testes de wiring ajustados → verde
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: as rotinas agendadas seguem com sucesso no dia seguinte e as 10 tabelas mantêm as mesmas linhas
  - [ ] Inventário atualizado: PI-0183, PI-0179, PI-0348, EA-0517, PI-0220, PI-0342, PI-0344, PI-0345 → resolvido (E173)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Migration de rollback recria as 7 funções e limpa os comentários.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E174 — Consertar os comandos e atalhos de build quebrados e atualizar os números das listas do CI

- **Rastreio:** MR-0107, MR-0125, EA-0967, GC-0085
- **Onda / ordem:** Onda 8 · depois de E170 · paralelizável com E171, E172, E176, E177
- **Objetivo de negócio:** Dá para ver o que pesa no site, e atalho que quebraria a publicação deixa de ser oferecido.
- **Tipo:** limpeza · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `package.json:16` chama vite-bundle-visualizer, que não está instalado. 9 dos 10 atalhos de `tsconfig.json:15-26` não existem em `vite.config.ts:10-12` e têm 0 uso em src. `tsconfig.app.json` e `tsconfig.node.json` não são referenciados. `scripts/ci/README.md` diz 1633 avisos de lint e 1555 arquivos sem formato; são 363 e 516.
- **Escopo, fazer:**
  1. Trocar o script analyze por npx com versão fixa do vite-bundle-visualizer e apagar `scripts/analyze-bundle.sh`, que usa opção inexistente.
  2. Tirar os 9 atalhos sem uso do `tsconfig.json`, deixando só @/*.
  3. Apagar `tsconfig.app.json` e `tsconfig.node.json` e tirar as entradas do `prettier-baseline.json`, depois de provar que nenhum guarda os lê.
  4. Medir noImplicitAny (tsc `--noEmit` `--noImplicitAny`) e registrar o número em `scripts-autonomos.md:86`, que diz 430.
  5. Atualizar `scripts/ci/README.md` e o comentário de `ci.yml:172` e registrar: a dívida de estilo é paga quando o arquivo é tocado.
- **Escopo, NÃO fazer:** Não ligar noImplicitAny, não formatar arquivos em massa e não mudar o build. A catraca já impede a dívida de crescer.
- **Arquivos/objetos:** `package.json`, `scripts/analyze-bundle.sh`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `scripts/ci/prettier-baseline.json`, `scripts/ci/README.md`, `.github/workflows/ci.yml`, `docs/agentes/scripts-autonomos.md`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `npm run analyze` → gera o relatório e sai com 0
  - [ ] `rg -c '@(components|hooks|lib|utils|types|stores|constants|helpers|validators)/' tsconfig.json` → nenhuma linha
  - [ ] `node scripts/ci/typecheck-ratchet.mjs` → 0 ocorrências novas
  - [ ] `rg -c '1633|1555|307 ocorr' scripts/ci/README.md` → nenhuma linha
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: MR-0107, MR-0125, EA-0967, GC-0085 → resolvido (E174)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter a PR; os arquivos e atalhos voltam.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E175 — Arquivar 14 planos e relatórios antigos e tirar a auditoria 10/10 do build

- **Rastreio:** AE-0005, AD-0085, LB-1701, QA-0003, AF-0252, GI-0100, MR-0021
- **Onda / ordem:** Onda 8 · depois de E008 · paralelizável com E171, E172, E179, E180
- **Objetivo de negócio:** Ninguém mais lê na raiz que o sistema é 10/10 nem segue plano vencido.
- **Tipo:** docs · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `audit_report.md` e `AUDITORIA_ENTERPRISE_SENTINELA.md`, na raiz, são iguais (:5 '10/10') e sem aviso. O build lê o primeiro (`package.json:7`, `scripts/generate-audit-pdf.js:6`) e `README.md:32` o indica. Em docs/ há 14 planos e relatórios vencidos: `PLANO_*` (6), `PROMPT_CONTINUACAO_v14`, `QA*` (3), `IMPLEMENTATION_COMPLETE_v20`, `AUDITORIA_*` (2) e `FUNCIONALIDADES_COMPLETAS`.
- **Escopo, fazer:**
  1. `package.json`: `build` vira `vite build`; apagar `scripts/generate-audit-pdf.js` e os 2 arquivos iguais da raiz; tirar o link de `README.md:32`.
  2. `git mv` dos 14 de docs/ para docs/historico/, com a linha 'Documento histórico', data e link para o `ESTADO_ATUAL.md`; formatar com prettier.
  3. Ajustar `mapa-repo.md:21-32,84-85`, `banco.md:184-186`, `DOCKER.md:40-41` e a lista em `docs/historico/README.md`.
  4. Buscar links quebrados aos nomes movidos e atualizar o prettier-baseline.
- **Escopo, NÃO fazer:** Não mexer no setup-bun dos workflows nem no Dockerfile (R3); não corrigir o conteúdo do que foi arquivado.
- **Arquivos/objetos:** `audit_report.md`, `AUDITORIA_ENTERPRISE_SENTINELA.md`, `scripts/generate-audit-pdf.js`, `package.json`, `README.md`, `docs/AUDITORIA_ENTERPRISE_SENTINELA.md`, `docs/AUDITORIA_FUNCIONALIDADES.md`, `docs/FUNCIONALIDADES_COMPLETAS.md`, `docs/IMPLEMENTATION_COMPLETE_v20.md`, `docs/QA-REPORT.md`, `docs/QA-CLEANUP-REPORT.md`, `docs/QA_AUDIT_REPORT_v20.md`, `docs/PLANO_*.md`, `docs/PROMPT_CONTINUACAO_v14.md`, `docs/historico/` (novo), `docs/DOCKER.md`, `docs/agentes/mapa-repo.md`, `docs/agentes/banco.md`, `scripts/ci/prettier-baseline.json`
- **Checklist de conclusão:**
  - [ ] `npm run build` → exit 0 sem `audit_report.md` no disco
  - [ ] `ls audit_report.md AUDITORIA_ENTERPRISE_SENTINELA.md docs/PLANO_* docs/QA* docs/PROMPT_*` → nenhum existe
  - [ ] `grep -L 'Documento histórico' docs/historico/*.md` → só `README.md` ou vazio
  - [ ] `rg -n 'audit_report|generate-audit-pdf' package.json README.md docs/agentes docs/DOCKER.md` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Em produção: https://sentinela-v2.vercel.app abre a tela de login a partir do commit desta etapa
  - [ ] Inventário atualizado: AE-0005, AD-0085, QA-0003, AF-0252 → resolvido (E175)
  - [ ] Inventário atualizado: LB-1701 → parcial, fecha em E180; GI-0100 → parcial, fecha em E177; MR-0021 → parcial, fecha em E176
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert restaura arquivos e o comando de build.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E176 — Corrigir os guias de instalação, uso e perguntas frequentes e tirar os duplicados

- **Rastreio:** GD-0014, MR-0021, UG-0037, FQ-0026, MR-0063
- **Onda / ordem:** Onda 8 · depois de E175 · paralelizável com E172, E174, E177, E179
- **Objetivo de negócio:** Quem segue o guia abre o sistema de primeira e não procura função que não existe.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `guides/QUICK_START.md:12-26` usa bun e porta 8080 (é npm e 8081). `DEPLOYMENT.md:7-20` cita Netlify, porta 3000 e /api/health. `CUSTOM_THEMES.md` e `CONFIGURATION.md:5,26,51-76` ensinam arquivos inexistentes. `user-guide.md:37-40,54-62` promete exportação e ajustes retirados. `faq.md:26-27` lista iPhone e Android. Há pares duplicados.
- **Escopo, fazer:**
  1. `guides/QUICK_START.md:12-26` e `INSTALLATION.md:19-23`: `npm ci`, `npm run dev`, http://localhost:8081.
  2. `DEPLOYMENT.md`: só Vercel e Docker na porta 80; `CONFIGURATION.md`: 5 variáveis reais; apagar `CUSTOM_THEMES.md` (o recurso não existe).
  3. `user-guide.md:37-40,54-62`: só o que a tela tem; `faq.md:26-27`: sem aplicativo de celular; :36 conforme FQ-0036.
  4. Um dono por tema: `QUICK_START`, installation, CONFIGURATION e `USER_GUIDE.md`; o duplicado sai e o link aponta para o que fica.
  5. `docs/README.md` e docs/source/index.rst: só links que abrem arquivo existente.
- **Escopo, NÃO fazer:** Não apagar bun.lock aqui (etapa E187) nem escrever função que ainda não foi entregue.
- **Arquivos/objetos:** `docs/guides/QUICK_START.md`, `docs/guides/INSTALLATION.md`, `docs/guides/DEPLOYMENT.md`, `docs/guides/CONFIGURATION.md`, `docs/guides/CUSTOM_THEMES.md`, `docs/QUICK_START.md`, `docs/installation.md`, `docs/CONFIGURATION.md`, `docs/USER_GUIDE.md`, `docs/user-guide.md`, `docs/faq.md`, `docs/README.md`, `docs/source/index.rst`
- **Checklist de conclusão:**
  - [ ] `rg -n 'bun install|bun dev|:8080|src/themes|config/(monitoring|security)|api/health' docs/guides` → 0 linhas
  - [ ] `ls docs | grep -ic '^user[-_]guide.md$'` → 1
  - [ ] `rg -n 'Excel|iOS|Android' docs/user-guide.md docs/faq.md` → 0 linhas ou marcado como inexistente
  - [ ] `npm ci && npm run dev` e `curl -sI http://localhost:8081` → 200
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: GD-0014, MR-0021, UG-0037, FQ-0026 → resolvido (E176)
  - [ ] Inventário atualizado: MR-0063 → parcial, fecha em E187
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert do commit de squash; só documento, nada muda no site nem no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E177 — Corrigir o quadro de lacunas e o roteiro de 2026 com o que de fato funciona

- **Rastreio:** GA-0106, RM-0019, RR-0022, EA-0878, EA-0632, GA-0032, GA-0050, GA-0115, LP-0005, LB-1194, GI-0100, FC-0177
- **Onda / ordem:** Onda 8 · depois de E008 · paralelizável com E174, E176, E178, E179
- **Objetivo de negócio:** O dono decide prioridade olhando um quadro em que 'pronto' quer dizer pronto.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D32, D14 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `GAP_ANALYSIS_ENTERPRISE.md` marca ✅ com elo quebrado (:24,32-34,58,60,63,77,81,84), ⬜ com código pronto (:27,35,36,42,71) e :44 cita a tabela errada de gravação. `ROADMAP_2026.md:19,149-156` diz tudo implementado. `ROADMAP.md:22` parou em abril. `.lovable/plan.md:5` nega o rastreio de arquivos que já existe.
- **Escopo, fazer:**
  1. GAP: em cada linha citada, trocar a marca por 'código pronto, sem prova em produção', 'parcial' ou 'não existe', com arquivo; tirar a promessa de :106.
  2. GAP:32-33: só Splunk HEC, Sentinel, syslog CEF e webhook; :63: pseudonimização não existe; :44: `recording_sessions` e `recording_chunks`.
  3. GAP: seção 'Fora do escopo' com os itens de :50-53,62,82,84,85,99-100, se aprovada; sem resposta, título 'Aguardando decisão'.
  4. `ROADMAP_2026.md`: aviso datado no topo e correção de :19, :80 e :149-156; registrar a decisão de foco. `ROADMAP.md` vira ponteiro de até 10 linhas.
  5. Aviso datado no topo de `ROADMAP_Q1_2026.md` e de `.lovable/plan.md:5` (tabela, edge e tela existem). `FUNCIONALIDADES_COMPLETAS.md:177`: só o OCR depende de chave de IA.
- **Escopo, NÃO fazer:** Não mover os ROADMAP: código e migrations citam o caminho. Não marcar ✅ sem prova em produção.
- **Arquivos/objetos:** `docs/GAP_ANALYSIS_ENTERPRISE.md`, `docs/ROADMAP_2026.md`, `docs/ROADMAP_Q1_2026.md`, `ROADMAP.md`, `.lovable/plan.md`, `docs/FUNCIONALIDADES_COMPLETAS.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D32, D14, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n 'roadmap inteiro|abr/2026' docs/ROADMAP_2026.md ROADMAP.md` → 0 linhas fora do aviso datado
  - [ ] `rg -n 'QRadar|LEEF|pseudonimiza' docs/GAP_ANALYSIS_ENTERPRISE.md` → nenhuma linha com ✅
  - [ ] `wc -l < ROADMAP.md` → no máximo 10
  - [ ] `rg -c 'Fora do escopo|Aguardando decisão' docs/GAP_ANALYSIS_ENTERPRISE.md` → 1 ou mais
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: GA-0106, RM-0019, RR-0022, EA-0878, EA-0632, GA-0032, GA-0050, GA-0115, LP-0005, LB-1194, GI-0100, FC-0177 → resolvido (E177)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert do commit de squash; só documento, nada muda no site nem no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E178 — Corrigir versão, acessibilidade e política de segurança nos documentos da raiz

- **Rastreio:** VE-0003, EA-0806, LB-1720, VR-0006, SE-0013
- **Onda / ordem:** Onda 8 · depois de E170 · paralelizável com E177, E179, E180, E181
- **Objetivo de negócio:** O repositório público deixa de prometer versão, conformidade e recompensa que não existem.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `VERSION.md:3-29` diz 19.0.0, cobertura 100%+ e React 18; `package.json:3` diz 17.0.0 e React 19. `README.md:4,14-17` tem contagens velhas. `VPAT.md:6-15` declara 'Supports' em tudo e alto contraste, e `docs/VPAT.md` diz parcial; `ACCESSIBILITY.md:4-15` repete. `SECURITY.md:7,23-26,33-34` promete versão 18, prazos, teste de invasão e recompensa.
- **Escopo, fazer:**
  1. `VERSION.md`: 17.0.0, ferramentas lidas do `package.json`; apagar 'Quality Metrics' e as versões 18 e 19. `guides/QUICK_START.md:3`: tirar 'v20'.
  2. `README.md`: tirar o selo de testes e :14-17, ou trocar por comando que conta.
  3. `VPAT.md` da raiz vira link para `docs/VPAT.md`; `ACCESSIBILITY.md:4-15` passa a dizer parcial, com o que o axe cobre hoje.
  4. `SECURITY.md`: suporte só à 17.x; tirar prazos, teste de invasão e recompensa (o e-mail de contato é trocado na etapa de SL-0059).
- **Escopo, NÃO fazer:** Não trocar o e-mail de contato (SL-0059) e não mexer em `helm/Chart.yaml` (infraestrutura).
- **Arquivos/objetos:** `VERSION.md`, `README.md`, `VPAT.md`, `docs/ACCESSIBILITY.md`, `SECURITY.md`, `docs/guides/QUICK_START.md`
- **Checklist de conclusão:**
  - [ ] `rg -n '19\.0\.0|18\.x|100%|Sentinela v20' VERSION.md README.md SECURITY.md docs/guides/QUICK_START.md` → 0 linhas
  - [ ] `rg -n 'Supports|High contrast' VPAT.md` → 0 linhas
  - [ ] `rg -ni 'bounty|penetration|24 hours' SECURITY.md` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: VE-0003, EA-0806, LB-1720, VR-0006, SE-0013 → resolvido (E178)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert do commit de squash; só documento, nada muda no site nem no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E179 — Corrigir os guias de privacidade, trilha de auditoria e conformidade

- **Rastreio:** DP-0026, RD-0061, AT-0003, CG-0025, LB-0291, LB-1157
- **Onda / ordem:** Onda 8 · depois de E017, E018, E046, E047, E048, E049 · paralelizável com E177, E178, E180, E181
- **Objetivo de negócio:** Quem auditar a empresa lê o que o sistema faz com o dado, sem prazo nem controle inventado.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `DATA_PRIVACY.md:26` nega o aceite de gravação que existe e :35 promete descarte por rotina fora da agenda. `AUDIT_TRAIL.md:3-5` nega o SIEM e `COMPLIANCE_GUIDE.md:28` diz que a auditoria vai para ele: o envio só cobre violação, DLP e risco. `COMPLIANCE_GUIDE.md:25,27,29` e `SECURITY_AUDIT.md:52,55` têm 204 tabelas, MFA por telefone e retenção ativa.
- **Escopo, fazer:**
  1. `DATA_PRIVACY.md:24-26`: descrever o termo da estação (`recordingConsent.ts`) e o estado real da eliminação; :35: prazo cadastrado, descarte pausado por decisão do dono.
  2. `AUDIT_TRAIL.md:3` e `COMPLIANCE_GUIDE.md:28`: mesmas tabelas nos dois, lidas dos gatilhos de `enqueue_siem_event`.
  3. `COMPLIANCE_GUIDE.md:25,27,29,30`: tabelas contadas no banco, MFA só por aplicativo e situação da eliminação.
  4. `SECURITY_AUDIT.md:52,55`: escrever conforme ficou `MFAGuard.tsx` após LB-0815 e a retenção após LB-2454b.
- **Escopo, NÃO fazer:** Não mudar termo, política nem rotina: aqui só texto. Não religar descarte de dados.
- **Arquivos/objetos:** `docs/DATA_PRIVACY.md`, `docs/AUDIT_TRAIL.md`, `docs/COMPLIANCE_GUIDE.md`, `docs/SECURITY_AUDIT.md`
- **Checklist de conclusão:**
  - [ ] `rg -n 'nao ha fluxo de consentimento|a cada 30 min' docs/DATA_PRIVACY.md` → 0 linhas
  - [ ] `rg -n '204 tabelas|e telefone' docs/COMPLIANCE_GUIDE.md` → 0 linhas
  - [ ] `rg -n 'Nao existe SIEM' docs/AUDIT_TRAIL.md` → 0 linhas
  - [ ] `select count(*) from cron.job where jobname ilike '%expire-recordings%' and active` → mesmo estado que o texto descreve
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: DP-0026, RD-0061, AT-0003, CG-0025, LB-0291, LB-1157 → resolvido (E179)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert do commit de squash; só documento, nada muda no site nem no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E180 — Reescrever os guias de login, papéis e permissões conforme o código

- **Rastreio:** AU-0012, AZ-0020, PE-0011, GH-0004, LB-1701
- **Onda / ordem:** Onda 8 · depois de E170 · paralelizável com E178, E179, E181, E182
- **Objetivo de negócio:** Quem mexer em acesso usa os papéis e as funções reais, e não os de outro sistema.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `AUTHORIZATION.md:17-168` descreve Super Admin, Express e 'users:read'. `PERMISSIONS.md:11,25-51` ensina PermissionGate e isAdmin, que não existem. `guides/AUTHENTICATION.md:4-15` promete GitHub, Microsoft e link mágico. `AUTHENTICATION.md:12,42-43`, `SECURITY_PRACTICES.md:8,21,53` e `SERVICES.md:7,9` citam authService e violationService, removidos.
- **Escopo, fazer:**
  1. `AUTHORIZATION.md`: trocar por até 60 linhas com `app_role`, `user_roles`, `has_role`, `has_permission` e a regra de que quem barra é o banco.
  2. `PERMISSIONS.md`: nomes reais ('employees.edit', `constants/permissions.ts`) e o retorno de `usePermissions.ts:19-27`; tirar PermissionGate e viewer.
  3. `guides/AUTHENTICATION.md`: só e-mail e senha e segundo fator; Google e SSO 'desligados no servidor' até BD-0182 e GS-0007.
  4. `AUTHENTICATION.md:12,42-43`, `SECURITY_PRACTICES.md:8,21,53` e `SERVICES.md:7,9`: `AuthProvider.tsx:261`, guarda edge-gate-guard e contagens medidas.
- **Escopo, NÃO fazer:** Não descrever brecha nem lista de tabelas abertas: o repositório é público.
- **Arquivos/objetos:** `docs/AUTHORIZATION.md`, `docs/PERMISSIONS.md`, `docs/guides/AUTHENTICATION.md`, `docs/AUTHENTICATION.md`, `docs/SECURITY_PRACTICES.md`, `docs/SERVICES.md`
- **Checklist de conclusão:**
  - [ ] `rg -n 'authService|violationService' docs/AUTHENTICATION.md docs/SECURITY_PRACTICES.md docs/SERVICES.md` → 0 linhas
  - [ ] `rg -n 'Super Admin|req.user|router.get|PermissionGate' docs/AUTHORIZATION.md docs/PERMISSIONS.md` → 0 linhas
  - [ ] `rg -n 'GitHub|Magic|sessionTimeout' docs/guides/AUTHENTICATION.md` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: AU-0012, AZ-0020, PE-0011, GH-0004, LB-1701 → resolvido (E180)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert do commit de squash; só documento, nada muda no site nem no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
