# Onda 7: Testes automáticos, banco e backup (parte 1 de 2)

Erro é barrado antes do ar, e a volta do banco é provada. Etapas E156 a E170. Só começa com a onda 6 fechada; etapa ⛔ por decisão não segura as outras.

Leia antes as regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

```mermaid
flowchart LR
  E128 --> E156
  E157 --> E158
  E159 --> E160
  E159 --> E161
  E162 --> E163
  E165 --> E166
  E165 --> E169
  E156 --> E170
  E158 --> E170
  E160 --> E170
  E161 --> E170
  E163 --> E170
  E166 --> E170
  E169 --> E170
  livres["Sem dependência entre si: E164, E167, E168"] --> E170
```

### E156 — Usar o Sentry como único destino de erro e desempenho do painel

- **Rastreio:** EA-0553, LB-1564, PC-0204, AE-0018, LB-1569
- **Onda / ordem:** Onda 7 · depois de E128 · paralelizável com E157, E158, E159, E160
- **Objetivo de negócio:** Erro e lentidão na tela do usuário chegam a quem corrige, em um lugar só.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D34 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `errorTracker.ts:177` grava erros em `error_reports`, que nenhuma tela lê. `webVitals.ts:46` calcula o atraso errado e só escreve no console. O Google Analytics (`google-analytics.ts`) é barrado pela política de scripts (`securityHeaders.ts:37,44`). O Sentry 11, já instalado, mede LCP, CLS e INP sozinho por browserTracingIntegration (`errorTracker.ts:62`), se houver DSN.
- **Escopo, fazer:**
  1. Só começar com o DI-0159 provado (evento de teste no Sentry). Se não houver Sentry, parar e relatar: `error_reports` continua como único registro.
  2. Apagar `webVitals.ts`, a chamada em `main.tsx:27` e os testes dele; conferir que limparSpan (`sentryPrivacidade.ts`) não descarta LCP e INP.
  3. Parar o insert em `error_reports` e limpar "`sentinela_pending_errors`" do navegador; a tabela e as ~10 linhas ficam.
  4. Remover `google-analytics.ts` e `VITE_GA_MEASUREMENT_ID`; manter AnalyticsProvider só com o log local.
  5. Manter a amostra de 10% e criar no Sentry o painel com LCP e INP; anotar o link em `docs/MONITORING.md`.
- **Escopo, NÃO fazer:** Não gravar tela nem enviar nome, e-mail ou IP. Não apagar `error_reports`. Não liberar domínio do Google.
- **Arquivos/objetos:** `src/lib/errorTracker.ts`, `src/lib/webVitals.ts`, `src/lib/sentryPrivacidade.ts`, `src/lib/__tests__/webVitals.rating.test.ts`, `src/test/observability.test.ts`, `src/main.tsx`, `src/hooks/google-analytics.ts`, `src/hooks/useAnalytics.ts`, `src/providers/AnalyticsProvider.tsx`, `.env.example`, `docs/MONITORING.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D34, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -n 'initWebVitals|googletagmanager|VITE_GA_MEASUREMENT_ID|error_reports' src .env.example --glob '!**/types.ts'` → 0 linhas
  - [ ] `npx vitest run src/test/observability.test.ts src/lib/__tests__/sentry-envio.test.ts` → passa
  - [ ] Teste novo: span de INP passa por limparSpan e mantém o valor
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Erro de teste em produção aparece no Sentry sem e-mail nem IP, e o painel mostra LCP das últimas 24 h
  - [ ] Inventário atualizado: EA-0553, LB-1564, PC-0204, AE-0018, LB-1569 → resolvido (E156)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter o commit; o registro em `error_reports` volta a funcionar.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E157 — Cobrir 16 telas internas no teste de acessibilidade, com zoom e teclado

