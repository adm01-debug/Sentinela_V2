# Onda 8: Limpeza e documentos (parte 2 de 2)

### E181 — Reescrever runbook, recuperação, logs, criptografia e cache com as ferramentas reais

- **Rastreio:** RK-0019, BR-0046, LO-0020, EC-0082
- **Onda / ordem:** Onda 8 · depois de E162 · paralelizável com E179, E180, E182, E183
- **Objetivo de negócio:** Numa queda, quem atende encontra passos para Vercel, Supabase e agente, e não para servidores que não existem.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `RUNBOOK.md:17-107,139-153` só tem kubectl, Redis, RDS e PagerDuty. `LOGGING.md:18-165` descreve pino e Kibana. `DISASTER_RECOVERY.md:32-78,105-148` usa réplica e região reserva inexistentes. `BACKUP_RESTORE.md:13,46` erra o nome da função. `ENCRYPTION.md:30-36,73,82-84` e `CACHING.md:45-48,77` dizem que `sw-enhanced.js` não é registrado.
- **Escopo, fazer:**
  1. `RUNBOOK.md`: roteiros curtos para site fora do ar, edge com erro, rotina parada, agente sem enviar e volta de versão, cada um com o comando.
  2. `LOGGING.md`: src/lib/logger, errorTracker, electron-log e `edge_function_logs`; apagar pino, Filebeat e Kibana.
  3. `BACKUP_RESTORE.md:13,46`: `record_backup_probe`. `DISASTER_RECOVERY.md`: só cenários possíveis com o backup confirmado em BR-0035.
  4. `ENCRYPTION.md` e `CACHING.md`: `sw-enhanced.js` é registrado (`serviceWorker.ts:7`) e pula /rest/ (`sw-enhanced.js:43-55`); números e segredos medidos.
- **Escopo, NÃO fazer:** Não prometer RTO, RPO ou restauração que não foi testada.
- **Arquivos/objetos:** `docs/RUNBOOK.md`, `docs/INCIDENT_RESPONSE.md`, `docs/LOGGING.md`, `docs/BACKUP_RESTORE.md`, `docs/DISASTER_RECOVERY.md`, `docs/ENCRYPTION.md`, `docs/CACHING.md`
- **Checklist de conclusão:**
  - [ ] `rg -n 'kubectl|redis-cli|PagerDuty|Kibana|pino' docs/RUNBOOK.md docs/LOGGING.md` → 0 linhas
  - [ ] `rg -n 'dr_record_backup_probe' docs/BACKUP_RESTORE.md docs/DISASTER_RECOVERY.md` → 0 linhas
  - [ ] `rg -ni 'dr region|replica' docs/DISASTER_RECOVERY.md` → 0 linhas
  - [ ] `rg -n 'Nao esta registrado|nao e registrado' docs/ENCRYPTION.md docs/CACHING.md` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: RK-0019, BR-0046, LO-0020, EC-0082 → resolvido (E181)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert do commit de squash; só documento, nada muda no site nem no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E182 — Corrigir arquitetura, API, limites, testes e a numeração de decisões

- **Rastreio:** AQ-0015, LB-1884, RE-0044, RL-0069, TE-0010, AJ-0008
- **Onda / ordem:** Onda 8 · depois de E170 · paralelizável com E180, E181, E183, E184
- **Objetivo de negócio:** Exemplo copiado da documentação passa a funcionar, e cada decisão técnica tem um número só.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `api-reference.md:43-50,58-59,87-90` usa colunas inexistentes. `architecture.md:15-17,36-40,78,94` e `API.md:8` têm números velhos. `RATE_LIMITING.md:31-32,69-70,89-90` nega tela e leitor que existem. `TESTING.md:10-14,49,53` cita 2 guardas inexistentes. `ADR.md:33,49` e adr/004, 007:11, 008:12 usam os mesmos números para assuntos diferentes.
- **Escopo, fazer:**
  1. `api-reference.md`: consultas com colunas do `types.ts` (tabela viva de atividade e `security_violations`) e a função de reconhecer alerta.
  2. `architecture.md`, `API.md:8` e `TESTING.md:10-14`: números medidos no dia com o comando ao lado; o papel vem de `user_roles`.
  3. `TESTING.md:49,53`: `check-edge-error-exposure.mjs`, `check-claude-md-integrity.mjs`, `check-helm-chart.mjs` e `textos-ptbr.mjs`.
  4. `RATE_LIMITING.md`: tela, `rate_limit_logs` com leitor e o limitador em memória usado por parte das edges.
  5. `ADR.md` vira índice de docs/adr/; as decisões só dele ganham número a partir de 009; em 004, 007:11 e 008:12, nota datada com o real.
- **Escopo, NÃO fazer:** Não apagar decisão antiga: marcar como substituída, com data.
- **Arquivos/objetos:** `docs/api-reference.md`, `docs/architecture.md`, `docs/API.md`, `docs/RATE_LIMITING.md`, `docs/TESTING.md`, `docs/ADR.md`, `docs/adr/004-zustand-state.md`, `docs/adr/007-edge-functions-pattern.md`, `docs/adr/008-siem-architecture.md`
- **Checklist de conclusão:**
  - [ ] `rg -n 'recorded_at|acknowledged: true' docs/api-reference.md` → 0 linhas
  - [ ] `rg -n '208 tabelas|173 migrations|59 edge|60 edge' docs/architecture.md docs/API.md docs/ADR.md` → 0 linhas
  - [ ] `for g in $(rg -o '[a-z-]+\.mjs' docs/TESTING.md | sort -u); do test -f scripts/ci/$g || echo $g; done` → vazio
  - [ ] `rg -n 'ainda nao tem tela|sem leitor' docs/RATE_LIMITING.md` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: AQ-0015, LB-1884, RE-0044, RL-0069, TE-0010, AJ-0008 → resolvido (E182)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert do commit de squash; só documento, nada muda no site nem no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E183 — Corrigir os guias de integrações, webhooks e sincronização de fontes

- **Rastreio:** IN-0015, WH-0011, GW-0005, GF-0083
- **Onda / ordem:** Onda 8 · depois de E170 · paralelizável com E181, E182, E184, E185
- **Objetivo de negócio:** Quem for integrar outro sistema sabe qual aviso realmente sai e qual conector existe.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `WEBHOOKS.md:13-49` e `guides/WEBHOOKS.md:5-14` listam eventos que nunca saem; só violation.created e test são enviados (`process-violation-alert/index.ts:448`, `WebhooksPage.tsx:57-60`). `INTEGRATIONS.md:15-23` nega Teams e Jira, que têm conector sem uso. `SINCRONIZACAO_FONTES_EXTERNAS.md:45,83-85` cita a rotina única trocada por três.
- **Escopo, fazer:**
  1. `WEBHOOKS.md`: 2 eventos, métodos createWebhook e testWebhook e cabeçalho X-Webhook-Signature; `guides/WEBHOOKS.md` vira link para ele.
  2. `examples/WEBHOOK_HANDLER.md:9-14`: usar violation.created.
  3. `INTEGRATIONS.md`: tabela com colaboração (Slack, Teams, Jira), SIEM, EDR e STIX, a edge de cada um e 'sem uso' onde não há linha no banco.
  4. `SINCRONIZACAO_FONTES_EXTERNAS.md:45,83-85`: sync-singu, sync-dp e sync-promo-gifts, volumes medidos e a migration 20261212220000.