- **Rastreio:** LB-1735, LB-2118, AY-0031, LB-1734, AY-0033
- **Onda / ordem:** Onda 7 · depois de E155 · paralelizável com E156, E159, E160, E163
- **Objetivo de negócio:** Problema de contraste, rótulo, zoom ou teclado nas telas do dia a dia aparece antes de publicar.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `e2e/a11y.spec.ts:19-26` passa o axe só em 6 telas públicas e diz que falta usuário de teste. O motivo caiu: `layout.spec.ts:239-252` já abre 12 telas internas com sessão simulada, sem conta real. Zoom de 200%, teclado, leitor de tela e janela do agente nunca foram medidos (`docs/A11Y_AUDIT.md:29-37`).
- **Escopo, fazer:**
  1. Extrair a sessão simulada de `layout.spec.ts` e `guards.spec.ts` para `e2e/helpers/sessao.ts` e usá-la nos três arquivos.
  2. Rodar o axe nas 12 rotas de `layout.spec.ts` e em 4 de administração: usuários, segurança, flags e políticas.
  3. Nas 5 telas mais usadas, medir zoom de 200% (sem rolagem lateral) e percorrer com Tab até a ação principal.
  4. Corrigir o que falhar; se passar de 10 telas a corrigir, congelar o restante em lista nominal no próprio teste.
  5. Atualizar `A11Y_AUDIT.md` e `VPAT.md` com data e resultado; leitor de tela e janela do agente seguem "não medido".
- **Escopo, NÃO fazer:** Não criar usuário nem segredo no GitHub. Não declarar conformidade WCAG AA. Não redesenhar tela.
- **Arquivos/objetos:** `e2e/a11y.spec.ts`, `e2e/layout.spec.ts`, `e2e/guards.spec.ts`, `e2e/helpers/sessao.ts` (novo), `docs/A11Y_AUDIT.md`, `docs/VPAT.md`
- **Checklist de conclusão:**
  - [ ] `npx playwright test e2e/a11y.spec.ts --list` → 22 telas ou mais no axe e 5 casos de zoom e teclado
  - [ ] `npx playwright test --project=chromium` → 0 falha
  - [ ] `rg -n 'exige usuario de teste' docs/A11Y_AUDIT.md` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: LB-1735, LB-2118, AY-0031, LB-1734, AY-0033 → resolvido (E157)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter o commit; é teste e correção pontual de tela.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E158 — Testar no navegador os 4 fluxos de trabalho principais

- **Rastreio:** PX-0403
- **Onda / ordem:** Onda 7 · depois de E157 · paralelizável com E156, E159, E160, E163
- **Objetivo de negócio:** Quebra em cadastro, violação, pedido do titular ou relatório é vista antes de ir ao ar.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** e2e/ tem 7 arquivos: login, senha, papéis, largura, acessibilidade, página inexistente e verificação de relatório. Nenhum cadastra funcionário, trata violação, conclui pedido do titular ou gera relatório. `layout.spec.ts` responde as chamadas do Supabase com page.route, sem tocar no banco real.
- **Escopo, fazer:**
  1. Usar a sessão simulada de `e2e/helpers/sessao.ts` e responder as chamadas com page.route.
  2. Escrever 4 arquivos: funcionario-criar, violacao-resolver, titular-concluir e relatorio-gerar.
  3. Em cada um, conferir método, endereço e corpo da requisição enviada, além da mensagem na tela.
  4. Incluir em cada um o caso de erro do servidor: a tela avisa e não mostra sucesso.
- **Escopo, NÃO fazer:** Não usar conta, senha nem banco de produção. Não corrigir defeito do servidor aqui: relatar o que aparecer.
- **Arquivos/objetos:** `e2e/funcionario-criar.spec.ts` (novo), `e2e/violacao-resolver.spec.ts` (novo), `e2e/titular-concluir.spec.ts` (novo), `e2e/relatorio-gerar.spec.ts` (novo)
- **Checklist de conclusão:**
  - [ ] `ls e2e/*.spec.ts | wc -l` → 11
  - [ ] `npx playwright test --project=chromium` → 0 falha
  - [ ] `rg -l 'postDataJSON' e2e` → os 4 arquivos novos
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: PX-0403 → resolvido (E158)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Apagar os 4 arquivos; nada do produto muda.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E159 — Regerar os tipos do banco no código e criar o comando que os atualiza

- **Rastreio:** LB-0464, LB-2488, BD-0056
- **Onda / ordem:** Onda 7 · depois de E155 · paralelizável com E156, E157, E158, E163
- **Objetivo de negócio:** Coluna errada em casos forenses e risco de saída passa a ser barrada antes de chegar ao usuário.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `src/integrations/supabase/types.ts` lista 243 tabelas; o banco tem 169. Sobram 80 linhas de partições derrubadas em 22/12 e faltam 6 tabelas: `forensic_cases`, `forensic_case_events`, `forensic_case_activity`, `attrition_risk_snapshots` e 2 `indicadores_360`. `useForensicCases.ts:144-329` consulta tabela sem tipo. Não há comando de regeração (`banco.md:58`).
- **Escopo, fazer:**
  1. Criar no `package.json` o script types:gen com supabase gen types do projeto jgnmwvzephsozsqmcpzb, gravando em `types.ts` e formatando.
  2. Rodar e conferir no diff que só saíram objetos inexistentes no retrato do banco.
  3. Trocar em `useForensicCases.ts` os casts pelo tipo gerado e corrigir o que o type-check apontar.
  4. Trocar em `banco.md:58` e 113-116 o texto "não existe script" pelo comando novo.