- **Escopo, NÃO fazer:** Não criar emissor de evento novo; recomendação é esperar alguém pedir.
- **Arquivos/objetos:** `docs/WEBHOOKS.md`, `docs/guides/WEBHOOKS.md`, `docs/examples/WEBHOOK_HANDLER.md`, `docs/INTEGRATIONS.md`, `docs/guides/SINCRONIZACAO_FONTES_EXTERNAS.md`
- **Checklist de conclusão:**
  - [ ] `rg -n 'report.generated|employee.created|alert.triggered|X-Sentinela-Signature' docs/WEBHOOKS.md docs/guides/WEBHOOKS.md docs/examples` → 0 linhas
  - [ ] `rg -n 'every-6h' docs/guides/SINCRONIZACAO_FONTES_EXTERNAS.md` → 0 linhas
  - [ ] `select jobname from cron.job where jobname like 'sync-%'` → os 3 nomes que o guia lista
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: IN-0015, WH-0011, GF-0083 → resolvido (E183)
  - [ ] Inventário atualizado: GW-0005 → parcial, fecha em E186
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert do commit de squash; só documento, nada muda no site nem no banco.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E184 — Marcar registros já resolvidos e tirar da main a cópia parada do retrato

- **Rastreio:** PI-0007, PD-0001, BX-0005, AR-0011, GI-0035, GI-0038, RB-0015, GI-0111, GI-0099, OS-0001, TP-0091, CX-0003
- **Onda / ordem:** Onda 8 · depois de E008 · paralelizável com E180, E181, E182, E183
- **Objetivo de negócio:** O dono não é chamado a decidir de novo o que já decidiu, e o agente não refaz trabalho pronto.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** 2026-12-18 e 2026-12-21-particionamento (encerrado em 22/12), `prs-bloqueadas-ddl.md` (PRs já na main), `orfaos-src.md` (105, hoje 34 congelados), `*-dependencias.md` e `INVENTARIO.md:35,38,93,111` (G002, G005, G028, lista de 6.102) seguem como abertos. docs/contexto/ na main tem 547 arquivos parados desde 24/12; `AGENTS.md:162-164` diz que ele só vive na branch contexto.
- **Escopo, fazer:**
  1. Bloco datado no topo de cada registro (ENCERRADO, INCORPORADAS, SUBSTITUÍDO ou RECONFERIDO, com commit), sem mudar o corpo.
  2. `INVENTARIO.md`: nota em :35, :38, :93 (commit c8a27670, #872) e aviso em :111 de que 100 caminhos da lista existem hoje.
  3. `PLANO-150.md:229`: marcar E150 (#992, #1034, #1046). `TRIAGEM_PASSIVO_ARQUIVO.md:89`: triagem encerrada, risco aceito.
  4. Apagar docs/resgate-bd-docker/: a versão em uso é `evidence_manifest_for`.
  5. `git rm -r docs/contexto`, deixando um README que aponta a branch contexto; rodar o teste que barra o nome do CRM antigo.
- **Escopo, NÃO fazer:** Não tocar a branch contexto nem o `contexto.yml` (R3): a versão viva é publicada lá.
- **Arquivos/objetos:** `docs/pendencias/2026-12-18-particionamento-inerte.md`, `docs/pendencias/2026-12-21-particionamento-medicao.md`, `docs/pendencias/2026-11-20-alert-route-violation-detail.md`, `docs/auditoria/prs-bloqueadas-ddl.md`, `docs/auditoria/*-dependencias.md`, `docs/auditoria/orfaos-src.md`, `docs/garimpo/INVENTARIO.md`, `docs/auditoria-design/PLANO-150.md`, `docs/TRIAGEM_PASSIVO_ARQUIVO.md`, `docs/resgate-bd-docker/README.md`, `docs/contexto/00-INDEX.md`
- **Checklist de conclusão:**
  - [ ] `head -12` dos 6 registros de pendencias/ e auditoria/ → todos têm o bloco datado
  - [ ] `rg -c 'c8a27670' docs/garimpo/INVENTARIO.md` → 2
  - [ ] `git ls-files docs/contexto | wc -l` → 1, e `git show origin/contexto:docs/contexto/00-INDEX.md` → abre
  - [ ] `npx vitest run src/test/sem-*24.test.ts` → passa
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: PI-0007, PD-0001, BX-0005, AR-0011, GI-0035, GI-0038, RB-0015, GI-0111, GI-0099, OS-0001, TP-0091, CX-0003 → resolvido (E184)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert restaura os arquivos; a branch contexto não é tocada.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E185 — Apagar os arquivos de tela, hooks e utilitários que nenhuma tela usa

- **Rastreio:** LB-0417, LB-2379, OS-0098, OS-0137, OS-0135, OS-0101, OS-0167, BD-0232
- **Onda / ordem:** Onda 8 · depois de E184 · paralelizável com E181, E182, E183, E188
- **Objetivo de negócio:** Correção futura cai no arquivo que roda, e não numa cópia esquecida.
- **Tipo:** limpeza · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `scripts/ci/orphan-baseline.json` congela 34 arquivos sem uso (reconferidos em 31/12 a partir de `src/main.tsx`): 9 índices, 15 hooks, 2 tipos, mfaSimulator e outros. Mais 10 só são reexportados: useDebounce, useMediaQuery, usePolicyAcknowledgments, commandStore, 4 gráficos `Base*`, ErrorFallback e ui/toggle. PullToRefresh foi mantido de propósito em 24/12.
- **Escopo, fazer:**
  1. Criar a tag arquivo/`<data>`/orfaos-src e apagar os 34, menos `PullToRefresh.tsx` e `useExport.ts` (sai em E187).
  2. Tirar as reexportações em `hooks/index.ts:7,9`, `stores/index.ts:11`, `charts/index.ts:11-16`, `ui/index.ts:139` e `usePolicies.ts:92-109`; apagar os alvos.
  3. Trazer o código de `mfaSimulator.ts` para dentro de `src/test/mfa-simulator.test.ts` e apagar o módulo; movido para src/test/, o orphan-guard reprova.
  4. Apagar os testes que só cobrem esses arquivos; nos mistos (hooks-core, improvements-verification) tirar só os casos deles.
  5. `node scripts/ci/orphan-guard.mjs --update-baseline`, depois type-check, build e testes.
- **Escopo, NÃO fazer:** Não apagar `webhookService.ts` (`useWebhooks.ts:4` usa) nem tocar a tabela `activity_logs` no banco.
- **Arquivos/objetos:** `scripts/ci/orphan-baseline.json`, `src/hooks/index.ts`, `src/stores/index.ts`, `src/stores/commandStore.ts`, `src/components/charts/index.ts`, `src/components/ui/index.ts`, `src/hooks/usePolicies.ts`, `src/hooks/usePolicyAcknowledgments.ts`, `src/hooks/useRealtimeActivity.ts`, `src/hooks/useEmployeeDetailPage.ts`, `src/lib/mfa/mfaSimulator.ts`, `src/test/mfa-simulator.test.ts`, `src/lib/requestDedup.ts`, `src/utils/auth.ts`, `src/utils/logger.ts`
- **Checklist de conclusão:**
  - [ ] `jq '.files|length' scripts/ci/orphan-baseline.json` → no máximo 2
  - [ ] `node scripts/ci/orphan-guard.mjs` → exit 0
  - [ ] `npm run type-check && npm run build` → exit 0
  - [ ] `npx vitest run` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: `/auth` e o painel abrem → 0 erro novo no console
  - [ ] Inventário atualizado: LB-0417, LB-2379, OS-0098, OS-0137, OS-0135, OS-0101, OS-0167, BD-0232 → resolvido (E185)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** git revert, ou recuperar o arquivo pela tag de arquivo.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E186 — Apagar tipos, utilitários e exportações que nenhum código chama

- **Rastreio:** OS-0184, PI-0283, OS-0204, GW-0005
- **Onda / ordem:** Onda 8 · depois de E185 · paralelizável com E183, E187, E188, E189
- **Objetivo de negócio:** Os tipos do sistema passam a ter uma fonte só, a que vem do banco.
- **Tipo:** limpeza · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** src/types tem 56 arquivos e só 5 imports de '@/types', de 5 nomes: Activity, ActivitySummary, Employee, EmployeeUpdateInput e Alert. `src/lib/utils.ts:21-60` reexporta async, browser, collections, string e validation, usados só por teste (de '@/lib/utils' o código só pede `cn`). Cerca de 100 exportações de arquivos vivos não têm chamada.
- **Escopo, fazer:**
  1. Reduzir `src/types/index.ts` aos 5 nomes e apagar os arquivos que ficarem fora do alcance, entre eles `webhook.ts`, que lista eventos inexistentes.
  2. Apagar os 5 utilitários e seus testes e enxugar `utils.ts`. Não há campo de CPF digitado nas telas; a regra real está em `sync-fonte-externa/syncRules.ts`.
  3. Refazer a contagem de exportações sem chamada e apagar por arquivo, começando por useGamification, useSecurityViolations e useReports.
  4. Rodar type-check, orphan-guard, build e testes a cada grupo.
- **Escopo, NÃO fazer:** Não tocar os tipos gerados do Supabase; useGranularPermissions é de PI-0241; useUsers e useMobileDevices, de OS-0305.
- **Arquivos/objetos:** `src/types/index.ts`, `src/types/webhook.ts`, `src/lib/utils.ts`, `src/lib/utils/async.ts`, `src/lib/utils/browser.ts`, `src/lib/utils/collections.ts`, `src/lib/utils/string.ts`, `src/lib/utils/validation.ts`, `src/hooks/useGamification.ts`, `src/hooks/useSecurityViolations.ts`, `src/hooks/useReports.ts`
- **Checklist de conclusão:**
  - [ ] `ls src/types | wc -l` → no máximo 8
  - [ ] `rg -n 'isCPF|report.generated' src` → 0 linhas
  - [ ] `npm run type-check && npm run build` → exit 0
  - [ ] `npx vitest run` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: `/auth` e o painel abrem → 0 erro novo no console
  - [ ] Inventário atualizado: OS-0184, PI-0283, OS-0204, GW-0005 → resolvido (E186)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** git revert do commit; não há mudança de comportamento.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E187 — Remover xlsx, axios e as bibliotecas instaladas que nada importa

- **Rastreio:** PR-0133, MR-0130, PW-0303, MR-0063
- **Onda / ordem:** Onda 8 · depois de E006, E175, E185 · paralelizável com E182, E183, E186, E189
- **Objetivo de negócio:** Sai do projeto a biblioteca de planilha com falha sem correção e 17 pacotes mortos.
- **Tipo:** limpeza · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** xlsx 0.18.5 só é usado por `src/hooks/useExport.ts`, sem tela desde a #1039. Sem import: axios, @dnd-kit (2), 8 @radix-ui, @sentry/browser, @sentry/vite-plugin, react-table, embla, input-otp e react-resizable-panels. `@testing-library/*` está em dependencies (`package.json:59-61`). bun.lock (20/11) e bun.lockb (11/08) estão parados.
- **Escopo, fazer:**
  1. Apagar `useExport.ts`, seu teste e a entrada no orphan-baseline; remover xlsx.
  2. Repetir a busca por import de cada pacote e remover em lotes, com build e testes a cada lote.
  3. Mover `@testing-library/*` para devDependencies e apagar bun.lock e bun.lockb.
  4. Conferir no log da prévia da Vercel que a instalação usa npm.
- **Escopo, NÃO fazer:** Não subir versão de pacote nem trocar o ESLint ou o TypeScript nesta etapa.
- **Arquivos/objetos:** `package.json`, `package-lock.json`, `src/hooks/useExport.ts`, `src/hooks/__tests__/useExport.test.ts`, `scripts/ci/orphan-baseline.json`, `bun.lock`, `bun.lockb`
- **Checklist de conclusão:**
  - [ ] `rg -n '"xlsx"|"axios"|sentry/vite-plugin' package.json` → 0 linhas
  - [ ] `git ls-files | grep -c '^bun.lock'` → 0
  - [ ] `npm audit --audit-level=high` → sem xlsx na saída
  - [ ] `npm ci && npm run build && npx vitest run` → exit 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: https://sentinela-v2.vercel.app abre, faz login e mostra o painel com o pacote novo
  - [ ] Inventário atualizado: PR-0133, MR-0130, PW-0303, MR-0063 → resolvido (E187)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** git revert de `package.json`, `package-lock.json` e dos arquivos bun.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E188 — Apagar scripts, alvos do Makefile, configurações e pastas que nada usa

- **Rastreio:** AG-0155, MR-0095, PF-0381, MR-0091, DI-0160, GC-0172, PQ-0742, MR-0056, PW-0275, RD-0048, EA-0579
- **Onda / ordem:** Onda 8 · depois de E010, E166 · paralelizável com E183, E184, E185, E186
- **Objetivo de negócio:** O repositório público fica só com o que roda, sem comando que falha nem dado de exemplo solto.
- **Tipo:** limpeza · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Makefile:15-61 tem 9 alvos quebrados. 9 scripts chamam Prisma, mobile-app ou storybook, e `seed.sh` e `migrate.sh` aplicam migration fora do fluxo. Sem efeito: `.lintstagedrc.json`, `lint-staged.config.cjs`, `release.config.js`, `codecov.yml`, sentry.properties, `.github/CODEOWNERS_v15`. Sem consumidor: examples/, benchmarks/, `_smoke`/ e seed/ (18 arquivos).
- **Escopo, fazer:**
  1. Makefile: tirar os 9 alvos quebrados, `typecheck` chama `npm run type-check` e help e .PHONY batem com o que sobra.
  2. Apagar db-migrate, db-seed, seed, migrate, init-db, health-check, build-all, pre-commit, update-mobile-deps, deploy e `release.sh`.
  3. Juntar `*.css` ao .lintstagedrc e apagar as 6 configurações sem efeito; pôr `"private": true` no `package.json`.
  4. Apagar examples/, benchmarks/, `_smoke`/ e seed/; baixar os baselines de prettier e eslint.
  5. Criar `scripts/README.md` com os que ficam; corrigir `mapa-repo.md:54-59,95-114`, `banco.md:69-71,190`, `regras-dominio.md:46-52` e `DEPENDENCY_UPDATES.md:17,62-68`.
- **Escopo, NÃO fazer:** `renovate.json` sai em EA-0536 e `analyze-bundle.sh` em MR-0107. Não reproduzir conteúdo de seed/ na PR.
- **Arquivos/objetos:** Makefile, `package.json`, `.lintstagedrc`, `.lintstagedrc.json`, `lint-staged.config.cjs`, `release.config.js`, `codecov.yml`, `sentry.properties`, `.github/CODEOWNERS_v15`, `scripts/deploy.sh`, `scripts/seed.sh`, `scripts/migrate.sh`, `scripts/release.sh`, `scripts/README.md` (novo), `examples/`, `benchmarks/`, `_smoke/`, `seed/`, `docs/DEPENDENCY_UPDATES.md`, `docs/agentes/mapa-repo.md`, `docs/agentes/banco.md`, `docs/agentes/regras-dominio.md`, `scripts/ci/prettier-baseline.json`, `scripts/ci/eslint-baseline.json`
- **Checklist de conclusão:**
  - [ ] `ls -d examples benchmarks _smoke seed release.config.js codecov.yml sentry.properties .github/CODEOWNERS_v15` → nenhum existe
  - [ ] `rg -n 'prisma|kubectl|mobile-app|storybook' scripts/*.sh Makefile` → 0 linhas
  - [ ] `make typecheck` → exit 0
  - [ ] `ls -a | grep -c lintstaged` → 1, e `node scripts/ci/format-ratchet.mjs` → exit 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: AG-0155, MR-0095, PF-0381, MR-0091, DI-0160, GC-0172, PQ-0742, MR-0056, PW-0275, RD-0048, EA-0579 → resolvido (E188)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** git revert restaura arquivos e alvos.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E189 — Remover Kubernetes avulso, Terraform, Prometheus e Grafana que nunca foram usados

- **Rastreio:** EA-0538, EA-0539, DI-0123, KU-0013, LB-2098, EN-0013, DI-0143
- **Onda / ordem:** Onda 8 · depois de E008, E011, E188 · paralelizável com E184, E185, E186, E187
- **Objetivo de negócio:** Fica um só caminho de publicação documentado, e ninguém acha que há monitoramento onde não há.
- **Tipo:** infra · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D23 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O site sai pela Vercel e o banco é Supabase. terraform/main.tf:5-6 aponta módulos inexistentes; `k8s/service.yaml:14-36` repete o Ingress e `k8s/pdb.yaml:10` não casa com nada; monitoring/, prometheus/ e grafana/ são duplicados e o sistema não expõe /metrics. Só helm/ e o Dockerfile são conferidos (`ci.yml:402-413`; `DOCKER.md`).
- **Escopo, fazer:**
  1. Só com o sim do dono: apagar terraform/, k8s/, monitoring/, prometheus/ e grafana/; manter helm/, Dockerfile e `nginx.conf`.
  2. Tirar `VITE_API_URL`, que nada lê, de Dockerfile:16,21, `docker-compose.yml:10` e `docker-compose.prod.yml:9`.
  3. Aviso datado em `KUBERNETES.md` (o chart passa no CI, mas o pod não sobe, DI-0143), `MONITORING.md`, `MONITORING_GUIDE.md` e `SCALING.md:56,97`; tirar os comandos de `installation.md:59` e `DOCKER.md:74`.
  4. Atualizar `deploy-infra.md` (Kubernetes, Terraform e Monitoramento), `mapa-repo.md:55`, `AGENTS.md:137` e o prettier-baseline.
- **Escopo, NÃO fazer:** Não mexer no job helm-chart nem em outro workflow. Sem resposta do dono, não abrir a remoção.
- **Arquivos/objetos:** `terraform/main.tf`, `terraform/variables.tf`, `k8s/`, `monitoring/`, `prometheus/`, `grafana/`, Dockerfile, `docker-compose.yml`, `docker-compose.prod.yml`, `docs/KUBERNETES.md`, `docs/MONITORING.md`, `docs/MONITORING_GUIDE.md`, `docs/SCALING.md`, `docs/DOCKER.md`, `docs/installation.md`, `docs/agentes/deploy-infra.md`, `docs/agentes/mapa-repo.md`, `AGENTS.md`, `scripts/ci/prettier-baseline.json`
- **Checklist de conclusão:**
  - [ ] Resposta de D23, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `ls -d terraform k8s monitoring prometheus grafana` → nenhum existe
  - [ ] `node scripts/ci/check-helm-chart.mjs` → exit 0
  - [ ] `docker build -t sentinela . && docker run -d -p 8080:80 sentinela && curl -sI localhost:8080` → 200
  - [ ] `rg -n 'VITE_API_URL' Dockerfile docker-compose*.yml` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: EA-0538, EA-0539, DI-0123, KU-0013, LB-2098, EN-0013, DI-0143 → resolvido (E189)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** git revert restaura as 5 pastas; nada estava em execução.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E190 — Verificar a onda 8 em produção

- **Rastreio:** IDs das etapas E171 a E189 (109 itens, ver a matriz)
- **Onda / ordem:** Onda 8 · depois de E171 a E189 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O repositório fica menor e os documentos dizem o que existe.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Fecha a onda 8. O item "Em produção" de cada etapa tem de ser visto funcionando junto, na mesma versão.
- **Escopo, fazer:**
  1. Confirmar que o site, as funções e o banco no ar contêm o merge de todas as etapas concluídas da onda.
  2. Repetir o item "Em produção" de: E171, E172, E173, E175, E187.
  3. Falhou: reabrir a etapa de origem com a evidência. Sem decisão do dono: ⛔ com o número da decisão.
- **Escopo, NÃO fazer:** Não corrigir nada aqui e não gravar dado de teste além do que cada etapa autoriza.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/plano_200_etapas.csv`
- **Checklist de conclusão:**
  - [ ] Tabela com 5 linhas, uma por etapa da lista → cada uma com "ok" e evidência, ou ⛔ e motivo
  - [ ] 17 checks obrigatórios no HEAD da `main` → todos success
  - [ ] Etapas da onda sem status no CSV → 0
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Não há o que desfazer: só leitura.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