- **Escopo, NÃO fazer:** Não editar `types.ts` à mão, não mudar regra de tela e não gravar token em script ou arquivo.
- **Arquivos/objetos:** `src/integrations/supabase/types.ts`, `src/hooks/useForensicCases.ts`, `package.json`, `docs/agentes/banco.md`, `scripts/ci/schema-drift-baseline.json`
- **Checklist de conclusão:**
  - [ ] `rg -c '_partitioned' src/integrations/supabase/types.ts` → nenhuma linha
  - [ ] `rg -c '^      (forensic_cases|forensic_case_events|forensic_case_activity|attrition_risk_snapshots): ' src/integrations/supabase/types.ts` → 4
  - [ ] `node scripts/ci/typecheck-ratchet.mjs` → 0 ocorrências novas
  - [ ] `node scripts/ci/schema-drift-guard.mjs` → exit 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: a tela de casos forenses abre a lista e o detalhe sem erro de coluna
  - [ ] Inventário atualizado: LB-0464 → resolvido (E159)
  - [ ] Inventário atualizado: LB-2488 → parcial, fecha em E160; BD-0056 → parcial, fecha em E160
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; o tipo antigo volta e nada muda no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E160 — Barrar no CI consulta a tabela ou função que não existe e avisar tipos defasados

- **Rastreio:** LB-0486, LB-2488, BD-0056
- **Onda / ordem:** Onda 7 · depois de E159 · paralelizável com E156, E157, E158, E163
- **Objetivo de negócio:** Tela que consulta algo inexistente no banco não entra mais na main com o CI verde.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O TypeScript aceitou `useForensicCases.ts:144` consultando tabela fora de `types.ts`. O `schema-drift-guard.mjs:3-15` compara `types.ts` com migrations, não com o que o código usa, e nada avisa quando `types.ts` envelhece. O `SUPABASE_ACCESS_TOKEN` já existe no CI e é usado no `deploy.yml`.
- **Escopo, fazer:**
  1. Criar `front-schema-guard.mjs`: extrair .from() e .rpc() com nome literal de src e supabase/functions e conferir em `types.ts`.
  2. Ignorar storage.from() e clientes de outros bancos (sincronizações do Singu, DP e Promo Gifts), com lista e motivo.
  3. Teste unitário: tabela real passa; tabela inventada e função inventada reprovam.
  4. Ligar o guarda como job no `ci.yml`, ao lado do schema-drift-guard.
  5. No `inventario-estado-semanal.yml`, gerar os tipos em arquivo temporário e abrir uma issue se divergirem do `types.ts`.
- **Escopo, NÃO fazer:** Não abrir PR automática com `GITHUB_TOKEN` (ela não dispara os checks). Não tornar o check obrigatório antes de 1 semana verde.
- **Arquivos/objetos:** `scripts/ci/front-schema-guard.mjs` (novo), `scripts/ci/front-schema-guard.unit.mjs` (novo), `scripts/ci/README.md`, `.github/workflows/ci.yml`, `.github/workflows/inventario-estado-semanal.yml`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Node `scripts/ci/front-schema-guard.mjs` na main → exit 0
  - [ ] Com supabase.from('`tabela_xyz`') em src → exit 1 citando arquivo e linha
  - [ ] `node --test scripts/ci/front-schema-guard.unit.mjs` → 0 falhas
  - [ ] Rodada manual do semanal com `types.ts` igual ao banco → nenhuma issue; com 1 tabela a menos → 1 issue
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: LB-0486, LB-2488, BD-0056 → resolvido (E160)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; o CI volta aos guardas atuais.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E161 — Escrever a migration de criação das 8 tabelas vivas que nasceram fora do repositório

- **Rastreio:** BD-0108, LB-0451, PI-0505
- **Onda / ordem:** Onda 7 · depois de E159 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Recriar o banco do zero, inclusive num desastre, traz todas as tabelas em uso.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** achievements, departments, `employee_locations`, `geo_blocks`, `geo_blocking_settings`, `geofence_events`, `geofence_states` e `policy_acknowledgments` não têm CREATE TABLE. Migrations de 12/2025 em diante já as alteram. Os motivos em `schema-drift-baseline.json:15-45` falam de proteção desligada, mas as 8 já têm RLS ligado (tables/public).
- **Escopo, fazer:**
  1. Copiar a estrutura do retrato (colunas, chaves, índices, RLS) para uma migration com data anterior a 20251217201405.
  2. Provar em Postgres descartável: aplicar todas as migrations do zero, sem erro nas 8 tabelas.
  3. Antes do merge, com o sim do dono, marcar a versão como já aplicada em produção (supabase migration repair `--status` applied).
  4. Tirar as 8 entradas do baseline e corrigir o motivo das 2 tabelas `_arquivo_`.
- **Escopo, NÃO fazer:** Não aplicar esta migration em produção nem religar `--include-all` no deploy: sem a marcação prévia, o db push recusa a data antiga.
- **Arquivos/objetos:** `supabase/migrations/20251217000000_base_tabelas_vivas.sql` (novo), `scripts/ci/schema-drift-baseline.json`, `docs/agentes/banco.md`, `scripts/sql-tests/run.sh`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `jq '.tabelas|length' scripts/ci/schema-drift-baseline.json` → 2
  - [ ] `node scripts/ci/schema-drift-guard.mjs` → exit 0, sem aviso de entrada sobrando
  - [ ] Replay do zero: select count(*) das 8 em `to_regclass` → 8
  - [ ] Comparar colunas e políticas do replay com tables/public do retrato → 0 diferença nas 8
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` → success
  - [ ] Em produção: o job migrate do deploy seguinte termina com sucesso, sem aplicar nada nas 8 tabelas, que mantêm a mesma contagem
  - [ ] Inventário atualizado: BD-0108, LB-0451, PI-0505 → resolvido (E161)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR e marcar a versão como reverted no ledger; nenhuma tabela é tocada.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E162 — Confirmar qual backup do banco existe, corrigir os guias e vigiar a cópia toda semana

- **Rastreio:** BR-0035, EA-0638
- **Onda / ordem:** Onda 7 · depois de E155 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O dono sabe quanto de dado pode perder e é avisado se a cópia parar de ser feita.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D15 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `BACKUP_RESTORE.md:11-14` e 34-36 e `DISASTER_RECOVERY.md:64` e 100 contam com volta a qualquer minuto (PITR), que está desligada (`project-config.md:11`). Frequência e retenção da cópia diária não foram conferidas. A meta de perda do banco é 15 min (20261203233000:55-60). `backup_probes` tem 0 linhas e só recebe registro digitado.
- **Escopo, fazer:**
  1. Ler no painel ou em GET /v1/projects/jgnmwvzephsozsqmcpzb/database/backups a frequência, a retenção e a data da última cópia.
  2. Reescrever os trechos dos 2 guias com o que existe, inclusive se imagens e vídeos entram ou não na cópia.
  3. Migration que ajusta a meta de perda do serviço database em `dr_objectives` ao intervalo real, com o valor antigo no rollback.
  4. Workflow semanal que consulta a mesma lista e abre uma issue se a última cópia tiver mais de 36 h.
- **Escopo, NÃO fazer:** Não gravar em `backup_probes`: essa tabela é só para cópia restaurada e conferida. Não contratar PITR sem decisão.
- **Arquivos/objetos:** `docs/BACKUP_RESTORE.md`, `docs/DISASTER_RECOVERY.md`, `.github/workflows/backup-vigia.yml` (novo), `supabase/migrations/<data>_meta_de_perda_do_banco.sql` (novo)
- **Checklist de conclusão:**
  - [ ] Resposta de D15, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `rg -n -i 'point-in-time|PITR' docs/BACKUP_RESTORE.md docs/DISASTER_RECOVERY.md` → só linhas que dizem que não está contratado
  - [ ] Rodada manual do workflow → success, com a data da última cópia no log
  - [ ] Rodada com limite de 0 h → 1 issue aberta
  - [ ] `select rpo_minutes from dr_objectives where service='database'` → igual ou maior que o intervalo real
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` → success
  - [ ] Em produção: a tela /admin/disaster-recovery mostra a meta de perda do banco igual ao intervalo real da cópia
  - [ ] Inventário atualizado: BR-0035 → resolvido (E162)
  - [ ] Inventário atualizado: EA-0638 → parcial, fecha em E163
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR e voltar `rpo_minutes` para 15 pela migration de rollback.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
