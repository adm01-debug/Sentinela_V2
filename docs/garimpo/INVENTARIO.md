# Garimpo de trabalho descartado — Sentinela_V2

Retrato **medido** em `origin/main` = `eee419b60` (30/12/2026), histórico completo (15.775 commits,
sem clone raso). Método: `~/projetos/_docs/ECOSSISTEMA-COORDENACAO/PLANO-MESTRE/GARIMPO.md`.
Leitura pura: nada foi apagado, movido, rebaseado ou podado para produzir este arquivo.

## Números de antes

| medido                                      | antes    |
| ------------------------------------------- | -------- |
| commits em `origin/main`                    | 15.775   |
| arquivos `.ts`/`.tsx` em `src/`             | 909      |
| PRs fechadas                                | 400      |
| PRs MERGED                                  | 287      |
| PRs CLOSED sem merge                        | 113      |
| … dessas, atualizações de dependência       | 55       |
| … dessas, trabalho próprio                  | 58       |
| ramos remotos fora da `main`                | 13       |
| arquivos apagados na história e ausentes hoje (F3 bruto) | 6.021 |
| órfãos congelados no `orphan-baseline.json` | 34 (17/12) → 13 hoje |
| órfãos que só teste importa                 | 21       |
| rotas atuais da aplicação                   | 122 — todas apontam para arquivo existente |

## Vereditos

Letras conforme `GARIMPO.md`: **A** já está na main · **B** duplicado/substituído · **C** trabalho bom,
terminar · **D** morto, descartar de propósito · **E** precisa decisão do dono.
Item de faixa cobre `a…b` (ordem alfabética) ou `#a…#b` (ordem de PR).

### F1 — entregas fechadas sem juntar

| id   | origem | o que faz | veredito | evidência | destino |
| ---- | ------ | --------- | -------- | --------- | ------- |
| G001 | #990 `a1de8b93e` | devolve o count-up dos indicadores que o squash da E145 apagou | **C** | main `src/components/StatCard.tsx:72` formata direto, sem animar; `src/hooks/useCountUp.ts` foi apagado em `1f00deeb8d` | **feito**: PR #1051 (mesmo código da #990 + teste 3/3) |
| G002 | #857 `3af5689307` | risco de saída por colaborador (`_shared/attrition.ts` + `behavior-pattern`) | **C** | `git diff main...pr857`: 183 linhas de `attrition.ts` e a migration `20261222220000_risco_de_saida_snapshots.sql` não existem na main | worktree própria; toca migration (regra 8) |
| G003 | #921 `f2de22aa6a` | cabeçalho único nas 16 telas de segurança (E090) | **C** | diff vs main: 16 arquivos em `src/pages/**`, 331 inserções; E090 aberta no `PLANO-150.md` | worktree própria |
| G004 | #1001 `37d7d2f92` + #1044 `38c616890` | etapas de tela do `PLANO-150` (E041-E047) e marcas `[x]` | **E** | as duas mexem no mesmo trecho do plano; a #1044 remarcou o que a #1001 marcou | dono decide qual versão vale |
| G005 | #844 `1c685c6300` | preserva DDL de bancos Docker órfãos | **E** | 34 linhas em `docs/resgate-bd-docker/`; a main só tem o `README.md`, falta o `.sql` de 19 linhas | resgate barato, mas é documentação de banco |
| G006 | #849, #777, #783, #793, #777, #806, #804, #790, #788, #789, #919, #883 | correções antigas de CI/CPF/spinner/ficha | **A** | main tem #814, #786, #784, #800, #1024, #896, #807; `git cherry main pr<N>` vazio | nada a fazer |
| G007 | #929 `c623021287`, #938 `8feb497a1e`, #852 `edc231237f` | workflows: cancela rodada antiga, sem prévia da Vercel, deploy não aplica migration de ramo | **A** | main tem `6c563960c` (#1042), `323a00206` (#1041), `61d002481` (#1048), mesmo diff | nada a fazer |
| G008 | #960…#967, #940 | dependabot e "update dependencies" de 28/12 | **D** | o `package.json` da main já está acima dessas versões | nada a fazer |
| G009 | #710…#959 | todas as demais dependências fechadas de 17/12 a 30/12 | **D** | mesma razão do G008: bumps superados pelos merges seguintes | nada a fazer |

Faixa de PRs: `#710…#959` cobre as 113 PRs fechadas sem merge que os itens acima não nomeiam.

### F2 — ramos remotos fora da main

| id   | origem | o que faz | veredito | evidência | destino |
| ---- | ------ | --------- | -------- | --------- | ------- |
| G010 | `claude/infra-fila-ci-261226-1810`, `claude/infra-vercel-sem-previa-261226-1837`, `copilot/infra-deploy-nao-aplica-branch-221222-1840` | workflows de CI/Vercel/deploy | **A** | `git cherry main`: `-` (patch igual); main tem #1042, #1041, #1048 | apagar após tag `arquivo/2026-12-30/<nome>` |
| G011 | `copilot/feat-e048-eixos-legendas-261229` | E048: eixos, legendas e grades em 12 px | **A** | blobs idênticos à main; `src/hooks/useChartColors.ts:23` já tem `axisTick = { fill: muted, fontSize: 12 }`; entrou por #1002 | idem |
| G012 | `copilot/feat-severidade-fonte-unica-261227-1300`, `copilot/fix-input-perde-texto-e-focus-time-251222-0845`, `copilot/fix-monitoramento-collapsible-261227-1800` | E085, campo de texto, E075/E076 | **A** | main tem `e4c7eb280` (#916), `30a61d3555` (#896), #904 e #905 | idem |
| G013 | `deps/weekly-update` | atualização semanal de dependências (27/12) | **D** | 1 commit automático, versões superadas | idem |
| G014 | `dependabot/github_actions/softprops/action-gh-release-3.1.1`, `…/treosh/lighthouse-ci-action-13.9.0` | bumps de action do CI | **A** | as PRs #957 e #958 continuam abertas e fazem o mesmo bump | idem |
| G015 | `contexto` | regras de negócio e DDL exportado, commita `[skip ci]` todo dia | **A** | é ramo de serviço que alimenta `docs/contexto/`, não trabalho de agente | não apagar |

Ramos remotos restantes: `copilot/chore-garimpo-f1-301230` e `copilot/fix-garimpo-countup-statcard-301230`
são desta sessão (inventário e #1051).

### F3 — arquivos apagados na história e ausentes hoje

O F3 bruto tem **6.021** caminhos. A distribuição mostra que **não é trabalho de agente perdido**: é o
andaime de outro produto que viveu neste repositório até 08/01/2026 e foi removido de propósito.

| id   | origem | o que faz | veredito | evidência | destino |
| ---- | ------ | --------- | -------- | --------- | ------- |
| G016 | `4e6769ee2b` (08/01, `gpt-engineer-app[bot]`, "Changes") + `1ef767bba9` "Clean up front-end project" | apaga 955 arquivos num só commit: `src/core/**`, `mobile-app/**`, `desktop-agent/**`, 98 de `src/types`, 36 de `src/services` | **D** | nada de `src/core` é importado hoje; eram utilities genéricas criadas em 25/12/2025 e nunca ligadas a tela | nada a resgatar |
| G017 | `1f00deeb8d` (28/12? na verdade 28/12 `1f00deeb8d`, E145) | apaga `src/hooks/useCountUp.ts` e `src/test/useCountUp.test.ts` | **C** | foi o que matou o count-up; o código está na #990 e volta na #1051 (G001) | coberto por G001 |
| G018 | commits `[QA-CLEANUP] Remove mock file:` (17/01) | apaga `src/mocks/**` e `src/data/*Data.ts` | **D** | `src/mocks` tem 0 arquivos na main; MSW não é usado | nada a resgatar |
| G019 | `f73916eb7b` (E174, 30/12) | remove `XlsxExportButton`, `DataExportPage`, 4 geradores de PDF | **A** | retirada **deliberada** de exportação de dados (LGPD); os 3 órfãos limpos em `0e261c8143` | nada a fazer |
| G020 | `dd53c8208d` (E058, 29/12) | remove `toast.tsx`/`toaster.tsx` | **A** | substituídos pelo sonner de propósito | nada a fazer |
| G021 | `6fe352b4da` (#779, 17/12) | remove 6 arquivos de `src/lib/utils/` que copiavam o debounce | **A** | o próprio commit prova byte a byte que nenhum era importado; o barrel só era exportado por caminho que não resolve | nada a fazer |

Faixas do F3 bruto: `src/App.css…src/__mocks__/server.ts` → **D** e `src/test/rate-limit-alerts-contract.test.tsx…src/types/widget.types.ts`
→ **D** (1.216 caminhos de teste, 310 de `src/components/ui/**` e 294 de `src/stories/**` do produto anterior).
Os 3.275 de `src/hooks|pages|types|services|utils|stores|lib` restantes estão cobertos por G016, G017, G019, G020, G021.

### F4 — código que existe hoje sem uso

| id   | origem | o que faz | veredito | evidência | destino |
| ---- | ------ | --------- | -------- | --------- | ------- |
| G022 | `scripts/ci/orphan-baseline.json` | 13 órfãos congelados (barrels `src/lib/index.ts`, `src/components/*/index.ts`, `charts.types.ts`, `types/employee.ts`, `types/report.ts`, `PullToRefresh.tsx`) | **E** | `node scripts/ci/orphan-guard.mjs` → `ok (13 congelado(s), 21 que só teste importa)`; a guarda do CI já impede órfão novo | limpar exige decisão de arquitetura; a guarda segura a dívida |
| G023 | mesmos 21 "só teste importa" (`useFilter`, `useSort`, `usePagination`, `useExport`, `useWorker`…) | hooks utilitários que nenhuma tela importa | **E** | a própria guarda separa os 21; `useEmployeeDetailPage.ts` já foi analisado campo a campo em `docs/auditoria/orfaos-decisoes-2026-12-24.md` e mantido congelado | idem |
| G024 | TODO/FIXME/WIP em `src/` | 13 ocorrências | **A** | todas são a palavra "TODOS" (filtro "todos os funcionários") ou comentário histórico | nada a fazer |
| G025 | testes desativados | `.skip(` / `.todo(` / `xit(` | **A** | `git grep` não acha nenhum | nada a fazer |
| G026 | `docs/auditoria/orfaos-src.md` (17/12) | retrato medido de 105 órfãos: 0 feature perdida, 54 duplicatas, 37 mortos | **A** | documento e `orfaos-src.json` estão na main; decisões em `orfaos-decisoes-2026-12-24.md` | nada a fazer |

### F5 — banco contra código

| id   | origem | o que faz | veredito | evidência | destino |
| ---- | ------ | --------- | -------- | --------- | ------- |
| G027 | migrations do repo × produção | alguma migration só no repo? | **A** | `banco_no_ar.py Sentinela_V2` → `main 202 \| registro 202 \| fora do registro 0 \| recentes 0` | nada a fazer |
| G028 | `20261222220000_risco_de_saida_snapshots.sql` | tabela de snapshots do risco de saída | **C** | existe só no ramo da #857 (G002), nem na main nem no banco | entra junto com G002, com a marca do dono (regra 8) |

### F6 — planos e issues que apontam trabalho não feito

| id   | origem | o que faz | veredito | evidência | destino |
| ---- | ------ | --------- | -------- | --------- | ------- |
| G029 | `docs/auditoria-design/PLANO-150.md` | 300 etapas; 299 com `[x]`, 1 aberta (E150) | **E** | a E150 entrou na main por `5b177e16de` (#1050) mas a marca não foi atualizada | fechar a marca quando o dono aceitar |
| G030 | `docs/PLANO_IMPLEMENTACAO_*.md` (v14, v18, v20, definitivo, exaustivo), `ROADMAP*.md`, `ROADMAP.md` | 8 planos que se sobrepõem | **B** | nenhum tem placar; descrevem o produto de 2025 | arquivar num só `docs/historico/` |
| G031 | issues abertas do repo | trabalho planejado e não feito | **E** | a fila real é a tarefa #283 do `Promo_Ecossistema`; issues antigas não têm dono | triagem do dono |

## O que muda depois deste inventário

- **Trabalho bom que estava perdido: 3 entregas** — G001 (feito na #1051), G002 e G003 (precisam de
  worktree própria; G002 toca migration).
- **Decisão do dono: 8 itens** — G004, G005, G022, G023, G029, G031.
- **Nada a fazer: 24 itens** — já na main, dependência superada ou remoção deliberada.
- Nenhum arquivo foi apagado, nenhum ramo foi podado, nenhum stash foi descartado.

### Lista nominal do F3 ? cada arquivo apagado na hist?ria e ausente hoje

| caminho | commit que apagou | assunto | veredito | evid?ncia |
| --- | --- | --- | --- | --- |
| `src/App.css` | `3ccf795641` | Remov Leg App.css | **D** | andaime de outro produto, remocao deliberada |
| `src/App.test.tsx` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `src/__mocks__/browser.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `src/__mocks__/handlers.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `src/__mocks__/server.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `src/__tests__/Button.test.tsx` | `2ed1e886bf` | cleanup: Remove obsolete Button.test.tsx [QA-CLEAN-1] | **A** | morto provado no proprio commit |
| `src/__tests__/DataTable.test.tsx` | `6e1c392b69` | cleanup: Remove DataTable.test.tsx from root tests [QA-CLEAN | **A** | morto provado no proprio commit |
| `src/__tests__/Header.test.tsx` | `be6623c7a2` | cleanup: Remove obsolete Header.test.tsx [QA-CLEAN-1] | **A** | morto provado no proprio commit |
| `src/__tests__/Input.test.tsx` | `9d4461cb0c` | cleanup: Remove obsolete Input.test.tsx [QA-CLEAN-1] | **A** | morto provado no proprio commit |
| `src/__tests__/LoginPage.test.tsx` | `515e9ddcbf` | cleanup: Remove LoginPage.test.tsx from root tests [QA-CLEAN | **A** | morto provado no proprio commit |
| `src/__tests__/StatCard.test.tsx` | `47423561ee` | cleanup: Remove obsolete StatCard.test.tsx [QA-CLEAN-1] | **A** | morto provado no proprio commit |
| `src/__tests__/a11y/components.test.tsx` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `src/__tests__/a11y/utils.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `src/__tests__/apiClient.test.ts` | `1d70a38e52` | cleanup: Remove apiClient.test.ts from root tests [QA-CLEAN- | **A** | morto provado no proprio commit |
| `src/__tests__/arrayUtils.test.ts` | `f6252cdcae` | cleanup: Remove arrayUtils.test.ts from root tests [QA-CLEAN | **A** | morto provado no proprio commit |
| `src/__tests__/authStore.test.ts` | `04d93b2ff2` | cleanup: Remove obsolete authStore.test.ts [QA-CLEAN-1] | **A** | morto provado no proprio commit |
| `src/__tests__/cacheManager.test.ts` | `b14ce1f020` | cleanup: Remove cacheManager.test.ts from root tests [QA-CLE | **A** | morto provado no proprio commit |
| `src/__tests__/employeeService.test.ts` | `70627e8fe4` | cleanup: Remove employeeService.test.ts from root tests [QA- | **A** | morto provado no proprio commit |
| `src/__tests__/formatDate.test.ts` | `48fa7ebad0` | cleanup: Remove formatDate.test.ts from root tests [QA-CLEAN | **A** | morto provado no proprio commit |
| `src/__tests__/integration/api.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `src/__tests__/integration/auth.test.tsx` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `src/__tests__/integration/store.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `src/__tests__/objectUtils.test.ts` | `567fc13bae` | cleanup: Remove objectUtils.test.ts from root tests [QA-CLEA | **A** | morto provado no proprio commit |
| `src/__tests__/permissions.test.ts` | `a0b02eb606` | cleanup: Remove obsolete permissions.test.ts [QA-CLEAN-1] | **A** | morto provado no proprio commit |
| `src/__tests__/stringUtils.test.ts` | `bc9140b7a8` | cleanup: Remove stringUtils.test.ts from root tests [QA-CLEA | **A** | morto provado no proprio commit |
| `src/__tests__/uiStore.test.ts` | `b9b96567a9` | cleanup: Remove obsolete uiStore.test.ts [QA-CLEAN-1] | **A** | morto provado no proprio commit |
| `src/__tests__/useAuth.test.tsx` | `17123b0693` | cleanup: Remove obsolete useAuth.test.tsx [QA-CLEAN-1] | **A** | morto provado no proprio commit |
| `src/__tests__/useEmployees.test.tsx` | `d8d770de8e` | cleanup: Remove obsolete useEmployees.test.tsx [QA-CLEAN-1] | **A** | morto provado no proprio commit |
| `src/__tests__/utils.test.ts` | `afc9021cfa` | cleanup: Remove orphan story [QA-TURBO-1] | **A** | morto provado no proprio commit |
| `src/__tests__/validation.test.ts` | `cb1a472b49` | cleanup: Remove obsolete validation.test.ts [QA-CLEAN-1] | **A** | morto provado no proprio commit |
| `src/abTesting/analysis.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/abTesting/assignment.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/abTesting/experiment.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/abTesting/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/accessControl/abac.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/accessControl/accessPolicy.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/accessControl/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/accessControl/permissionResolver.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/accessControl/rbac.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/accessibility/a11yChecker.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/accessibility/a11yReport.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/accessibility/ariaValidator.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/accessibility/contrastChecker.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/accessibility/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/adapters/analyticsAdapter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/adapters/apiAdapter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/adapters/authAdapter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/adapters/dateAdapter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/adapters/httpAdapter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/adapters/notificationAdapter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/adapters/paymentAdapter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/adapters/storageAdapter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/admissionControllers/controller.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/admissionControllers/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/admissionControllers/mutator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/admissionControllers/validator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/admissionControllers/webhook.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/aggregate/aggregateFactory.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/aggregate/aggregateRoot.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/aggregate/domainEvent.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/aggregate/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/aggregators/activityAggregator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/aggregators/dashboardAggregator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/aggregators/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/aggregators/metricsAggregator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/aggregators/reportAggregator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/alerting/alertHistory.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/alerting/alertManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/alerting/alertNotifier.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/alerting/alertRules.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/alerting/alertService.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/alerting/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/alerting/manager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/alerting/notifier.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/alerting/rules.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ambassador/ambassador.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ambassador/circuitBreaker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ambassador/gateway.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ambassador/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ambassador/loadBalancer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ambassador/rateLimit.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ambassador/rateLimiter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ambassador/router.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/analytics/conversionTracking.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/analytics/errorTracking.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/analytics/events.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/analytics/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/analytics/pageView.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/analytics/performanceTracking.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/analytics/userProperties.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/animations/bounce.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/animations/fadeIn.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/animations/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/animations/scale.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/animations/slideIn.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/animations/transitions.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/animations/variants.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/anomaly/anomalyAlert.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/anomaly/anomalyDetector.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/anomaly/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/anomaly/statisticalAnalysis.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/anomaly/thresholdManager.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/antiCorruption/adapter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/antiCorruption/facade.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/antiCorruption/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/antiCorruption/translator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/antiCorruptionLayer/adapter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/antiCorruptionLayer/facade.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/antiCorruptionLayer/gateway.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/antiCorruptionLayer/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/antiCorruptionLayer/translator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/__tests__/client.test.ts` | `c670445e71` | [QA-CLEANUP] Remove test file: client.test.ts | **A** | morto provado no proprio commit |
| `src/api/__tests__/endpoints.test.ts` | `c8c224206c` | [QA-CLEANUP] Remove test file: endpoints.test.ts | **A** | morto provado no proprio commit |
| `src/api/__tests__/healthcheck.test.ts` | `b451fb57d7` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/api/__tests__/index.test.ts` | `a15322f528` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/api/__tests__/metrics.test.ts` | `6b81dd1cbc` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/api/__tests__/version.test.ts` | `92539b479f` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/api/activities.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/auth.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/billing.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/client.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/api/employees.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/endpoints.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/api/geofences.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/handlers/__tests__/auth.test.ts` | `a07bb9c292` | Changes | **A** | morto provado no proprio commit |
| `src/api/handlers/__tests__/employees.test.ts` | `a07bb9c292` | Changes | **A** | morto provado no proprio commit |
| `src/api/handlers/__tests__/handlers.test.ts` | `a07bb9c292` | Changes | **A** | morto provado no proprio commit |
| `src/api/handlers/auth.ts` | `37d7c84ea7` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/handlers/employees.ts` | `37d7c84ea7` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/handlers/index.ts` | `a07bb9c292` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/healthcheck.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/api/index.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/api/integrations.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/metrics.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/api/notifications.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/organizations.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/policies.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/reports.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/screenshots.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/teams.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/users.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/api/version.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/api/violations.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/apiComposition/aggregator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/apiComposition/composer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/apiComposition/gateway.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/apiComposition/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/apiComposition/merger.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/apiComposition/transformer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/apiGateway/gateway.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/apiGateway/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/apiGateway/rateLimit.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/apiGateway/requestTransformer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/apiGateway/responseTransformer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/apiGateway/routeManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/apiGateway/transform.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/app/api/config/route.ts` | `37d7c84ea7` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/app/api/health/route.ts` | `37d7c84ea7` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/app/api/version/route.ts` | `37d7c84ea7` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/artifacts/artifactCleanup.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/artifacts/artifactManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/artifacts/artifactStorage.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/artifacts/buildOutput.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/artifacts/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/audit/auditLogger.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/audit/auditTrail.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/audit/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/auditTrail/auditLogger.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/auditTrail/auditQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/auditTrail/auditReport.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/auditTrail/auditStorage.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/auditTrail/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backpressure/backpressure.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backpressure/buffer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backpressure/congestionControl.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backpressure/controller.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backpressure/flowControl.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backpressure/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backpressure/rateLimiter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backpressure/strategies.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backpressure/throttle.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backup/backupScheduler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backup/backupService.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backup/backupStorage.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backup/backupValidator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/backup/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/biometrics/biometricsService.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/biometrics/faceId.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/biometrics/fingerprint.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/biometrics/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/biometrics/webAuthn.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/boundedContext/contextBoundary.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/boundedContext/contextMap.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/boundedContext/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/boundedContext/sharedKernel.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/builders/chartBuilder.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/builders/formBuilder.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/builders/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/builders/notificationBuilder.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/builders/queryBuilder.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/builders/reportBuilder.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/builders/tableBuilder.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/bulkhead/bulkhead.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/bulkhead/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/bulkhead/resourcePool.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/bulkhead/semaphore.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/bulkhead/threadPool.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cache/cacheManager.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cache/hybridCache.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cache/imageCache.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cache/indexedDBCache.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cache/localStorageCache.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cache/memoryCache.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cache/queryCache.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cache/sessionCache.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/calculators/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/calculators/productivityCalculator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/calculators/scoreCalculator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/calculators/statisticsCalculator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/calculators/timeCalculator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdc/capture.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdc/capturer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdc/changeCapture.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdc/connector.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdc/consumer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdc/debezium.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdc/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdc/outboxPoller.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdc/processor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdc/publisher.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdc/replicator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdc/transformer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdn/analytics.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdn/cache.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdn/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdn/manager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cdn/purge.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/certificates/certManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/certificates/certRotation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/certificates/certValidator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/certificates/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/certificates/sslConfig.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/chat/chatHistory.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/chat/chatRoom.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/chat/chatService.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/chat/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/chat/messageHandler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ci/ciConfig.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ci/githubActions.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ci/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ci/pipeline.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ci/stages.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cicd/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cicd/pipeline.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cicd/runner.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cicd/stages.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/circuitBreaker/CircuitBreaker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/circuitBreaker/CircuitBreakerConfig.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/circuitBreaker/CircuitBreakerRegistry.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/circuitBreaker/CircuitState.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/circuitBreaker/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/clusterAutoscaler/expander.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/clusterAutoscaler/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/clusterAutoscaler/nodeGroups.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/clusterAutoscaler/scaler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/commands/CommandBus.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/commands/CreateUserCommand.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/commands/DeleteTeamCommand.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/commands/GenerateReportCommand.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/commands/UpdateEmployeeCommand.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/commands/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/compliance/complianceChecker.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/compliance/complianceReport.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/compliance/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/compliance/iso27001Rules.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/compliance/soc2Rules.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AIInsightCard/AIInsightCard.stories.tsx` | `7de7c47cc0` | [QA-CLEANUP] Remove test file: AIInsightCard.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AIInsightCard/AIInsightCard.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AIInsightCard/__tests__/AIInsightCard.test.tsx` | `0606349d3a` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/AIStatsCards/AIStatsCards.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Accordion/Accordion.stories.tsx` | `071d8d52c1` | cleanup: Remove orphan story Accordion.stories.tsx [QA-DEEP- | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Accordion/Accordion.tsx` | `8d3ce89c83` | cleanup: Remove Accordion.tsx [QA-CLEAN-20] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Accordion/__tests__/Accordion.test.tsx` | `8904da4d14` | cleanup: Remove Accordion.test.tsx [QA-CLEAN-20] | **A** | morto provado no proprio commit |
| `src/components/ActivityChart/ActivityChart.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ActivityFeed.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ActivityHeatmap.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ActivityHeatmap/ActivityHeatmap.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ActivityStatsCards.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ActivityStatsCards/ActivityStatsCards.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ActivityTimeline/ActivityTimeline.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AddApplicationDialog/AddApplicationDialog.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AddEmployeeDialog.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AgentKeyCard/AgentKeyCard.stories.tsx` | `45b9c2dd21` | cleanup: Remove orphan file [PHD-QA-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AgentKeyCard/AgentKeyCard.tsx` | `03c256fb8a` | cleanup: Remove redundant folder component [PHD-QA-3] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AgentKeyCard/__tests__/AgentKeyCard.test.tsx` | `fada4a9c52` | cleanup: Remove orphan file [PHD-QA-4] | **A** | morto provado no proprio commit |
| `src/components/AgentKeyStats/AgentKeyStats.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Alert/Alert.stories.tsx` | `12254d80a0` | cleanup: Remove orphan story Alert.stories.tsx [QA-DEEP-1] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Alert/Alert.tsx` | `a47fcde75f` | cleanup: Remove Alert.tsx [QA-CLEAN-24] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Alert/__tests__/Alert.test.tsx` | `2f7fb38659` | cleanup: Remove Alert.test.tsx [QA-CLEAN-24] | **A** | morto provado no proprio commit |
| `src/components/AlertItem.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AlertItem/AlertItem.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AlertSettingsPanel/AlertSettingsPanel.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AlertsChart.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AlertsChart/AlertsChart.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ApplicationCard.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ApplicationCard/ApplicationCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ApplicationRuleRow/ApplicationRuleRow.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AuthForm/AuthForm.stories.tsx` | `87cfb0b5fa` | cleanup: Remove orphan story AuthForm.stories.tsx [QA-DEEP-1 | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AuthForm/AuthForm.tsx` | `572309bc90` | cleanup: Remove AuthForm.tsx [QA-CLEAN-24] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/AuthForm/__tests__/AuthForm.test.tsx` | `640a2b396b` | cleanup: Remove AuthForm.test.tsx [QA-CLEAN-24] | **A** | morto provado no proprio commit |
| `src/components/Avatar/Avatar.stories.tsx` | `6f543ee961` | cleanup: Remove orphan Avatar.stories.tsx [QA-DEEP-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Avatar/Avatar.tsx` | `8b0bf53578` | cleanup: Remove duplicate component Avatar.tsx [QA-CLEAN-15] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Avatar/__tests__/Avatar.test.tsx` | `6b9f74686d` | cleanup: Remove duplicate component Avatar.test.tsx [QA-CLEA | **A** | morto provado no proprio commit |
| `src/components/Badge/Badge.stories.tsx` | `eab7678cde` | cleanup: Remove orphan Badge.stories.tsx [QA-DEEP-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Badge/Badge.tsx` | `8617484db6` | cleanup: Remove duplicate component Badge.tsx [QA-CLEAN-15] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Badge/__tests__/Badge.test.tsx` | `e6173070e9` | cleanup: Remove duplicate component Badge.test.tsx [QA-CLEAN | **A** | morto provado no proprio commit |
| `src/components/BlockedIPsList/BlockedIPsList.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/BlockedIPsPanel/BlockedIPsPanel.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Breadcrumb/Breadcrumb.stories.tsx` | `b4af2baa8f` | cleanup: Remove orphan story Breadcrumb.stories.tsx [QA-DEEP | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Breadcrumb/Breadcrumb.tsx` | `3a21987a88` | cleanup: Remove Breadcrumb.tsx [QA-CLEAN-20] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Breadcrumb/__tests__/Breadcrumb.test.tsx` | `76d4558b65` | cleanup: Remove Breadcrumb.test.tsx [QA-CLEAN-20] | **A** | morto provado no proprio commit |
| `src/components/Breadcrumbs.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/Button/Button.stories.tsx` | `1618279ee6` | cleanup: Remove orphan Button.stories.tsx [QA-DEEP-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Button/Button.tsx` | `ff1597260b` | cleanup: Remove duplicate component Button.tsx [QA-CLEAN-15] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Button/__tests__/Button.test.tsx` | `4dfaed9f67` | cleanup: Remove duplicate component Button.test.tsx [QA-CLEA | **A** | morto provado no proprio commit |
| `src/components/Card/Card.stories.tsx` | `a464ec9b02` | cleanup: Remove orphan Card.stories.tsx [QA-DEEP-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Card/Card.tsx` | `f09dd1919b` | cleanup: Remove duplicate component Card.tsx [QA-CLEAN-15] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Card/__tests__/Card.test.tsx` | `ce535759f8` | cleanup: Remove duplicate component Card.test.tsx [QA-CLEAN- | **A** | morto provado no proprio commit |
| `src/components/Cards.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Cards/Cards.tsx` | `b17dbf3687` | cleanup: Remove Cards.tsx [QA-CLEAN-20] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Cards/InfoCard.tsx` | `5f7ab0eef8` | cleanup: Remove InfoCard.tsx [QA-CLEAN-24] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Cards/StatsCard.tsx` | `9d15755289` | chore(ui): um só cartão de indicador e telas de administra | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Cards/__tests__/InfoCard.test.tsx` | `3ca0f616f1` | cleanup: Remove InfoCard.test.tsx [QA-CLEAN-20] | **A** | morto provado no proprio commit |
| `src/components/Cards/__tests__/StatsCard.test.tsx` | `af38af4dda` | [QA-CLEANUP] Remove test file: StatsCard.test.tsx | **A** | morto provado no proprio commit |
| `src/components/Cards/index.ts` | `216068fe1f` | cleanup: Remove index.ts [QA-CLEAN-24] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Chart/Chart.stories.tsx` | `66681860ea` | cleanup: Remove orphan story Chart.stories.tsx [QA-DEEP-1] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Chart/Chart.tsx` | `751bc1ea94` | cleanup: Remove Chart.tsx [QA-CLEAN-20] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Chart/__tests__/Chart.test.tsx` | `914d9725fb` | cleanup: Remove Chart.test.tsx [QA-CLEAN-20] | **A** | morto provado no proprio commit |
| `src/components/Checkbox/Checkbox.stories.tsx` | `adf0fff389` | cleanup: Remove orphan Checkbox.stories.tsx [QA-DEEP-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Checkbox/Checkbox.tsx` | `bad7130cde` | cleanup: Remove duplicate component Checkbox.tsx [QA-CLEAN-1 | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Checkbox/__tests__/Checkbox.test.tsx` | `58332787e6` | cleanup: Remove duplicate component Checkbox.test.tsx [QA-CL | **A** | morto provado no proprio commit |
| `src/components/Chip/Chip.stories.tsx` | `8c7488775f` | cleanup: Remove orphan Chip.stories.tsx [QA-DEEP-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Chip/Chip.tsx` | `e08f1243b9` | cleanup: Remove duplicate Chip.tsx [QA-CLEAN-16] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Chip/__tests__/Chip.test.tsx` | `cc5c15b21d` | cleanup: Remove duplicate Chip.test.tsx [QA-CLEAN-16] | **A** | morto provado no proprio commit |
| `src/components/Collapse/Collapse.stories.tsx` | `a39fe4c2ca` | cleanup: Remove orphan story Collapse.stories.tsx [QA-DEEP-1 | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Collapse/Collapse.tsx` | `d96468ac6f` | cleanup: Remove Collapse.tsx [QA-CLEAN-21] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Collapse/__tests__/Collapse.test.tsx` | `8ffebc0985` | cleanup: Remove Collapse.test.tsx [QA-CLEAN-22] | **A** | morto provado no proprio commit |
| `src/components/CommandPalette.tsx` | `f645ab26b2` | cleanup: Remove duplicate CommandPalette.tsx [QA-CLEAN-8] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/CommandPalette/CommandPalette.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ConfirmDialog.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ConfirmDialog/ConfirmDialog.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/CustomTooltip.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/CustomTooltip/CustomTooltip.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DashboardCustomizer/DashboardCustomizer.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DashboardSkeleton/DashboardSkeleton.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DashboardStats/DashboardStats.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DashboardWidget/DashboardWidget.stories.tsx` | `182796f9a6` | [QA-CLEANUP] Remove test file: DashboardWidget.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DashboardWidget/DashboardWidget.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DashboardWidget/__tests__/DashboardWidget.test.tsx` | `4953ece25e` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/DataCard/DataCard.stories.tsx` | `f98dc4bf49` | cleanup: Remove orphan story DataCard.stories.tsx [QA-DEEP-1 | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DataCard/DataCard.tsx` | `2154f03fca` | cleanup: Remove DataCard.tsx [QA-CLEAN-30] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DataCard/__tests__/DataCard.test.tsx` | `9c3efca508` | cleanup: Remove DataCard.test.tsx [QA-CLEAN-30] | **A** | morto provado no proprio commit |
| `src/components/DataTable.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DataTable/DataTable.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DataTable/DataTable.tsx` | `80dfccbd9c` | cleanup: Remove DataTable.tsx [QA-CLEAN-23] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DataTable/__tests__/DataTable.test.tsx` | `ea0448b299` | cleanup: Remove DataTable.test.tsx [QA-CLEAN-23] | **A** | morto provado no proprio commit |
| `src/components/DataTable/index.ts` | `4c4853bc3e` | cleanup: Remove orphan index DataTable [QA-DEEP-3] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DateRangePicker.tsx` | `fc1392d431` | cleanup: Remove duplicate component [PHD-QA-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DateRangePicker/DateRangePicker.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DeviceAssignDialog/DeviceAssignDialog.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DeviceCard/DeviceCard.stories.tsx` | `f06c052c1a` | cleanup: Remove orphan file [PHD-QA-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DeviceCard/DeviceCard.tsx` | `b7a6bd683c` | cleanup: Remove redundant folder component [PHD-QA-3] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/DeviceCard/__tests__/DeviceCard.test.tsx` | `68b29e0162` | cleanup: Remove orphan file [PHD-QA-4] | **A** | morto provado no proprio commit |
| `src/components/DeviceStats/DeviceStats.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Divider/Divider.stories.tsx` | `0099f3bbc9` | cleanup: Remove orphan story Divider.stories.tsx [QA-DEEP-1] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Divider/Divider.tsx` | `dde6328e99` | cleanup: Remove Divider.tsx [QA-CLEAN-22] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Divider/__tests__/Divider.test.tsx` | `b887cc553b` | cleanup: Remove Divider.test.tsx [QA-CLEAN-22] | **A** | morto provado no proprio commit |
| `src/components/Drawer/Drawer.stories.tsx` | `82ce98c02b` | cleanup: Remove orphan story Drawer.stories.tsx [QA-DEEP-1] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Drawer/Drawer.tsx` | `c9bb20782a` | cleanup: Remove Drawer.tsx [QA-CLEAN-20] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Drawer/__tests__/Drawer.test.tsx` | `32717c322e` | cleanup: Remove Drawer.test.tsx [QA-CLEAN-21] | **A** | morto provado no proprio commit |
| `src/components/Dropdown/Dropdown.stories.tsx` | `a3ef356500` | cleanup: Remove orphan Dropdown.stories.tsx [QA-DEEP-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Dropdown/Dropdown.tsx` | `cfda628e07` | cleanup: Remove duplicate Dropdown.tsx [QA-CLEAN-16] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Dropdown/__tests__/Dropdown.test.tsx` | `e95601e400` | cleanup: Remove duplicate Dropdown.test.tsx [QA-CLEAN-16] | **A** | morto provado no proprio commit |
| `src/components/EditApplicationDialog/EditApplicationDialog.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/EmployeeAlertItem.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/EmployeeAlertItem/EmployeeAlertItem.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/EmployeeCard/EmployeeCard.stories.tsx` | `2dc3c2788f` | [QA-CLEANUP] Remove test file: EmployeeCard.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/EmployeeCard/EmployeeCard.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/EmployeeCard/__tests__/EmployeeCard.test.tsx` | `1337bb1e4a` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/EmployeeFilters.tsx` | `d695bf80a7` | cleanup: Remove duplicate component [PHD-QA-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/EmployeeFilters/EmployeeFilters.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/EmployeeFormDialog/EmployeeFormDialog.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/EmployeeRow.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/EmployeeRow/EmployeeRow.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/EmployeeSelector/EmployeeSelector.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/EmployeeStats.tsx` | `7a0004ce00` | cleanup: Remove duplicate component [PHD-QA-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/EmployeeStats/EmployeeStats.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Empty/Empty.stories.tsx` | `49a793b290` | [QA-CLEANUP] Remove test file: Empty.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Empty/Empty.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Empty/__tests__/Empty.test.tsx` | `d9527c6f13` | [QA-CLEANUP] Remove test file: Empty.test.tsx | **A** | morto provado no proprio commit |
| `src/components/EmptyState.tsx` | `723d381a7c` | cleanup: Remove duplicate EmptyState.tsx [QA-CLEAN-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ErrorBoundary.tsx` | `d7ef614876` | cleanup: Remove duplicate component [PHD-QA-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ErrorState.tsx` | `19c2629196` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Experiment.tsx` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ExportButton/ExportButton.stories.tsx` | `4d2da96ef4` | [QA-CLEANUP] Remove test file: ExportButton.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ExportButton/ExportButton.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ExportButton/__tests__/ExportButton.test.tsx` | `9596d1fd8e` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/FaceVerification/FaceVerification.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/FeatureCard/FeatureCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/FeedbackForm/FeedbackForm.stories.tsx` | `af33e7d868` | [QA-CLEANUP] Remove test file: FeedbackForm.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/FeedbackForm/FeedbackForm.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/FeedbackForm/__tests__/FeedbackForm.test.tsx` | `9b3fa6a0b8` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/FilterBar.tsx` | `46150e2401` | cleanup: Remove duplicate FilterBar.tsx [QA-CLEAN-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/FilterBar/FilterBar.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/FilterPanel/FilterPanel.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Filters/Filters.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Footer/Footer.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/FormField.tsx` | `c4032c3166` | cleanup: Remove duplicate FormField.tsx [QA-CLEAN-8] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Forms.tsx` | `7e3b22a48b` | fix: remove src/components/Forms.tsx morto que sombreava o b | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Forms/FormField.tsx` | `b2901c65da` | cleanup: Remove case duplicate [QA-TURBO-11] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Forms/FormSelect.tsx` | `e81a1c61ef` | cleanup: Remove case duplicate [QA-TURBO-11] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Forms/Forms.tsx` | `3647613054` | cleanup: Remove case duplicate [QA-TURBO-11] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Forms/__tests__/FormField.test.tsx` | `a1d1af41a7` | cleanup: Remove case duplicate [QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/components/Forms/__tests__/FormSelect.test.tsx` | `00748a49aa` | cleanup: Remove case duplicate [QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/components/Forms/index.ts` | `a02ebd14cd` | cleanup: Remove case duplicate [QA-TURBO-11] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/GamificationBadge/GamificationBadge.stories.tsx` | `0c0d47c0c2` | [QA-CLEANUP] Remove test file: GamificationBadge.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/GamificationBadge/GamificationBadge.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/GamificationBadge/__tests__/GamificationBadge.test.tsx` | `723faaffb7` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/GenerateReportDialog.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/GeofenceAlertItem/GeofenceAlertItem.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/GeofenceCard/GeofenceCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/GeofenceForm/GeofenceForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/GeofenceList/GeofenceList.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/GeofenceMap/GeofenceMap.stories.tsx` | `7f2ceff31f` | [QA-CLEANUP] Remove test file: GeofenceMap.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/GeofenceMap/GeofenceMap.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/GeofenceMap/__tests__/GeofenceMap.test.tsx` | `5d06ebd602` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/GeofenceMapPreview/GeofenceMapPreview.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/GeofenceStats/GeofenceStats.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Header.tsx` | `0da5c4cd5b` | cleanup: Remove duplicate Header.tsx [QA-CLEAN-8] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Header/Header.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/HeatmapCalendar.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/HelpButton/HelpButton.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/IPWhitelistPanel/IPWhitelistPanel.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/IdentityProvidersList/IdentityProvidersList.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ImportDialog/ImportDialog.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Input/Input.stories.tsx` | `1ddebc072a` | cleanup: Remove orphan Input.stories.tsx [QA-DEEP-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Input/Input.tsx` | `be1b7cfdb9` | cleanup: Remove duplicate Input.tsx [QA-CLEAN-16] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Input/__tests__/Input.test.tsx` | `50b77ebb90` | cleanup: Remove duplicate Input.test.tsx [QA-CLEAN-16] | **A** | morto provado no proprio commit |
| `src/components/IntegrationCard/IntegrationCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/IntegrationRow/IntegrationRow.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/KPIWidget.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/KeyboardShortcutsHelp.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/LanguageSelector/LanguageSelector.stories.tsx` | `0b0720f30e` | cleanup: Remove orphan story LanguageSelector.stories.tsx [Q | **D** | andaime de outro produto, remocao deliberada |
| `src/components/LanguageSelector/LanguageSelector.tsx` | `e55694e449` | cleanup: Remove LanguageSelector.tsx [QA-CLEAN-28] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/LanguageSelector/__tests__/LanguageSelector.test.tsx` | `c9cb6d8d48` | cleanup: Remove LanguageSelector.test.tsx [QA-CLEAN-28] | **A** | morto provado no proprio commit |
| `src/components/LanguageSelector/index.ts` | `717ced251a` | cleanup: Remove orphan index.ts [QA-DEEP-6] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/LanguageSwitcher.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Layout/Layout.tsx` | `5b3bff3643` | cleanup: Remove case duplicate [QA-TURBO-10] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Layout/PageContent.tsx` | `92778fe0da` | cleanup: Remove case duplicate [QA-TURBO-10] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Layout/PageHeader.tsx` | `4363864bb5` | cleanup: Remove case duplicate [QA-TURBO-10] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Layout/__tests__/PageContent.test.tsx` | `0abb638656` | cleanup: Remove case duplicate [QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/components/Layout/__tests__/PageHeader.test.tsx` | `3ac84af251` | cleanup: Remove duplicate test PageHeader.test.tsx [QA-DEEP- | **A** | morto provado no proprio commit |
| `src/components/Layout/index.ts` | `656260dbd3` | cleanup: Remove case duplicate [QA-TURBO-10] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/List/List.stories.tsx` | `cf9fa3e6a3` | cleanup: Remove orphan story List.stories.tsx [QA-DEEP-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/List/List.tsx` | `371929fba9` | cleanup: Remove List.tsx [QA-CLEAN-23] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/List/__tests__/List.test.tsx` | `d8caa5c68d` | cleanup: Remove List.test.tsx [QA-CLEAN-23] | **A** | morto provado no proprio commit |
| `src/components/LiveActivityCard/LiveActivityCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/LiveViewControls/LiveViewControls.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/LiveViewPanel/LiveViewPanel.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/LoadingOverlay/LoadingOverlay.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/LoadingSpinner/LoadingSpinner.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/LoadingState.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/LocationMap.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Logo/Logo.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/MainLayout/MainLayout.stories.tsx` | `32642be90d` | cleanup: Remove orphan file [PHD-QA-TURBO-3] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/MainLayout/MainLayout.tsx` | `d89ce9d7e2` | cleanup: Remove duplicate component [PHD-QA-TURBO-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/MainLayout/__tests__/MainLayout.test.tsx` | `bf7532e879` | cleanup: Remove orphan file [PHD-QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/components/MainNav/MainNav.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Menu/Menu.stories.tsx` | `29497ad3dd` | cleanup: Remove orphan story Menu.stories.tsx [QA-DEEP-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Menu/Menu.tsx` | `eca8a9758f` | cleanup: Remove Menu.tsx [QA-CLEAN-23] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Menu/__tests__/Menu.test.tsx` | `fe36cb8308` | cleanup: Remove Menu.test.tsx [QA-CLEAN-23] | **A** | morto provado no proprio commit |
| `src/components/MetricCard/MetricCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/MiniChart/MiniChart.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/MobileBottomNav/MobileBottomNav.stories.tsx` | `66a52d00f8` | [QA-CLEANUP] Remove test file: MobileBottomNav.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/MobileBottomNav/MobileBottomNav.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/MobileBottomNav/__tests__/MobileBottomNav.test.tsx` | `1eddb981ca` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/MobileDevicesMap.tsx` | `2cff340473` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/MobileNav/MobileNav.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Modal/ConfirmModal.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Modal/Modal.stories.tsx` | `6b62e947a7` | cleanup: Remove orphan Modal.stories.tsx [QA-DEEP-6] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Modal/Modal.tsx` | `dfea370962` | cleanup: Remove duplicate Modal.tsx [QA-CLEAN-16] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Modal/__tests__/ConfirmModal.test.tsx` | `76dc18eda4` | [QA-CLEANUP] Remove test file: ConfirmModal.test.tsx | **A** | morto provado no proprio commit |
| `src/components/Modal/__tests__/Modal.test.tsx` | `151a79118b` | cleanup: Remove duplicate Modal.test.tsx [QA-CLEAN-16] | **A** | morto provado no proprio commit |
| `src/components/Modal/index.ts` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/MonitoringCard/MonitoringCard.stories.tsx` | `cfe9a0ec81` | [QA-CLEANUP] Remove test file: MonitoringCard.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/MonitoringCard/MonitoringCard.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/MonitoringCard/__tests__/MonitoringCard.test.tsx` | `f912546d88` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/MonitoringPolicyCard/MonitoringPolicyCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/MonitoringPolicyForm/MonitoringPolicyForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/MonitoringStats/MonitoringStats.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/NavLink.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/NavigationMenu/NavigationMenu.stories.tsx` | `3abfcfc5c0` | cleanup: Remove orphan NavigationMenu.stories.tsx [QA-DEEP-4 | **D** | andaime de outro produto, remocao deliberada |
| `src/components/NavigationMenu/NavigationMenu.tsx` | `e722a3c439` | cleanup: Remove duplicate NavigationMenu.tsx [QA-CLEAN-16] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/NavigationMenu/__tests__/NavigationMenu.test.tsx` | `4fcec7eeff` | cleanup: Remove duplicate NavigationMenu.test.tsx [QA-CLEAN- | **A** | morto provado no proprio commit |
| `src/components/NotFound.tsx` | `9e3637b0ec` | cleanup: Remove duplicate NotFound [PHD-QA-TURBO-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/NotificationBell/NotificationBell.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/NotificationCenter.tsx` | `b515d235ba` | chore(notificacoes): remove os 5 orfaos duplicados do sino ( | **D** | andaime de outro produto, remocao deliberada |
| `src/components/NotificationItem/NotificationItem.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/NotificationList/NotificationList.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/NotificationPanel/NotificationPanel.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/NotificationsDropdown.tsx` | `b515d235ba` | chore(notificacoes): remove os 5 orfaos duplicados do sino ( | **D** | andaime de outro produto, remocao deliberada |
| `src/components/NotificationsPanel.tsx` | `b515d235ba` | chore(notificacoes): remove os 5 orfaos duplicados do sino ( | **D** | andaime de outro produto, remocao deliberada |
| `src/components/OnboardingProgress/OnboardingProgress.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/OnboardingStep/OnboardingStep.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/OnboardingWizard.tsx` | `dc046bc02d` | cleanup: Remove duplicate OnboardingWizard.tsx [QA-CLEAN-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/OnboardingWizard/OnboardingWizard.stories.tsx` | `23acfaa389` | cleanup: Remove orphan story OnboardingWizard.stories.tsx [Q | **D** | andaime de outro produto, remocao deliberada |
| `src/components/OnboardingWizard/OnboardingWizard.tsx` | `bb465ed334` | cleanup: Remove OnboardingWizard.tsx [QA-CLEAN-28] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/OnboardingWizard/__tests__/OnboardingWizard.test.tsx` | `b543d0a28c` | cleanup: Remove OnboardingWizard.test.tsx [QA-CLEAN-28] | **A** | morto provado no proprio commit |
| `src/components/OrganizationStats/OrganizationStats.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PageHeader.tsx` | `11a4042cb0` | chore(header): um unico cabecalho de pagina (E052) (#895) | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PageHeader/PageHeader.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PageSkeletons.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Pagination.tsx` | `c17534d254` | cleanup: Remove Pagination.tsx [QA-CLEAN-22] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Pagination/Pagination.stories.tsx` | `0d6ae75745` | cleanup: Remove orphan Pagination.stories.tsx [QA-DEEP-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Pagination/Pagination.tsx` | `ca0597e32b` | cleanup: Remove duplicate Pagination.tsx [QA-CLEAN-17] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Pagination/__tests__/Pagination.test.tsx` | `46f04d4d27` | cleanup: Remove duplicate Pagination.test.tsx [QA-CLEAN-17] | **A** | morto provado no proprio commit |
| `src/components/PasswordResetForm/PasswordResetForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PermissionBadge/PermissionBadge.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PermissionCheckbox/PermissionCheckbox.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PermissionGate.tsx` | `d34dbbef98` | cleanup: Remove duplicate component [PHD-QA-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PermissionGroup/PermissionGroup.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PermissionGuard/PermissionGuard.stories.tsx` | `a8b1a9cc16` | [QA-CLEANUP] Remove test file: PermissionGuard.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PermissionGuard/PermissionGuard.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PermissionGuard/__tests__/PermissionGuard.test.tsx` | `815acb06ba` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/PermissionGuardComponent/PermissionGuardComponent.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PermissionMatrix/PermissionMatrix.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PermissionSelector/PermissionSelector.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PolicyCard/PolicyCard.stories.tsx` | `3bbc1cd22b` | cleanup: Remove orphan file [PHD-QA-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PolicyCard/PolicyCard.tsx` | `48ffa42dac` | cleanup: Remove redundant folder component [PHD-QA-3] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PolicyCard/__tests__/PolicyCard.test.tsx` | `983b295e36` | cleanup: Remove orphan file [PHD-QA-4] | **A** | morto provado no proprio commit |
| `src/components/PolicyForm/PolicyForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PolicyList/PolicyList.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/PolicyStats/PolicyStats.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Popover/Popover.stories.tsx` | `d82c618a19` | cleanup: Remove orphan story Popover.stories.tsx [QA-DEEP-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Popover/Popover.tsx` | `b846fdd832` | cleanup: Remove Popover.tsx [QA-CLEAN-21] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Popover/__tests__/Popover.test.tsx` | `0482dec690` | cleanup: Remove Popover.test.tsx [QA-CLEAN-21] | **A** | morto provado no proprio commit |
| `src/components/ProductivityChart.tsx` | `3311960054` | cleanup: Remove duplicate ProductivityChart.tsx [QA-CLEAN-8] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ProductivityChart/ProductivityChart.stories.tsx` | `d68b110682` | [QA-CLEANUP] Remove test file: ProductivityChart.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ProductivityChart/ProductivityChart.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ProductivityChart/__tests__/ProductivityChart.test.tsx` | `b43160f4c1` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/ProductivityScore/ProductivityScore.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ProfileCard/ProfileCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ProfileForm/ProfileForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Progress/Progress.stories.tsx` | `376deadd4c` | cleanup: Remove orphan story Progress.stories.tsx [QA-DEEP-2 | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Progress/Progress.tsx` | `3521b3bb12` | cleanup: Remove Progress.tsx [QA-CLEAN-21] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Progress/__tests__/Progress.test.tsx` | `d9ef56dd56` | cleanup: Remove Progress.test.tsx [QA-CLEAN-21] | **A** | morto provado no proprio commit |
| `src/components/ProgressBar.tsx` | `63d124a55e` | cleanup: Remove duplicate ProgressBar.tsx [QA-CLEAN-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ProgressRing/ProgressRing.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ProtectedRoute.tsx` | `3d5e8e5a3b` | Exposed front-end audit findings | **D** | andaime de outro produto, remocao deliberada |
| `src/components/QueryErrorBoundary.tsx` | `19c2629196` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/QuickActions/QuickActions.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Radio/Radio.stories.tsx` | `fde1c85441` | cleanup: Remove orphan Radio.stories.tsx [QA-DEEP-5] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Radio/Radio.tsx` | `8cad0ea18a` | cleanup: Remove duplicate Radio.tsx [QA-CLEAN-17] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Radio/__tests__/Radio.test.tsx` | `9b15cf88ee` | cleanup: Remove duplicate Radio.test.tsx [QA-CLEAN-17] | **A** | morto provado no proprio commit |
| `src/components/RateLimitBadge/RateLimitBadge.stories.tsx` | `5fa1bcf264` | [QA-CLEANUP] Remove test file: RateLimitBadge.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RateLimitBadge/RateLimitBadge.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RateLimitBadge/__tests__/RateLimitBadge.test.tsx` | `52d4aff5af` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/RateLimitRealtimeAlerts.tsx` | `2cff340473` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RateLimitSettingsPanel.tsx` | `2cff340473` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RateLimitTrendsCharts.tsx` | `2cff340473` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RealtimeActivityFilters.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RealtimeClicksCard.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RealtimeKeystrokesCard.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RealtimeStats/RealtimeStats.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RecentActivity/RecentActivity.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RecentAlerts.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ReportBuilder/ReportBuilder.stories.tsx` | `a3d5eba1c4` | cleanup: Remove orphan file [PHD-QA-V4-1] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ReportBuilder/ReportBuilder.tsx` | `2cff340473` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ReportBuilder/__tests__/ReportBuilder.test.tsx` | `8368f861ba` | cleanup: Remove orphan file [PHD-QA-V4-1] | **A** | morto provado no proprio commit |
| `src/components/ReportCard/ReportCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ReportChart/ReportChart.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ReportExportDialog/ReportExportDialog.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ReportFilters/ReportFilters.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ReportList.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ReportList/ReportList.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ReportPreview/ReportPreview.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ReportScheduleDialog/ReportScheduleDialog.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RoleCard/RoleCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RoleForm/RoleForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RoleList/RoleList.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RolePermissions/RolePermissions.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RoleSelector/RoleSelector.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RouteErrorBoundary.tsx` | `19c2629196` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RuleEditor/RuleEditor.stories.tsx` | `d99ed3104b` | cleanup: Remove orphan file [PHD-QA-V4-1] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RuleEditor/RuleEditor.tsx` | `2cff340473` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/RuleEditor/__tests__/RuleEditor.test.tsx` | `d8d9abe43f` | cleanup: Remove orphan file [PHD-QA-V4-1] | **A** | morto provado no proprio commit |
| `src/components/ScheduleBuilder/ScheduleBuilder.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ScheduleCalendar/ScheduleCalendar.stories.tsx` | `820f43b9d6` | [QA-CLEANUP] Remove test file: ScheduleCalendar.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ScheduleCalendar/ScheduleCalendar.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ScheduleCalendar/__tests__/ScheduleCalendar.test.tsx` | `147121b309` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/ScheduleCard/ScheduleCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ScheduleForm/ScheduleForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ScreenshotCard/ScreenshotCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ScreenshotGallery.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ScreenshotGallery/ScreenshotGallery.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ScreenshotPreview/ScreenshotPreview.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ScreenshotStats/ScreenshotStats.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ScreenshotViewer/ScreenshotViewer.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SearchBar/SearchBar.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SearchBox/SearchBox.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SearchDrawer.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SearchInput.tsx` | `f0b890aee6` | cleanup: Remove duplicate SearchInput.tsx [QA-CLEAN-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SearchResults/SearchResults.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SecurityAlert/SecurityAlert.stories.tsx` | `9faaa68a13` | [QA-CLEANUP] Remove test file: SecurityAlert.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SecurityAlert/SecurityAlert.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SecurityAlert/__tests__/SecurityAlert.test.tsx` | `68f7586fb4` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/SecurityMetrics.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SecurityPanel/SecurityPanel.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Select/Select.stories.tsx` | `065c5acf75` | cleanup: Remove orphan Select.stories.tsx [QA-DEEP-5] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Select/Select.tsx` | `30d169d58c` | cleanup: Remove duplicate Select.tsx [QA-CLEAN-17] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Select/__tests__/Select.test.tsx` | `a3edbebaa9` | cleanup: Remove duplicate Select.test.tsx [QA-CLEAN-17] | **A** | morto provado no proprio commit |
| `src/components/SessionList/SessionList.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SessionManager/SessionManager.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SessionPlayback.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SettingsForm/SettingsForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SettingsNav/SettingsNav.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SettingsSection/SettingsSection.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Sidebar.tsx` | `19c2629196` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Sidebar/Sidebar.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SidebarItem/SidebarItem.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SidebarSection/SidebarSection.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SimulateViolationButton.tsx` | `16e7b97d70` | fix(admin): remove dados ficticios do bundle e deriva a taxa | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Skeleton.tsx` | `d9a2a7ec39` | cleanup: Remove duplicate Skeleton.tsx [QA-CLEAN-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Skeleton/Skeleton.stories.tsx` | `21c2ff497f` | cleanup: Remove orphan Skeleton.stories.tsx [QA-DEEP-5] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Skeleton/Skeleton.tsx` | `16e85dc2f6` | cleanup: Remove duplicate Skeleton.tsx [QA-CLEAN-17] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Skeleton/__tests__/Skeleton.test.tsx` | `99526caf9f` | cleanup: Remove duplicate Skeleton.test.tsx [QA-CLEAN-17] | **A** | morto provado no proprio commit |
| `src/components/SkeletonCard/SkeletonCard.stories.tsx` | `36cb5576f9` | cleanup: Remove orphan story SkeletonCard.stories.tsx [QA-DE | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SkeletonCard/SkeletonCard.tsx` | `d9429b98fe` | cleanup: Remove SkeletonCard.tsx [QA-CLEAN-26] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SkeletonCard/__tests__/SkeletonCard.test.tsx` | `aecb13fa77` | cleanup: Remove SkeletonCard.test.tsx [QA-CLEAN-26] | **A** | morto provado no proprio commit |
| `src/components/SortButton/SortButton.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Spinner/Spinner.stories.tsx` | `a04a4ac88b` | cleanup: Remove orphan Spinner.stories.tsx [QA-DEEP-5] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Spinner/Spinner.tsx` | `eef121ad86` | cleanup: Remove duplicate Spinner.tsx [QA-CLEAN-17] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Spinner/__tests__/Spinner.test.tsx` | `de121037bc` | cleanup: Remove duplicate Spinner.test.tsx [QA-CLEAN-17] | **A** | morto provado no proprio commit |
| `src/components/StatCard.stories.tsx` | `6168577126` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/StatCard.tsx` | `f2fbbb913c` | cleanup: Remove duplicate component [PHD-QA-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/StatCard/StatCard.stories.tsx` | `6b20c1c7c1` | cleanup: Remove orphan StatCard.stories.tsx [QA-DEEP-5] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/StatCard/StatCard.tsx` | `13d88b8a05` | cleanup: Remove duplicate StatCard.tsx [QA-CLEAN-18] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/StatCard/__tests__/StatCard.test.tsx` | `85bd75f44c` | cleanup: Remove duplicate StatCard.test.tsx [QA-CLEAN-18] | **A** | morto provado no proprio commit |
| `src/components/StatsGrid/StatsGrid.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/StatusBadge.tsx` | `7876c9e5ae` | cleanup: Remove duplicate component [PHD-QA-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/StatusBadge/StatusBadge.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/StatusIndicator/StatusIndicator.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/StepIndicator/StepIndicator.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/StepWizard/StepWizard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Stepper/Stepper.stories.tsx` | `3b86c27e88` | cleanup: Remove orphan Stepper.stories.tsx [QA-DEEP-5] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Stepper/Stepper.tsx` | `02e3e964a2` | cleanup: Remove duplicate Stepper.tsx [QA-CLEAN-18] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Stepper/__tests__/Stepper.test.tsx` | `1be1da8d42` | cleanup: Remove duplicate Stepper.test.tsx [QA-CLEAN-18] | **A** | morto provado no proprio commit |
| `src/components/SummaryCard/SummaryCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SummaryStats/SummaryStats.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SupportChat/SupportChat.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SupportForm/SupportForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/SuspenseWrapper.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Switch/Switch.stories.tsx` | `0283def86b` | cleanup: Remove orphan Switch.stories.tsx [QA-DEEP-5] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Switch/Switch.tsx` | `c25634b45e` | cleanup: Remove duplicate Switch.tsx [QA-CLEAN-18] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Switch/__tests__/Switch.test.tsx` | `7ed45f1661` | cleanup: Remove duplicate Switch.test.tsx [QA-CLEAN-18] | **A** | morto provado no proprio commit |
| `src/components/SystemStatus/SystemStatus.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Table/Table.stories.tsx` | `dc2735170a` | cleanup: Remove orphan Table.stories.tsx [QA-DEEP-5] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Table/Table.tsx` | `f0fea52d39` | cleanup: Remove duplicate Table.tsx [QA-CLEAN-18] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Table/__tests__/Table.test.tsx` | `847e8f3c05` | cleanup: Remove duplicate Table.test.tsx [QA-CLEAN-18] | **A** | morto provado no proprio commit |
| `src/components/TableActions/TableActions.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TableEmpty/TableEmpty.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TableFilters/TableFilters.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TableHeader/TableHeader.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TablePagination/TablePagination.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Tabs/Tabs.stories.tsx` | `56bc4f32b7` | cleanup: Remove orphan Tabs.stories.tsx [QA-DEEP-5] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Tabs/Tabs.tsx` | `ee625bcd8a` | cleanup: Remove duplicate Tabs.tsx [QA-CLEAN-18] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Tabs/__tests__/Tabs.test.tsx` | `cd052a8149` | cleanup: Remove duplicate Tabs.test.tsx [QA-CLEAN-18] | **A** | morto provado no proprio commit |
| `src/components/TeamCard/TeamCard.stories.tsx` | `6b2085409c` | cleanup: Remove orphan file [PHD-QA-4] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TeamCard/TeamCard.tsx` | `00c60caf79` | cleanup: Remove redundant folder component [PHD-QA-3] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TeamCard/__tests__/TeamCard.test.tsx` | `5a1550b179` | cleanup: Remove orphan file [PHD-QA-4] | **A** | morto provado no proprio commit |
| `src/components/TeamForm/TeamForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TeamMemberList/TeamMemberList.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TeamSelector/TeamSelector.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TeamStats/TeamStats.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TemplateEditor/TemplateEditor.stories.tsx` | `2960a6d0c4` | [QA-CLEANUP] Remove test file: TemplateEditor.stories.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TemplateEditor/TemplateEditor.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TemplateEditor/__tests__/TemplateEditor.test.tsx` | `3e36a86e83` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/Textarea/Textarea.stories.tsx` | `68a7eda4f9` | cleanup: Remove orphan Textarea.stories.tsx [QA-DEEP-5] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Textarea/Textarea.tsx` | `0848d9d83c` | cleanup: Remove Textarea.tsx [QA-CLEAN-22] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Textarea/__tests__/Textarea.test.tsx` | `28e4ec4517` | cleanup: Remove Textarea.test.tsx [QA-CLEAN-22] | **A** | morto provado no proprio commit |
| `src/components/ThemeProvider.tsx` | `c8d2615df7` | cleanup: Remove duplicate ThemeProvider.tsx [QA-CLEAN-8] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ThemeToggle.tsx` | `b4b344da25` | cleanup: Remove duplicate ThemeToggle.tsx [QA-CLEAN-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ThemeToggle/ThemeToggle.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TimeAgo.tsx` | `3588d414d4` | cleanup: Remove duplicate component [PHD-QA-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TimeRangeSelector/TimeRangeSelector.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Timeline/Timeline.stories.tsx` | `0a56481fb8` | cleanup: Remove orphan story Timeline.stories.tsx [QA-DEEP-2 | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Timeline/Timeline.tsx` | `4115426afe` | cleanup: Remove Timeline.tsx [QA-CLEAN-21] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Timeline/__tests__/Timeline.test.tsx` | `1de15d1093` | cleanup: Remove Timeline.test.tsx [QA-CLEAN-21] | **A** | morto provado no proprio commit |
| `src/components/TimelineEvent/TimelineEvent.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TimelineItem/TimelineItem.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TimelineScrubber/TimelineScrubber.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TimelineView/TimelineView.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TimelineViewer.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Toast/Toast.stories.tsx` | `12a43303b5` | cleanup: Remove orphan Toast.stories.tsx [QA-DEEP-6] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Toast/Toast.tsx` | `e13dc298a6` | cleanup: Remove duplicate Toast.tsx [QA-CLEAN-19] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Toast/__tests__/Toast.test.tsx` | `45d443b38a` | cleanup: Remove duplicate Toast.test.tsx [QA-CLEAN-19] | **A** | morto provado no proprio commit |
| `src/components/Tooltip/Tooltip.stories.tsx` | `481a23466d` | cleanup: Remove orphan story Tooltip.stories.tsx [QA-DEEP-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Tooltip/Tooltip.tsx` | `c5cee3da35` | cleanup: Remove Tooltip.tsx [QA-CLEAN-21] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/Tooltip/__tests__/Tooltip.test.tsx` | `d9e245a47a` | cleanup: Remove Tooltip.test.tsx [QA-CLEAN-21] | **A** | morto provado no proprio commit |
| `src/components/TopAppsChart/TopAppsChart.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TopEmployeesList.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TrendChart/TrendChart.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TrendIndicator/TrendIndicator.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TwoFactorForm/TwoFactorForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/TwoFactorSetup/TwoFactorSetup.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/UpgradeCard/UpgradeCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/UploadProgress/UploadProgress.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/UserAvatar.tsx` | `54a2dc1324` | cleanup: Remove duplicate UserAvatar.tsx [QA-CLEAN-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/UserAvatar/UserAvatar.stories.tsx` | `706fb07c24` | cleanup: Remove orphan UserAvatar.stories.tsx [QA-DEEP-6] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/UserAvatar/UserAvatar.tsx` | `c98092a96f` | cleanup: Remove duplicate UserAvatar.tsx [QA-CLEAN-19] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/UserAvatar/__tests__/UserAvatar.test.tsx` | `8081e9c987` | cleanup: Remove duplicate UserAvatar.test.tsx [QA-CLEAN-19] | **A** | morto provado no proprio commit |
| `src/components/UserCard/UserCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/UserForm/UserForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/UserList/UserList.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/UserMenu/UserMenu.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/UserProfile/UserProfile.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/UserSelector/UserSelector.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ViolationAlert/ViolationAlert.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ViolationBadge/ViolationBadge.stories.tsx` | `38a98a3f9f` | cleanup: Remove orphan ViolationBadge.stories.tsx [QA-DEEP-6 | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ViolationBadge/ViolationBadge.tsx` | `de314c071d` | cleanup: Remove ViolationBadge.tsx [QA-CLEAN-23] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ViolationBadge/__tests__/ViolationBadge.test.tsx` | `481596642a` | cleanup: Remove ViolationBadge.test.tsx [QA-CLEAN-23] | **A** | morto provado no proprio commit |
| `src/components/ViolationCard/ViolationCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ViolationChart/ViolationChart.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ViolationDetail/ViolationDetail.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ViolationForm/ViolationForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ViolationList/ViolationList.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ViolationStats/ViolationStats.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ViolationsRealtimeTable.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/VirtualList.tsx` | `6f4cf0ba85` | cleanup: Remove duplicate component [PHD-QA-2] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/WebhookForm/WebhookForm.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/WebhookList/WebhookList.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/WidgetCard/WidgetCard.stories.tsx` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/__tests__/AIAssistant.test.tsx` | `3d0580c199` | cleanup: Remove stub test [PHD-QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/AIInsights.test.tsx` | `e98a4c9f8e` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/AISearch.test.tsx` | `25292b11c3` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/AIStatsCards.test.tsx` | `017f0442d3` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/AccessibilitySettings.test.tsx` | `38c718eacf` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/AccessibleIcon.test.tsx` | `01eb8f4dc8` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ActionToast.test.tsx` | `c3db0df113` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ActivityChart.test.tsx` | `d0325c9ee4` | [QA-CLEANUP] Remove test file: ActivityChart.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/ActivityFeed.test.tsx` | `9646fd4a81` | [QA-CLEANUP] Remove test file: ActivityFeed.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/ActivityFilters.test.tsx` | `819f34d9ab` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ActivityHeatmap.test.tsx` | `642bf89b69` | [QA-CLEANUP] Remove test file: ActivityHeatmap.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/ActivityStatsCards.test.tsx` | `368bb80bd5` | [QA-CLEANUP] Remove test file: ActivityStatsCards.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/ActivityTable.test.tsx` | `03797a106e` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ActivityTimeline.test.tsx` | `1220111293` | [QA-CLEANUP] Remove test file: ActivityTimeline.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/AddApplicationDialog.test.tsx` | `03acdf2887` | [QA-CLEANUP] Remove test file: AddApplicationDialog.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/AddEmployeeDialog.test.tsx` | `c96c2ac5f6` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/AgentKeyStats.test.tsx` | `0bc12a19a8` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/AlertFilters.test.tsx` | `f0359331fe` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/AlertItem.test.tsx` | `06e818b548` | [QA-CLEANUP] Remove test file: AlertItem.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/AlertList.test.tsx` | `97e7b84c29` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/AlertSettingsPanel.test.tsx` | `d23263a7c6` | [QA-CLEANUP] Remove test file: AlertSettingsPanel.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/AlertSummaryWidget.test.tsx` | `d184b22af3` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/AlertsChart.test.tsx` | `26d733c8a1` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/AppSidebar.test.tsx` | `6de31b966e` | [QA-CLEANUP] Remove test file: AppSidebar.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/ApplicationBreakdown.test.tsx` | `fb5f1ed5dd` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ApplicationCard.test.tsx` | `7d3024897c` | [QA-CLEANUP] Remove test file: ApplicationCard.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/ApplicationRuleRow.test.tsx` | `c38d477bfd` | [QA-CLEANUP] Remove test file: ApplicationRuleRow.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/AuditLogViewer.test.tsx` | `365168146a` | cleanup: Remove orphan test [QA-BULK-1] | **A** | morto provado no proprio commit |
| `src/components/__tests__/BatchActionsBar.test.tsx` | `7619397c21` | cleanup: Remove orphan test [QA-BULK-1] | **A** | morto provado no proprio commit |
| `src/components/__tests__/BlockedIPsList.test.tsx` | `8e2dd8ee7e` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/BlockedIPsPanel.test.tsx` | `45cd36f9dc` | [QA-CLEANUP] Remove test file: BlockedIPsPanel.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/BottomNav.test.tsx` | `6c9e93f9f0` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/Breadcrumbs.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/CategoryFilter.test.tsx` | `28bcb4d5b0` | cleanup: Remove orphan test [QA-BULK-1] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ChartLegend.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ColorPicker.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/CommandPalette.test.tsx` | `86e817b2fd` | cleanup: Remove duplicate test CommandPalette.test.tsx [QA-C | **A** | morto provado no proprio commit |
| `src/components/__tests__/ComparisonChart.test.tsx` | `d9a445f2cf` | cleanup: Remove orphan test [QA-BULK-1] | **A** | morto provado no proprio commit |
| `src/components/__tests__/Confetti.test.tsx` | `be78c71dfa` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ConfidenceScore.test.tsx` | `da04ca427c` | cleanup: Remove orphan test [QA-BULK-1] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ConfirmDialog.test.tsx` | `154ad6f358` | cleanup: Remove duplicate test ConfirmDialog.test.tsx [QA-CL | **A** | morto provado no proprio commit |
| `src/components/__tests__/ContextualSkeletons.test.tsx` | `3d2691d5d7` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/CopyButton.test.tsx` | `940a1dc0f2` | cleanup: Remove duplicate test CopyButton.test.tsx [QA-CLEAN | **A** | morto provado no proprio commit |
| `src/components/__tests__/CountUp.test.tsx` | `3bba0d717d` | cleanup: Remove stub test [PHD-QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/CountdownTimer.test.tsx` | `1307c5f0cb` | cleanup: Remove orphan test [QA-BULK-1] | **A** | morto provado no proprio commit |
| `src/components/__tests__/CurrencyDisplay.test.tsx` | `51f9c9a10d` | cleanup: Remove orphan test [QA-BULK-1] | **A** | morto provado no proprio commit |
| `src/components/__tests__/CustomTooltip.test.tsx` | `63dfa4702e` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/DarkModeToggle.test.tsx` | `2309d9f28f` | cleanup: Remove orphan test [QA-BULK-1] | **A** | morto provado no proprio commit |
| `src/components/__tests__/DashboardCustomizer.test.tsx` | `976e00472d` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/DashboardLayout.test.tsx` | `c3c48b9670` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/DashboardSkeleton.test.tsx` | `d63bee92d3` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/DashboardStats.test.tsx` | `23d110d75c` | cleanup: Remove duplicate test DashboardStats.test.tsx [QA-C | **A** | morto provado no proprio commit |
| `src/components/__tests__/DataCard.test.tsx` | `9954c1527e` | cleanup: Remove duplicate test DataCard.test.tsx [QA-CLEAN-4 | **A** | morto provado no proprio commit |
| `src/components/__tests__/DataTable.test.tsx` | `1dd7422612` | cleanup: Remove DataTable.test.tsx [QA-CLEAN-25] | **A** | morto provado no proprio commit |
| `src/components/__tests__/DateDisplay.test.tsx` | `57ae0c0e55` | cleanup: Remove orphan test [QA-BULK-1] | **A** | morto provado no proprio commit |
| `src/components/__tests__/DateRangePicker.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/DepartmentSelector.test.tsx` | `eb5d42e3f2` | cleanup: Remove orphan test [QA-BULK-1] | **A** | morto provado no proprio commit |
| `src/components/__tests__/DescriptionList.test.tsx` | `e381cea1bf` | cleanup: Remove orphan test [QA-BULK-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/DeviceAssignDialog.test.tsx` | `d85637f857` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/DeviceCard.test.tsx` | `88e5eb7f76` | cleanup: Remove duplicate test DeviceCard.test.tsx [QA-CLEAN | **A** | morto provado no proprio commit |
| `src/components/__tests__/DeviceStats.test.tsx` | `1ae249c1e9` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/DistributionWidget.test.tsx` | `8658b209dd` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/Divider.test.tsx` | `77483c8fd1` | cleanup: Remove orphan test [QA-BULK-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/DraggableItem.test.tsx` | `f3b27ccbdf` | cleanup: Remove orphan test [QA-BULK-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/DropdownMenu.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/DurationPicker.test.tsx` | `c2ac890dde` | cleanup: Remove orphan test [QA-BULK-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EditApplicationDialog.test.tsx` | `1acf81703a` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeActivityChart.test.tsx` | `8afc6a0aa4` | cleanup: Remove orphan test [QA-BULK-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeAlertItem.test.tsx` | `509fbd91b2` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeCard.test.tsx` | `f3330dc136` | cleanup: Remove duplicate test EmployeeCard.test.tsx [QA-DEE | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeFilter.test.tsx` | `3b66067579` | cleanup: Remove orphan test [QA-BULK-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeFilters.test.tsx` | `5acc0e8965` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeFormDialog.test.tsx` | `daa0d51e38` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeHeader.test.tsx` | `12374b7097` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeList.test.tsx` | `6346bc357f` | cleanup: Remove orphan test [QA-BULK-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeMonitoringCard.test.tsx` | `df19d14c32` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeProductivity.test.tsx` | `597f1625d2` | cleanup: Remove orphan test [QA-BULK-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeProfile.test.tsx` | `136f47ae59` | cleanup: Remove orphan test [QA-BULK-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeRow.test.tsx` | `171f0cf455` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeSchedulesTable.test.tsx` | `04d7630800` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeSearch.test.tsx` | `dc4b8821e3` | cleanup: Remove orphan test [QA-BULK-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeStats.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeStatsCards.test.tsx` | `8918694d8b` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeTable.test.tsx` | `67435fae27` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmployeeViolationsRanking.test.tsx` | `8352675e23` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmptyState.test.tsx` | `42d6fd2864` | cleanup: Remove duplicate test EmptyState.test.tsx [QA-CLEAN | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmptyStateIllustrations.test.tsx` | `aa91131bba` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/EmptyStates.test.tsx` | `f2bae0a7df` | cleanup: Remove stub test [PHD-QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ErrorBoundary.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ErrorBoundaryComponent.test.tsx` | `e593612418` | cleanup: Remove orphan test [QA-BULK-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ErrorState.test.tsx` | `e8b8e1e297` | [QA-CLEANUP] Remove test file: ErrorState.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/ExpandablePanel.test.tsx` | `255044ca9f` | cleanup: Remove orphan test [QA-BULK-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/Experiment.test.tsx` | `d98f2eb72a` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ExportButton.test.tsx` | `0be2274c5b` | cleanup: Remove duplicate test ExportButton.test.tsx [QA-DEE | **A** | morto provado no proprio commit |
| `src/components/__tests__/ExportJobCard.test.tsx` | `23657eef17` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ExportStats.test.tsx` | `1e77fbe44b` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/FileIcon.test.tsx` | `7b3b9a18a3` | cleanup: Remove orphan test [QA-BULK-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/FilePreview.test.tsx` | `848d9fe834` | cleanup: Remove orphan test [QA-BULK-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/FilterBar.test.tsx` | `ddd49c62c8` | cleanup: Remove duplicate test FilterBar.test.tsx [QA-CLEAN- | **A** | morto provado no proprio commit |
| `src/components/__tests__/FilterDropdown.test.tsx` | `9ff801ef01` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/FilterPanel.test.tsx` | `d792220722` | cleanup: Remove orphan test [QA-BULK-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/FloatingActionButton.test.tsx` | `04b7e899be` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/FloatingButton.test.tsx` | `9123d4aefb` | cleanup: Remove orphan test [QA-BULK-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/FocusManager.test.tsx` | `825deb8648` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/FocusTrap.test.tsx` | `d6fa32a6ee` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/FormError.test.tsx` | `33651b8586` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/FormField.test.tsx` | `e17f3cfb71` | cleanup: Remove duplicate test FormField.test.tsx [QA-CLEAN- | **A** | morto provado no proprio commit |
| `src/components/__tests__/GamificationStats.test.tsx` | `135567aa59` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/GaugeChart.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/GeneralSettings.test.tsx` | `7911d482de` | cleanup: Remove duplicate test GeneralSettings.test.tsx [QA- | **A** | morto provado no proprio commit |
| `src/components/__tests__/GenerateReportDialog.test.tsx` | `d5ba2bde35` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/GeoBlockingManager.test.tsx` | `61ad5b9cce` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/GeoBlockingSettings.test.tsx` | `1e819e5b17` | cleanup: Remove orphan test [QA-BULK-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/GeofenceEditor.test.tsx` | `584cf47ec0` | cleanup: Remove orphan test [QA-BULK-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/GeofenceForm.test.tsx` | `42a6b29ef3` | cleanup: Remove orphan test [QA-BULK-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/GeofenceList.test.tsx` | `7c15a304e2` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/GeofenceListItem.test.tsx` | `2b3819bcc0` | cleanup: Remove orphan test [QA-BULK-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/GeofenceRuleEditor.test.tsx` | `d367afa944` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/GlobalSearch.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/GuidedTour.test.tsx` | `ca620bbebd` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/Header.test.tsx` | `bccf61216e` | cleanup: Remove duplicate test Header.test.tsx [QA-CLEAN-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/HelpButton.test.tsx` | `f27809b6ae` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/HelpTooltip.test.tsx` | `9220b58039` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/HotkeyHint.test.tsx` | `46595116b6` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/IPWhitelistPanel.test.tsx` | `eb88aadb4e` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/IconButton.test.tsx` | `de397c9602` | cleanup: Remove orphan test [QA-BULK-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ImageUpload.test.tsx` | `1652083fc3` | cleanup: Remove orphan test [QA-BULK-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/InfoBanner.test.tsx` | `349b445b42` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/InfoTooltip.test.tsx` | `d84e71e63f` | cleanup: Remove orphan test [QA-BULK-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/InlineEdit.test.tsx` | `4f96b7be8b` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/InputGroup.test.tsx` | `5c2f594f7b` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/InsightCard.test.tsx` | `1426848dfb` | cleanup: Remove orphan test [QA-BULK-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/InsightPanel.test.tsx` | `1ac0db1808` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/InteractiveInsight.test.tsx` | `c76069105b` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/IntroTour.test.tsx` | `70c5aab179` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/KeyboardNavigation.test.tsx` | `08fff806f1` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/KeyboardShortcut.test.tsx` | `c2a97d1ef9` | cleanup: Remove orphan test [QA-BULK-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/KeyboardShortcutsHelp.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/KeystrokeActivityCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/LabeledValue.test.tsx` | `4b9a910b0c` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/LanguageDropdown.test.tsx` | `40381d9755` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/LanguageSelector.test.tsx` | `e556eb96fb` | cleanup: Remove duplicate test LanguageSelector.test.tsx [QA | **A** | morto provado no proprio commit |
| `src/components/__tests__/LanguageSwitch.test.tsx` | `5bc2e56919` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/LanguageSwitcher.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/LeaderboardWidget.test.tsx` | `a32afbf2d8` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/LicenseManager.test.tsx` | `5911f53682` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/LineChart.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/LinkButton.test.tsx` | `85535d5b3c` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ListGroup.test.tsx` | `d12c58366f` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/LiveActivityFeed.test.tsx` | `5af851ab2f` | cleanup: Remove orphan test [QA-MASS] | **A** | morto provado no proprio commit |
| `src/components/__tests__/LiveViewCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/LoadingScreen.test.tsx` | `1183f212a9` | cleanup: Remove LoadingScreen.test.tsx [QA-CLEAN-25] | **A** | morto provado no proprio commit |
| `src/components/__tests__/LoadingState.test.tsx` | `5ee6411ee1` | cleanup: Remove LoadingState.test.tsx [QA-CLEAN-25] | **A** | morto provado no proprio commit |
| `src/components/__tests__/LocationAccessPanel.test.tsx` | `1563d77ce5` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/LocationMap.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/LoginForm.test.tsx` | `d214da7247` | cleanup: Remove orphan test [QA-BULK-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/Logo.test.tsx` | `973b144e4b` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MFAEnroll.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/MFASettings.test.tsx` | `1b75ab6b36` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MFASetupDialog.test.tsx` | `787b1c3d22` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MFAVerify.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/MainNav.test.tsx` | `67b7f80013` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MapComponent.test.tsx` | `911413f3e5` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MarkdownPreview.test.tsx` | `559ef7ade2` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MessageTemplateEditor.test.tsx` | `ed3dce1fad` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MetricsCard.test.tsx` | `2df2e521a4` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MobileAppBanner.test.tsx` | `3103fb4c53` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MobileDevicesMap.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/Modal.test.tsx` | `9e745422e4` | cleanup: Remove duplicate test Modal.test.tsx [QA-CLEAN-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MonitoringDashboard.test.tsx` | `26f241bc68` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MonitoringNotice.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/MonitoringRuleForm.test.tsx` | `d12dd00fc3` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MonitoringStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/MonitoringStatsGrid.test.tsx` | `48d46f5921` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MonthPicker.test.tsx` | `9c2a9f7661` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MultiSelect.test.tsx` | `7ee4bcafbb` | cleanup: Remove orphan test [QA-BULK-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/MultiStepForm.test.tsx` | `f9bc34adc3` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/NavLink.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/NavigationTabs.test.tsx` | `12e4ea31b6` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/NotificationBell.test.tsx` | `9e381dd50d` | cleanup: Remove orphan test [QA-BULK-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/NotificationCenter.test.tsx` | `ab836abcdd` | cleanup: Remove orphan test [QA-BULK-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/NotificationItem.test.tsx` | `953fcc0469` | cleanup: Remove last orphan test [QA-TURBO-12] | **A** | morto provado no proprio commit |
| `src/components/__tests__/NotificationPanel.test.tsx` | `d6ced85853` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/NotificationPreferences.test.tsx` | `3845dd97ac` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/NotificationSettings.test.tsx` | `02380bf72a` | cleanup: Remove duplicate test NotificationSettings.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/NotificationToast.test.tsx` | `12aa29545b` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/NotificationsDropdown.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/NotificationsPanel.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/NumberInput.test.tsx` | `439496af7b` | cleanup: Remove orphan test [QA-BULK-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/OnboardingProgress.test.tsx` | `3f92854849` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/OnboardingSteps.test.tsx` | `467521f5f8` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/OnboardingWizard.test.tsx` | `2bf07b3cd6` | cleanup: Remove duplicate test OnboardingWizard.test.tsx [QA | **A** | morto provado no proprio commit |
| `src/components/__tests__/OverflowMenu.test.tsx` | `f5fb5873a5` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/OvertimePanel.test.tsx` | `11301e8fa0` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PWAInstallPrompt.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/PageHeader.test.tsx` | `36eb102781` | cleanup: Remove duplicate test PageHeader.test.tsx [QA-CLEAN | **A** | morto provado no proprio commit |
| `src/components/__tests__/PageSkeletons.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/Pagination.test.tsx` | `0dbd8cce3b` | cleanup: Remove duplicate test Pagination.test.tsx [QA-CLEAN | **A** | morto provado no proprio commit |
| `src/components/__tests__/ParallaxScroll.test.tsx` | `71f97bd1ea` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PasswordInput.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/PasswordPolicySettings.test.tsx` | `35111656f2` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PasswordStrengthMeter.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/PendingNotifications.test.tsx` | `b3c3c3ff9f` | cleanup: Remove orphan test [QA-MASS-2] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PercentageBar.test.tsx` | `e1b7a0aeaa` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PerformanceMetrics.test.tsx` | `1e2f96cc17` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PermissionGate.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/PermissionNode.test.tsx` | `abc9eb5ca1` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PermissionsEditor.test.tsx` | `90edcf26ed` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PermissionsMatrix.test.tsx` | `2123d269d5` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PhoneInput.test.tsx` | `90555884ec` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PieChart.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/PinInput.test.tsx` | `89b64fd6ad` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/Placeholder.test.tsx` | `9a746d04b0` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PolicyAcknowledgmentDialog.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/PolicyBuilder.test.tsx` | `e5ba3b3d2a` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PolicyCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/PolicyForm.test.tsx` | `b89dd6d774` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PolicyGate.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/PolicyPreview.test.tsx` | `4819963c73` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PolicyTimeline.test.tsx` | `6cbfa84276` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PolicyToggle.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/Popover.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/PrintButton.test.tsx` | `a5831c7985` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/PrivacySettings.test.tsx` | `452fbca938` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProductivityBar.test.tsx` | `26a5627ec9` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProductivityBreakdown.test.tsx` | `7b0f9f0b9c` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProductivityCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProductivityChart.test.tsx` | `81a8968dac` | cleanup: Remove duplicate test ProductivityChart.test.tsx [Q | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProductivityDelta.test.tsx` | `1a37229238` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProductivityGauge.test.tsx` | `b39d60ad9e` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProductivityMetrics.test.tsx` | `5826d7cded` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProductivityOverview.test.tsx` | `6f6f3b3a74` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProductivityProgressRing.test.tsx` | `ecfb8f7b66` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProductivityRank.test.tsx` | `8be67b190f` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProductivityStats.test.tsx` | `d102214a20` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProductivityStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProductivityTrend.test.tsx` | `041ecb28fb` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProfileDropdown.test.tsx` | `75e1b63ca6` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProgressBar.test.tsx` | `0d0ed0df1c` | cleanup: Remove duplicate test ProgressBar.test.tsx [QA-CLEA | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProgressCircle.test.tsx` | `41e178166b` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProgressTracker.test.tsx` | `ddb02bf4d2` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ProtectedRoute.test.tsx` | `f009c9a075` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/QRCodeGenerator.test.tsx` | `5e35e40ff8` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/QueryErrorBoundary.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/QuickActions.test.tsx` | `62e00b18f4` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/QuickActionsWidget.test.tsx` | `032fb4d5a3` | cleanup: Remove orphan test [QA-MASS-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RateLimitChart.test.tsx` | `66c7fc7660` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RateLimitDashboard.test.tsx` | `b76abe1ada` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RateLimitLogs.test.tsx` | `2018cf15c6` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RateLimitRealtimeAlerts.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/RateLimitSettings.test.tsx` | `62b2502683` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RateLimitSettingsPanel.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/RateLimitTrendsCharts.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/RealtimeActivityFilters.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/RealtimeChart.test.tsx` | `9c57dfcca3` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RealtimeClicksCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/RealtimeIndicator.test.tsx` | `629fc8edab` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RealtimeKeystrokesCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/RecentAlerts.test.tsx` | `5878abd8a4` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ReportBuilder.test.tsx` | `32dbe581a8` | cleanup: Remove duplicate test ReportBuilder.test.tsx [QA-CL | **A** | morto provado no proprio commit |
| `src/components/__tests__/ReportCard.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ReportExporter.test.tsx` | `4de2aeb16b` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ReportFilters.test.tsx` | `7d77c7fd90` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ReportGrid.test.tsx` | `02b75e5245` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ReportPreview.test.tsx` | `8bdd29316a` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ReportScheduler.test.tsx` | `ab81872515` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ReportStatusBadge.test.tsx` | `7e07bf7b84` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ReportViewer.test.tsx` | `fc0b528205` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ResponseTimeChart.test.tsx` | `d82c645cc3` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RiskIndicator.test.tsx` | `da0b7a0aa3` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RoleAssignment.test.tsx` | `7d502d9d64` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RoleForm.test.tsx` | `dd6e9aa1c9` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RoleSelector.test.tsx` | `a8d436f19c` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RuleActionEditor.test.tsx` | `6b3a410de2` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RuleBadge.test.tsx` | `3c01706bf8` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RuleBuilder.test.tsx` | `9c1a774ad2` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RuleCard.test.tsx` | `1ec67af743` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RuleConditions.test.tsx` | `53054ada27` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RuleForm.test.tsx` | `2737e8a32e` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RuleHistory.test.tsx` | `f6b7752806` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RulePriority.test.tsx` | `934c71fec7` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RuleStatus.test.tsx` | `7fba4f5924` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RuleTemplates.test.tsx` | `a2f8f473d9` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RuleTestDialog.test.tsx` | `7a86cb67e6` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RulesList.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/RulesOverview.test.tsx` | `b5b31d715b` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/RulesTable.test.tsx` | `b34f579c91` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SavedFiltersBar.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ScheduleBuilder.test.tsx` | `d644c8ce45` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ScheduleConflicts.test.tsx` | `d008305c13` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ScheduleDayView.test.tsx` | `e956294bb8` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ScheduleEditor.test.tsx` | `b90020e207` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ScheduleFormDialog.test.tsx` | `ed5345ac9c` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ScheduleOverview.test.tsx` | `93ba9c4ab8` | cleanup: Remove orphan test [QA-MASS-4] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ScheduleTable.test.tsx` | `26ecae4657` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SchedulesList.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ScreenCapturesCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ScreenshotCarousel.test.tsx` | `0ba1ead548` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ScreenshotGallery.test.tsx` | `5ac4c2a67c` | [QA-CLEANUP] Remove test file: ScreenshotGallery.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/ScreenshotGrid.test.tsx` | `38c1af51d5` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ScreenshotViewer.test.tsx` | `b83648518a` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SearchBar.test.tsx` | `7ca0aa01a0` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SearchFilters.test.tsx` | `ed721b86ec` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SearchInput.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/SearchResults.test.tsx` | `f526eeeac2` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecurityAlertItem.test.tsx` | `443f7e533a` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecurityAuditLog.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecurityBadge.test.tsx` | `2b5e079a8b` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecurityCard.test.tsx` | `0b30157816` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecurityDashboard.test.tsx` | `3ebf2efbf5` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecurityLog.test.tsx` | `39619f28ca` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecurityMetrics.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecurityMetricsCard.test.tsx` | `5c0313700b` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecurityMonitor.test.tsx` | `95983e2092` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecurityOverview.test.tsx` | `ecf0815fa9` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecurityRecommendations.test.tsx` | `614abf074b` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecurityScoreGauge.test.tsx` | `f93c679ae1` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecuritySettingsPanel.test.tsx` | `0eec0ca87a` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SecuritySummary.test.tsx` | `32f3c97d4f` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SessionActivity.test.tsx` | `df341a955e` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SessionDetails.test.tsx` | `19364c7502` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SessionItem.test.tsx` | `b32055f864` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SessionList.test.tsx` | `ae7806bdc7` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SessionManager.test.tsx` | `c6adab12ad` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SessionPlayback.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/SessionStats.test.tsx` | `acad4d9ddf` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SessionTerminateDialog.test.tsx` | `89968f33d8` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SessionTimelineItem.test.tsx` | `e3fead11c9` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SettingsAuditLog.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/SettingsBreadcrumb.test.tsx` | `759b979284` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SettingsCard.test.tsx` | `6703dc11e4` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SettingsForm.test.tsx` | `3c802f48b9` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SettingsGroup.test.tsx` | `2adb22aefb` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SettingsLayout.test.tsx` | `3fe90fb9d7` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SettingsNav.test.tsx` | `5a6ea8eedc` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SettingsPanel.test.tsx` | `8ccb8581bb` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SettingsSidebar.test.tsx` | `53dcc914fa` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ShortcutsHelp.test.tsx` | `f00b463590` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/Sidebar.test.tsx` | `a597765774` | cleanup: Remove stub test [PHD-QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SidebarFooter.test.tsx` | `fbc3639cc2` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SidebarHeader.test.tsx` | `77802aa15c` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SidebarMenu.test.tsx` | `49fd4b2ba6` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SidebarNav.test.tsx` | `44dd25b1e4` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SimulateViolationButton.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/SiteBreakdown.test.tsx` | `44ee3c6664` | cleanup: Remove orphan test [QA-MASS-5] | **A** | morto provado no proprio commit |
| `src/components/__tests__/Skeleton.test.tsx` | `e28fd9ce04` | cleanup: Remove duplicate test Skeleton.test.tsx [QA-CLEAN-3 | **A** | morto provado no proprio commit |
| `src/components/__tests__/SmartFilter.test.tsx` | `934d605816` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SnackbarProvider.test.tsx` | `8240701544` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SortableTable.test.tsx` | `13b262a860` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SplashScreen.test.tsx` | `b9c171eb4f` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/StatCard.test.tsx` | `16b08cab6a` | cleanup: Remove duplicate test StatCard.test.tsx [QA-CLEAN-5 | **A** | morto provado no proprio commit |
| `src/components/__tests__/StatisticsWidget.test.tsx` | `69c19c4036` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/StatsRow.test.tsx` | `e986b9ea91` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/StatusBadge.test.tsx` | `97e8b5d3f6` | cleanup: Remove duplicate test StatusBadge.test.tsx [QA-CLEA | **A** | morto provado no proprio commit |
| `src/components/__tests__/StatusIndicator.test.tsx` | `2b9fc6fe17` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/StepIndicator.test.tsx` | `bbd52257bc` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/StreakBadge.test.tsx` | `8259c2dda1` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SummaryStats.test.tsx` | `38c94d9fde` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SuspiciousActivityCard.test.tsx` | `8b1de314ae` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SystemHealth.test.tsx` | `811f53d797` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/SystemHealthCard.test.tsx` | `2ac8733bb8` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TablePagination.test.tsx` | `dbb7a8fb9f` | cleanup: Remove TablePagination.test.tsx [QA-CLEAN-22] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TagInput.test.tsx` | `5f475f4152` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TeamCard.test.tsx` | `510f3ec3c1` | cleanup: Remove duplicate test TeamCard.test.tsx [QA-CLEAN-5 | **A** | morto provado no proprio commit |
| `src/components/__tests__/TeamDropdown.test.tsx` | `f2409bedcc` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TeamForm.test.tsx` | `657404ea1a` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TeamList.test.tsx` | `4b6e59b8ad` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TeamMemberCard.test.tsx` | `804440f11d` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TeamMembersTable.test.tsx` | `fcb6bf165c` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TeamOverview.test.tsx` | `ea562be645` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TeamProductivity.test.tsx` | `6371e6fd51` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TeamSelector.test.tsx` | `c99e0c57be` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TeamStats.test.tsx` | `a55f9c9d60` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TeamStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/TeamViolationsTable.test.tsx` | `58bb5604c6` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TemplateCard.test.tsx` | `f05db6ec21` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TemplateForm.test.tsx` | `24c3ab26be` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TemplateLibrary.test.tsx` | `f2d314cf5a` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TemplatesList.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ThemeProvider.test.tsx` | `4aa60c5875` | cleanup: Remove duplicate test ThemeProvider.test.tsx [QA-CL | **A** | morto provado no proprio commit |
| `src/components/__tests__/ThemeToggle.test.tsx` | `d4130980de` | cleanup: Remove duplicate test ThemeToggle.test.tsx [QA-CLEA | **A** | morto provado no proprio commit |
| `src/components/__tests__/ThreatDetails.test.tsx` | `54e1ad7618` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ThreatLevelBadge.test.tsx` | `f96d2ee883` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ThreatMap.test.tsx` | `d6701f3a0b` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TimeAgo.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/TimeRangePicker.test.tsx` | `bb2a6e3fb8` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TimeRangeSelector.test.tsx` | `2036b8b06e` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TimelineEvent.test.tsx` | `63471e1cc3` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TimelineSkeleton.test.tsx` | `82585928cc` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TimezoneSelector.test.tsx` | `4c90093776` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TipOfDay.test.tsx` | `4ddaf5d7ff` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/Toast.test.tsx` | `f44dfa9c74` | cleanup: Remove duplicate test Toast.test.tsx [QA-CLEAN-3] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ToastContainer.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/Tooltip.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/TopApps.test.tsx` | `70da612964` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TopEmployees.test.tsx` | `860d2d0626` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TopSitesChart.test.tsx` | `ba498a1b25` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TopWebsites.test.tsx` | `26bfd1c8ab` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TourStep.test.tsx` | `158ea9c7e0` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TransitionWrapper.test.tsx` | `7afd8d67be` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TrendChart.test.tsx` | `eb2b0c5821` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TrendIndicator.test.tsx` | `792def4c03` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TrustScore.test.tsx` | `495a33ba47` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TrustScoreCard.test.tsx` | `a3af1e5de6` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/TwoFactorSetup.test.tsx` | `0c0eede4e9` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/UpgradePrompt.test.tsx` | `0c33aec70d` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/UploadZone.test.tsx` | `7297250581` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/UptimeChart.test.tsx` | `22cd94d9e4` | cleanup: Remove orphan test [QA-MASS-6] | **A** | morto provado no proprio commit |
| `src/components/__tests__/UptimeStats.test.tsx` | `e6d17f3e77` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/UserAvatar.test.tsx` | `fc89d1dd71` | cleanup: Remove duplicate test UserAvatar.test.tsx [QA-CLEAN | **A** | morto provado no proprio commit |
| `src/components/__tests__/UserDropdown.test.tsx` | `65fa3ae8d4` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/UserForm.test.tsx` | `c889879390` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/UserManagementTable.test.tsx` | `6d2e83cbb9` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/UserMenu.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/UserProfile.test.tsx` | `b02dc980da` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/UserProfileCard.test.tsx` | `bf1aa140a3` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/UserProfileMenu.test.tsx` | `22a19b9386` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/UserSessionCard.test.tsx` | `9b0f4d6935` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/UserSettings.test.tsx` | `0f1909ae07` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationActions.test.tsx` | `b4a3d350da` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationCard.test.tsx` | `70b8ae77ff` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationChart.test.tsx` | `2c27a5ca5c` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationCommentsPanel.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationDetail.test.tsx` | `dd691a2982` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationFilters.test.tsx` | `f862b46385` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationHistoryTimeline.test.tsx` | `61e9372bc5` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationList.test.tsx` | `a9f513f467` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationPriorityBadge.test.tsx` | `f584252320` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationRow.test.tsx` | `dd55f09173` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationRuleCard.test.tsx` | `b6508221dd` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationStats.test.tsx` | `118690621d` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationTimeline.test.tsx` | `bbdc0c096b` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationTrends.test.tsx` | `609f13a217` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationsByEmployeeChart.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationsBySeverityChart.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationsByTypeChart.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationsRealtimeTable.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/ViolationsTrendChart.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/VirtualList.test.tsx` | `7f2698e5c6` | [QA-CLEANUP] Remove test file: VirtualList.test.tsx | **A** | morto provado no proprio commit |
| `src/components/__tests__/VirtualizedTable.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/VoiceCommandIndicator.test.tsx` | `685b312406` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WalkMe.test.tsx` | `8fbabd33b3` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WarningBanner.test.tsx` | `e25fc224b0` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WebhookDeliveryStatus.test.tsx` | `7dcd940355` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WebhookEditor.test.tsx` | `21518d7a96` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WebhookForm.test.tsx` | `5725b23298` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WebhookHistory.test.tsx` | `ed9ccb0f70` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WebhookLogs.test.tsx` | `7242bf113f` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WebhookResponseViewer.test.tsx` | `574b3992b2` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WebhookRow.test.tsx` | `00e8579b7f` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WebhookTestButton.test.tsx` | `bdd8de6ecd` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WebhookTestPanel.test.tsx` | `197620b440` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WhatsAppConfig.test.tsx` | `bfc1c9a9f6` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WhatsAppDeviceCard.test.tsx` | `ed6852e8a0` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WhatsAppHeader.test.tsx` | `d008817f31` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WhatsAppIntegration.test.tsx` | `6ebaa79224` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WhatsAppMessageHistory.test.tsx` | `ab0dd2f1eb` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WhatsAppSettingsPanel.test.tsx` | `4b36d1f378` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WhatsAppStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/__tests__/WhatsAppStatus.test.tsx` | `cb297a09f3` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WidgetGrid.test.tsx` | `e7633ada9d` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WifiLockSettings.test.tsx` | `4297499203` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WorkHoursChart.test.tsx` | `cea54e5e9a` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WorkHoursEditor.test.tsx` | `193ab761ea` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WorkScheduleCard.test.tsx` | `3b9a38721f` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WorkScheduleDay.test.tsx` | `39cf70947b` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WorkScheduleForm.test.tsx` | `d76bcc3705` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WorkScheduleTable.test.tsx` | `31b63a53a3` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/WorkspaceSelector.test.tsx` | `92c322da5b` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ZoomControls.test.tsx` | `e517adea25` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/__tests__/ZoomableChart.test.tsx` | `4ff3822543` | cleanup: Remove orphan test [QA-MASS-7] | **A** | morto provado no proprio commit |
| `src/components/a11y/AccessibilitySettings.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/a11y/AccessibleIcon.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/a11y/FocusManager.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/a11y/FocusTrap.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/a11y/FormError.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/a11y/KeyboardShortcuts.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/a11y/LiveRegion.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/a11y/LoadingSpinner.tsx` | `0f899bd447` | cleanup: Remove LoadingSpinner.tsx [QA-CLEAN-25] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/a11y/SkipLink.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/a11y/SkipLinks.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/a11y/VisuallyHidden.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/a11y/__tests__/LiveRegion.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/a11y/__tests__/SkipLink.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/a11y/__tests__/VisuallyHidden.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/a11y/__tests__/a11y.test.tsx` | `5352a61f69` | cleanup: Remove orphan test [PHD-QA-V10-1] | **A** | morto provado no proprio commit |
| `src/components/a11y/index.ts` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/accessibility/FocusTrap.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/accessibility/SkipLink.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/accessibility/VisuallyHidden.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/accessibility/__tests__/FocusTrap.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/accessibility/__tests__/LiveRegion.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/accessibility/__tests__/SkipLink.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/accessibility/__tests__/VisuallyHidden.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/accessibility/index.ts` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/agent-keys/AgentKeyCard.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/agent-keys/AgentKeyStats.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/agent-keys/__tests__/AgentKeyCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/agent-keys/__tests__/AgentKeyStats.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/agent-keys/__tests__/agent-keys.test.tsx` | `1b42bd7349` | cleanup: Remove orphan test [PHD-QA-V10-1] | **A** | morto provado no proprio commit |
| `src/components/agent-keys/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ai/AIInsights.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ai/AISearch.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ai/AIStatsCards.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ai/PredictionDisplay.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ai/SmartSearch.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/ai/__tests__/AIStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/ai/__tests__/ai.test.tsx` | `f7c5c75de1` | cleanup: Remove orphan test [PHD-QA-V10-1] | **A** | morto provado no proprio commit |
| `src/components/ai/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/animation/Confetti.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/animation/CountUp.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/animation/__tests__/index.test.ts` | `d3717ea8b2` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/components/animations/PageTransition.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/animations/index.ts` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/auth/PermissionGate.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/auth/__tests__/PermissionGate.test.tsx` | `cdc163270d` | [QA-CLEANUP] Remove test file: PermissionGate.test.tsx | **A** | morto provado no proprio commit |
| `src/components/auth/__tests__/auth.test.tsx` | `1f9e47bce2` | cleanup: Remove orphan test [PHD-QA-V10-1] | **A** | morto provado no proprio commit |
| `src/components/charts/AreaChart.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/BarChart.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/ChartContainer.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/ChartLegend.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/ChartTooltip.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/ComposedChart.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/FunnelChart.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/GaugeChart.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/Heatmap.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/LineChart.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/MiniMetric.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/NetworkGraph.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/PieChart.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/RadarChart.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/SankeyDiagram.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/ScatterChart.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/Sparkline.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/Treemap.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/charts/__tests__/BarChart.test.tsx` | `251c1f1d0e` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/components/charts/__tests__/LineChart.test.tsx` | `4f82d40076` | [QA-CLEANUP] Remove test file: LineChart.test.tsx | **A** | morto provado no proprio commit |
| `src/components/charts/__tests__/PieChart.test.tsx` | `4bddfcf84e` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/components/charts/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/clipboard/CopyButton.tsx` | `32a1ba62a7` | cleanup: Remove CopyButton.tsx [QA-CLEAN-29] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/clipboard/__tests__/CopyButton.test.tsx` | `978d0e880a` | cleanup: Remove CopyButton.test.tsx [QA-CLEAN-29] | **A** | morto provado no proprio commit |
| `src/components/command-palette/CommandPalette.tsx` | `07e35a9829` | cleanup: Remove CommandPalette.tsx [QA-CLEAN-28] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/command-palette/__tests__/CommandPalette.test.tsx` | `304f3dc20a` | cleanup: Remove CommandPalette.test.tsx [QA-CLEAN-28] | **A** | morto provado no proprio commit |
| `src/components/copy/CopyButton.tsx` | `afdd023aa2` | cleanup: Remove CopyButton.tsx [QA-CLEAN-29] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/copy/__tests__/index.test.ts` | `0b1264777d` | cleanup: Remove empty folder file [QA-FINAL] | **A** | morto provado no proprio commit |
| `src/components/dashboard/AlertSummaryWidget.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/DashboardHome.tsx` | `7e12e39908` | Eliminar DashboardHome duplicado | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/DashboardStats.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/DistributionWidget.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/GoalProgressWidget.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/HeroMetrics.tsx` | `18ba46a177` | chore(dashboard): remove orfaos que geravam numeros falsos ( | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/LeaderboardWidget.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/LiveStatWidget.tsx` | `7d057d0ea6` | chore(ui): remove 25 componentes visuais sem nenhum consumid | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/RecentActivity.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/RecentActivityWidget.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/RecentViolations.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/__tests__/DashboardComponents.test.tsx` | `08ce345a19` | cleanup: Remove orphan test [PHD-QA-V10-1] | **A** | morto provado no proprio commit |
| `src/components/dashboard/__tests__/DashboardStats.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/dashboard/__tests__/RecentActivity.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/dashboard/__tests__/RecentViolations.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/dashboard/__tests__/dashboard.test.tsx` | `2132ee72db` | cleanup: Remove orphan test [PHD-QA-V10-1] | **A** | morto provado no proprio commit |
| `src/components/dashboard/chart-enhancements.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/chart/ChartAnnotations.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/chart/ChartControls.tsx` | `f73916eb7b` | feat(e174): retira exportacoes de dados das telas e prende a | **A** | morto provado no proprio commit |
| `src/components/dashboard/chart/PeriodComparison.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/chart/ThresholdLine.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/widgets.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/widgets/ComparisonCard.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/widgets/KPICard.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/widgets/Sparkline.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/widgets/StatWithSparkline.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dashboard/widgets/WidgetCard.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/data-display/DataCalendar.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/data-display/DataCard.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/data-display/DataGrid.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/data-display/DataKanban.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/data-display/DataList.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/data-display/DataTable.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/data-display/DataTimeline.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/data-display/DataTree.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/data-display/VirtualList.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/data-display/__tests__/data-display.test.tsx` | `0ae8666842` | cleanup: Remove orphan test [PHD-QA-V10-1] | **A** | morto provado no proprio commit |
| `src/components/data-display/index.ts` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/date/DateRangePicker.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/date/__tests__/index.test.ts` | `3fb42b6d3b` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/components/devices/DeviceCard.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/devices/DeviceStats.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/devices/__tests__/DeviceCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/devices/__tests__/DeviceStats.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/devices/__tests__/devices.test.tsx` | `ec2dbfc06b` | cleanup: Remove orphan test [PHD-QA-V10-1] | **A** | morto provado no proprio commit |
| `src/components/devices/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dialogs/ConfirmDialog.tsx` | `e8f8a5776b` | cleanup: Remove ConfirmDialog.tsx [QA-CLEAN-29] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/dialogs/__tests__/ConfirmDialog.test.tsx` | `05c885e8a8` | cleanup: Remove ConfirmDialog.test.tsx [QA-CLEAN-29] | **A** | morto provado no proprio commit |
| `src/components/employees/EmployeeStats.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/employees/__tests__/DeviceAssignDialog.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/employees/__tests__/EmployeeComponents.test.tsx` | `01ed1acf4b` | cleanup: Remove orphan test [PHD-QA-V10-1] | **A** | morto provado no proprio commit |
| `src/components/employees/__tests__/EmployeeFilters.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/employees/__tests__/EmployeeFormDialog.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/employees/__tests__/EmployeeStats.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/employees/__tests__/EmployeeStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/employees/__tests__/EmployeeTable.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/employees/__tests__/employees.test.tsx` | `016ce4ad48` | cleanup: Remove orphan test [PHD-QA-V10-1] | **A** | morto provado no proprio commit |
| `src/components/empty/EmptyState.tsx` | `3aeb528888` | cleanup: Remove EmptyState.tsx [QA-CLEAN-27] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/empty/__tests__/EmptyState.test.tsx` | `0de9f1e3e1` | cleanup: Remove EmptyState.test.tsx [QA-CLEAN-27] | **A** | morto provado no proprio commit |
| `src/components/error/ErrorBoundary.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/error/__tests__/ErrorBoundary.test.tsx` | `00dbb06bf0` | [QA-CLEANUP] Remove test file: ErrorBoundary.test.tsx | **A** | morto provado no proprio commit |
| `src/components/export/ExportJobCard.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/export/ExportStats.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/export/__tests__/ExportJobCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/export/__tests__/ExportStats.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/export/__tests__/export.test.tsx` | `9283908c3a` | cleanup: Remove orphan test [PHD-QA-V10-2] | **A** | morto provado no proprio commit |
| `src/components/export/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/exports/XlsxExportButton.tsx` | `f73916eb7b` | feat(e174): retira exportacoes de dados das telas e prende a | **A** | morto provado no proprio commit |
| `src/components/feedback/ActionToast.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/feedback/SuccessAnimation.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/feedback/__tests__/feedback.test.tsx` | `711b06acaf` | cleanup: Remove orphan test [PHD-QA-V10-2] | **A** | morto provado no proprio commit |
| `src/components/feedback/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/filter/FilterDropdown.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/filter/__tests__/index.test.ts` | `c8c65128b9` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/components/form/FormError.tsx` | `c5fe04426c` | cleanup: Remove duplicate component [PHD-QA-6] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/form/FormField.tsx` | `5ce0fec9ef` | cleanup: Remove FormField.tsx [QA-CLEAN-27] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/form/FormGroup.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/form/FormHint.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/form/FormLabel.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/form/PasswordInput.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/form/__tests__/index.test.ts` | `ed4617be24` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/components/forms/DataImportExport.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormAutocomplete.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormCheckbox.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormColorPicker.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormDatePicker.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormDateRangePicker.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormEnhancements.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormField.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormFileUpload.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormImageUpload.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormInput.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormMultiSelect.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormRadioGroup.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormRichText.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormSection.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormSelect.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormSlider.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormSwitch.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormTagInput.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormTextarea.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/FormTimePicker.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/forms/__tests__/forms.test.tsx` | `37cc50896c` | cleanup: Remove orphan test [PHD-QA-V10-2] | **A** | morto provado no proprio commit |
| `src/components/forms/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/gamification/GamificationStats.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/gamification/Leaderboard.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/gamification/__tests__/GamificationStats.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/gamification/__tests__/Leaderboard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/gamification/__tests__/gamification.test.tsx` | `9edb7e0643` | cleanup: Remove orphan test [PHD-QA-V10-2] | **A** | morto provado no proprio commit |
| `src/components/gamification/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/geofencing/GeofenceList.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/geofencing/GeofenceStatsCards.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/geofencing/__tests__/GeofenceList.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/geofencing/__tests__/GeofenceStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/geofencing/__tests__/geofencing.test.tsx` | `5ed230dc6c` | cleanup: Remove orphan test [PHD-QA-V10-2] | **A** | morto provado no proprio commit |
| `src/components/geofencing/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/i18n/LanguageSwitcher.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/i18n/index.ts` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/illustrations/EmptyStateIllustrations.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/illustrations/__tests__/illustrations.test.tsx` | `e96ebb9aa2` | cleanup: Remove orphan test [PHD-QA-V10-2] | **A** | morto provado no proprio commit |
| `src/components/illustrations/index.ts` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/image/ImagePreview.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/image/__tests__/index.test.ts` | `11f3d2b825` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/components/index.ts` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/keyboard/KeyboardShortcutHint.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/keyboard/__tests__/index.test.ts` | `4343089000` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/components/language/LanguageSelector.tsx` | `8ab720e584` | cleanup: Remove LanguageSelector.tsx [QA-CLEAN-28] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/language/__tests__/index.test.ts` | `2ed8eb4695` | cleanup: Remove empty folder file [QA-FINAL] | **A** | morto provado no proprio commit |
| `src/components/layout/BottomNav.tsx` | `a0e8d57f0a` | cleanup: Remove duplicate component [PHD-QA-6] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/layout/Breadcrumbs.tsx` | `7c8c0fcf3f` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/layout/DashboardLayout.tsx` | `e5fcb95bfa` | Melhorou Auth left panel layout | **D** | andaime de outro produto, remocao deliberada |
| `src/components/layout/MobileSidebar.tsx` | `19c2629196` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/layout/ResponsiveLayout.tsx` | `e5fcb95bfa` | Melhorou Auth left panel layout | **D** | andaime de outro produto, remocao deliberada |
| `src/components/layout/Sidebar.tsx` | `19c2629196` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/layout/__tests__/LayoutComponents.test.tsx` | `53ef92f5ff` | cleanup: Remove orphan test [PHD-QA-V10-2] | **A** | morto provado no proprio commit |
| `src/components/layout/__tests__/PageHeader.test.tsx` | `c7ee90be26` | [QA-CLEANUP] Remove test file: PageHeader.test.tsx | **A** | morto provado no proprio commit |
| `src/components/layout/__tests__/layout.test.tsx` | `074af3d161` | cleanup: Remove orphan test [PHD-QA-V10-2] | **A** | morto provado no proprio commit |
| `src/components/loading/LoadingSpinner.tsx` | `0b535ef021` | cleanup: Remove LoadingSpinner.tsx [QA-CLEAN-25] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/loading/__tests__/LoadingSpinner.test.tsx` | `a45a14e689` | cleanup: Remove LoadingSpinner.test.tsx [QA-CLEAN-25] | **A** | morto provado no proprio commit |
| `src/components/mobile/BottomNav.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/mobile/BottomSheet.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/mobile/FloatingActionButton.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/mobile/GestureHandler.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/mobile/MobileCard.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/mobile/MobileDeviceCard.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/mobile/MobileNav.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/mobile/PullToRefresh.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/mobile/SwipeActions.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/mobile/__tests__/MobileDeviceCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/mobile/__tests__/mobile.test.tsx` | `fab2824410` | cleanup: Remove orphan test [PHD-QA-V10-2] | **A** | morto provado no proprio commit |
| `src/components/mobile/index.ts` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/monitoring/EmployeeMonitoringCard.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/monitoring/MonitoringFilters.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/monitoring/MonitoringStatsCards.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/monitoring/__tests__/EmployeeMonitoringCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/monitoring/__tests__/MonitoringComponents.test.tsx` | `112c30da0f` | cleanup: Remove orphan test [PHD-QA-V10-2] | **A** | morto provado no proprio commit |
| `src/components/monitoring/__tests__/MonitoringFilters.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/monitoring/__tests__/MonitoringStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/monitoring/__tests__/monitoring.test.tsx` | `8d5b0be455` | cleanup: Remove orphan test [PHD-QA-V10-3] | **A** | morto provado no proprio commit |
| `src/components/monitoring/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/navigation/Breadcrumbs.tsx` | `19c2629196` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/navigation/CollapsibleNavGroup.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/navigation/__tests__/navigation.test.tsx` | `9b6c7da5e1` | cleanup: Remove orphan test [PHD-QA-V10-3] | **A** | morto provado no proprio commit |
| `src/components/navigation/index.ts` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/notification/NotificationBell.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/notification/__tests__/NotificationBell.test.tsx` | `8a5bf500b2` | [QA-CLEANUP] Remove test file: NotificationBell.test.tsx | **A** | morto provado no proprio commit |
| `src/components/notifications/AlertBanner.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/notifications/NotificationPreferences.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/notifications/index.ts` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/onboarding/__tests__/onboarding.test.tsx` | `d7cae01c67` | cleanup: Remove orphan onboarding.test.tsx [QA-DEEP-6] | **A** | morto provado no proprio commit |
| `src/components/onboarding/index.ts` | `d502d4e601` | cleanup: Remove orphan index onboarding [QA-DEEP-3] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/pagination/Pagination.tsx` | `dca8cf8a7e` | cleanup: Remove Pagination.tsx [QA-CLEAN-22] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/pagination/__tests__/Pagination.test.tsx` | `cfd64f558d` | cleanup: Remove Pagination.test.tsx [QA-CLEAN-22] | **A** | morto provado no proprio commit |
| `src/components/performance/ErrorBoundaryEnhanced.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/performance/LazyImage.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/performance/OptimisticUI.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/performance/RetryMechanism.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/performance/index.ts` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/permissions/PermissionMatrix.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/permissions/RoleManager.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/permissions/RolePermissionsEditor.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/permissions/__tests__/permissions.test.tsx` | `f4fbb6c0c8` | cleanup: Remove orphan test [PHD-QA-V10-3] | **A** | morto provado no proprio commit |
| `src/components/permissions/index.ts` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/policies/PolicyAcknowledgmentsTable.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/policies/PolicyCard.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/policies/PolicyFilters.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/policies/PolicyStatsCards.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/policies/__tests__/PolicyAcknowledgmentsTable.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/policies/__tests__/PolicyCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/policies/__tests__/PolicyFilters.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/policies/__tests__/PolicyStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/policies/__tests__/policies.test.tsx` | `d31672a685` | cleanup: Remove orphan test [PHD-QA-V10-3] | **A** | morto provado no proprio commit |
| `src/components/policies/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/productivity/ProductivityStatsCards.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/productivity/ProductivityTable.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/productivity/__tests__/ProductivityStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/productivity/__tests__/ProductivityTable.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/productivity/__tests__/productivity.test.tsx` | `8a358fed94` | cleanup: Remove orphan test [PHD-QA-V10-3] | **A** | morto provado no proprio commit |
| `src/components/productivity/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/progress/ProgressBar.tsx` | `9818d51ccc` | cleanup: Remove ProgressBar.tsx [QA-CLEAN-26] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/progress/__tests__/ProgressBar.test.tsx` | `572d7777b8` | cleanup: Remove ProgressBar.test.tsx [QA-CLEAN-26] | **A** | morto provado no proprio commit |
| `src/components/pwa/NotificationProvider.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/pwa/PWAComponents.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/pwa/index.ts` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/rate-limit/BlockedIPsList.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/rate-limit/RateLimitLogsTable.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/rate-limit/RateLimitStats.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/rate-limit/__tests__/BlockedIPsList.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/rate-limit/__tests__/RateLimitLogsTable.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/rate-limit/__tests__/RateLimitStats.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/rate-limit/__tests__/rate-limit.test.tsx` | `b92210cb9a` | cleanup: Remove orphan test [PHD-QA-V10-3] | **A** | morto provado no proprio commit |
| `src/components/rate-limit/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/reports/ReportCard.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/reports/ReportGenerator.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/reports/ReportScheduler.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/reports/ReportStats.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/reports/ReportSummary.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/reports/ReportsList.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/reports/__tests__/ReportCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/reports/__tests__/ReportComponents.test.tsx` | `e96bba11e3` | cleanup: Remove orphan test [PHD-QA-V10-3] | **A** | morto provado no proprio commit |
| `src/components/reports/__tests__/ReportStats.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/reports/__tests__/reports.test.tsx` | `759e34a385` | cleanup: Remove orphan test [PHD-QA-V10-3] | **A** | morto provado no proprio commit |
| `src/components/reports/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/rules/RulesList.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/rules/RulesStatsCards.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/rules/__tests__/RulesList.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/rules/__tests__/RulesStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/rules/__tests__/rules.test.tsx` | `e03665ada2` | cleanup: Remove orphan test [PHD-QA-V10-3] | **A** | morto provado no proprio commit |
| `src/components/rules/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/schedules/EmployeeSchedulesTable.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/schedules/OvertimeRequestsList.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/schedules/ScheduleFormDialog.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/schedules/ScheduleStatsCards.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/schedules/SchedulesList.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/schedules/__tests__/EmployeeSchedulesTable.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/schedules/__tests__/OvertimeRequestsList.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/schedules/__tests__/ScheduleFormDialog.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/schedules/__tests__/ScheduleStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/schedules/__tests__/SchedulesList.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/schedules/__tests__/schedules.test.tsx` | `de18ef90b7` | cleanup: Remove orphan test [PHD-QA-V10-3] | **A** | morto provado no proprio commit |
| `src/components/schedules/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/scroll/ScrollToTop.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/scroll/__tests__/index.test.ts` | `35e4c90264` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/components/search/SearchInput.tsx` | `49cffc3a58` | cleanup: Remove SearchInput.tsx [QA-CLEAN-27] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/search/__tests__/GlobalSearch.test.tsx` | `25e214d9a3` | [QA-CLEANUP] Remove test file: GlobalSearch.test.tsx | **A** | morto provado no proprio commit |
| `src/components/security/SecurityAuditLog.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/SecurityEventCard.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/SecurityIndicators.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/SecurityStats.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/SessionIndicator.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/__tests__/SecurityEventCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/security/__tests__/SecurityStats.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/security/__tests__/security.test.tsx` | `e42b4ff4a0` | cleanup: Remove orphan test [PHD-QA-V10-4] | **A** | morto provado no proprio commit |
| `src/components/security/index.ts` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/indicators/DeviceTrustIndicator.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/indicators/EncryptionStatus.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/indicators/PasswordStrengthMeter.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/indicators/RiskAssessment.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/indicators/SecurityScore.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/indicators/SensitiveData.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/indicators/SessionActivityItem.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/indicators/ThreatLevelBadge.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/security/indicators/TwoFactorStatus.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/settings/GeneralSettings.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/settings/MonitoringSettings.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/settings/NotificationSettings.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/settings/SecuritySettings.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/settings/__tests__/index.test.ts` | `72989d3c29` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/components/settings/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/shared/AdvancedFiltersPanel.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/shared/BulkActionsToolbar.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/shared/DataTableToolbar.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/shared/ExportButton.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/shared/FileImporter.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/shared/LoadMoreButton.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/shared/SavedFiltersDropdown.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/shared/SearchInput.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/shared/VersionHistory.tsx` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/shared/index.ts` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/components/skeleton/SkeletonCard.tsx` | `55248d351f` | cleanup: Remove SkeletonCard.tsx [QA-CLEAN-26] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/skeleton/__tests__/SkeletonCard.test.tsx` | `01eb79b215` | cleanup: Remove SkeletonCard.test.tsx [QA-CLEAN-26] | **A** | morto provado no proprio commit |
| `src/components/skeletons/ContextualSkeletons.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/skeletons/DevicesSkeleton.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/skeletons/EmployeeDetailSkeleton.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/skeletons/EmployeesSkeleton.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/skeletons/GamificationSkeleton.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/skeletons/GeofencingSkeleton.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/skeletons/MonitoringSkeleton.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/skeletons/ReportsSkeleton.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/skeletons/SkeletonPageLayout.tsx` | `6f3a62ec75` | fix(ui): carregamento de Configurações não desenha menu e | **D** | andaime de outro produto, remocao deliberada |
| `src/components/skeletons/TeamsSkeleton.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/skeletons/ViolationsSkeleton.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/skeletons/__tests__/skeletons.test.tsx` | `204de27a7b` | cleanup: Remove orphan test [PHD-QA-V10-4] | **A** | morto provado no proprio commit |
| `src/components/skeletons/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/stats/StatCard.tsx` | `8ad1b237de` | cleanup: Remove StatCard.tsx [QA-CLEAN-29] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/stats/__tests__/StatCard.test.tsx` | `90e3cb67b8` | cleanup: Remove StatCard.test.tsx [QA-CLEAN-29] | **A** | morto provado no proprio commit |
| `src/components/status/OnlineStatus.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/status/StatusBadge.tsx` | `5e31c9ce7e` | cleanup: Remove StatusBadge.tsx [QA-CLEAN-26] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/status/__tests__/StatusBadge.test.tsx` | `239f55212d` | cleanup: Remove StatusBadge.test.tsx [QA-CLEAN-26] | **A** | morto provado no proprio commit |
| `src/components/table/DataTable.tsx` | `7ac51c0cf3` | cleanup: Remove DataTable.tsx [QA-CLEAN-25] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/table/__tests__/DataTable.test.tsx` | `20a28cc2a5` | cleanup: Remove DataTable.test.tsx [QA-CLEAN-25] | **A** | morto provado no proprio commit |
| `src/components/teams/TeamCard.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/teams/TeamStatsCards.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/teams/__tests__/TeamCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/teams/__tests__/TeamStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/teams/__tests__/teams.test.tsx` | `1fb47c9b75` | cleanup: Remove orphan test [PHD-QA-V10-4] | **A** | morto provado no proprio commit |
| `src/components/teams/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/templates/TemplateFilters.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/templates/TemplateStatsCards.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/templates/TemplatesList.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/templates/__tests__/TemplateFilters.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/templates/__tests__/TemplatesList.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/templates/__tests__/templates.test.tsx` | `e1bbcad123` | cleanup: Remove orphan test [PHD-QA-V10-4] | **A** | morto provado no proprio commit |
| `src/components/templates/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/text/TextTruncate.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/text/__tests__/index.test.ts` | `003642f4d3` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/components/theme/ThemeToggle.tsx` | `ffaa13ca4b` | cleanup: Remove ThemeToggle.tsx [QA-CLEAN-27] | **D** | andaime de outro produto, remocao deliberada |
| `src/components/theme/__tests__/ThemeToggle.test.tsx` | `30802c08d6` | cleanup: Remove ThemeToggle.test.tsx [QA-CLEAN-27] | **A** | morto provado no proprio commit |
| `src/components/time/TimeAgo.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/time/__tests__/TimeAgo.test.tsx` | `cca31ae7dc` | [QA-CLEANUP] Remove test file: TimeAgo.test.tsx | **A** | morto provado no proprio commit |
| `src/components/toast/ToastContainer.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/toast/__tests__/ToastContainer.test.tsx` | `51c420a53e` | [QA-CLEANUP] Remove test file: ToastContainer.test.tsx | **A** | morto provado no proprio commit |
| `src/components/tooltip/SimpleTooltip.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/tooltip/__tests__/index.test.ts` | `ff9204529a` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/components/ui/ActionButtons.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/AlertDialog.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/AspectRatio.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/Avatar.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/Badge.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/Blockquote.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/BottomSheet.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Button.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/Card.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/Cards.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Checkbox.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/Chip.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Code.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/ui/ColorPicker.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Combobox.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/ConfirmButton.stories.tsx` | `1a24b70335` | [QA-CLEANUP] Remove test file: ConfirmButton.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/ConfirmButton.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/ContextMenu.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/DataGrid.tsx` | `48cae1f1ea` | cleanup: Remove duplicate component [PHD-QA-6] | **A** | morto provado no proprio commit |
| `src/components/ui/Dialog.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/Dropdown.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/DropdownMenu.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/EmptyState.stories.tsx` | `46a96d3b72` | [QA-CLEANUP] Remove test file: EmptyState.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/EnhancedSystemAlert.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/EnhancedTooltip.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/FileUpload.tsx` | `6359abc1e0` | cleanup: Remove duplicate component [PHD-QA-6] | **A** | morto provado no proprio commit |
| `src/components/ui/FilterBar.stories.tsx` | `2cda22cccd` | [QA-CLEANUP] Remove test file: FilterBar.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/FilterBar.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/FormItem.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/FormLabel.tsx` | `ffe5847dc6` | cleanup: Remove duplicate component [PHD-QA-6] | **A** | morto provado no proprio commit |
| `src/components/ui/FormMessage.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/GridList.stories.tsx` | `88b3371eb8` | [QA-CLEANUP] Remove test file: GridList.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/GridList.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Headers.tsx` | `faa466fcb7` | E127: busca, filtros e abas no endereco das telas de pessoas | **A** | morto provado no proprio commit |
| `src/components/ui/Heading.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/HoverCard.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/IconBadge.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/IconButton.stories.tsx` | `d823c6bce6` | [QA-CLEANUP] Remove test file: IconButton.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/IconButton.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/InfiniteScrollList.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/InfoCard.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Input.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/KanbanBoard.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/KeyboardShortcuts.tsx` | `496e848be7` | cleanup: Remove duplicate component [PHD-QA-6] | **A** | morto provado no proprio commit |
| `src/components/ui/Label.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/LoadingOverlay.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/ui/LoadingSpinner.stories.tsx` | `429f5b671f` | [QA-CLEANUP] Remove test: LoadingSpinner.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/MetricTrend.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/MicroInteractions.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Modal.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/NavigationMenu.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/Overlay.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/PageContainer.stories.tsx` | `eb699652b0` | [QA-CLEANUP] Remove test: PageContainer.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/PageContainer.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Pagination.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/PasswordStrengthMeter.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Portal.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/ProgressIndicator.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Radio.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/ScrollArea.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/SearchAutocomplete.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/SearchInput.stories.tsx` | `21b4ab546e` | [QA-CLEANUP] Remove test: SearchInput.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/SecurityScoreDashboard.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Select.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/SimpleDataTable.stories.tsx` | `786c7e61f1` | [QA-CLEANUP] Remove test: SimpleDataTable.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/SimpleDataTable.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/ui/Skeleton.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/Spinner.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/ui/StatCard.stories.tsx` | `9e22c7fa2c` | [QA-CLEANUP] Remove test: StatCard.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/StatCard.tsx` | `9d15755289` | chore(ui): um só cartão de indicador e telas de administra | **A** | morto provado no proprio commit |
| `src/components/ui/StatusBadge.stories.tsx` | `df20370bd4` | [QA-CLEANUP] Remove test: StatusBadge.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/Stepper.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/SwipeActions.tsx` | `eb76016c9a` | cleanup: Remove duplicate component [PHD-QA-6] | **A** | morto provado no proprio commit |
| `src/components/ui/Switch.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/Table.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/Tabs.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/Tag.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Text.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Textarea.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/TimePicker.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/Toast.tsx` | `d35a6cee5d` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/TreeView.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/TwoFactorWizard.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/UserDisplay.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/VirtualizedList.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/VoiceInput.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/ActionButtons.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/AlertDialog.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/AspectRatio.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Avatar.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Badge.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Blockquote.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/BottomSheet.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Button.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Card.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Cards.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Checkbox.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Chip.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Code.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/ColorPicker.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Combobox.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/ConfirmButton.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/ContextMenu.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/DataGrid.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/DatePicker.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Dialog.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Dropdown.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/DropdownMenu.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/EmptyState.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/EnhancedSystemAlert.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/EnhancedTooltip.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/ErrorFallback.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Feedback.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/FileUpload.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/FilterBar.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/FormItem.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/FormLabel.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/FormMessage.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/GridList.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Headers.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Heading.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/HoverCard.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/IconButton.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/ImageGallery.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/InfiniteScrollList.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/InfoCard.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Input.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/KanbanBoard.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/KeyboardShortcuts.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Lightbox.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/LoadingOverlay.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/LoadingSpinner.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/LoadingStates.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/MicroInteractions.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Modal.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/NavigationMenu.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Overlay.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/PageContainer.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Pagination.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/PasswordStrengthMeter.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Portal.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/ProgressIndicator.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/PullToRefresh.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Radio.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/RichTextEditor.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/ScrollArea.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/SearchAutocomplete.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/SearchInput.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/SecurityScoreDashboard.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Select.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/SimpleDataTable.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Skeleton.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Spinner.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/StatCard.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/StatusBadge.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Stepper.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/SwipeActions.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Switch.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Table.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Tabs.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Tag.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Text.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/TimePicker.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/Toast.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/TreeView.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/TrendIndicators.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/TwoFactorWizard.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/UserDisplay.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/VirtualizedList.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/VoiceInput.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/a11y-button.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/a11y-input.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/accordion.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/alert-dialog.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/alert.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/aspect-ratio.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/avatar.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/badge.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/breadcrumb.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/button.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/calendar.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/card.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/carousel.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/chart.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/checkbox.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/collapsible.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/command.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/context-menu.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/data-display.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/data-table.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/date-picker.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/dialog.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/drawer.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/dropdown-menu.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/error-boundary.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/form.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/hover-card.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/input-otp.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/input.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/label.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/loading.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/menubar.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/navigation-menu.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/pagination.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/popover.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/progress.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/radio-group.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/resizable.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/responsive.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/scroll-area.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/select.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/separator.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/sheet.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/sidebar.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/skeleton.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/slider.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/sonner.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/switch.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/table.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/tabs.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/textarea.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/theme-provider.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/theme-toggle.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/toast.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/toaster.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/toggle-group.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/toggle.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/tooltip.test.tsx` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/__tests__/use-toast.test.ts` | `11b9685861` | cleanup: Remove duplicate use-toast.test.ts [QA-CLEAN-13] | **A** | morto provado no proprio commit |
| `src/components/ui/a11y-button.stories.tsx` | `b90ea90d34` | [QA-CLEANUP] Remove test: a11y-button.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/a11y-button.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/a11y-index.ts` | `70d66980de` | cleanup: Remove redundant a11y-index.ts [QA-V6-1] | **A** | morto provado no proprio commit |
| `src/components/ui/a11y-input.stories.tsx` | `2ca81d75bb` | [QA-CLEANUP] Remove test: a11y-input.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/a11y-input.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/accordion.stories.tsx` | `dee3c0c927` | [QA-CLEANUP] Remove test: accordion.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/accordion.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/alert-dialog.stories.tsx` | `0c02ef2f42` | [QA-CLEANUP] Remove test: alert-dialog.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/alert.stories.tsx` | `e2b5f61626` | [QA-CLEANUP] Remove test: alert.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/aspect-ratio.stories.tsx` | `f2b40c4626` | [QA-CLEANUP] Remove test: aspect-ratio.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/aspect-ratio.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/avatar.stories.tsx` | `34ffda58ca` | [QA-CLEANUP] Remove test: avatar.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/badge.stories.tsx` | `5458d5f1f6` | [QA-CLEANUP] Remove test: badge.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/breadcrumb.stories.tsx` | `6d193cc4da` | [QA-CLEANUP] Remove test: breadcrumb.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/button.stories.tsx` | `124bd02bd1` | [QA-CLEANUP] Remove test: button.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/calendar.stories.tsx` | `c5400bed5d` | [QA-CLEANUP] Remove test: calendar.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/card.stories.tsx` | `b5e6814d9e` | [QA-CLEANUP] Remove test: card.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/carousel.stories.tsx` | `7bd7156a19` | [QA-CLEANUP] Remove test: carousel.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/carousel.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/chart.stories.tsx` | `d77a831ad6` | [QA-CLEANUP] Remove test: chart.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/checkbox.stories.tsx` | `4a628a9969` | [QA-CLEANUP] Remove test: checkbox.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/collapsible.stories.tsx` | `332ef6f64d` | [QA-CLEANUP] Remove test: collapsible.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/command.stories.tsx` | `db35a17b61` | [QA-CLEANUP] Remove test: command.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/context-menu.stories.tsx` | `6416234f1d` | [QA-CLEANUP] Remove test: context-menu.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/context-menu.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/data-display.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/dialog.stories.tsx` | `1699757a7b` | [QA-CLEANUP] Remove test: dialog.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/drawer.stories.tsx` | `054a36fd23` | [QA-CLEANUP] Remove test: drawer.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/drawer.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/dropdown-menu.stories.tsx` | `e60e9ae8b2` | [QA-CLEANUP] Remove test: dropdown-menu.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/empty-state.tsx` | `97fa7534f5` | Added EmptyState component | **A** | morto provado no proprio commit |
| `src/components/ui/form.stories.tsx` | `671dbf8c38` | [QA-CLEANUP] Remove test: form.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/hover-card.stories.tsx` | `372e9cca1d` | [QA-CLEANUP] Remove test: hover-card.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/hover-card.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/input-otp.stories.tsx` | `98528c4328` | [QA-CLEANUP] Remove test: input-otp.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/input.stories.tsx` | `c4c48219cc` | [QA-CLEANUP] Remove test: input.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/label.stories.tsx` | `249a108e5f` | [QA-CLEANUP] Remove test: label.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/loading.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/menubar.stories.tsx` | `c1486539a5` | [QA-CLEANUP] Remove test: menubar.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/menubar.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/micro/AnimatedButton.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/ui/micro/AnimatedEffects.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/ui/micro/Ripple.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/ui/micro/VisualEffects.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/ui/navigation-menu.stories.tsx` | `717d7a3f9e` | [QA-CLEANUP] Remove test: navigation-menu.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/navigation-menu.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/pagination.stories.tsx` | `73a3197b4c` | [QA-CLEANUP] Remove test: pagination.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/popover.stories.tsx` | `e4a477710e` | [QA-CLEANUP] Remove test: popover.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/progress.stories.tsx` | `625ca3d8d9` | [QA-CLEANUP] Remove test: progress.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/progress/CircularProgress.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/ui/progress/LinearProgress.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/ui/progress/RadialProgress.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/ui/progress/SegmentedProgress.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/ui/progress/StepProgress.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/components/ui/radio-group.stories.tsx` | `7a4749dc44` | [QA-CLEANUP] Remove test: radio-group.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/radio-group.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/resizable.stories.tsx` | `2650086052` | [QA-CLEANUP] Remove test: resizable.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/resizable.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/responsive.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/scroll-area.stories.tsx` | `ff0f0f0a58` | [QA-CLEANUP] Remove test: scroll-area.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/select.stories.tsx` | `cf41dfb808` | [QA-CLEANUP] Remove test: select.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/separator.stories.tsx` | `3cfe5d184e` | [QA-CLEANUP] Remove test: separator.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/sheet.stories.tsx` | `8835662140` | [QA-CLEANUP] Remove test: sheet.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/sidebar.stories.tsx` | `89e0335d94` | [QA-CLEANUP] Remove test: sidebar.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/sidebar.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/skeleton.stories.tsx` | `1d19c6af83` | [QA-CLEANUP] Remove test: skeleton.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/slider.stories.tsx` | `0952d2e401` | [QA-CLEANUP] Remove test: slider.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/sonner.stories.tsx` | `03bc1e6d5b` | [QA-CLEANUP] Remove test: sonner.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/switch.stories.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/components/ui/table.stories.tsx` | `39fe8485a5` | [QA-CLEANUP] Remove test: table.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/tabs.stories.tsx` | `7361b3be75` | [QA-CLEANUP] Remove test: tabs.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/textarea.stories.tsx` | `5db3648ae6` | [QA-CLEANUP] Remove test: textarea.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/toast.stories.tsx` | `eb5f747741` | [QA-CLEANUP] Remove test: toast.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/toast.tsx` | `dd53c8208d` | fix(ui): E058 um unico sistema de avisos, todos pelo sonner  | **A** | morto provado no proprio commit |
| `src/components/ui/toaster.tsx` | `dd53c8208d` | fix(ui): E058 um unico sistema de avisos, todos pelo sonner  | **A** | morto provado no proprio commit |
| `src/components/ui/toggle-group.stories.tsx` | `6d8bdecff1` | [QA-CLEANUP] Remove test: toggle-group.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/toggle-group.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **A** | morto provado no proprio commit |
| `src/components/ui/toggle.stories.tsx` | `60fe951089` | [QA-CLEANUP] Remove test: toggle.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/tooltip.stories.tsx` | `4d3d922124` | [QA-CLEANUP] Remove test: tooltip.stories.tsx | **A** | morto provado no proprio commit |
| `src/components/ui/use-toast.stories.tsx` | `f645a26408` | cleanup: Remove orphan story use-toast.stories.tsx [PHD-QA-1 | **A** | morto provado no proprio commit |
| `src/components/ui/use-toast.ts` | `959e59ed8f` | cleanup: Remove duplicate use-toast.ts [QA-CLEAN-13] | **A** | morto provado no proprio commit |
| `src/components/upload/FileUpload.tsx` | `fa2e64cb84` | Massive cleanup and dedupe | **D** | andaime de outro produto, remocao deliberada |
| `src/components/upload/__tests__/index.test.ts` | `d35faa0c5e` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/components/user/UserAvatar.tsx` | `4efdadb5db` | chore(components): remove 86 componentes e 2 barrels sem con | **D** | andaime de outro produto, remocao deliberada |
| `src/components/user/UserMenu.tsx` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/components/user/__tests__/UserAvatar.test.tsx` | `30d78e03f0` | cleanup: Remove UserAvatar.test.tsx [QA-CLEAN-27] | **A** | morto provado no proprio commit |
| `src/components/users/UserCard.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/users/UserStats.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/users/__tests__/UserCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/users/__tests__/UserStats.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/users/__tests__/users.test.tsx` | `a90a110dcb` | cleanup: Remove orphan test [PHD-QA-V10-4] | **A** | morto provado no proprio commit |
| `src/components/users/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/violations/ViolationCard.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/violations/ViolationStatsCards.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/violations/__tests__/ViolationCard.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/violations/__tests__/ViolationStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/violations/__tests__/violations.test.tsx` | `9857b64739` | cleanup: Remove orphan test [PHD-QA-V10-4] | **A** | morto provado no proprio commit |
| `src/components/violations/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/webhooks/WebhookFormDialog.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/webhooks/WebhooksList.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/webhooks/__tests__/WebhookFormDialog.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/webhooks/__tests__/WebhooksList.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/webhooks/__tests__/webhooks.test.tsx` | `1135729411` | cleanup: Remove orphan test [PHD-QA-V10-4] | **A** | morto provado no proprio commit |
| `src/components/webhooks/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/whatsapp/WhatsAppConfigForm.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/whatsapp/WhatsAppStatsCards.tsx` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/components/whatsapp/__tests__/WhatsAppConfigForm.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/whatsapp/__tests__/WhatsAppStatsCards.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/components/whatsapp/__tests__/whatsapp.test.tsx` | `625ca0211b` | cleanup: Remove orphan test [PHD-QA-V10-4] | **A** | morto provado no proprio commit |
| `src/components/whatsapp/index.ts` | `41640d94c9` | Repository cleanup and hardening | **D** | andaime de outro produto, remocao deliberada |
| `src/composables/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/composables/useApi.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/composables/useExport.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/composables/useFormValidation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/composables/useInfiniteQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/composables/useOptimisticUpdate.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/composables/useRealtime.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/composables/useTable.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/compression/brotliCompression.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/compression/compressionService.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/compression/gzipCompression.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/compression/imageCompression.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/compression/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/config/__tests__/app.test.ts` | `80fe7c6ab7` | [QA-CLEANUP] Remove test: app.test.ts | **A** | morto provado no proprio commit |
| `src/config/__tests__/database.test.ts` | `615277ca24` | [QA-CLEANUP] Remove test: database.test.ts | **A** | morto provado no proprio commit |
| `src/config/__tests__/index.test.ts` | `a1861bcf63` | [QA-CLEANUP] Remove test: index.test.ts | **A** | morto provado no proprio commit |
| `src/config/analytics.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/config/api.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/config/app.ts` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/config/auth.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/config/database.ts` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/config/env.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/config/features.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/config/index.ts` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/config/sentry.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/configMapsSecrets/configMap.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/configMapsSecrets/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/configMapsSecrets/projector.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/configMapsSecrets/secret.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/configServer/client.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/configServer/configClient.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/configServer/configServer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/configServer/encryption.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/configServer/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/configServer/server.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/configServer/sources.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/configServer/versioning.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/configServer/watcher.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/conflicts/conflictDetector.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/conflicts/conflictHistory.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/conflicts/conflictUI.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/conflicts/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/conflicts/mergeStrategy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/connectionPool/connection.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/connectionPool/healthCheck.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/connectionPool/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/connectionPool/monitor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/connectionPool/pool.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/consent/consentAudit.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/consent/consentManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/consent/consentStorage.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/consent/consentUI.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/consent/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/__tests__/api.test.ts` | `7e230b3b5d` | [QA-CLEANUP] Remove test: api.test.ts | **A** | morto provado no proprio commit |
| `src/constants/__tests__/constants.test.ts` | `b89b8d5fc0` | cleanup: Remove orphan test [PHD-QA-FINAL] | **A** | morto provado no proprio commit |
| `src/constants/__tests__/index.test.ts` | `d8a4a01256` | [QA-CLEANUP] Remove test: index.test.ts | **A** | morto provado no proprio commit |
| `src/constants/__tests__/priorities.test.ts` | `9cc076aa14` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/constants/__tests__/roles.test.ts` | `9004640467` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/constants/__tests__/routes.test.ts` | `4968c0f1f9` | [QA-CLEANUP] Remove test: routes.test.ts | **A** | morto provado no proprio commit |
| `src/constants/__tests__/status.test.ts` | `8859254dcb` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/constants/api.ts` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/breakpoints.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/colors.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/errors.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/features.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/limits.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/permissions.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/plans.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/priorities.ts` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/regex.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/roles.ts` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/routes.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/constants/status.ts` | `6a277b54ca` | chore(components): remove 39 componentes de UI sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/containerOrchestration/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/containerOrchestration/scaling.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/containerOrchestration/scheduler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/containerOrchestration/service.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/AuthContext.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/AuthProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/ErrorContext.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/LoadingContext.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/ModalContext.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/ModalProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/NotificationContext.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/NotificationProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/SettingsContext.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/SettingsProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/SidebarContext.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/SidebarProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/ThemeContext.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/ToastContext.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/ToastProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/UserContext.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/UserProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/__tests__/AuthContext.test.tsx` | `894f9d53a4` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/contexts/__tests__/AuthProvider.test.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/__tests__/ErrorContext.test.tsx` | `896ed71467` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/contexts/__tests__/LoadingContext.test.tsx` | `d1507302e5` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/contexts/__tests__/ModalContext.test.tsx` | `8bdb8c24b9` | cleanup: Remove stub test [PHD-QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/contexts/__tests__/ModalProvider.test.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/__tests__/NotificationContext.test.tsx` | `a69adb073a` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/contexts/__tests__/NotificationProvider.test.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/__tests__/SettingsContext.test.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/__tests__/SettingsProvider.test.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/__tests__/SidebarContext.test.tsx` | `eceba34535` | [QA-CLEANUP] Remove test: SidebarContext.test.tsx | **A** | morto provado no proprio commit |
| `src/contexts/__tests__/SidebarProvider.test.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/__tests__/ThemeContext.test.tsx` | `127e1661a6` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/contexts/__tests__/ToastContext.test.tsx` | `5d9e9ef43c` | [QA-CLEANUP] Remove test: ToastContext.test.tsx | **A** | morto provado no proprio commit |
| `src/contexts/__tests__/ToastProvider.test.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/__tests__/UserContext.test.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/__tests__/UserProvider.test.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/contexts/__tests__/index.test.ts` | `ca359096e2` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/contexts/index.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/controllers/activityController.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/controllers/baseController.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/controllers/employeeController.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/controllers/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/controllers/reportController.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/controllers/screenshotController.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/controllers/teamController.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/controllers/userController.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/converters/currencyConverter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/converters/dateConverter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/converters/fileConverter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/converters/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/converters/timeConverter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/converters/unitConverter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/array.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/assert.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/batch.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/bit.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/bloom-filter.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/cache.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/circuit-breaker.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/color.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/config.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/constants.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/container.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/context.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/counter.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/crypto.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/curry.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/date.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/debounce.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/decorators.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/deque.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/diff.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/disjoint-set.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/disposable.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/emitter.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/encoding.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/env.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/errors.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/events.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/file.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/format.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/geo.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/graceful-shutdown.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/graph.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/health-check.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/heap.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/http.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/id.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/interval.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/json.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/logger.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/lru-cache.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/map.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/matrix.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/memoize.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/merge.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/metrics.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/money.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/mutex.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/number.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/object.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/option.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/pipeline.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/pool.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/promise.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/queue.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/random.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/rate-limiter.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/regex.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/result.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/retry.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/ring-buffer.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/scheduler.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/search.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/semaphore.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/set.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/sort.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/stack.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/state-machine.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/string.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/timeout.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/timer.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/tree.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/trie.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/typed-map.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/utils.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/core/validation.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cqrs/GetDashboardQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cqrs/GetReportQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cqrs/GetUserQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cqrs/ListEmployeesQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cqrs/QueryBus.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cqrs/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cqrsAdvanced/aggregateRoot.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cqrsAdvanced/commandBus.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cqrsAdvanced/eventStore.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cqrsAdvanced/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/cqrsAdvanced/queryBus.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/csrfAdvanced/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/csrfAdvanced/middleware.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/csrfAdvanced/protection.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/csrfAdvanced/tokenManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/csrfAdvanced/tokenStore.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/csrfAdvanced/validator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/currency/currencyConverter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/currency/currencyFormatter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/currency/currencyRates.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/currency/currencyService.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/currency/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/customResources/controller.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/customResources/definition.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/customResources/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/customResources/validation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/daemonSets/controller.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/daemonSets/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/daemonSets/nodeSelector.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/daemonSets/rollout.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dashboard/builder.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dashboard/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dashboard/renderer.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dashboard/widgets.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dashboards/chartConfig.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dashboards/dashboardBuilder.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dashboards/dashboardLayout.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dashboards/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dashboards/widgetManager.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/data/employeeDetailData.ts` | `0c87775be1` | chore(data): remove 3 arquivos de mock e tipos sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/data/mockData.ts` | `0c87775be1` | chore(data): remove 3 arquivos de mock e tipos sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/data/reportData.ts` | `0c87775be1` | chore(data): remove 3 arquivos de mock e tipos sem nenhum co | **D** | andaime de outro produto, remocao deliberada |
| `src/data/settingsData.ts` | `0c24fed3c2` | 🗑️ chore: Remove unused mock file settingsData.ts | **D** | andaime de outro produto, remocao deliberada |
| `src/dataClassification/classificationReport.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataClassification/classifier.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataClassification/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataClassification/labelManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataClassification/sensitivityLevels.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataQuality/anomalyDetector.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataQuality/dataValidator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataQuality/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataQuality/qualityChecker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataQuality/qualityReport.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataRetention/autoDelete.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataRetention/dataLifecycle.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataRetention/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataRetention/retentionPolicy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dataRetention/retentionReport.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dateFormats/dateFormatter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dateFormats/dateParser.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dateFormats/dateService.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dateFormats/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dateFormats/relativeTime.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/deadLetter/analyzer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/deadLetter/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/deadLetter/monitor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/deadLetter/processor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/deadLetter/queue.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/decorators/cache.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/decorators/debounce.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/decorators/index.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/decorators/log.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/decorators/memoize.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/decorators/retry.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/decorators/throttle.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/design-system/ThemeProvider.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/design-system/animations.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/design-system/breakpoints.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/design-system/colors.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/design-system/index.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/design-system/shadows.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/design-system/spacing.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/design-system/tokens.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/design-system/typography.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/design-system/useTheme.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/diagnostics/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/diagnostics/memoryDiagnostics.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/diagnostics/networkDiagnostics.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/diagnostics/performanceDiagnostics.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/diagnostics/systemDiagnostics.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/directives/clickOutside.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/directives/focus.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/directives/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/directives/lazyLoad.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/directives/permission.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/directives/tooltip.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/disasterRecovery/drPlan.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/disasterRecovery/drTest.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/disasterRecovery/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/disasterRecovery/rpoManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/disasterRecovery/rtoCalculator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/distributedTracing/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/distributedTracing/propagation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/distributedTracing/span.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/distributedTracing/tracer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dlp/actions.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dlp/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dlp/policies.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dlp/scanner.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/docker/compose.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/docker/containerManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/docker/dockerConfig.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/docker/dockerfile.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/docker/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/domainEvents/dispatcher.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/domainEvents/eventBus.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/domainEvents/eventHandler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/domainEvents/eventSubscription.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/domainEvents/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/domains/activity/ActivityDomain.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/domains/employee/EmployeeDomain.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/domains/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/domains/report/ReportDomain.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/domains/team/TeamDomain.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/domains/user/UserDomain.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/domains/violation/ViolationDomain.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dtos/ActivityDTO.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dtos/EmployeeDTO.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dtos/PaginationDTO.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dtos/ReportDTO.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dtos/ScreenshotDTO.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dtos/TeamDTO.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dtos/UserDTO.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dtos/ViolationDTO.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/dtos/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/e2e/e2eConfig.ts` | `cec3fa910c` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/e2e/e2eHelpers.ts` | `cec3fa910c` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/e2e/e2eReporter.ts` | `cec3fa910c` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/e2e/e2eRunner.ts` | `cec3fa910c` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/e2e/index.ts` | `cec3fa910c` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/edgeComputing/deployment.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/edgeComputing/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/edgeComputing/routing.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/edgeComputing/runtime.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/email/emailQueue.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/email/emailSender.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/email/emailTemplate.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/email/emailTracker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/email/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/encryption/aesEncryption.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/encryption/encryptionService.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/encryption/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/encryption/keyManager.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/encryption/rsaEncryption.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/encryptionAtRest/encryptor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/encryptionAtRest/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/encryptionAtRest/keyStore.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/encryptionAtRest/provider.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/entities/Activity.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/entities/BaseEntity.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/entities/Employee.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/entities/Report.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/entities/Screenshot.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/entities/Team.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/entities/User.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/entities/Violation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/entities/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/enums/ActivityType.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/enums/DeviceType.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/enums/NotificationType.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/enums/ReportType.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/enums/UserRole.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/enums/UserStatus.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/enums/ViolationSeverity.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/enums/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/errors/ApiError.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/errors/AppError.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/errors/AuthError.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/errors/NetworkError.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/errors/NotFoundError.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/errors/PermissionError.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/errors/ValidationError.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/errors/__tests__/AppError.test.ts` | `2f0c606020` | [QA-CLEANUP] Remove test: AppError.test.ts | **A** | morto provado no proprio commit |
| `src/errors/__tests__/errorHandler.test.ts` | `ee756d094b` | [QA-CLEANUP] Remove test: errorHandler.test.ts | **A** | morto provado no proprio commit |
| `src/errors/errorHandler.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/errors/errorMessages.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/errors/index.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/etl/extractor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/etl/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/etl/loader.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/etl/pipeline.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/etl/transformer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventBus/eventBus.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventBus/eventEmitter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventBus/eventHandler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventBus/eventTypes.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventBus/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventSourcing/aggregate.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventSourcing/eventStore.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventSourcing/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventSourcing/projection.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventSourcing/snapshot.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventSourcing/snapshotStore.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventSourcingAdvanced/eventStore.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventSourcingAdvanced/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventSourcingAdvanced/projection.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventSourcingAdvanced/snapshot.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventStoreAdvanced/checkpoint.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventStoreAdvanced/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventStoreAdvanced/store.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventStoreAdvanced/subscription.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventStoreDb/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventStoreDb/store.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventStoreDb/stream.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/eventStoreDb/subscription.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/events/eventBus.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/events/eventTypes.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/events/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/events/useEventEmitter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/events/useEventListener.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/exceptions/AuthException.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/exceptions/BaseException.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/exceptions/ConflictException.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/exceptions/ForbiddenException.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/exceptions/NotFoundException.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/exceptions/ValidationException.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/exceptions/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/experiments/abTest.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/experiments/experimentAnalytics.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/experiments/experimentManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/experiments/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/experiments/variantSelector.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/factories/activityFactory.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/factories/employeeFactory.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/factories/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/factories/screenshotFactory.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/factories/teamFactory.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/factories/userFactory.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/factories/violationFactory.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/failover/failoverLog.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/failover/failoverManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/failover/failoverStrategy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/failover/healthProbe.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/failover/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/featureFlags/featureFlagService.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/featureFlags/flagEvaluator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/featureFlags/flagProvider.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/featureFlags/flagStorage.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/featureFlags/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/featureStore/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/featureStore/registry.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/featureStore/serving.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/featureStore/store.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/__tests__/index.test.ts` | `ed5623abc6` | [QA-CLEANUP] Remove test: index.test.ts | **A** | morto provado no proprio commit |
| `src/features/auth/LoginForm.tsx` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/auth/RegisterForm.tsx` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/auth/__tests__/LoginForm.test.tsx` | `1374094c1d` | [QA-CLEANUP] Remove test: LoginForm.test.tsx | **A** | morto provado no proprio commit |
| `src/features/auth/__tests__/RegisterForm.test.tsx` | `b86a7f0f53` | [QA-CLEANUP] Remove test: RegisterForm.test.tsx | **A** | morto provado no proprio commit |
| `src/features/auth/__tests__/index.test.ts` | `15cef39a2f` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/features/auth/index.ts` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/dashboard/DashboardStats.tsx` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/dashboard/RecentActivity.tsx` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/dashboard/__tests__/DashboardStats.test.tsx` | `94cf60e319` | cleanup: Remove duplicate [PHD-QA-5] | **A** | morto provado no proprio commit |
| `src/features/dashboard/__tests__/RecentActivity.test.tsx` | `302e434818` | [QA-CLEANUP] Remove test: RecentActivity.test.tsx | **A** | morto provado no proprio commit |
| `src/features/dashboard/__tests__/index.test.ts` | `2321d9680f` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/features/dashboard/index.ts` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/employees/EmployeeForm.tsx` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/employees/EmployeeList.tsx` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/employees/__tests__/EmployeeForm.test.tsx` | `1e5cb6c591` | [QA-CLEANUP] Remove test: EmployeeForm.test.tsx | **A** | morto provado no proprio commit |
| `src/features/employees/__tests__/EmployeeList.test.tsx` | `eeb286b754` | [QA-CLEANUP] Remove test: EmployeeList.test.tsx | **A** | morto provado no proprio commit |
| `src/features/employees/__tests__/index.test.ts` | `6e71080043` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/features/employees/index.ts` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/index.ts` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/reports/ReportList.tsx` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/reports/__tests__/ReportList.test.tsx` | `6f5163c7d6` | [QA-CLEANUP] Remove test: ReportList.test.tsx | **A** | morto provado no proprio commit |
| `src/features/reports/__tests__/index.test.ts` | `bb3227aec7` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/features/reports/index.ts` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/settings/ProfileSettings.tsx` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/settings/SecuritySettings.tsx` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/features/settings/__tests__/ProfileSettings.test.tsx` | `fddb828e71` | [QA-CLEANUP] Remove test: ProfileSettings.test.tsx | **A** | morto provado no proprio commit |
| `src/features/settings/__tests__/SecuritySettings.test.tsx` | `dba20fc016` | [QA-CLEANUP] Remove test: SecuritySettings.test.tsx | **A** | morto provado no proprio commit |
| `src/features/settings/__tests__/index.test.ts` | `222a406310` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/features/settings/index.ts` | `252c67b3d2` | Audited and prepared fixes | **D** | andaime de outro produto, remocao deliberada |
| `src/filters/capitalize.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/filters/currency.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/filters/date.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/filters/highlight.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/filters/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/filters/pluralize.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/filters/truncate.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/firewall/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/firewall/ipBlocker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/firewall/rateLimit.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/firewall/requestFilter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/firewall/wafRules.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/fixtures/activities.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/fixtures/employees.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/fixtures/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/fixtures/reports.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/fixtures/screenshots.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/fixtures/teams.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/fixtures/users.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/fixtures/violations.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/formatters/currency.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/formatters/date.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/formatters/duration.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/formatters/fileSize.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/formatters/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/formatters/number.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/formatters/percentage.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/formatters/phone.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gateways/apiGateway.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gateways/graphqlGateway.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gateways/httpGateway.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gateways/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gateways/sseGateway.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gateways/wsGateway.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gdpr/dataErasure.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gdpr/dataExport.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gdpr/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gitops/drift.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gitops/driftDetector.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gitops/gitSync.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gitops/gitopsReport.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gitops/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gitops/reconciler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/gitops/sync.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/governance/complianceChecker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/governance/governanceReport.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/governance/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/governance/policyEnforcer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/governance/policyEngine.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/guards/AdminGuard.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/guards/AuthGuard.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/guards/FeatureFlagGuard.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/guards/GuestGuard.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/guards/MaintenanceGuard.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/guards/OnboardingGuard.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/guards/OwnerGuard.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/guards/PermissionGuard.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/guards/RoleGuard.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/guards/SubscriptionGuard.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/guards/VerifiedGuard.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/guards/__tests__/guards.test.tsx` | `9df5c09962` | cleanup: Remove orphan test [PHD-QA-FINAL] | **A** | morto provado no proprio commit |
| `src/guards/index.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/handlers/errorHandler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/handlers/eventHandler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/handlers/fileHandler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/handlers/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/handlers/uploadHandler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/handlers/webhookHandler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hashing/bcryptHash.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hashing/hashService.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hashing/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hashing/md5Hash.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hashing/sha256Hash.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/healthChecks/HealthRunner.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/healthChecks/apiHealth.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/healthChecks/cacheHealth.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/healthChecks/databaseHealth.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/healthChecks/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/healthChecks/storageHealth.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/healthChecksAdvanced/aggregator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/healthChecksAdvanced/checker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/healthChecksAdvanced/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/healthChecksAdvanced/reporter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/heatmaps/clickMap.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/heatmaps/heatmapRenderer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/heatmaps/hoverMap.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/heatmaps/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/heatmaps/scrollMap.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/helpers/__tests__/array.test.ts` | `b7408d1b9b` | cleanup: Remove duplicate helper array.test.ts [QA-CLEAN-6] | **A** | morto provado no proprio commit |
| `src/helpers/__tests__/date.test.ts` | `978c5ec07d` | cleanup: Remove duplicate helper date.test.ts [QA-CLEAN-6] | **A** | morto provado no proprio commit |
| `src/helpers/__tests__/index.test.ts` | `c4da653efc` | cleanup: Remove duplicate helper index.test.ts [QA-CLEAN-10] | **A** | morto provado no proprio commit |
| `src/helpers/__tests__/number.test.ts` | `2fab5fe743` | cleanup: Remove duplicate helper number.test.ts [QA-CLEAN-6] | **A** | morto provado no proprio commit |
| `src/helpers/__tests__/string.test.ts` | `f9f080235d` | cleanup: Remove duplicate helper string.test.ts [QA-CLEAN-6] | **A** | morto provado no proprio commit |
| `src/helpers/__tests__/validation.test.ts` | `0448114ece` | cleanup: Remove duplicate helper validation.test.ts [QA-CLEA | **A** | morto provado no proprio commit |
| `src/helpers/array.ts` | `72f732672f` | cleanup: Remove duplicate helper array.ts [QA-CLEAN-6] | **D** | andaime de outro produto, remocao deliberada |
| `src/helpers/color.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/helpers/crypto.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/helpers/date.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/helpers/dom.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/helpers/file.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/helpers/index.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/helpers/number.ts` | `b778a6220e` | cleanup: Remove duplicate helper number.ts [QA-CLEAN-6] | **D** | andaime de outro produto, remocao deliberada |
| `src/helpers/object.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/helpers/string.ts` | `0bba684e89` | cleanup: Remove duplicate helper string.ts [QA-CLEAN-6] | **D** | andaime de outro produto, remocao deliberada |
| `src/helpers/url.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/helpers/validation.ts` | `29bb7c41ae` | cleanup: Remove duplicate helper validation.ts [QA-CLEAN-10] | **D** | andaime de outro produto, remocao deliberada |
| `src/highAvailability/haCluster.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/highAvailability/haMonitor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/highAvailability/heartbeat.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/highAvailability/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/highAvailability/quorum.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hocs/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hocs/withAnalytics.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hocs/withAuth.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hocs/withErrorBoundary.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hocs/withLoading.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hocs/withPermission.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hocs/withRole.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hocs/withSuspense.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hocs/withTheme.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/honeypot/fakeEndpoint.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/honeypot/honeyLog.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/honeypot/honeyToken.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/honeypot/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/honeypot/trapDetector.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/__tests__/use-mobile.test.ts` | `04919cb928` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/use-mobile.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/use-mobilex.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/use-mobilex.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/use-toast.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/use-toast.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useA11y.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAIAnalysisPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAIAnalysisPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAIInsights.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAPIKeys.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAccessControl.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAccordion.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useActiveEmployees.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useActiveEmployees.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useActivities.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useActivityHistory.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useActivityHistory.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useActivitySummary.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAdvancedFilters.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAgentKeysPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAgentKeysPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAggregate.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAlert.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAlertSettings.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAlertSettings.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAlerts.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAnalytics.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAnimation.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAnnounce.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAnomalyDetection.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useApiKeys.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAppConfig.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAsync.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAttachments.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAudio.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAuditLog.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAuditLog.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAuditLogs.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAuditLogs.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAuth.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAuth.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAuthPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAuthPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAuthx.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useAutoSaveDraft.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBackgroundSync.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBackup.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBattery.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBeforeUnload.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBehaviorPatterns.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBilling.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBlockNavigation.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBlockedIPs.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBlockedIPs.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBoolean.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBreadcrumbs.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBreakpoint.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBroadcastChannel.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBulkActions.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBulkActions.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBuscaFulltext.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useBuscaFulltext.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCache.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCalendar.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCamera.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCarousel.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCategories.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useChart.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useChartAnnotations.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useChartExport.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useChartZoom.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useClickAway.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useClickOutside.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useClipboard.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useClock.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useClone.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCohortAnalysis.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCollapse.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useColorBlindMode.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useColorBlindModex.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useColorScheme.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useComments.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCompare.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCompliance.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useConfirm.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useConnectionQuality.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useConsent.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useConst.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useConstant.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useContextAwareDefaults.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useContextMenu.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCookie.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCopyToClipboard.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCountdown.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCounter.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useCurrencyFormat.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDarkMode.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDashboard.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDashboardLayout.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDashboardLayout.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDashboardPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDashboardPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDataExportPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDataExportPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDataGrid.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDataRetention.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDateFormat.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDebounce.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDebounce.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDebounceCallback.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDebugValue.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDeepCompareEffect.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDeepMerge.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDeferredValue.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDenormalize.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDeviceDetection.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDeviceMotion.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDeviceOrientation.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDeviceStats.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDeviceStats.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDeviceTrust.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDevicesPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDevicesPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDialog.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDiff.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDisclosure.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDocumentTitle.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDoubleClick.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDownload.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDrag.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDragAndDrop.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDrawer.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDrop.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDropdown.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDropzone.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDuplicate.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useDuplicate.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useEffectOnce.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useElementSize.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useEmailNotification.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useEmployeeDetail.test.ts` | `18f962e02a` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useEmployeeDetailPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useEmployeeDetailPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useEmployees.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useEmployees.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useEmployeesPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useEmployeesPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useErrorBoundary.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useErrorState.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useEvent.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useEventListener.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useEventSource.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useExport.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useExport.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFeatureFlags.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFetch.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useField.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFieldArray.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFileDrop.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFileReader.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFileUpload.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFilter.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFirstMountState.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFirstRender.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFocus.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFocusReturn.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFocusTrap.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFocusTrap.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFocusVisible.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFocusWithin.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useForceUpdate.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useForm.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFormContext.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFormState.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFormValidation.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFullscreen.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useFunnelAnalysis.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGamification.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGamification.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGamificationPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGamificationPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGeoBlocking.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGeofences.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGeofences.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGeofencing.test.ts` | `18f962e02a` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGeofencingPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGeofencingPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGeolocation.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGeolocationWatch.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGesture.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGetSet.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGetSetState.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGranularPermissions.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useGroupBy.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useHapticFeedback.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useHash.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useHeatmap.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useHierarchy.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useHighContrast.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useHistory.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useHotkeys.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useHover.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useI18n.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useIPWhitelist.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useIdle.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useIdleDetection.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useImage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useImagePreload.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useImageUpload.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useImmer.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useImport.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useInView.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useIndexedDB.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useInfiniteQuery.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useInfiniteScroll.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useInfiniteScroll.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useInput.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useInstallPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useInstallPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useIntegrations.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useInternetAccess.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useInternetAccess.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useInternetAccessPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useInternetAccessPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useIntersection.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useIntersectionObserver.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useInterval.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useIsFirstRender.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useIsMounted.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useIsomorphicLayoutEffect.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useKeyDown.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useKeyPress.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useKeyboardNavigation.test.ts` | `18f962e02a` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useKeyboardShortcut.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useKeyboardShortcuts.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useLatest.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useLazyImage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useLazyRef.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useLifecycle.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useList.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useLoadingState.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useLocalStorage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useLocalStorage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useLocale.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useLockBodyScroll.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useLogger.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useLongPress.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMFA.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMFA.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMFAPhone.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMap.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMapbox.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMapbox.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMeasure.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMediaDevices.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMediaQuery.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMediaQuery.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMediaRecorder.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMemoizedCallback.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMerge.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMessageTemplates.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMessageTemplates.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMessageTemplatesPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMessageTemplatesPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMetrics.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMicrophone.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMobileDevices.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMobileDevices.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMobileMonitoring.test.ts` | `18f962e02a` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMobileMonitoringPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMobileMonitoringPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useModal.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMonitoring.test.ts` | `18f962e02a` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMonitoringPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMonitoringPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMonitoringPageHook.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMonitoringPolicies.test.ts` | `18f962e02a` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMonitoringPoliciesPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMonitoringPoliciesPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMonitoringSettings.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMonitoringSettings.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMount.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMounted.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMountedState.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMouse.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMultiSelect.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMultiStepWizard.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMutation.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useMutationObserver.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useNaturalLanguageSearch.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useNavigation.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useNetwork.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useNetworkState.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useNetworkStatus.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useNormalize.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useNotification.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useNotificationCenter.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useNotifications.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useNow.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useNumber.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useNumberFormat.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useOffline.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useOfflineFirst.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useOfflineStorage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useOnClickOutside.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useOnScreen.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useOnline.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useOnlineStatus.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useOptimistic.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useOptimisticUpdate.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useOrganization.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useOrientation.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useOvertimeNotifications.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useOvertimeNotifications.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePWA.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePWAPushNotifications.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePageLeave.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePageVisibility.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePagination.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePagination.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePan.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePasswordResetRequests.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePaste.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePendingNotifications.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePendingNotifications.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePerformanceMonitor.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePerformanceObserver.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePermission.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePermissions.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePermissions.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePinch.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePinchToZoom.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePointer.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePolicies.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePolicyAcknowledgments.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePolicyAcknowledgments.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePolling.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePopover.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePortal.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePreferredLanguage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePrevious.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePrivacy.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useProductivity.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useProductivityComparison.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useProductivityComparison.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useProjects.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePrompt.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePullToRefresh.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/usePushNotifications.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useQuery.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useQueryClient.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useQueryString.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useQueue.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRaf.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRafState.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRateLimit.test.ts` | `18f962e02a` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRateLimitByIP.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRateLimitDashboardPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRateLimitDashboardPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRateLimitLogs.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRateLimitLogs.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRateLimitSettings.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRateLimitSettings.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRealTimeMonitor.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRealtime.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRealtimeActivity.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRealtimeActivity.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRealtimeSync.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useReauthentication.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRecentValues.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useReducedMotion.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useReducerWithMiddleware.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRelativeTime.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRenderCount.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useReports.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useReportsPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useReportsPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRerender.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useResize.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useResizeObserver.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRetry.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRole.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRoles.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRotate.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRouteParams.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRovingTabIndex.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useRules.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSSE.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSafeState.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSavedFilters.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSavedFilters.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSchedule.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useScheduledReports.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useScheduledReports.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useScheduledReportsPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useScheduledReportsPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSchedules.test.ts` | `18f962e02a` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSchema.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useScreenWakeLock.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useScreenshots.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useScript.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useScroll.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useScrollDirection.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useScrollIntoView.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useScrollLock.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useScrollPosition.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useScrollTo.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSearch.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSearchParams.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSecurity.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSecurityMetrics.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSecurityMetrics.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSecurityNotifications.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSecurityPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSecurityPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSecurityScore.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSecurityViolations.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSecurityViolations.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSelection.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSensitiveKeywords.test.ts` | `18f962e02a` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSensitiveKeywordsPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSensitiveKeywordsPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useServerSentEvents.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useServiceWorker.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSession.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSessionActivity.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSessionManager.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSessionStorage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSet.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSettings.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSettings.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSettingsPage.test.ts` | `18f962e02a` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useShare.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useShifts.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSingleton.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSkipLinks.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSkipLinksx.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSlackNotification.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSmartRecommendations.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSmartSuggestions.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSnackbar.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSoftDelete.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSoftDelete.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSort.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSortable.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSoundAlerts.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSpeechRecognition.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSpeechSynthesis.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSpring.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useStack.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useStateHistory.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useStateMachine.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useStateWithHistory.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useStep.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useStepper.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSteps.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useStopwatch.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useStorage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useStylesheet.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSubscription.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSummarize.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSwipe.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSwipeGestures.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useSync.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTable.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTabs.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTags.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTasks.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTeams.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTeams.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTeamsPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTeamsPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTenant.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTextSelection.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTheme.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useThreatLevel.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useThrottle.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useThrottleCallback.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTick.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTimeAgo.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTimeTracking.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTimeout.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTimer.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useToast.test.ts` | `0f4ba076f4` | cleanup: Remove duplicate useToast.test.ts [QA-CLEAN-13] | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useToggle.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useToggle.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTooltip.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTouch.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTransform.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTransition.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTranslation.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTreeData.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useTrendAnalysis.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useUndo.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useUndoRedo.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useUnmount.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useUpdateEffect.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useUser.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useUserManagementPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useUserManagementPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useUsers.test.ts` | `18f962e02a` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useValidation.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useVersions.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useVersions.test.tsx` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useVibrate.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useVibration.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useVideo.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useViolationComments.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useViolationComments.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useViolationRules.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useViolationRules.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useViolationRulesPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useViolationRulesPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useViolations.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useViolationsPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useViolationsPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useVirtualList.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useVirtualScroll.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useVisibility.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useVoiceControl.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWatch.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWebAuthn.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWebSocket.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWebhook.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWebhooks.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWebhooks.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWebhooksPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWebhooksPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWhatsApp.test.ts` | `18f962e02a` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWhatsAppIntegrationPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWhatsAppIntegrationPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWhatsAppPage.test.ts` | `18f962e02a` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWhatsAppSettings.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWhatsAppSettings.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWhyDidYouUpdate.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWindowFocus.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWindowSize.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWorkHours.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWorkSchedules.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWorkSchedules.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWorkSchedulesPage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWorkSchedulesPage.test.tsx` | `1bb95d1cad` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWorker.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useWorkerFn.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/__tests__/useZoom.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/hooks/api.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/api/__tests__/useAuth.test.ts` | `72f7ff1d53` | cleanup: Remove duplicate useAuth.test.ts [QA-CLEAN-19] | **A** | morto provado no proprio commit |
| `src/hooks/api/__tests__/useEmployees.test.ts` | `cf77b9d85a` | cleanup: Remove duplicate useEmployees.test.ts [QA-CLEAN-19] | **A** | morto provado no proprio commit |
| `src/hooks/api/index.ts` | `205e7017f1` | cleanup: Remove orphan index api [QA-DEEP-3] | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/api/useAuth.ts` | `6e7b981579` | cleanup: Remove duplicate useAuth.ts [QA-CLEAN-19] | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/api/useEmployees.ts` | `cb82627435` | cleanup: Remove duplicate useEmployees.ts [QA-CLEAN-19] | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/use-mobile.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/hooks/use-mobilex.ts` | `8413af441c` | Massively prune unused code | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useA11y.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAPIKeys.ts` | `a71336927a` | chore(hooks): remove useAPIKeys orfao e corrige evidencia da | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAccordion.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useActivityHistory.ts` | `8d3fae480e` | chore(hooks): remove 11 hooks e 1 servico sem nenhum consumi | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAdvancedFilters.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAggregate.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAnimation.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAnnounce.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useApiKeysLegacy.ts` | `8413af441c` | Massively prune unused code | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAsync.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAttachments.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAudio.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAuditLogs.ts` | `9e70fe3935` | chore(hooks): remove 5 hooks orfaos com equivalente vivo con | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAuth.ts` | `a70a3a4791` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAuth.tsx` | `4c9da15bab` | refactor: remove conflicting useAuth.tsx (moved to useAuthCo | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAuthContext.tsx` | `8413af441c` | Massively prune unused code | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAuthx.ts` | `8413af441c` | Massively prune unused code | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useAutoSaveDraft.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useBackgroundSync.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useBackup.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useBattery.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useBeforeUnload.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useBilling.ts` | `9e70fe3935` | chore(hooks): remove 5 hooks orfaos com equivalente vivo con | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useBlockNavigation.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useBoolean.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useBreadcrumbs.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useBreakpoint.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useBroadcastChannel.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useBuscaFulltext.ts` | `ebc2e570c7` | chore(hooks): remove 3 hooks orfaos cobertos por versoes viv | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useCache.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useCamera.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useCarousel.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useCategories.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useChart.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useChartAnnotations.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useChartExport.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useChartZoom.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useClickAway.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useClickOutside.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useClipboard.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useClock.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useClone.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useCohortAnalysis.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useCollapse.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useColorBlindMode.ts` | `1a3b42ea2f` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useColorBlindModex.ts` | `8413af441c` | Massively prune unused code | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useColorScheme.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useCommandPalette.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useComments.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useCompare.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useConfirm.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useConnectionQuality.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useConsent.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useConst.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useConstant.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useContextAwareDefaults.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useContextMenu.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useCookie.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useCopyToClipboard.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useCountUp.ts` | `1f00deeb8d` | fix(formato): virgula nos decimais, dia/mes/ano nas datas e  | **C** | apagou o useCountUp; volta na #1051 |
| `src/hooks/useCountdown.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useCurrencyFormat.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDarkMode.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDashboardPage.ts` | `18ba46a177` | chore(dashboard): remove orfaos que geravam numeros falsos ( | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDataExportPage.ts` | `8d3fae480e` | chore(hooks): remove 11 hooks e 1 servico sem nenhum consumi | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDataGrid.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDataRetention.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDateFormat.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDebounceCallback.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDebugValue.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDeepCompareEffect.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDeepMerge.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDeferredValue.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDenormalize.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDeviceMotion.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDeviceOrientation.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDeviceTrust.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDialog.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDiff.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDisclosure.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDoubleClick.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDownload.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDrag.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDragAndDrop.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDrawer.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDrop.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDropdown.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDropzone.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useDuplicate.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useEffectOnce.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useElementSize.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useEmailNotification.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useEncryption.ts` | `9fb40fc1a1` | Audited and fixed issues | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useErrorBoundary.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useErrorState.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useEvent.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useEventListener.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useEventSource.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useExperiment.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFeatureFlags.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFetch.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useField.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFieldArray.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFileDrop.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFileReader.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFileUpload.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFirstMountState.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFirstRender.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFocus.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFocusReturn.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFocusTrap.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFocusVisible.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFocusWithin.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useForceUpdate.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFormContext.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/hooks/useFormState.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFormValidation.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFullscreen.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useFunnelAnalysis.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useGeofences.ts` | `ebc2e570c7` | chore(hooks): remove 3 hooks orfaos cobertos por versoes viv | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useGeolocation.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useGeolocationWatch.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useGesture.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useGetSet.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useGetSetState.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useGroupBy.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useHapticFeedback.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useHash.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useHeatmap.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useHierarchy.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useHighContrast.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useHistory.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useHotkeys.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useHover.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useI18n.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useIdle.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useIdleDetection.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useImage.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useImagePreload.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useImageUpload.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useImmer.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useImport.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useInView.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useIndexedDB.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useInfiniteQuery.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/hooks/useInfiniteScroll.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useInput.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useInstallPage.ts` | `9e70fe3935` | chore(hooks): remove 5 hooks orfaos com equivalente vivo con | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useInternetAccess.ts` | `9e70fe3935` | chore(hooks): remove 5 hooks orfaos com equivalente vivo con | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useIntersection.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useIntersectionObserver.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useInterval.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useIsFirstRender.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useIsMounted.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useIsomorphicLayoutEffect.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useKeyDown.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useKeyPress.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useKeyboardShortcut.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useKeyboardShortcuts.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useLatest.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useLazyImage.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useLazyRef.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useLifecycle.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useLoadingState.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useLocale.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useLockBodyScroll.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useLogger.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useLongPress.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMap.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMapbox.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMeasure.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMediaDevices.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMediaRecorder.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMemoizedCallback.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMerge.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMessageTemplatesPage.ts` | `db01564677` | feat(templates): insercao assistida de variaveis no editor d | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMicrophone.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMixpanel.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useModal.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMonitoringSettings.ts` | `ebc2e570c7` | chore(hooks): remove 3 hooks orfaos cobertos por versoes viv | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMount.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMounted.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMountedState.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMouse.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMultiSelect.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMultiStepWizard.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useMutation.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/hooks/useMutationObserver.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useNaturalLanguageSearch.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useNavigation.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useNetwork.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useNetworkState.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useNormalize.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useNotification.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useNotificationCenter.ts` | `b515d235ba` | chore(notificacoes): remove os 5 orfaos duplicados do sino ( | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useNow.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useNumber.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useNumberFormat.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useOffline.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useOfflineFirst.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useOfflineStorage.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useOnClickOutside.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useOnScreen.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useOnline.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useOnlineStatus.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useOptimistic.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useOptimisticUpdate.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useOrganization.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useOrientation.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePWA.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePageLeave.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePageVisibility.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePan.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePaste.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePendingNotifications.ts` | `b515d235ba` | chore(notificacoes): remove os 5 orfaos duplicados do sino ( | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePerformanceMonitor.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePerformanceObserver.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePermission.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePinch.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePinchToZoom.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePointer.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePolling.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePopover.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePortal.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePreferredLanguage.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePrevious.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePrivacy.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useProductivity.ts` | `9e70fe3935` | chore(hooks): remove 5 hooks orfaos com equivalente vivo con | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useProjects.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePrompt.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePullToRefresh.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/usePushNotifications.ts` | `9fb40fc1a1` | Audited and fixed issues | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useQuery.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/hooks/useQueryClient.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/hooks/useQueryString.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useQueue.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRaf.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRafState.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRateLimitByIP.ts` | `298f9eb2e1` | feat(rate-limit): OCR respeita o teto do plano e hook de IP  | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRateLimitSettings.ts` | `1956b2a0e3` | chore(hooks): remove 3 hooks redundantes cobertos pelas vers | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRealTimeMonitor.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRealtimeSync.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRecentValues.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useReducedMotion.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/hooks/useReducerWithMiddleware.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRelativeTime.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRenderCount.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRerender.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useResize.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useResizeObserver.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRetry.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRole.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRoles.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRotate.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRouteParams.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRovingTabIndex.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useRules.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSSE.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSafeState.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSchedule.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useScheduledReports.ts` | `1956b2a0e3` | chore(hooks): remove 3 hooks redundantes cobertos pelas vers | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useScreenWakeLock.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useScript.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useScroll.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useScrollDirection.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useScrollIntoView.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useScrollLock.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useScrollPosition.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useScrollTo.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSearch.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSearchParams.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/hooks/useSecureStorage.ts` | `9fb40fc1a1` | Audited and fixed issues | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSecurityHeaders.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSecurityMetrics.ts` | `1956b2a0e3` | chore(hooks): remove 3 hooks redundantes cobertos pelas vers | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSecurityPage.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSelection.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useServerSentEvents.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSession.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSessionActivity.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSessionStorage.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSet.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useShare.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useShifts.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSingleton.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSkipLinks.tsx` | `f42950793c` | chore(hooks): remove o useSkipLinks duplicado que ficava som | **A** | morto provado no proprio commit |
| `src/hooks/useSkipLinksx.ts` | `8413af441c` | Massively prune unused code | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSlackNotification.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSmartRecommendations.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSmartSuggestions.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSnackbar.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSoftDelete.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSortable.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSoundAlerts.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSpeechRecognition.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSpeechSynthesis.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSpring.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useStack.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useStateHistory.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useStateMachine.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useStateWithHistory.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useStep.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useStepper.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSteps.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useStopwatch.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useStorage.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useStylesheet.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSummarize.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSwipe.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSwipeGestures.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useSync.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTable.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTabs.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTags.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTasks.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTeamsPage.ts` | `8d3fae480e` | chore(hooks): remove 11 hooks e 1 servico sem nenhum consumi | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTenant.ts` | `8d3fae480e` | chore(hooks): remove 11 hooks e 1 servico sem nenhum consumi | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTextSelection.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTheme.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/hooks/useThreatLevel.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useThrottle.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useThrottleCallback.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTick.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTimeAgo.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTimeTracking.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTimeout.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTimer.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useToast.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/hooks/useTooltip.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTouch.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTransform.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTransition.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTranslation.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/hooks/useTreeData.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useTrendAnalysis.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useUndo.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useUndoRedo.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useUnmount.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useUpdateEffect.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useUser.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useUserManagementPage.ts` | `8d3fae480e` | chore(hooks): remove 11 hooks e 1 servico sem nenhum consumi | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useValidation.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useVibrate.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useVibration.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useVideo.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useViolationRules.ts` | `8d3fae480e` | chore(hooks): remove 11 hooks e 1 servico sem nenhum consumi | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useViolations.ts` | `8d3fae480e` | chore(hooks): remove 11 hooks e 1 servico sem nenhum consumi | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useVirtualList.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useVirtualScroll.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useVisibility.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useVoiceControl.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useWatch.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useWebSocket.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useWebhook.ts` | `8d3fae480e` | chore(hooks): remove 11 hooks e 1 servico sem nenhum consumi | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useWebhooksPage.ts` | `8d3fae480e` | chore(hooks): remove 11 hooks e 1 servico sem nenhum consumi | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useWhatsAppSettings.ts` | `c4c0d3230d` | chore: remove tabelas de configuracao duplicadas sem consumi | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useWhyDidYouUpdate.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useWindowFocus.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useWindowSize.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useWorkHours.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hooks/useZoom.ts` | `cd47f43bb2` | chore(hooks): remove 309 hooks sem nenhum consumidor (#680) | **D** | andaime de outro produto, remocao deliberada |
| `src/hpa/algorithm.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hpa/autoscaler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hpa/controller.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hpa/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/hpa/metrics.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n.ts` | `f157ca3c68` | [2/500] refactor: Remove duplicate i18n.ts (use src/i18n/ind | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/config.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/index.ts` | `ad02b92193` | cleanup: Remove duplicate index.ts [QA-CLEAN-14] | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/ar.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/de.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/en.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/es.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/fr.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/hi.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/it.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/ja.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/ko.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/nl.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/pl.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/pt-BR.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/ru.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/tr.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/locales/zh-CN.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/i18n/useTranslation.ts` | `db69e9dd6f` | cleanup: Remove duplicate useTranslation.ts [QA-CLEAN-14] | **D** | andaime de outro produto, remocao deliberada |
| `src/iac/executor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/iac/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/iac/resources.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/iac/stack.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/imageRegistry/gc.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/imageRegistry/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/imageRegistry/registry.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/imageRegistry/scanner.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/incidentResponse/escalation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/incidentResponse/incidentManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/incidentResponse/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/incidentResponse/playbookRunner.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/incidentResponse/postMortem.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/infrastructure/cache/cacheInfra.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/infrastructure/database/supabaseInfra.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/infrastructure/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/infrastructure/queue/queueInfra.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/infrastructure/search/searchInfra.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/infrastructure/storage/storageInfra.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ingressController/controller.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ingressController/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ingressController/manager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ingressController/router.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ingressController/tls.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integration/__tests__/auth-flow.test.ts` | `b567a53a4f` | cleanup: Remove orphan integration test [PHD-QA-1] | **A** | morto provado no proprio commit |
| `src/integration/__tests__/employee-crud.test.ts` | `88caf108c4` | cleanup: Remove orphan integration test [PHD-QA-1] | **A** | morto provado no proprio commit |
| `src/integration/__tests__/report-generation.test.ts` | `440805f610` | cleanup: Remove orphan integration test [PHD-QA-1] | **A** | morto provado no proprio commit |
| `src/integrations/amplitude/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/amplitude/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/analytics/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/analytics/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/asana/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/asana/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/auth0/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/auth0/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/aws/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/aws/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/azure-ad/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/azure-ad/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/azure/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/azure/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/confluence/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/confluence/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/datadog/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/datadog/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/discord/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/discord/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/email/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/email/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/freshdesk/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/freshdesk/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/gcp/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/gcp/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/github/__tests__/client.test.ts` | `15fc33f679` | cleanup: Remove empty stub file [QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/integrations/github/client.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/github/components.tsx` | `d3f4126b6b` | cleanup: Remove empty stub file [QA-TURBO-8] | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/github/hooks.ts` | `812eb98e97` | cleanup: Remove empty stub file [QA-TURBO-8] | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/google-analytics/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/google-analytics/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/google-calendar/__tests__/client.test.ts` | `2b4995dc28` | [QA-CLEANUP] Remove test: client.test.ts | **A** | morto provado no proprio commit |
| `src/integrations/google-calendar/client.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/google-calendar/components.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/google-calendar/hooks.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/google-workspace/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/google-workspace/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/hubspot/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/hubspot/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/intercom/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/intercom/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/jira/__tests__/client.test.ts` | `7f4fa11f97` | cleanup: Remove empty stub file [QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/integrations/jira/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/jira/client.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/jira/components.tsx` | `019aaa7760` | cleanup: Remove empty stub file [QA-TURBO-8] | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/jira/hooks.ts` | `3f49e7fe3b` | cleanup: Remove empty stub file [QA-TURBO-8] | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/jira/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/mailchimp/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/mailchimp/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/mapbox/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/mapbox/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/microsoft-teams/__tests__/client.test.ts` | `dd75a6f711` | cleanup: Remove stub file [PHD-QA-TURBO-1] | **A** | morto provado no proprio commit |
| `src/integrations/microsoft-teams/client.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/microsoft-teams/components.tsx` | `713ccfa598` | cleanup: Remove stub file [PHD-QA-TURBO-1] | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/microsoft-teams/hooks.ts` | `b36dc62f9f` | cleanup: Remove stub file [PHD-QA-TURBO-1] | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/mixpanel/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/mixpanel/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/monday/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/monday/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/newrelic/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/newrelic/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/notion/__tests__/client.test.ts` | `70d7a103af` | cleanup: Remove empty stub file [QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/integrations/notion/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/notion/client.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/notion/components.tsx` | `454d91785e` | cleanup: Remove empty stub file [QA-TURBO-8] | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/notion/hooks.ts` | `c3342a56f6` | cleanup: Remove empty stub file [QA-TURBO-8] | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/notion/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/okta/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/okta/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/opsgenie/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/opsgenie/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/pagerduty/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/pagerduty/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/paypal/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/paypal/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/pipedrive/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/pipedrive/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/push-notifications/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/push-notifications/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/salesforce/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/salesforce/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/segment/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/segment/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/sendgrid/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/sendgrid/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/sentry/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/sentry/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/slack/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/slack/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/sms/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/sms/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/stripe/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/stripe/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/supabase/__tests__/index.test.ts` | `53b7bcf87f` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/integrations/teams/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/teams/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/telegram/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/telegram/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/trello/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/trello/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/twilio/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/twilio/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/whatsapp/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/whatsapp/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/zapier/__tests__/client.test.ts` | `775abebd6c` | cleanup: Remove empty stub file [QA-TURBO-8] | **A** | morto provado no proprio commit |
| `src/integrations/zapier/client.ts` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/zapier/webhooks.ts` | `4a0bbc6f10` | cleanup: Remove empty stub file [QA-TURBO-8] | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/zendesk/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/zendesk/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/integrations/zoho/__tests__/index.test.ts` | `66814998ff` | Changes | **A** | morto provado no proprio commit |
| `src/integrations/zoho/index.ts` | `66814998ff` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/interceptors/authInterceptor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/interceptors/cacheInterceptor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/interceptors/errorInterceptor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/interceptors/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/interceptors/loggingInterceptor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/interceptors/retryInterceptor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/intrusion/alertTrigger.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/intrusion/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/intrusion/intrusionDetector.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/intrusion/intrusionLog.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/intrusion/patternMatcher.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/jobsCronJobs/cronController.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/jobsCronJobs/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/jobsCronJobs/jobController.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/jobsCronJobs/scheduler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/kafka/admin.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/kafka/consumer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/kafka/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/kafka/producer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/kafka/streams.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/keyManagement/audit.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/keyManagement/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/keyManagement/kms.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/keyManagement/manager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/keyManagement/rotation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/kubernetes/deployment.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/kubernetes/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/kubernetes/ingress.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/kubernetes/k8sConfig.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/kubernetes/service.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/layouts/AuthLayout.tsx` | `d6da206a88` | Repository cleanup complete | **D** | andaime de outro produto, remocao deliberada |
| `src/layouts/DashboardLayout.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/layouts/ErrorLayout.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/layouts/FullscreenLayout.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/layouts/MinimalLayout.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/layouts/OnboardingLayout.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/layouts/PrintLayout.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/layouts/SettingsLayout.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/layouts/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lazyHydration/hydrator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lazyHydration/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lazyHydration/observer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lazyHydration/strategies.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lazyLoading/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lazyLoading/lazyComponent.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lazyLoading/lazyImage.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lazyLoading/lazyRoute.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lazyLoading/lazyService.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lazyLoading/loader.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lgpd/dataMapping.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lgpd/dataSubjectRights.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lgpd/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lgpd/lgpdReport.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lgpd/lgpdRules.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/__tests__/api.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/__tests__/apiClient.test.ts` | `a971e755a2` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/bundle-analyzer.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/bundleAnalyzer.test.ts` | `4fa91a5ba8` | cleanup: Remove duplicate lib test bundleAnalyzer.test.ts [Q | **A** | morto provado no proprio commit |
| `src/lib/__tests__/cache.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/cacheManager.test.ts` | `5ce947a02d` | cleanup: Remove duplicate lib test cacheManager.test.ts [QA- | **A** | morto provado no proprio commit |
| `src/lib/__tests__/client.test.ts` | `d04e7caa87` | cleanup: Remove duplicate lib client.test.ts [QA-CLEAN-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/code-splitting.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/compression.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/config.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/constants.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/__tests__/context.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/critical-css.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/csvImporter.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/debounce.test.ts` | `9f14ff5203` | cleanup: Remove duplicate lib debounce.test.ts [QA-CLEAN-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/endpoints.test.ts` | `ab17761da9` | cleanup: Remove duplicate lib endpoints.test.ts [QA-CLEAN-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/errorHandling.test.ts` | `aed47975ec` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/errorMonitoring.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/__tests__/excelImporter.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/exports.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/featureFlags.test.ts` | `3bea9ed37e` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/featureFlagsx.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/__tests__/formatUtils.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/__tests__/handler.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/i18n.test.ts` | `148be5dcc0` | cleanup: Remove duplicate lib i18n.test.ts [QA-CLEAN-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/image-optimization.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/imageOptimization.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/index.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/input-validation.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/install-prompt.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/interceptors.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/lazyLoad.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/liveness.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/manager.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/memoization.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/meta-tags.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/metrics-registry.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/offlineStorage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/password-policy.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/performanceMonitor.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/permissions.test.ts` | `a368676dd6` | cleanup: Remove duplicate lib permissions.test.ts [QA-CLEAN- | **A** | morto provado no proprio commit |
| `src/lib/__tests__/prefetch.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/prometheus.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/push-manager.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/queryClient.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/readiness.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/resource-hints.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/robots.test.ts` | `846c2ce931` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/security.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/__tests__/sentry-config.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/sentry.test.ts` | `4b82efe987` | cleanup: Remove duplicate lib sentry.test.ts [QA-CLEAN-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/service-worker-utils.test.ts` | `d0a01cbc5d` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/serviceWorker.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/session-manager.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/sitemap.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/spans.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/startup.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/stores.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/supabase.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/__tests__/tracing.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/types.test.ts` | `5fd6c1518e` | cleanup: Remove duplicate lib types.test.ts [QA-CLEAN-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/update-notifier.test.ts` | `f794b2eded` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/url.test.ts` | `2a482358df` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/utils.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/validation.test.ts` | `10ca8199f4` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/lib/__tests__/validationUtils.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/__tests__/validators.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/__tests__/virtualScroll.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/webVitals.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/__tests__/websocket.test.ts` | `1eccc416ce` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/lib/a11y/__tests__/ariaUtils.test.ts` | `733f0339f6` | [QA-CLEANUP] Remove test: ariaUtils.test.ts | **A** | morto provado no proprio commit |
| `src/lib/a11y/__tests__/colorContrast.test.ts` | `72a2f76833` | [QA-CLEANUP] Remove test: colorContrast.test.ts | **A** | morto provado no proprio commit |
| `src/lib/a11y/__tests__/headingUtils.test.ts` | `df15dbba4d` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/lib/a11y/__tests__/keyboardNav.test.ts` | `f41700ef47` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/lib/a11y/aria.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/a11y/ariaUtils.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/a11y/colorContrast.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/a11y/headingUtils.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/a11y/index.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/a11y/keyboard.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/a11y/keyboardNav.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/a11y/screenReader.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/a11y/testing.ts` | `0ba57d6362` | [QA-CLEANUP] Remove test file: src/lib/a11y/testing.ts | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/a11y/visual.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/analytics/__tests__/ab-testing.test.ts` | `5065f609fe` | [QA-CLEANUP] Remove test: ab-testing.test.ts | **A** | morto provado no proprio commit |
| `src/lib/analytics/__tests__/conversion-tracker.test.ts` | `b63a546f7b` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/lib/analytics/__tests__/error-tracker.test.ts` | `8246769912` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/lib/analytics/__tests__/event-tracker.test.ts` | `7a275de026` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/lib/analytics/__tests__/funnel-tracker.test.ts` | `81ad7acef9` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/lib/analytics/__tests__/google-analytics.test.ts` | `3bd14561b6` | [QA-CLEANUP] Remove test: google-analytics.test.ts | **A** | morto provado no proprio commit |
| `src/lib/analytics/__tests__/gtag.test.ts` | `971a609189` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/lib/analytics/__tests__/mixpanel.test.ts` | `d1744c034a` | [QA-CLEANUP] Remove test: mixpanel.test.ts | **A** | morto provado no proprio commit |
| `src/lib/analytics/__tests__/page-tracker.test.ts` | `0cb0e908b1` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/lib/analytics/__tests__/performance-tracker.test.ts` | `7129df7337` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/lib/analytics/__tests__/session-tracker.test.ts` | `94f94517df` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/lib/analytics/__tests__/user-tracker.test.ts` | `8984e442fa` | cleanup: Remove stub test [PHD-QA-TURBO-10] | **A** | morto provado no proprio commit |
| `src/lib/analytics/ab-testing.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/analytics/conversion-tracker.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/analytics/error-tracker.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/analytics/event-tracker.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/analytics/funnel-tracker.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/analytics/google-analytics.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/analytics/gtag.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/analytics/index.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/analytics/mixpanel.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/analytics/page-tracker.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/analytics/performance-tracker.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/analytics/session-tracker.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/analytics/user-tracker.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/api/__tests__/index.test.ts` | `6aa696ccda` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/api/client.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/api/endpoints.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/api/index.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/api/interceptors.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/aria-utils.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/auth-utils.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/bundleAnalyzer.ts` | `60a98ba71d` | Refactor crypto utilities | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/cache.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/cache/__tests__/index.test.ts` | `534c96372a` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/cache/index.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/cache/manager.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/compression.ts` | `60a98ba71d` | Refactor crypto utilities | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/debounce.ts` | `7bcfd259df` | cleanup: Remove duplicate lib debounce.ts [QA-CLEAN-7] | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/error-handling/__tests__/index.test.ts` | `8bec0a02aa` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/errorBoundary.tsx` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/errorMonitoring.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/exporters/xlsx.ts` | `f73916eb7b` | feat(e174): retira exportacoes de dados das telas e prende a | **A** | morto provado no proprio commit |
| `src/lib/feature-flags/__tests__/index.test.ts` | `be1abedc00` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/featureFlags.ts` | `16dbceb5e7` | chore(lib): remove 4 modulos orfaos supersedidos por versoes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/featureFlags.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/formatUtils.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/i18n.ts` | `c0953ea679` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/i18n/__tests__/index.test.ts` | `51d7f96df7` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/i18n/config.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/i18n/index.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/i18n/index.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/i18n/locales/en.json` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/i18n/locales/es.json` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/i18n/locales/pt.json` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/i18n/provider.tsx` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/imageOptimization.ts` | `60a98ba71d` | Refactor crypto utilities | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/lazy-load.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/lazyLoad.ts` | `8c6f9968a1` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/memoization.ts` | `f8005ce502` | Audited and Cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/monitoring/__tests__/activityLogger.test.ts` | `964b3b6b9e` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/monitoring/__tests__/appHealth.test.ts` | `73032d77ed` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/monitoring/__tests__/crashReporter.test.ts` | `e7f6510bc0` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/monitoring/__tests__/errorBoundary.test.ts` | `e0af7cfac7` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/monitoring/__tests__/health-check.test.ts` | `d337c77816` | [QA-CLEANUP] Remove test: health-check.test.ts | **A** | morto provado no proprio commit |
| `src/lib/monitoring/__tests__/healthCheck.test.ts` | `47640f839a` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/monitoring/__tests__/logAggregator.test.ts` | `028cae4bf9` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/monitoring/__tests__/metricCollector.test.ts` | `abd6d2fbe6` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/monitoring/__tests__/networkMonitor.test.ts` | `c73af750c0` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/monitoring/__tests__/resourceMonitor.test.ts` | `1d94c1e131` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/monitoring/__tests__/sentry.test.ts` | `d3d5a16d73` | [QA-CLEANUP] Remove test: sentry.test.ts | **A** | morto provado no proprio commit |
| `src/lib/monitoring/__tests__/tracing.test.ts` | `ee99ee9da3` | [QA-CLEANUP] Remove test: tracing.test.ts | **A** | morto provado no proprio commit |
| `src/lib/monitoring/__tests__/uptimeMonitor.test.ts` | `7d9a55b586` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/monitoring/context.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/monitoring/health-check.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/monitoring/index.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/monitoring/liveness.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/monitoring/metrics-registry.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/monitoring/prometheus.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/monitoring/readiness.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/monitoring/sentry-config.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/monitoring/sentry.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/monitoring/spans.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/monitoring/startup.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/monitoring/tracing.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/offlineStorage.ts` | `60a98ba71d` | Refactor crypto utilities | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/performance.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/performance/__tests__/bundleSize.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/performance/__tests__/codeSpitting.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/performance/__tests__/imageLazy.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/performance/__tests__/memoryUsage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/performance/__tests__/renderTime.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/lib/performance/bundle-analyzer.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/performance/bundleOptimization.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/performance/caching.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/performance/code-splitting.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/performance/codeSplitting.ts` | `8c6f9968a1` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/performance/critical-css.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/performance/image-optimization.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/performance/index.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/performance/monitoring.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/performance/resource-hints.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/performance/runtime.ts` | `28ae46c675` | Remove legacy config files | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/performanceMonitor.ts` | `60a98ba71d` | Refactor crypto utilities | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/prefetch.ts` | `60a98ba71d` | Refactor crypto utilities | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/pwa/__tests__/index.test.ts` | `6a22deff66` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/pwa/index.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/pwa/install-prompt.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/pwa/push-manager.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/rateLimiter.ts` | `16dbceb5e7` | chore(lib): remove 4 modulos orfaos supersedidos por versoes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/responsive.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/security.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/security/__tests__/audit-log.test.ts` | `dc00df11d2` | [QA-CLEANUP] Remove test: audit-log.test.ts | **A** | morto provado no proprio commit |
| `src/lib/security/__tests__/auditLog.test.ts` | `53e0dfffbb` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/security/__tests__/contentPolicy.test.ts` | `c88f9cb61c` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/security/__tests__/csrf.test.ts` | `45358aa1b0` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/security/__tests__/encryption.test.ts` | `4aee5829a1` | [QA-CLEANUP] Remove test: encryption.test.ts | **A** | morto provado no proprio commit |
| `src/lib/security/__tests__/inputSanitizer.test.ts` | `8e3cb5a87e` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/security/__tests__/rate-limiter.test.ts` | `41f99ce2b9` | [QA-CLEANUP] Remove test: rate-limiter.test.ts | **A** | morto provado no proprio commit |
| `src/lib/security/__tests__/rateLimiter.test.ts` | `236a2b1807` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/security/__tests__/sessionManager.test.ts` | `6544155f4c` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/security/__tests__/tokenManager.test.ts` | `b399e488ca` | cleanup: Remove orphan lib test [PHD-QA-V13-1] | **A** | morto provado no proprio commit |
| `src/lib/security/__tests__/xss.test.ts` | `7f475974d7` | [QA-CLEANUP] Remove test: xss.test.ts | **A** | morto provado no proprio commit |
| `src/lib/security/audit-log.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/security/csrf.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/security/encryption.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/security/index.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/security/input-validation.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/security/password-policy.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/security/rate-limiter.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/security/session-manager.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/security/xss.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/sentry.ts` | `5672be0d79` | cleanup: Remove duplicate lib sentry.ts [QA-CLEAN-7] | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/seo/__tests__/index.test.ts` | `51363ebdf2` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/seo/index.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/seo/meta-tags.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/seo/sitemap.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/seo/structured-data.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/serviceWorker.ts` | `60a98ba71d` | Refactor crypto utilities | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/stores.ts` | `16dbceb5e7` | chore(lib): remove 4 modulos orfaos supersedidos por versoes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/supabaseUntyped.ts` | `60a98ba71d` | Refactor crypto utilities | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/touch-gestures.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/utils/__tests__/debounce.test.ts` | `cc8655fb0d` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/utils/__tests__/identity.test.ts` | `00163e5aa5` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/utils/__tests__/noop.test.ts` | `aaf4bcfeee` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/utils/__tests__/once.test.ts` | `9cb87345a3` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/utils/__tests__/throttle.test.ts` | `9ca9705945` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/utils/debounce.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/lib/utils/identity.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/lib/utils/index.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/lib/utils/noop.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/lib/utils/once.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/lib/utils/throttle.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/lib/validation/index.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/validation/rules.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/validation/schemas.ts` | `a2194f58fd` | Refactored: removed dead code | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/validationUtils.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/validations/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/validators.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/virtualScroll.ts` | `60a98ba71d` | Refactor crypto utilities | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/webVitals.ts` | `60a98ba71d` | Refactor crypto utilities | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/websocket/__tests__/index.test.ts` | `2ad15c3ea0` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/lib/websocket/client.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/lib/websocket/index.ts` | `e986f1d004` | Migrate to Supabase UI | **D** | andaime de outro produto, remocao deliberada |
| `src/limitRanges/defaults.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/limitRanges/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/limitRanges/range.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/limitRanges/validator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/loadBalancer/balancer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/loadBalancer/healthCheck.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/loadBalancer/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/loadBalancer/leastConnections.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/loadBalancer/roundRobin.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/locales/de-DE.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/locales/en-US.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/locales/es-ES.json` | `64429bc0e2` | [4/500] refactor: Remove duplicate es-ES.json locale (use i1 | **D** | andaime de outro produto, remocao deliberada |
| `src/locales/fr-FR.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/locales/it-IT.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/locales/ja-JP.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/locales/pt-BR.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/locales/zh-CN.json` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/logAggregation/aggregator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/logAggregation/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/logAggregation/parser.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/logAggregation/shipper.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/loggers/appLogger.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/loggers/auditLogger.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/loggers/errorLogger.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/loggers/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/loggers/performanceLogger.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mappers/activityMapper.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mappers/dashboardMapper.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mappers/employeeMapper.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mappers/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mappers/reportMapper.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mappers/settingsMapper.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mappers/teamMapper.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mappers/userMapper.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mappers/violationMapper.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageBroker/broker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageBroker/exchange.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageBroker/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageBroker/queue.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageBroker/subscription.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageReplay/filter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageReplay/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageReplay/replayController.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageReplay/replayEngine.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageReplay/replayStore.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageReplay/storage.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageRouter/filters.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageRouter/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageRouter/router.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageRouter/rules.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messageRouter/strategies.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messaging/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messaging/messageHandler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messaging/messageQueue.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messaging/messageService.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/messaging/messageTypes.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/metrics/businessMetrics.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/metrics/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/metrics/performanceMetrics.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/metrics/systemMetrics.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/metrics/userMetrics.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/metricsCollection/aggregator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/metricsCollection/collector.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/metricsCollection/exporter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/metricsCollection/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/middleware/__tests__/auth.test.ts` | `66e0166910` | cleanup: Remove orphan middleware test [PHD-QA-V14-1] | **A** | morto provado no proprio commit |
| `src/middleware/__tests__/cors.test.ts` | `d7e3501190` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/middleware/__tests__/errorHandler.test.ts` | `bd95aed968` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/middleware/__tests__/index.test.ts` | `cbeafe2268` | [QA-CLEANUP] Remove test: index.test.ts | **A** | morto provado no proprio commit |
| `src/middleware/__tests__/logger.test.ts` | `a7f1a8499e` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/middleware/__tests__/rateLimit.test.ts` | `a912f2df05` | cleanup: Remove orphan middleware test [PHD-QA-V14-1] | **A** | morto provado no proprio commit |
| `src/middleware/auth.ts` | `37d7c84ea7` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/middleware/cors.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/middleware/errorHandler.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/middleware/index.ts` | `37d7c84ea7` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/middleware/logger.ts` | `c6bf1e0e2f` | Audited andFixed UI issues | **D** | andaime de outro produto, remocao deliberada |
| `src/middleware/rateLimit.ts` | `37d7c84ea7` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/middleware/validation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/migrations/generator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/migrations/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/migrations/migrator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/migrations/schema.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mixins/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mixins/withAuth.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mixins/withError.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mixins/withFilter.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mixins/withLoading.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mixins/withPagination.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mixins/withSort.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ml/featureExtractor.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ml/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ml/mlPipeline.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ml/modelLoader.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ml/predictor.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mlPipeline/executor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mlPipeline/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mlPipeline/pipeline.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mlPipeline/stages.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mocks/browser.ts` | `08e9cdeadc` | [QA-CLEANUP] Remove mock file: src/mocks/browser.ts | **D** | andaime de outro produto, remocao deliberada |
| `src/mocks/handlers.ts` | `0466573edb` | [QA-CLEANUP] Remove mock file: src/mocks/handlers.ts | **D** | andaime de outro produto, remocao deliberada |
| `src/mocks/server.ts` | `2eef82460d` | [QA-CLEANUP] Remove mock file: src/mocks/server.ts | **D** | andaime de outro produto, remocao deliberada |
| `src/modals/AlertModal.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modals/ConfirmModal.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modals/DeleteModal.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modals/ExportModal.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modals/FilterModal.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modals/FormModal.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modals/ImagePreviewModal.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modals/ModalManager.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modals/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modals/useModal.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modelRegistry/deployment.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modelRegistry/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modelRegistry/registry.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modelRegistry/versioning.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modelServing/batching.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modelServing/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modelServing/scaling.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/modelServing/server.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/monitoring/errorMonitor.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/monitoring/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/monitoring/monitoringService.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/monitoring/performanceMonitor.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/monitoring/uptimeMonitor.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/multiDatabase/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/multiDatabase/manager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/multiDatabase/resolver.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/multiDatabase/router.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/multiDatabase/transaction.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/multiTenancy/billing.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/multiTenancy/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/multiTenancy/isolation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/multiTenancy/tenant.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/useActivitiesMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/useAuthMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/useBillingMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/useEmployeesMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/useGeofencesMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/useIntegrationsMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/useNotificationsMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/useOrganizationMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/usePoliciesMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/useReportsMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/useScreenshotsMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/useTeamsMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/useUsersMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/mutations/useViolationsMutation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/namespaceManagement/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/namespaceManagement/isolation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/namespaceManagement/manager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/namespaceManagement/quotas.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/networkPoliciesAdvanced/egress.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/networkPoliciesAdvanced/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/networkPoliciesAdvanced/ingress.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/networkPoliciesAdvanced/ipBlock.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/networkPolicy/analyzer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/networkPolicy/enforcer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/networkPolicy/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/networkPolicy/policy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/nodeAffinity/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/nodeAffinity/matcher.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/nodeAffinity/scheduler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/nodeAffinity/spreader.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/nosql/document.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/nosql/documentStore.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/nosql/graph.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/nosql/graphStore.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/nosql/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/nosql/keyValue.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/nosql/keyValueStore.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/notifications/emailNotification.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/notifications/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/notifications/notificationManager.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/notifications/pushNotification.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/notifications/slackNotification.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/notifications/templates/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/notifications/webhookNotification.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/oauth/googleAuth.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/oauth/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/oauth/microsoftAuth.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/oauth/oauthProvider.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/oauth/tokenManager.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/observers/activityObserver.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/observers/authObserver.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/observers/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/observers/networkObserver.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/observers/notificationObserver.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/observers/themeObserver.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/offline/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/offline/offlineManager.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/offline/offlineQueue.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/offline/offlineStorage.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/offline/offlineSync.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/operators/finalizer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/operators/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/operators/operator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/operators/reconciler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/optimization/bundleOptimizer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/optimization/codeOptimizer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/optimization/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/optimization/queryOptimizer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/optimization/renderOptimizer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/outbox/idempotency.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/outbox/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/outbox/messageRelay.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/outbox/outboxMessage.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/outbox/outboxProcessor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/outbox/outboxRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/outbox/outboxService.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/outboxPattern/cleaner.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/outboxPattern/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/outboxPattern/outbox.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/outboxPattern/processor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/outboxPattern/publisher.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/AIAnalysis.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Activities.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ActivityDetail.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/AgentKeys.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/AlertRuleCreatePage.tsx` | `e95e169ec1` | fix(regras): consolida as duas telas de regra de violacao em | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/AlertRulesPage.tsx` | `e95e169ec1` | fix(regras): consolida as duas telas de regra de violacao em | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ApiKeys.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/AuditLog.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Backup.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Billing.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/BillingSettings.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Calendar.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Changelog.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ComingSoon.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Compliance.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/CustomReports.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Dashboard.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/DataExport.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/DataExportPage.tsx` | `f73916eb7b` | feat(e174): retira exportacoes de dados das telas e prende a | **A** | morto provado no proprio commit |
| `src/pages/Devices.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/EmployeeCreate.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/EmployeeDetail.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/EmployeeEdit.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/EmployeeEditPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/EmployeeExport.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/EmployeeImport.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Employees.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Error.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/FeatureFlags.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Feedback.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ForbiddenPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ForgotPassword.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Gamification.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/GeneralSettings.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/GeofenceCreate.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/GeofenceEdit.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/GeofenceMap.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Geofences.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Geofencing.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Help.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/HelpContactPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/HelpFAQPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/HelpPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Install.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/IntegrationSettings.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/IntegrationSetup.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Integrations.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/InternetAccess.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/LiveView.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Login.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/LoginPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Logout.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Logs.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Maintenance.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/MaintenancePage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/MessageTemplates.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Metrics.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/MobileMonitoring.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Monitoring.tsx` | `b6b9d3f914` | Improve repo analysis and plan | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/MonitoringPolicies.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/NotificationSettings.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Notifications.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Onboarding.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Organization.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Overview.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Permissions.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Policies.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/PolicyAcknowledgments.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/PolicyCreate.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/PolicyEdit.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Preferences.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Privacy.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ProductivityComparison.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ProfileEdit.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ProfileEditPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ProfilePage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ProjectDetailPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ProjectsPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Register.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/RegisterPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ReportBuilder.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ReportCreatePage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ReportExport.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ReportSchedule.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ReportSchedulePage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Reports.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ResetPasswordPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/RoleCreate.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/RoleDetail.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/RoleEdit.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Roles.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/SSOCallback.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ScheduledReports.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ScreenshotDetail.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Screenshots.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Search.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Security.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/SecuritySettings.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/SensitiveKeywords.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ServerErrorPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/SettingsAPIPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/SettingsAuditLogPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/SettingsBillingPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/SettingsIntegrationsPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/SettingsNotificationsPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/SettingsProfilePage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/SettingsSecurityPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/SettingsTeamPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Support.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/SystemHealth.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/TeamCreate.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/TeamDetail.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/TeamEdit.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/TeamSettings.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Teams.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Themes.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Timeline.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/TwoFactorAuth.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/UserCreate.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/UserDetail.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/UserDetailPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/UserEdit.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/UserInvitePage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/UserManagement.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Users.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/VerifyEmail.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/VerifyEmailPage.tsx` | `f08b0e623b` | Refactor: remove duplicate pages | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ViolationDetail.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ViolationRuleCreate.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/ViolationRules.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Violations.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/Webhooks.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/WhatsAppIntegration.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/WorkSchedules.tsx` | `2cd13098e6` | Consolidated pages and removals | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/__tests__/AIAnalysis.test.tsx` | `51d6c2ff1a` | [QA-CLEANUP] Remove test: AIAnalysis.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Activities.test.tsx` | `a9984e336f` | [QA-CLEANUP] Remove test: Activities.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ActivitiesPage.test.tsx` | `7c3ae67129` | [QA-CLEANUP] Remove test: ActivitiesPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ActivityDetail.test.tsx` | `df9847cf81` | [QA-CLEANUP] Remove test: ActivityDetail.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ActivityDetailPage.test.tsx` | `cd0f6893b0` | [QA-CLEANUP] Remove test: ActivityDetailPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ActivityTimelinePage.test.tsx` | `d94407b87f` | [QA-CLEANUP] Remove test: ActivityTimelinePage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/AgentKeys.test.tsx` | `a104486424` | [QA-CLEANUP] Remove test: AgentKeys.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/AlertDetailPage.test.tsx` | `29abf35745` | [QA-CLEANUP] Remove test: AlertDetailPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/AlertRuleCreatePage.test.tsx` | `5c3ca10a0a` | [QA-CLEANUP] Remove test: AlertRuleCreatePage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/AlertRulesPage.test.tsx` | `257a89066f` | [QA-CLEANUP] Remove test: AlertRulesPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/AlertsPage.test.tsx` | `15f0102509` | cleanup: Remove empty file [QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Analytics.test.tsx` | `359cc9bd56` | [QA-CLEANUP] Remove test: Analytics.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/AnalyticsApplicationsPage.test.tsx` | `e9eef33663` | cleanup: Remove empty file [QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/AnalyticsPage.test.tsx` | `fc8975d06f` | cleanup: Remove empty file [QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/AnalyticsProductivityPage.test.tsx` | `5948f84c6e` | cleanup: Remove empty file [QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/AnalyticsTrendsPage.test.tsx` | `a02e611171` | cleanup: Remove empty file [QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ApiKeyCreatePage.test.tsx` | `6c7c89e575` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ApiKeyDetailPage.test.tsx` | `ff8168f062` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ApiKeyListPage.test.tsx` | `2dabcbe356` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ApiKeys.test.tsx` | `42c71fcedb` | [QA-CLEANUP] Remove test: ApiKeys.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/AuditLog.test.tsx` | `a6ae8b289f` | [QA-CLEANUP] Remove test: AuditLog.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/AuditLogDetailPage.test.tsx` | `a0b025def6` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/AuditLogsPage.test.tsx` | `08e6e6c977` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Auth.test.tsx` | `d756f204fa` | [QA-CLEANUP] Remove: Auth.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Backup.test.tsx` | `32a2c6becf` | [QA-CLEANUP] Remove: Backup.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Billing.test.tsx` | `ef86cd1905` | [QA-CLEANUP] Remove: Billing.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/BillingPage.test.tsx` | `879804758c` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/BillingSettings.test.tsx` | `6528e40989` | [QA-CLEANUP] Remove: BillingSettings.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Calendar.test.tsx` | `74b04d88e8` | [QA-CLEANUP] Remove: Calendar.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Changelog.test.tsx` | `80117943a9` | [QA-CLEANUP] Remove: Changelog.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ComingSoon.test.tsx` | `370d1662d0` | [QA-CLEANUP] Remove: ComingSoon.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/CompanySettingsPage.test.tsx` | `92ed781d4a` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Compliance.test.tsx` | `c914b782c1` | [QA-CLEANUP] Remove: Compliance.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/CustomReports.test.tsx` | `07bc284cc9` | [QA-CLEANUP] Remove: CustomReports.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Dashboard.test.tsx` | `d39df9e183` | [QA-CLEANUP] Remove: Dashboard.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/DashboardLayout.test.tsx` | `2e5c8e8b1e` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/DashboardPage.test.tsx` | `4cb555ab50` | cleanup: Remove empty file [QA-TURBO-9] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/DataExport.test.tsx` | `11c424e14c` | [QA-CLEANUP] Remove: DataExport.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/DepartmentDetailPage.test.tsx` | `3a27dfd0bc` | [QA-CLEANUP] Remove: DepartmentDetailPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/DepartmentsPage.test.tsx` | `0fb0a5ad2b` | [QA-CLEANUP] Remove: DepartmentsPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/DeviceDetailPage.test.tsx` | `e2dbd3107a` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Devices.test.tsx` | `18a5a639e9` | [QA-CLEANUP] Remove: Devices.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/DevicesPage.test.tsx` | `58237b1415` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/EmailVerificationPage.test.tsx` | `2f6ef163c8` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/EmployeeCreate.test.tsx` | `336bf917ce` | [QA-CLEANUP] Remove: EmployeeCreate.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/EmployeeCreatePage.test.tsx` | `cf16f5d81f` | [QA-CLEANUP] Remove: EmployeeCreatePage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/EmployeeDetail.test.tsx` | `ad4f134fcb` | [QA-CLEANUP] Remove: EmployeeDetail.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/EmployeeDetailPage.test.tsx` | `ee03a7d7fa` | [QA-CLEANUP] Remove: EmployeeDetailPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/EmployeeEdit.test.tsx` | `0fbb33d86f` | [QA-CLEANUP] Remove: EmployeeEdit.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/EmployeeEditPage.test.tsx` | `45405b834f` | [QA-CLEANUP] Remove: EmployeeEditPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/EmployeeExport.test.tsx` | `a436d664f1` | [QA-CLEANUP] Remove: EmployeeExport.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/EmployeeImport.test.tsx` | `8ab80e5439` | [QA-CLEANUP] Remove: EmployeeImport.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Employees.test.tsx` | `5a357670e9` | [QA-CLEANUP] Remove: Employees.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/EmployeesPage.test.tsx` | `5a965c1bae` | [QA-CLEANUP] Remove: EmployeesPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Error.test.tsx` | `9a18a5c95d` | [QA-CLEANUP] Remove: Error.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ExportHistoryPage.test.tsx` | `be2545b686` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/FeatureFlags.test.tsx` | `c1e6b95948` | [QA-CLEANUP] Remove: FeatureFlags.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Feedback.test.tsx` | `dcfdc686b8` | [QA-CLEANUP] Remove: Feedback.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ForbiddenPage.test.tsx` | `e3886729d1` | [QA-CLEANUP] Remove: ForbiddenPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ForgotPassword.test.tsx` | `77629fb170` | [QA-CLEANUP] Remove: ForgotPassword.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ForgotPasswordPage.test.tsx` | `09264cf4be` | [QA-CLEANUP] Remove: ForgotPasswordPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Gamification.test.tsx` | `d03a0684a0` | [QA-CLEANUP] Remove: Gamification.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/GeneralSettings.test.tsx` | `d38cc0d9b8` | [QA-CLEANUP] Remove: GeneralSettings.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/GeofenceCreate.test.tsx` | `72eb27bbb3` | [QA-CLEANUP] Remove: GeofenceCreate.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/GeofenceCreatePage.test.tsx` | `3adaa099e1` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/GeofenceDetailPage.test.tsx` | `0306dab683` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/GeofenceEdit.test.tsx` | `c2dea94b15` | [QA-CLEANUP] Remove: GeofenceEdit.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/GeofenceEditPage.test.tsx` | `67c060387d` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/GeofenceListPage.test.tsx` | `fd56302495` | cleanup: Remove orphan page test [QA-TURBO-2] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/GeofenceMap.test.tsx` | `d1b0a6d426` | cleanup: Remove duplicate test GeofenceMap.test.tsx [QA-DEEP | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Geofences.test.tsx` | `89f12ca0bb` | [QA-CLEANUP] Remove: Geofences.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Geofencing.test.tsx` | `bd0ecbfb2a` | [QA-CLEANUP] Remove: Geofencing.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/GlobalSearchPage.test.tsx` | `349edfd3c5` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Help.test.tsx` | `7bdabb66d1` | [QA-CLEANUP] Remove: Help.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/HelpContactPage.test.tsx` | `f45591cfaf` | [QA-CLEANUP] Remove: HelpContactPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/HelpFAQPage.test.tsx` | `9fd375dfd7` | [QA-CLEANUP] Remove: HelpFAQPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/HelpPage.test.tsx` | `a8e6370172` | [QA-CLEANUP] Remove: HelpPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Index.test.tsx` | `650e043958` | [QA-CLEANUP] Remove: Index.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Install.test.tsx` | `5f09bfef10` | [QA-CLEANUP] Remove: Install.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/IntegrationDetailPage.test.tsx` | `226a25b8c1` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/IntegrationSettings.test.tsx` | `799e708597` | [QA-CLEANUP] Remove: IntegrationSettings.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/IntegrationSetup.test.tsx` | `51ee93e6a3` | [QA-CLEANUP] Remove: IntegrationSetup.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Integrations.test.tsx` | `fad1793ab5` | [QA-CLEANUP] Remove: Integrations.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/IntegrationsPage.test.tsx` | `fb6957a2cb` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/InternetAccess.test.tsx` | `2a32650f8b` | [QA-CLEANUP] Remove: InternetAccess.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/InviteUserPage.test.tsx` | `fbc1590bca` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/LandingPage.test.tsx` | `60c5c2afa4` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/LicenseManagementPage.test.tsx` | `20670e2561` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/LiveActivityPage.test.tsx` | `d10fa5b4c5` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/LiveView.test.tsx` | `175699cc17` | [QA-CLEANUP] Remove: LiveView.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Login.test.tsx` | `69333e0ec4` | [QA-CLEANUP] Remove: Login.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/LoginPage.test.tsx` | `ff6089181b` | [QA-CLEANUP] Remove: LoginPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Logout.test.tsx` | `24494dbcbb` | [QA-CLEANUP] Remove: Logout.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Logs.test.tsx` | `201a3f79d6` | [QA-CLEANUP] Remove: Logs.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/MFASetupPage.test.tsx` | `411e649951` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Maintenance.test.tsx` | `56290f9f0f` | [QA-CLEANUP] Remove: Maintenance.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/MaintenancePage.test.tsx` | `2fcce5a728` | [QA-CLEANUP] Remove: MaintenancePage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/MessageTemplates.test.tsx` | `064d715d81` | [QA-CLEANUP] Remove: MessageTemplates.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Metrics.test.tsx` | `fa447f42ed` | [QA-CLEANUP] Remove: Metrics.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/MobileMonitoring.test.tsx` | `bb04e4528a` | [QA-CLEANUP] Remove: MobileMonitoring.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Monitoring.test.tsx` | `6a9c5415dd` | [QA-CLEANUP] Remove: Monitoring.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/MonitoringPolicies.test.tsx` | `b64b77a60e` | [QA-CLEANUP] Remove: MonitoringPolicies.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/MonitoringPoliciesPage.test.tsx` | `05421e6bbc` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/MonitoringRuleCreatePage.test.tsx` | `f4e8855945` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/MonitoringRuleDetailPage.test.tsx` | `ac06ccf955` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/MonitoringRulesPage.test.tsx` | `f46f4cda97` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/NotFound.test.tsx` | `9bb3370417` | cleanup: Remove duplicate NotFound [PHD-QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/NotFoundPage.test.tsx` | `d745d32c52` | [QA-CLEANUP] Remove: NotFoundPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/NotificationPreferencesPage.test.tsx` | `58577477ab` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/NotificationSettings.test.tsx` | `e79dc72bde` | [QA-CLEANUP] Remove: NotificationSettings.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Notifications.test.tsx` | `28dcba7a7b` | [QA-CLEANUP] Remove: Notifications.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Onboarding.test.tsx` | `756e444dbc` | [QA-CLEANUP] Remove: Onboarding.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/OnboardingPage.test.tsx` | `d50db13ac2` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Organization.test.tsx` | `76a8483d45` | [QA-CLEANUP] Remove: Organization.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/OrganizationSettingsPage.test.tsx` | `f53a5824ea` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Overview.test.tsx` | `37ed392eed` | [QA-CLEANUP] Remove: Overview.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/PasswordResetPage.test.tsx` | `289cb389ad` | cleanup: Remove orphan page test [QA-TURBO-3] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Permissions.test.tsx` | `a94fc1c0ee` | [QA-CLEANUP] Remove: Permissions.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Policies.test.tsx` | `9612535506` | [QA-CLEANUP] Remove: Policies.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/PoliciesPage.test.tsx` | `7d23b63cea` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/PolicyAcknowledgments.test.tsx` | `b02a09a5dd` | [QA-CLEANUP] Remove: PolicyAcknowledgments.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/PolicyCreate.test.tsx` | `f7d207fe10` | [QA-CLEANUP] Remove: PolicyCreate.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/PolicyEdit.test.tsx` | `84403e5dad` | [QA-CLEANUP] Remove: PolicyEdit.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Preferences.test.tsx` | `5730f9b129` | [QA-CLEANUP] Remove: Preferences.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Privacy.test.tsx` | `472dd38d18` | [QA-CLEANUP] Remove: Privacy.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/PrivacyPolicyPage.test.tsx` | `f30be1682d` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ProductivityComparison.test.tsx` | `ae6ebd3aba` | [QA-CLEANUP] Remove: ProductivityComparison.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Profile.test.tsx` | `48e1b5b986` | [QA-CLEANUP] Remove: Profile.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ProfileEdit.test.tsx` | `9057c2ab1b` | [QA-CLEANUP] Remove: ProfileEdit.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ProfileEditPage.test.tsx` | `d1471b4d56` | [QA-CLEANUP] Remove: ProfileEditPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ProfilePage.test.tsx` | `ef0cb5e110` | [QA-CLEANUP] Remove: ProfilePage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ProjectDetailPage.test.tsx` | `636e528cb4` | [QA-CLEANUP] Remove: ProjectDetailPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ProjectsPage.test.tsx` | `d779e74d88` | [QA-CLEANUP] Remove: ProjectsPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/RateLimitDashboard.test.tsx` | `7e58a79043` | [QA-CLEANUP] Remove: RateLimitDashboard.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/RateLimitDashboardPage.test.tsx` | `d810f665e2` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Register.test.tsx` | `71d2eddfc4` | [QA-CLEANUP] Remove: Register.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/RegisterPage.test.tsx` | `2d7284624b` | [QA-CLEANUP] Remove: RegisterPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ReportBuilder.test.tsx` | `e2180bdb79` | [QA-CLEANUP] Remove: ReportBuilder.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ReportBuilderPage.test.tsx` | `1e1b7e06d7` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ReportCreatePage.test.tsx` | `c22bb6f300` | [QA-CLEANUP] Remove: ReportCreatePage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ReportDetailPage.test.tsx` | `4ef93cc8e8` | [QA-CLEANUP] Remove: ReportDetailPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ReportExport.test.tsx` | `93b0900902` | [QA-CLEANUP] Remove: ReportExport.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ReportSchedule.test.tsx` | `2e32f6bf1b` | [QA-CLEANUP] Remove: ReportSchedule.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ReportSchedulePage.test.tsx` | `06bc488a76` | [QA-CLEANUP] Remove: ReportSchedulePage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ReportViewerPage.test.tsx` | `d5c39c2f0e` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Reports.test.tsx` | `1f8fa0362b` | [QA-CLEANUP] Remove: Reports.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ReportsPage.test.tsx` | `0ec8f4ccf3` | [QA-CLEANUP] Remove: ReportsPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ResetPassword.test.tsx` | `e2e5fb5f0d` | [QA-CLEANUP] Remove: ResetPassword.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ResetPasswordPage.test.tsx` | `4cae7bc17b` | [QA-CLEANUP] Remove: ResetPasswordPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/RoleCreate.test.tsx` | `6848345cf7` | [QA-CLEANUP] Remove: RoleCreate.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/RoleDetail.test.tsx` | `3319802b18` | [QA-CLEANUP] Remove: RoleDetail.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/RoleEdit.test.tsx` | `4331411c3f` | [QA-CLEANUP] Remove: RoleEdit.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/RoleManagementPage.test.tsx` | `01e47f7674` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Roles.test.tsx` | `7097d9def3` | [QA-CLEANUP] Remove: Roles.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SSOCallback.test.tsx` | `db29a0e9a5` | [QA-CLEANUP] Remove: SSOCallback.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ScheduleCreatePage.test.tsx` | `0690ae1456` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ScheduleDetailPage.test.tsx` | `5ac897fce2` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ScheduleEditPage.test.tsx` | `65fe764849` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ScheduledReports.test.tsx` | `8575b6b349` | [QA-CLEANUP] Remove: ScheduledReports.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SchedulesPage.test.tsx` | `fced8c3994` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ScreenshotDetail.test.tsx` | `c7934c654c` | [QA-CLEANUP] Remove: ScreenshotDetail.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ScreenshotDetailPage.test.tsx` | `5cfe7856e7` | [QA-CLEANUP] Remove: ScreenshotDetailPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Screenshots.test.tsx` | `67eaaf7053` | [QA-CLEANUP] Remove: Screenshots.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ScreenshotsPage.test.tsx` | `208103bf87` | [QA-CLEANUP] Remove: ScreenshotsPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Search.test.tsx` | `384525064d` | [QA-CLEANUP] Remove: Search.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Security.test.tsx` | `bf9605a982` | [QA-CLEANUP] Remove: Security.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SecurityDashboardPage.test.tsx` | `eff7af10c2` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SecuritySettings.test.tsx` | `cf6d454426` | [QA-CLEANUP] Remove: SecuritySettings.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SensitiveKeywords.test.tsx` | `16c4ab7c5c` | [QA-CLEANUP] Remove: SensitiveKeywords.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ServerErrorPage.test.tsx` | `11762c9eac` | [QA-CLEANUP] Remove: ServerErrorPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SessionDetailPage.test.tsx` | `bcd3affd2d` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SessionsPage.test.tsx` | `d74b84da31` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Settings.test.tsx` | `2e7d85087c` | [QA-CLEANUP] Remove: Settings.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SettingsAPIPage.test.tsx` | `96a470c2ba` | [QA-CLEANUP] Remove: SettingsAPIPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SettingsAuditLogPage.test.tsx` | `883739ec3d` | [QA-CLEANUP] Remove: SettingsAuditLogPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SettingsBillingPage.test.tsx` | `86a4640dba` | [QA-CLEANUP] Remove: SettingsBillingPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SettingsIntegrationsPage.test.tsx` | `1410346d6e` | [QA-CLEANUP] Remove: SettingsIntegrationsPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SettingsNotificationsPage.test.tsx` | `de9c275037` | [QA-CLEANUP] Remove: SettingsNotificationsPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SettingsPage.test.tsx` | `31dfe98d9c` | [QA-CLEANUP] Remove: SettingsPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SettingsProfilePage.test.tsx` | `05e29f1dd6` | [QA-CLEANUP] Remove: SettingsProfilePage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SettingsSecurityPage.test.tsx` | `fba50283e3` | [QA-CLEANUP] Remove: SettingsSecurityPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SettingsTeamPage.test.tsx` | `56e133b6a6` | [QA-CLEANUP] Remove: SettingsTeamPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Support.test.tsx` | `edf998a862` | [QA-CLEANUP] Remove: Support.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SystemHealth.test.tsx` | `9ca47a4557` | [QA-CLEANUP] Remove: SystemHealth.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/SystemHealthPage.test.tsx` | `a9a53aafdc` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/TeamCreate.test.tsx` | `daaf43bb5f` | [QA-CLEANUP] Remove: TeamCreate.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/TeamCreatePage.test.tsx` | `b59e9d7100` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/TeamDetail.test.tsx` | `321add330e` | [QA-CLEANUP] Remove: TeamDetail.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/TeamDetailPage.test.tsx` | `8a342f1c22` | [QA-CLEANUP] Remove: TeamDetailPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/TeamEdit.test.tsx` | `0d0022f7d7` | [QA-CLEANUP] Remove: TeamEdit.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/TeamEditPage.test.tsx` | `c6a7c60cba` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/TeamSettings.test.tsx` | `367526eb76` | [QA-CLEANUP] Remove: TeamSettings.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Teams.test.tsx` | `2c20a0ff59` | [QA-CLEANUP] Remove: Teams.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/TeamsPage.test.tsx` | `9bf4943f04` | [QA-CLEANUP] Remove: TeamsPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/TermsOfServicePage.test.tsx` | `53d7f07081` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Themes.test.tsx` | `5e1fcfec34` | [QA-CLEANUP] Remove: Themes.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Timeline.test.tsx` | `269a24ba3f` | [QA-CLEANUP] Remove: Timeline.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/TwoFactorAuth.test.tsx` | `2d946fdd8b` | [QA-CLEANUP] Remove: TwoFactorAuth.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/UserCreate.test.tsx` | `e5e6f3538b` | [QA-CLEANUP] Remove: UserCreate.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/UserCreatePage.test.tsx` | `7ad3685d23` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/UserDetail.test.tsx` | `57bb861afa` | [QA-CLEANUP] Remove: UserDetail.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/UserDetailPage.test.tsx` | `58eb8196a1` | [QA-CLEANUP] Remove: UserDetailPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/UserEdit.test.tsx` | `fa1c69a771` | [QA-CLEANUP] Remove: UserEdit.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/UserEditPage.test.tsx` | `1ef11cea1c` | cleanup: Remove orphan page test [QA-TURBO-4] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/UserInvitePage.test.tsx` | `4bf8e1b888` | [QA-CLEANUP] Remove: UserInvitePage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/UserManagement.test.tsx` | `70a0c9e843` | [QA-CLEANUP] Remove: UserManagement.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Users.test.tsx` | `cceafc7826` | [QA-CLEANUP] Remove: Users.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/UsersPage.test.tsx` | `b8b1deb768` | [QA-CLEANUP] Remove: UsersPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/VerifyEmail.test.tsx` | `46ef053b3a` | [QA-CLEANUP] Remove: VerifyEmail.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/VerifyEmailPage.test.tsx` | `8ccbd84451` | [QA-CLEANUP] Remove: VerifyEmailPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ViolationDetail.test.tsx` | `0d142bb999` | [QA-CLEANUP] Remove: ViolationDetail.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ViolationDetailPage.test.tsx` | `f5fcec52a7` | cleanup: Remove stub test [PHD-QA-TURBO-11] | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ViolationRuleCreate.test.tsx` | `72fd607ddd` | [QA-CLEANUP] Remove: ViolationRuleCreate.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/ViolationRules.test.tsx` | `094a1fbdaa` | [QA-CLEANUP] Remove: ViolationRules.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Violations.test.tsx` | `44cba889d7` | [QA-CLEANUP] Remove: Violations.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/Webhooks.test.tsx` | `faf84da928` | [QA-CLEANUP] Remove: Webhooks.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/WhatsAppIntegration.test.tsx` | `10c755f024` | [QA-CLEANUP] Remove: WhatsAppIntegration.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/WorkSchedules.test.tsx` | `58795900cc` | [QA-CLEANUP] Remove: WorkSchedules.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/__tests__/WorkSchedulesPage.test.tsx` | `2d17c0291c` | [QA-CLEANUP] Remove: WorkSchedulesPage.test.tsx | **A** | morto provado no proprio commit |
| `src/pages/dashboard/DashboardTooltip.tsx` | `cefc52fd25` | chore: remove DashboardTooltip orfao (#259) | **D** | andaime de outro produto, remocao deliberada |
| `src/pages/index.ts` | `9c4a63a86c` | Audited and cleaned codebase | **D** | andaime de outro produto, remocao deliberada |
| `src/parsers/csvParser.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/parsers/dateParser.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/parsers/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/parsers/jsonParser.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/parsers/queryParser.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/parsers/urlParser.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/parsers/xmlParser.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/partitioning/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/partitioning/manager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/partitioning/partitionManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/partitioning/partitioner.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/partitioning/pruning.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/partitioning/strategies.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/pentest/csrfTest.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/pentest/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/pentest/securityTest.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/pentest/sqlInjection.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/pentest/xssTest.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/permissions/PermissionGuard.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/permissions/abilities.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/permissions/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/permissions/permissions.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/permissions/policies.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/permissions/roles.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/permissions/usePermission.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/plugins/analytics.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/plugins/axios.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/plugins/dayjs.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/plugins/hotjar.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/plugins/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/plugins/sentry.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/podAffinity/antiAffinity.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/podAffinity/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/podAffinity/matcher.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/podAffinity/scheduler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/podDisruptionBudget/budget.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/podDisruptionBudget/controller.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/podDisruptionBudget/eviction.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/podDisruptionBudget/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/podDisruptionBudget/pdb.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/podSecurityPolicies/admission.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/podSecurityPolicies/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/podSecurityPolicies/policy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/podSecurityPolicies/validator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/policies/cookiePolicy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/policies/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/policies/policyManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/policies/privacyPolicy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/policies/securityPolicy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ports/inbound/employeePort.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ports/inbound/reportPort.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ports/inbound/userPort.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ports/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ports/outbound/cachePort.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ports/outbound/databasePort.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/ports/outbound/storagePort.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/prefetching/cache.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/prefetching/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/prefetching/predictor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/prefetching/prefetcher.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/preloading/hints.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/preloading/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/preloading/manager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/preloading/strategies.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/presenters/activityPresenter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/presenters/employeePresenter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/presenters/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/presenters/reportPresenter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/presenters/teamPresenter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/presenters/userPresenter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/priorityClasses/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/priorityClasses/manager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/priorityClasses/preemption.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/priorityClasses/scheduler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/processors/batchProcessor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/processors/csvProcessor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/processors/dataProcessor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/processors/excelProcessor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/processors/imageProcessor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/processors/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/processors/pdfProcessor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/processors/reportProcessor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/profiling/cpuProfiler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/profiling/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/profiling/memoryProfiler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/profiling/networkProfiler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/profiling/profilerReport.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/projections/activityProjection.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/projections/dashboardProjection.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/projections/employeeProjection.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/projections/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/projections/reportProjection.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/providers/AnalyticsProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/providers/AppProviders.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/providers/AuthProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/providers/FeatureFlagsProvider.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/providers/I18nProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/providers/ModalProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/providers/QueryProvider.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/providers/ThemeProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/providers/ToastProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/providers/__tests__/AnalyticsProvider.test.tsx` | `220d0c4928` | [QA-CLEANUP] Remove: AnalyticsProvider.test.tsx | **A** | morto provado no proprio commit |
| `src/providers/__tests__/FeatureFlagsProvider.test.tsx` | `a40dfd4da3` | [QA-CLEANUP] Remove: FeatureFlagsProvider.test.tsx | **A** | morto provado no proprio commit |
| `src/providers/__tests__/QueryProvider.test.tsx` | `8a63f85f78` | [QA-CLEANUP] Remove: QueryProvider.test.tsx | **A** | morto provado no proprio commit |
| `src/providers/__tests__/ThemeProvider.test.tsx` | `6afd86f7b2` | [QA-CLEANUP] Remove: ThemeProvider.test.tsx | **A** | morto provado no proprio commit |
| `src/providers/__tests__/index.test.tsx` | `e7fe569cd9` | [QA-CLEANUP] Remove: index.test.tsx | **A** | morto provado no proprio commit |
| `src/providers/__tests__/providers.test.tsx` | `4b1ac0ad62` | cleanup: Remove orphan test [PHD-QA-FINAL] | **A** | morto provado no proprio commit |
| `src/providers/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/providers/index.tsx` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/pubsub/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/pubsub/publisher.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/pubsub/pubsubManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/pubsub/subscriber.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/pubsub/topicManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/push/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/push/pushManager.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/push/pushPayload.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/push/pushScheduler.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/push/pushSubscription.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/pwa/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/pwa/installPrompt.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/pwa/manifest.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/useActivitiesQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/useAuthQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/useBillingQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/useEmployeesQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/useGeofencesQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/useIntegrationsQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/useNotificationsQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/useOrganizationQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/usePoliciesQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/useReportsQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/useScreenshotsQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/useTeamsQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/useUsersQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queries/useViolationsQuery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queryBuilder/builder.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queryBuilder/executor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queryBuilder/expressions.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queryBuilder/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queryOptimizer/analyzer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queryOptimizer/hints.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queryOptimizer/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queryOptimizer/optimizer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queues/emailQueue.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queues/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queues/jobQueue.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queues/notificationQueue.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queues/reportQueue.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/queues/syncQueue.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rabbitmq/channel.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rabbitmq/connection.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rabbitmq/exchange.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rabbitmq/exchanges.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rabbitmq/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rabbitmq/publisher.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rabbitmq/rpc.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rabbitmq/subscriber.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rateLimiter/FixedWindow.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rateLimiter/RateLimiter.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rateLimiter/SlidingWindow.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rateLimiter/TokenBucket.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rateLimiter/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rbac/authorizer.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rbac/bindings.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rbac/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rbac/roles.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/readReplica/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/readReplica/lagMonitor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/readReplica/loadBalancer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/readReplica/replicaManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/realtime/RealtimeProvider.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/realtime/broadcast.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/realtime/channels.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/realtime/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/realtime/presence.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/realtime/socket.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/realtime/useRealtime.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/recovery/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/recovery/recoveryPlan.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/recovery/recoveryService.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/recovery/recoveryTest.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/recovery/rollback.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/releases/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/releases/releaseManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/releases/releaseNotes.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/releases/semver.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/releases/tagManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/replication/conflictResolver.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/replication/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/replication/replicationLog.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/replication/replicator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/replication/syncManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repositories/activityRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repositories/baseRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repositories/employeeRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repositories/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repositories/reportRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repositories/screenshotRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repositories/teamRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repositories/userRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repositories/violationRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repository/baseRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repository/cacheRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repository/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repository/queryRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/repository/repository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/resourceQuotas/enforcement.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/resourceQuotas/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/resourceQuotas/quota.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/resourceQuotas/reporting.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/retry/ExponentialBackoff.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/retry/LinearBackoff.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/retry/RetryStrategy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/retry/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/riskManagement/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/riskManagement/riskAssessment.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/riskManagement/riskMatrix.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/riskManagement/riskMitigation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/riskManagement/riskReport.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/router/LazyRoutes.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/router/LazyRoutes.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/router/PrivateRoute.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/router/PublicRoute.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/router/index.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/router/routeConfig.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/router/routes.tsx` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rules/accessRules.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rules/businessRules.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rules/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rules/scheduleRules.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/rules/validationRules.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/saga/compensationManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/saga/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/saga/sagaBuilder.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/saga/sagaEvents.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/saga/sagaOrchestrator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/saga/sagaRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/saga/sagaStep.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sagaOrchestration/compensation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sagaOrchestration/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sagaOrchestration/orchestrator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sagaOrchestration/state.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sagaOrchestration/step.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sagas/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sagas/onboardingSaga.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sagas/reportGenerationSaga.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sagas/syncSaga.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sagas/violationSaga.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schedulers/cleanupScheduler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schedulers/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schedulers/notificationScheduler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schedulers/reportScheduler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schedulers/screenshotScheduler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schedulers/syncScheduler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/billing.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/employee.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/forgot-password.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/forgotPassword.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/geofence.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/integration.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/login.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/notification.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/organization.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/policy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/profile.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/register.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/report.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/reset-password.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/resetPassword.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/role.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/team.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/user.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/violation-rule.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/schemas/violationRule.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secretManagement/access.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secretManagement/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secretManagement/rotation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secretManagement/vault.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secrets/envLoader.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secrets/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secrets/keyRotation.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secrets/secretsManager.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secrets/vaultClient.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secretsManagement/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secretsManagement/secretAudit.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secretsManagement/secretPolicy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secretsManagement/secretRotation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/secretsManagement/vault.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/securityHeaders/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/securityHeaders/middleware.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/securityHeaders/policies.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/securityHeaders/validator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/securityScanner/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/securityScanner/reporter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/securityScanner/scanner.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/securityScanner/vulnerabilities.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/seeding/factory.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/seeding/faker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/seeding/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/seeding/seeder.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serializers/activitySerializer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serializers/dateSerializer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serializers/employeeSerializer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serializers/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serializers/reportSerializer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serializers/userSerializer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceAccounts/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceAccounts/manager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceAccounts/secrets.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceAccounts/tokens.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceCatalog/binding.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceCatalog/catalog.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceCatalog/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceCatalog/provisioner.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceDiscovery/client.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceDiscovery/discovery.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceDiscovery/healthChecker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceDiscovery/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceDiscovery/loadBalancer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceDiscovery/registry.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceMesh/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceMesh/mtls.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceMesh/proxy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceMesh/sidecar.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceMesh/telemetry.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceMesh/trafficPolicy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceMeshAdvanced/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceMeshAdvanced/observability.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceMeshAdvanced/proxy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceMeshAdvanced/traffic.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceRegistry/catalog.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceRegistry/health.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceRegistry/healthCheck.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceRegistry/heartbeat.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceRegistry/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceRegistry/registry.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceRegistry/watcher.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceWorkers/cacheStrategy.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceWorkers/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/serviceWorkers/networkStrategy.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/activity.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/activityService.test.ts` | `9575ac2d3e` | [QA-CLEANUP] Remove: activityService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/alertService.test.ts` | `638977c766` | [QA-CLEANUP] Remove: alertService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/analytics.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/analyticsService.test.ts` | `1b6f5b0240` | [QA-CLEANUP] Remove: analyticsService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/api.test.ts` | `613f6b6d99` | [QA-CLEANUP] Remove: api.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/apiKeyService.test.ts` | `447a27032a` | [QA-CLEANUP] Remove: apiKeyService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/auditLogService.test.ts` | `5d81ff2a9a` | [QA-CLEANUP] Remove: auditLogService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/auth.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/authService.test.ts` | `32d9928cd5` | [QA-CLEANUP] Remove: authService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/autoUpdater.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/axios-instance.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/billingService.test.ts` | `3aff1c0893` | [QA-CLEANUP] Remove: billingService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/cache.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/cacheService.test.ts` | `f1d4581b35` | [QA-CLEANUP] Remove: cacheService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/config.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/crypto.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/dashboardService.test.ts` | `11438156ad` | [QA-CLEANUP] Remove: dashboardService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/date.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/departmentService.test.ts` | `d34764b208` | [QA-CLEANUP] Remove: departmentService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/email.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/emailService.test.ts` | `bfa54129a4` | [QA-CLEANUP] Remove: emailService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/employee.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/employeeService.test.ts` | `360e09cf67` | [QA-CLEANUP] Remove: employeeService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/encryption.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/error-handler.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/eventBus.test.ts` | `68aef270b6` | [QA-CLEANUP] Remove: eventBus.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/exportService.test.ts` | `de8989b209` | [QA-CLEANUP] Remove: exportService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/fetch-wrapper.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/format.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/geofence.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/geofenceService.test.ts` | `f3704f5295` | [QA-CLEANUP] Remove: geofenceService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/geofencing.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/http.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/importService.test.ts` | `8000958c7e` | [QA-CLEANUP] Remove: importService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/index.test.ts` | `81ea720b28` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/indexed-db.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/integrationService.test.ts` | `48f29f1b7e` | [QA-CLEANUP] Remove: integrationService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/local-storage.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/logger.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/loggerService.test.ts` | `be64b58bee` | [QA-CLEANUP] Remove: loggerService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/mapbox.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/metricsService.test.ts` | `1b04a091ed` | [QA-CLEANUP] Remove: metricsService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/monitoring.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/notification.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/notificationService.test.ts` | `ca5ff6f53f` | [QA-CLEANUP] Remove: notificationService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/notifications.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/oauth.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/organization.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/policy.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/projectService.test.ts` | `4637bf5deb` | [QA-CLEANUP] Remove: projectService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/push.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/pushService.test.ts` | `791ed70a42` | [QA-CLEANUP] Remove: pushService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/queueService.test.ts` | `c2f01aee97` | [QA-CLEANUP] Remove: queueService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/realtime.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/report.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/reportService.test.ts` | `535ac4b7b2` | [QA-CLEANUP] Remove: reportService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/screenshot.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/screenshotService.test.ts` | `5e40577208` | [QA-CLEANUP] Remove: screenshotService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/secureStorage.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/session.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/settingsService.test.ts` | `8360f5b177` | [QA-CLEANUP] Remove: settingsService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/smartblur.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/storage.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/storageService.test.ts` | `38dd28ae4f` | [QA-CLEANUP] Remove: storageService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/subscriptionService.test.ts` | `37ad0042a9` | [QA-CLEANUP] Remove: subscriptionService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/supabase-client.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/sync.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/team.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/teamService.test.ts` | `966acf4b7c` | [QA-CLEANUP] Remove: teamService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/token.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/userService.test.ts` | `2d759a8981` | [QA-CLEANUP] Remove: userService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/validator.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/violation.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/violationService.test.ts` | `0ec8659907` | [QA-CLEANUP] Remove: violationService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/webhookService.test.ts` | `a450fa4a08` | [QA-CLEANUP] Remove: webhookService.test.ts | **A** | morto provado no proprio commit |
| `src/services/__tests__/websocket.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/__tests__/websocketService.test.ts` | `aa4aa82509` | [QA-CLEANUP] Remove: websocketService.test.ts | **A** | morto provado no proprio commit |
| `src/services/activity.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/activityService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/alertService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/analytics.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/analyticsService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/api.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/apiKeyService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/auditLogService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/auth.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/authService.ts` | `16dbceb5e7` | chore(lib): remove 4 modulos orfaos supersedidos por versoes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/axios-instance.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/billingService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/cache.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/cacheService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/crypto.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/dashboardService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/date.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/departmentService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/email.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/emailService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/employee.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/employeeService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/encryption.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/error-handler.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/eventBus.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/exportService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/fetch-wrapper.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/format.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/geofence.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/geofenceService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/http.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/importService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/index.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/indexed-db.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/integrationService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/local-storage.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/logger.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/loggerService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/mapbox.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/metricsService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/notification.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/notificationService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/oauth.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/organization.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/policy.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/projectService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/push.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/pushService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/queueService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/realtime.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/report.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/reportService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/screenshot.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/screenshotService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/session.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/settingsService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/storage.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/storageService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/subscriptionService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/supabase-client.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/team.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/teamService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/token.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/userService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/validator.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/violation.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/violationService.ts` | `8d3fae480e` | chore(hooks): remove 11 hooks e 1 servico sem nenhum consumi | **D** | andaime de outro produto, remocao deliberada |
| `src/services/webhookService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/services/websocket.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/services/websocketService.ts` | `9f51749595` | Migrate to Supabase and cleanup | **D** | andaime de outro produto, remocao deliberada |
| `src/sharding/consistentHash.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sharding/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sharding/rebalancer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sharding/router.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sharding/shardManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sharding/shardRouter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sidecar/adapter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sidecar/ambassador.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sidecar/configSidecar.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sidecar/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sidecar/loggingSidecar.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sidecar/proxySidecar.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sidecar/sidecarContainer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/siem/alerter.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/siem/analyzer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/siem/collector.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/siem/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/signing/documentSigner.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/signing/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/signing/jwtSigner.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/signing/keyPair.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/signing/signatureVerifier.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/slo/errorBudget.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/slo/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/slo/sloCalculator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/slo/sloDefinition.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/slo/sloReport.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/snapshots/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/snapshots/snapshotDiff.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/snapshots/snapshotManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/snapshots/snapshotRestore.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/snapshots/stateSnapshot.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/specification/compositeSpec.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/specification/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/specification/querySpec.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/specification/querySpecification.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/specification/specification.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/specification/specificationRepository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/specification/validationSpecification.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/statefulSets/controller.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/statefulSets/identity.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/statefulSets/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/statefulSets/storage.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/storage/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/storage/indexedDB.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/storage/localStorage.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/storage/secureStorage.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/storage/sessionStorage.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/__tests__/activityStore.test.ts` | `2d13b22071` | [QA-CLEANUP] Remove: activityStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/alertStore.test.ts` | `7709391b43` | [QA-CLEANUP] Remove: alertStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/analyticsStore.test.ts` | `1eb5a0b64c` | [QA-CLEANUP] Remove: analyticsStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/appStore.test.ts` | `081209c8b2` | [QA-CLEANUP] Remove: appStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/auditStore.test.ts` | `de7192616b` | [QA-CLEANUP] Remove: auditStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/authStore.test.ts` | `0daf5135c5` | [QA-CLEANUP] Remove: authStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/billingStore.test.ts` | `be48acbe61` | [QA-CLEANUP] Remove: billingStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/breadcrumbStore.test.ts` | `c1b63d0c41` | [QA-CLEANUP] Remove: breadcrumbStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/cacheStore.test.ts` | `17b44d1944` | [QA-CLEANUP] Remove: cacheStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/clipboardStore.test.ts` | `764f5b5b05` | [QA-CLEANUP] Remove: clipboardStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/commandStore.test.ts` | `630f037038` | [QA-CLEANUP] Remove: commandStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/dashboardStore.test.ts` | `cfaa5b4880` | [QA-CLEANUP] Remove: dashboardStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/departmentStore.test.ts` | `451d160f61` | [QA-CLEANUP] Remove: departmentStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/employeeStore.test.ts` | `d6f81d32b9` | [QA-CLEANUP] Remove: employeeStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/filterStore.test.ts` | `e0b22e393f` | [QA-CLEANUP] Remove: filterStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/geofenceStore.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/__tests__/index.test.ts` | `d6cbe806d4` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/integrationStore.test.ts` | `f187ee963b` | [QA-CLEANUP] Remove: integrationStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/modalStore.test.ts` | `2c6d0e632c` | [QA-CLEANUP] Remove: modalStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/notificationStore.test.ts` | `8ec8b1f7da` | [QA-CLEANUP] Remove: notificationStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/paginationStore.test.ts` | `aa5bfe2345` | [QA-CLEANUP] Remove: paginationStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/policyStore.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/__tests__/preferencesStore.test.ts` | `5fb6242a42` | [QA-CLEANUP] Remove: preferencesStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/projectStore.test.ts` | `9836f87938` | [QA-CLEANUP] Remove: projectStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/reportStore.test.ts` | `bb372ce0ab` | [QA-CLEANUP] Remove: reportStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/screenshotStore.test.ts` | `75fa68d747` | [QA-CLEANUP] Remove: screenshotStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/searchStore.test.ts` | `e66b5be0ea` | [QA-CLEANUP] Remove: searchStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/selectionStore.test.ts` | `f8cc2a6835` | [QA-CLEANUP] Remove: selectionStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/settingsStore.test.ts` | `a126fe6127` | [QA-CLEANUP] Remove: settingsStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/sidebarStore.test.ts` | `8abfc87f79` | [QA-CLEANUP] Remove: sidebarStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/sortStore.test.ts` | `e2e2874f6d` | [QA-CLEANUP] Remove: sortStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/teamStore.test.ts` | `4cd7f59d44` | [QA-CLEANUP] Remove: teamStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/themeStore.test.ts` | `dfc8c63675` | [QA-CLEANUP] Remove: themeStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/toastStore.test.ts` | `de1b9e3601` | [QA-CLEANUP] Remove: toastStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/uiStore.test.ts` | `485fc7193d` | [QA-CLEANUP] Remove: uiStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/userStore.test.ts` | `1645332a46` | [QA-CLEANUP] Remove: userStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/__tests__/violationStore.test.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/__tests__/websocketStore.test.ts` | `ffd4d13d2a` | [QA-CLEANUP] Remove: websocketStore.test.ts | **A** | morto provado no proprio commit |
| `src/stores/activityStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/alertStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/analyticsStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/appStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/auditStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/authStore.ts` | `3d5e8e5a3b` | Exposed front-end audit findings | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/billingStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/breadcrumbStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/cacheStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/clipboardStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/dashboardStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/departmentStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/employeeStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/filterStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/geofenceStore.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/integrationStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/modalStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/notificationStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/paginationStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/policyStore.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/preferencesStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/projectStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/reportStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/screenshotStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/searchStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/selectionStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/settingsStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/sidebarStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/sortStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/teamStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/themeStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/toastStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/userStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/violationStore.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/stores/websocketStore.ts` | `604591cfbb` | chore(stores): remove 32 stores zustand e o shim de helpers, | **D** | andaime de outro produto, remocao deliberada |
| `src/stories/A11yButton.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/A11yInput.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/AIStatsCards.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Accordion.stories.tsx` | `3a5a77a3d7` | cleanup: Remove orphan story [QA-TURBO-1] | **A** | morto provado no proprio commit |
| `src/stories/ActionButtons.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ActivityChart.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ActivityHeatmap.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ActivityStatsCards.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ActivityTimeline.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/AddApplicationDialog.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/AgentKeyCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/AgentKeyStats.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Alert.stories.tsx` | `2bffe82759` | cleanup: Remove orphan story [QA-TURBO-1] | **A** | morto provado no proprio commit |
| `src/stories/AlertDialog.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/AlertDialogV2.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/AlertItem.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/AlertSettingsPanel.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/AlertsChart.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ApplicationCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ApplicationRuleRow.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/AspectRatio.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/AspectRatioV2.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Avatar.stories.tsx` | `4ffff6593d` | [QA-CLEANUP] Remove: Avatar.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/Badge.stories.tsx` | `fdca1fa2ce` | [QA-CLEANUP] Remove: Badge.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/BlockedIPsList.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/BlockedIPsPanel.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Breadcrumb.stories.tsx` | `c25e7617e9` | cleanup: Remove orphan story [QA-TURBO-1] | **A** | morto provado no proprio commit |
| `src/stories/Button.stories.tsx` | `521d941081` | [QA-CLEANUP] Remove: Button.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/Calendar.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Card.stories.tsx` | `c4b6ebab1f` | [QA-CLEANUP] Remove: Card.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/Cards.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Carousel.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Chart.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ChartV2.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Checkbox.stories.tsx` | `c03b937aa2` | [QA-CLEANUP] Remove: Checkbox.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/Collapsible.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ColorPicker.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Command.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/CommandPalette.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ConfirmButton.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ConfirmDialog.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ContextMenu.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/CustomTooltip.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/DashboardCustomizer.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/DashboardSkeleton.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/DashboardStats.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/DataDisplay.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/DataGrid.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/DataTable.stories.tsx` | `fb73933226` | cleanup: Remove orphan story [QA-TURBO-1] | **A** | morto provado no proprio commit |
| `src/stories/DatePicker.stories.tsx` | `5358734491` | [QA-CLEANUP] Remove: DatePicker.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/DateRangePicker.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/DeviceAssignDialog.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/DeviceCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/DeviceStats.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Dialog.stories.tsx` | `1755abfc16` | [QA-CLEANUP] Remove: Dialog.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/Drawer.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Dropdown.stories.tsx` | `e887d20c09` | [QA-CLEANUP] Remove: Dropdown.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/DropdownMenu.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/EditApplicationDialog.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/EmployeeAlertItem.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/EmployeeFilters.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/EmployeeFormDialog.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/EmployeeMonitoringCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/EmployeeRow.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/EmployeeSchedulesTable.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/EmployeeStats.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/EmployeeStatsCards.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/EmployeeStatsComponent.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/EmployeeTable.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/EmployeeViolationsRanking.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/EmptyState.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ErrorBoundary.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ExportJobCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ExportStats.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/FileUpload.stories.tsx` | `a9cbab7876` | [QA-CLEANUP] Remove: FileUpload.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/FilterBar.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/FocusTrap.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Form.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/FormField.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/GamificationStats.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/GeofenceList.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/GeofenceStatsCards.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/GridList.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Header.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Headers.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/HoverCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/IconButton.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/InfoCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Input.stories.tsx` | `06ec096b7f` | [QA-CLEANUP] Remove: Input.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/InputOTP.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/KanbanBoard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/KeyboardShortcuts.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/KeyboardShortcutsHelp.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/KeystrokeActivityCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Label.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/LanguageSwitcher.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Leaderboard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/LiveRegion.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/LiveViewCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/LoadingSpinner.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/LoadingState.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/LoadingStates.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/LocationMap.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/MFAEnroll.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/MFASettings.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/MFAVerify.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Menu.stories.tsx` | `1edcf30128` | cleanup: Remove orphan story [QA-TURBO-1] | **A** | morto provado no proprio commit |
| `src/stories/Menubar.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/MobileDeviceCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/MobileDevicesMap.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Modal.stories.tsx` | `7f42cea1bf` | [QA-CLEANUP] Remove: Modal.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/MonitoringFilters.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/MonitoringNotice.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/MonitoringStatsCards.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/NavLink.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/NavigationMenu.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/NotificationsDropdown.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/NotificationsPanel.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/OvertimeRequestsList.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PWAInstallPrompt.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PageContainer.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PageHeader.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PageSkeletons.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Pagination.stories.tsx` | `f3e9dcf5c2` | [QA-CLEANUP] Remove: Pagination.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/PasswordStrengthMeter.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PermissionGate.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PieChart.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PolicyAcknowledgmentDialog.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PolicyAcknowledgmentsTable.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PolicyCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PolicyCardComponent.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PolicyFilters.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PolicyGate.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PolicyStatsCards.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/PolicyToggle.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Popover.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ProductivityCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ProductivityChart.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ProductivityStatsCards.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ProductivityTable.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ProductivityTableComponent.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Progress.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ProgressBar.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ProgressIndicator.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ProtectedRoute.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/QueryErrorBoundary.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Radio.stories.tsx` | `32d4fb79e1` | [QA-CLEANUP] Remove: Radio.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/RadioGroup.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/RateLimitLogsTable.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/RateLimitRealtimeAlerts.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/RateLimitSettingsPanel.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/RateLimitStats.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/RateLimitTrendsCharts.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/RealtimeActivityFilters.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/RealtimeClicksCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/RealtimeKeystrokesCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/RecentActivity.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/RecentViolations.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ReportCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ReportStats.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Resizable.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Responsive.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/RulesList.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/RulesListComponent.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/RulesStatsCards.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/SavedFiltersBar.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ScheduleFormDialog.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ScheduleStatsCards.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/SchedulesList.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/SchedulesListComponent.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ScreenCapturesCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ScrollArea.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/SearchAutocomplete.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/SearchInput.stories.tsx` | `06bb639f3a` | [QA-CLEANUP] Remove: SearchInput.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/SecurityEventCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/SecurityMetrics.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/SecurityStats.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Select.stories.tsx` | `b3dfd96c61` | [QA-CLEANUP] Remove: Select.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/Separator.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/SessionPlayback.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/SettingsAuditLog.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Sheet.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/SidebarMenu.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/SimpleDataTable.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/SimulateViolationButton.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Skeleton.stories.tsx` | `6028e6034f` | [QA-CLEANUP] Remove: Skeleton.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/SkipLink.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Slider.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Sonner.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Spinner.stories.tsx` | `ce602ab518` | [QA-CLEANUP] Remove: Spinner.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/StatCard.stories.tsx` | `1af57c0004` | [QA-CLEANUP] Remove: StatCard.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/StatusBadge.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Switch.stories.tsx` | `3049870d09` | [QA-CLEANUP] Remove: Switch.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/Table.stories.tsx` | `df11e53686` | [QA-CLEANUP] Remove: Table.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/Tabs.stories.tsx` | `0e629032af` | [QA-CLEANUP] Remove: Tabs.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/TeamCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/TeamCardComponent.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/TeamStatsCards.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/TemplateFilters.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/TemplatesList.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Textarea.stories.tsx` | `d14ff457a6` | cleanup: Remove orphan story [QA-TURBO-1] | **A** | morto provado no proprio commit |
| `src/stories/ThemeProvider.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ThemeToggle.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/TimeAgo.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/TimePicker.stories.tsx` | `0d622c0df2` | [QA-CLEANUP] Remove: TimePicker.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/Toast.stories.tsx` | `f772e4114b` | [QA-CLEANUP] Remove: Toast.stories.tsx | **A** | morto provado no proprio commit |
| `src/stories/Toaster.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Toggle.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ToggleGroup.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/Tooltip.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/TreeView.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/TrendIndicators.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/UserAvatar.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/UserCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/UserDisplay.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/UserStats.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ViolationCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ViolationCommentsPanel.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ViolationStatsCards.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ViolationsByEmployeeChart.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ViolationsBySeverityChart.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ViolationsByTypeChart.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ViolationsRealtimeTable.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ViolationsTrendChart.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/VirtualList.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/VirtualizedTable.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/VisuallyHidden.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/WebhookFormDialog.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/WebhooksList.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/WhatsAppConfigForm.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/WhatsAppStatsCards.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/a11y-button.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/a11y-input.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/accordion.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/alert-dialog.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/alert.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/aspect-ratio.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/avatar.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/badge.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/breadcrumb.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/calendar.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/card.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/carousel.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/chart.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/checkbox.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/collapsible.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/command.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/context-menu.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/dialog.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/drawer.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/dropdown-menu.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/form.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/hover-card.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/input-otp.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/input.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/label.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/menubar.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/navigation-menu.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/pagination.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/popover.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/progress.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/radio-group.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/resizable.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/scroll-area.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/select.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/separator.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/sheet.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/sidebar.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/skeleton.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/slider.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/sonner.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/spinner.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/switch.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/table.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/tabs.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/textarea.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/toast.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/toaster.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/toggle-group.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/toggle.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/tooltip.stories.tsx` | `8df7a10ad6` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ui/A11yButton.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ui/A11yInput.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ui/AlertDialog.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ui/AspectRatio.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ui/ContextMenu.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ui/DropdownMenu.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ui/HoverCard.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ui/InputOtp.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ui/NavigationMenu.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ui/RadioGroup.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ui/ScrollArea.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ui/Sidebar.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/stories/ui/ToggleGroup.stories.tsx` | `6168577126` | Changes | **A** | morto provado no proprio commit |
| `src/strangler/antiCorruption.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/strangler/facade.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/strangler/featureToggle.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/strangler/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/strangler/migrationManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/strangler/migrator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/strangler/router.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/strangler/stranglerFacade.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/strategies/authStrategy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/strategies/cacheStrategy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/strategies/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/strategies/notificationStrategy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/strategies/storageStrategy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/strategies/validationStrategy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/streamProcessing/aggregation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/streamProcessing/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/streamProcessing/operators.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/streamProcessing/processor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/streamProcessing/sink.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/streamProcessing/stream.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/streamProcessing/window.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/streamProcessing/windowing.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/styles/globals.css` | `7632488bd6` | Conduziu auditoria completa | **D** | andaime de outro produto, remocao deliberada |
| `src/sync/conflictResolver.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sync/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sync/syncManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sync/syncQueue.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/sync/syncStrategy.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/taintsTolerations/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/taintsTolerations/scheduler.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/taintsTolerations/taintManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/taintsTolerations/tolerationMatcher.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/telemetry/TelemetryProvider.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/telemetry/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/telemetry/logsExporter.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/telemetry/metricsCollector.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/templates/DashboardTemplate.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/templates/DetailTemplate.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/templates/EmptyTemplate.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/templates/ErrorTemplate.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/templates/FormTemplate.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/templates/ListTemplate.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/templates/PageTemplate.tsx` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/templates/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/test/a11y-helpers.ts` | `e3548174af` | [QA-CLEANUP] Remove: a11y-helpers.ts | **D** | andaime de outro produto, remocao deliberada |
| `src/test/custom-matchers.ts` | `8d8ce9df39` | [QA-CLEANUP] Remove: custom-matchers.ts | **D** | andaime de outro produto, remocao deliberada |
| `src/test/design-improvements.test.ts` | `3e07f44c54` | Changes | **A** | morto provado no proprio commit |
| `src/test/external-db-bridge.test.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **A** | morto provado no proprio commit |
| `src/test/factories/index.ts` | `cec3fa910c` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/test/fixtures/index.ts` | `cec3fa910c` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/test/handlers.ts` | `e8b66b8841` | [QA-CLEANUP] Remove: handlers.ts | **D** | andaime de outro produto, remocao deliberada |
| `src/test/index.ts` | `2e432a9b7c` | [QA-CLEANUP] Remove: index.ts | **D** | andaime de outro produto, remocao deliberada |
| `src/test/mock-data.ts` | `bf834e809d` | [QA-CLEANUP] Remove: mock-data.ts | **D** | andaime de outro produto, remocao deliberada |
| `src/test/rate-limit-alerts-contract.test.tsx` | `9efb814511` | fix(seguranca): painel de rate limit le a tabela que o limit | **A** | morto provado no proprio commit |
| `src/test/renderWithProviders.tsx` | `826a65c440` | [QA-CLEANUP] Remove: renderWithProviders.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/test/stats-card.test.tsx` | `9d15755289` | chore(ui): um só cartão de indicador e telas de administra | **A** | morto provado no proprio commit |
| `src/test/test-utils.tsx` | `cad72e8761` | [QA-CLEANUP] Remove: test-utils.tsx | **D** | andaime de outro produto, remocao deliberada |
| `src/test/useCountUp.test.ts` | `1f00deeb8d` | fix(formato): virgula nos decimais, dia/mes/ano nas datas e  | **C** | apagou o useCountUp; volta na #1051 |
| `src/test/utils/index.ts` | `cec3fa910c` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/theme/animations.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/theme/borders.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/theme/breakpoints.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/theme/colors.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/theme/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/theme/shadows.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/theme/spacing.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/theme/typography.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/threatIntelligence/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/threatIntelligence/iocManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/threatIntelligence/threatAnalyzer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/threatIntelligence/threatFeed.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/threatIntelligence/threatReport.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/threatModeling/analyzer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/threatModeling/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/threatModeling/mitigations.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/threatModeling/model.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/threatModeling/stride.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/timezone/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/timezone/timezoneConverter.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/timezone/timezoneDetector.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/timezone/timezoneManager.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/timezone/timezoneService.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tokenization/formats.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tokenization/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tokenization/tokenizer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tokenization/vault.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tracing/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tracing/propagator.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tracing/spanContext.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tracing/tracer.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tracing/tracingExporter.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tracking/conversionTracker.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tracking/eventTracker.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tracking/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tracking/pageTracker.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/tracking/userTracker.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/transformers/arrayTransformer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/transformers/dateTransformer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/transformers/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/transformers/numberTransformer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/transformers/objectTransformer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/transformers/stringTransformer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/twoFactor/backupCodes.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/twoFactor/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/twoFactor/qrCodeGenerator.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/twoFactor/totpGenerator.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/twoFactor/twoFactorService.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/__tests__/activity-types.test.ts` | `52d0d16e99` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/alert-types.test.ts` | `e457d065e0` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/analytics-types-extra.test.ts` | `be6c3fcc4b` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/api-types-extra.test.ts` | `eacc618264` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/api-types.test.ts` | `7c7e46907d` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/apiKey-types.test.ts` | `c07c2d4f23` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/application-types.test.ts` | `49a90cef56` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/async-types.test.ts` | `647dd40869` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/attachment-types.test.ts` | `f99903b68f` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/auditLog-types.test.ts` | `674a7f3359` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/auth-types-extra.test.ts` | `818cf7bad9` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/auth-types.test.ts` | `8219cfa06a` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/billing-types.test.ts` | `9f5c5f0233` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/category-types.test.ts` | `ad7f6deee9` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/chart-types.test.ts` | `e58a19b831` | cleanup: Remove orphan type test [QA-TURBO-5] | **A** | morto provado no proprio commit |
| `src/types/__tests__/comment-types.test.ts` | `2af66f0c5b` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/common-types.test.ts` | `35a862a57a` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/config-types.test.ts` | `9b748c084e` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/core-types.test.ts` | `50cfcc4f42` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/department-types.test.ts` | `6249cac137` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/device-types.test.ts` | `26b520e081` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/employee-types-extra.test.ts` | `8adaafd0fd` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/employee-types.test.ts` | `6e920c93e2` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/event-types.test.ts` | `3592d383f0` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/export-types.test.ts` | `1f8b9f66cb` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/filter-types.test.ts` | `a2b85425c6` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/form.test.ts` | `eafec92763` | [QA-CLEANUP] Remove: form.test.ts | **A** | morto provado no proprio commit |
| `src/types/__tests__/import.test.ts` | `1c627b7ac9` | [QA-CLEANUP] Remove: import.test.ts | **A** | morto provado no proprio commit |
| `src/types/__tests__/integration-types.test.ts` | `8e2821fcd3` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/monitoring-types.test.ts` | `ed22dda95c` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/notification-types.test.ts` | `d107dcdf08` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/organization-types.test.ts` | `ae0e42d9fa` | cleanup: Remove orphan type test [QA-TURBO-6] | **A** | morto provado no proprio commit |
| `src/types/__tests__/pagination.test.ts` | `8e27519125` | [QA-CLEANUP] Remove: pagination.test.ts | **A** | morto provado no proprio commit |
| `src/types/__tests__/permission-types.test.ts` | `16b97353a1` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/types/__tests__/project.test.ts` | `8b18ed99c2` | [QA-CLEANUP] Remove: project.test.ts | **A** | morto provado no proprio commit |
| `src/types/__tests__/report-types-extra.test.ts` | `ea60e0093e` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/types/__tests__/report-types.test.ts` | `a76c984ff4` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/types/__tests__/role-types.test.ts` | `6c1f2e1ef3` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/types/__tests__/screenshot-types.test.ts` | `6fc0aed688` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/types/__tests__/session-types.test.ts` | `640033511c` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/types/__tests__/settings-types.test.ts` | `7c9164256f` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/types/__tests__/sort.test.ts` | `f2758cea21` | [QA-CLEANUP] Remove: sort.test.ts | **A** | morto provado no proprio commit |
| `src/types/__tests__/subscription.test.ts` | `595a01a678` | [QA-CLEANUP] Remove: subscription.test.ts | **A** | morto provado no proprio commit |
| `src/types/__tests__/table.test.ts` | `221e9b79b1` | [QA-CLEANUP] Remove: table.test.ts | **A** | morto provado no proprio commit |
| `src/types/__tests__/tag.test.ts` | `579cd38260` | [QA-CLEANUP] Remove: tag.test.ts | **A** | morto provado no proprio commit |
| `src/types/__tests__/team-types.test.ts` | `d462125ccb` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/types/__tests__/timezone-types.test.ts` | `85e1cd6edf` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/types/__tests__/ui-types.test.ts` | `878317c4cf` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/types/__tests__/user.test.ts` | `ba413c5a93` | [QA-CLEANUP] Remove: user.test.ts | **A** | morto provado no proprio commit |
| `src/types/__tests__/utility-types.test.ts` | `4cbf46db70` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/types/__tests__/violation-types-extra.test.ts` | `ae055468c2` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/types/__tests__/violation-types.test.ts` | `1e1a6d45f0` | cleanup: Remove orphan test [QA-TURBO-7] | **A** | morto provado no proprio commit |
| `src/types/__tests__/webhook.test.ts` | `1d9f800652` | [QA-CLEANUP] Remove: webhook.test.ts | **A** | morto provado no proprio commit |
| `src/types/achievement.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/activity.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/address.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/agent.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/alert.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/analytics.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/api-key.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/api.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/audit-log.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/audit.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/backup.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/badge.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/billing.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/browser.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/cache.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/calendar.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/changelog.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/channel.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/chart-data.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/common.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/config.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/connector.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/cron.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/dashboard.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/database.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/department.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/device.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/email.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/employee.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/error.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/event.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/export.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/feature-flag.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/file.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/filter.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/gamification.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/geofence.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/history.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/import.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/index.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/integration.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/invoice.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/job.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/kpi.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/leaderboard.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/leave.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/location.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/message.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/metric.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/mfa.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/migration.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/monitoring.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/notification.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/oauth.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/organization.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/os.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/overtime.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/pagination.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/payment.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/permission.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/placeholder.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/plan.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/points.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/policy.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/position.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/preferences.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/push.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/queue.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/realtime.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/report.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/request.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/response.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/restore.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/role.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/rule.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/schedule.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/screenshot.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/search.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/security.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/session.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/settings.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/shift.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/socket.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/sort.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/sso.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/storage.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/subscription.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/sync.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/table-column.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/task.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/team.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/template.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/theme.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/token.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/user.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/validation.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/violation.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/types/webhook.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/unitOfWork/changeTracker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/unitOfWork/entityTracker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/unitOfWork/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/unitOfWork/repository.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/unitOfWork/transactionManager.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/unitOfWork/unitOfWork.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/useCases/auth/LoginUseCase.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/useCases/auth/LogoutUseCase.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/useCases/auth/RegisterUseCase.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/useCases/employees/CreateEmployeeUseCase.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/useCases/employees/DeleteEmployeeUseCase.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/useCases/employees/UpdateEmployeeUseCase.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/useCases/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/useCases/reports/GenerateReportUseCase.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/__tests__/accessibility.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/api.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/array.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/auth.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/browser.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/chunk.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/clipboard.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/cn.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/color.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/constants.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/crypto.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/currency.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/date.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/debounce.test.ts` | `6dbb92acc3` | cleanup: Remove duplicate debounce.test.ts [QA-CLEAN-12] | **A** | morto provado no proprio commit |
| `src/utils/__tests__/deepClone.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/dom.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/download.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/duration.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/error.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/event.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/eventEmitter.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/export.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/file.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/flatten.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/formatters.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/hash.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/helpers.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/i18n.test.ts` | `597feec8a4` | cleanup: Remove duplicate i18n.test.ts [QA-CLEAN-14] | **A** | morto provado no proprio commit |
| `src/utils/__tests__/image.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/import.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/index.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/logger.test.ts` | `44edb95779` | cleanup: Remove duplicate logger.test.ts [QA-CLEAN-14] | **A** | morto provado no proprio commit |
| `src/utils/__tests__/mask.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/memoize.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/notificationSound.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/number.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/object.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/omit.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/pdfExport.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/performance.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/pick.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/query.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/queue.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/random.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/rateLimit.test.ts` | `3b79f39084` | cleanup: Remove duplicate rateLimit.test.ts [QA-CLEAN-14] | **A** | morto provado no proprio commit |
| `src/utils/__tests__/regex.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/responsive.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/retry.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/sleep.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/sorting.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/storage.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/string.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/throttle.test.ts` | `8881af6159` | cleanup: Remove duplicate throttle.test.ts [QA-CLEAN-12] | **A** | morto provado no proprio commit |
| `src/utils/__tests__/timezone.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/unique.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/url.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/validation.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/__tests__/validators.test.ts` | `8c6f9968a1` | Changes | **A** | morto provado no proprio commit |
| `src/utils/accessibility.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/acknowledgmentReportPdf.ts` | `f73916eb7b` | feat(e174): retira exportacoes de dados das telas e prende a | **A** | morto provado no proprio commit |
| `src/utils/api.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/array.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/browser.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/utils/chunk.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/clipboard.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/color.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/constants.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/crypto.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/currency.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/date.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/utils/debounce.ts` | `dfc47372f4` | cleanup: Remove duplicate debounce.ts [QA-CLEAN-12] | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/deepClone.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/dom.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/download.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/duration.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/escalationAuditPdf.ts` | `f73916eb7b` | feat(e174): retira exportacoes de dados das telas e prende a | **A** | morto provado no proprio commit |
| `src/utils/event.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/eventEmitter.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/export.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/file.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/flatten.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/formatters.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/hash.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/helpers.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/i18n.ts` | `d9f028bb0a` | cleanup: Remove duplicate i18n.ts [QA-CLEAN-14] | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/image.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/import.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/index.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/liveViewReportPdf.ts` | `f73916eb7b` | feat(e174): retira exportacoes de dados das telas e prende a | **A** | morto provado no proprio commit |
| `src/utils/logger.ts` | `08803fa322` | cleanup: Remove duplicate logger.ts [QA-CLEAN-14] | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/mask.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/memoize.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/notificationSound.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/number.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/utils/object.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/omit.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/pdfExport.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/performance.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/pick.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/query.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/queue.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/random.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/rateLimit.ts` | `0978e17f59` | cleanup: Remove duplicate rateLimit.ts [QA-CLEAN-14] | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/regex.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/responsive.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/retry.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/sleep.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/sorting.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/storage.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/string.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/utils/throttle.ts` | `81d387d6fe` | cleanup: Remove duplicate throttle.ts [QA-CLEAN-12] | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/timezone.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/unique.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/url.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/validation.ts` | `6fe352b4da` | chore: remove seis arquivos mortos que duplicavam o debounce | **A** | morto provado no proprio commit |
| `src/utils/validators.ts` | `cf1361d2f6` | chore(utils): remove 43 utilitarios sem nenhum import (#674) | **D** | andaime de outro produto, remocao deliberada |
| `src/utils/violationsPdf.ts` | `f73916eb7b` | feat(e174): retira exportacoes de dados das telas e prende a | **A** | morto provado no proprio commit |
| `src/validations/__tests__/auth.test.ts` | `42d232cbb1` | cleanup: Remove duplicate validation auth.test.ts [QA-CLEAN- | **A** | morto provado no proprio commit |
| `src/validations/__tests__/employee.test.ts` | `b9e292b9be` | cleanup: Remove duplicate validation employee.test.ts [QA-CL | **A** | morto provado no proprio commit |
| `src/validations/__tests__/index.test.ts` | `5b74fbf445` | cleanup: Remove duplicate validation index.test.ts [QA-CLEAN | **A** | morto provado no proprio commit |
| `src/validations/auth.ts` | `59eea57d58` | cleanup: Remove duplicate validation auth.ts [QA-CLEAN-11] | **D** | andaime de outro produto, remocao deliberada |
| `src/validations/employee.ts` | `3cd8698b36` | cleanup: Remove duplicate validation employee.ts [QA-CLEAN-1 | **D** | andaime de outro produto, remocao deliberada |
| `src/validations/index.ts` | `dc99c2fca5` | cleanup: Remove duplicate validation index.ts [QA-CLEAN-11] | **D** | andaime de outro produto, remocao deliberada |
| `src/validatorSchemas/activitySchema.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validatorSchemas/employeeSchema.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validatorSchemas/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validatorSchemas/loginSchema.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validatorSchemas/registerSchema.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validatorSchemas/reportSchema.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validatorSchemas/teamSchema.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validatorSchemas/userSchema.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/__tests__/auth.test.ts` | `2dc2c65bff` | [QA-CLEANUP] Remove: auth.test.ts | **A** | morto provado no proprio commit |
| `src/validators/__tests__/cnpjValidator.test.ts` | `682a3cd3f1` | cleanup: Remove orphan validator test [QA-V7-1] | **A** | morto provado no proprio commit |
| `src/validators/__tests__/cpfValidator.test.ts` | `057b81bdc2` | cleanup: Remove orphan validator test [QA-V7-1] | **A** | morto provado no proprio commit |
| `src/validators/__tests__/emailValidator.test.ts` | `95fac92c11` | cleanup: Remove orphan validator test [QA-V7-1] | **A** | morto provado no proprio commit |
| `src/validators/__tests__/employee.test.ts` | `93e4c7acf8` | [QA-CLEANUP] Remove: employee.test.ts | **A** | morto provado no proprio commit |
| `src/validators/__tests__/index.test.ts` | `bf4a163b59` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `src/validators/__tests__/phoneValidator.test.ts` | `47a62a8f5b` | cleanup: Remove orphan validator test [QA-V7-1] | **A** | morto provado no proprio commit |
| `src/validators/__tests__/report.test.ts` | `bf0ab80c44` | [QA-CLEANUP] Remove: report.test.ts | **A** | morto provado no proprio commit |
| `src/validators/__tests__/settings.test.ts` | `7c28308133` | [QA-CLEANUP] Remove: settings.test.ts | **A** | morto provado no proprio commit |
| `src/validators/__tests__/urlValidator.test.ts` | `e3a5083d3f` | cleanup: Remove orphan validator test [QA-V7-1] | **A** | morto provado no proprio commit |
| `src/validators/auth.ts` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/cnpj.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/cnpjValidator.ts` | `34efbfc34b` | cleanup: Remove empty file [QA-TURBO-9] | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/common.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/cpf.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/cpfValidator.ts` | `c911fc3886` | cleanup: Remove empty file [QA-TURBO-9] | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/date.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/dateValidator.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/email.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/emailValidator.ts` | `5bf49cda61` | cleanup: Remove empty file [QA-TURBO-9] | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/employee.ts` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/index.ts` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/password.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/phone.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/phoneValidator.ts` | `2c6c1dee80` | cleanup: Remove empty file [QA-TURBO-9] | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/report.ts` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/settings.ts` | `72fa52e640` | Massive repo cleanup and prune | **D** | andaime de outro produto, remocao deliberada |
| `src/validators/urlValidator.ts` | `912e4b3d59` | cleanup: Remove empty file [QA-TURBO-9] | **D** | andaime de outro produto, remocao deliberada |
| `src/valueObjects/CNPJ.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/valueObjects/CPF.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/valueObjects/DateRange.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/valueObjects/Email.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/valueObjects/Money.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/valueObjects/Password.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/valueObjects/Phone.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/valueObjects/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/version.ts` | `4e6769ee2b` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/viewModels/ActivityViewModel.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/viewModels/DashboardViewModel.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/viewModels/EmployeeListViewModel.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/viewModels/ReportViewModel.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/viewModels/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/vpa/admission.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/vpa/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/vpa/recommender.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/vpa/updater.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/vulnerability/cveChecker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/vulnerability/dependencyAudit.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/vulnerability/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/vulnerability/vulnReport.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/vulnerability/vulnScanner.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/webhookManager/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/webhookManager/webhookDispatcher.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/webhookManager/webhookRegistry.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/webhookManager/webhookRetry.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/webhookManager/webhookValidator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/workers/analyticsWorker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/workers/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/workers/notificationWorker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/workers/reportWorker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/workers/screenshotWorker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/workers/syncWorker.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/workflowAutomation/conditionEvaluator.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/workflowAutomation/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/workflowAutomation/stepExecutor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/workflowAutomation/workflowEngine.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/workflowAutomation/workflowMonitor.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/xssAdvanced/detector.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/xssAdvanced/encoder.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/xssAdvanced/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/xssAdvanced/sanitizer.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/zeroTrust/contextualAccess.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/zeroTrust/continuousAuth.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/zeroTrust/index.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/zeroTrust/microSegmentation.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `src/zeroTrust/trustVerifier.ts` | `94a3a0ed37` | Changes | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/__tests__/analytics-dashboard.test.ts` | `99b9258526` | cleanup: Remove orphan supabase test [QA-V3-1] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/analytics-productivity.test.ts` | `7c7a1126de` | cleanup: Remove orphan supabase test [QA-V3-1] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/analytics-violations.test.ts` | `69033bd742` | cleanup: Remove orphan supabase test [QA-V3-1] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/audit-log.test.ts` | `3c09ea6cd1` | cleanup: Remove orphan supabase test [QA-V3-1] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/auth-login.test.ts` | `61648d303a` | cleanup: Remove orphan supabase test [QA-V3-1] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/auth-logout.test.ts` | `c9cef41de1` | cleanup: Remove orphan supabase test [QA-V3-1] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/auth-refresh.test.ts` | `84dc2b687a` | cleanup: Remove orphan supabase test [QA-V3-1] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/auth-register.test.ts` | `b5d4aff1c5` | cleanup: Remove orphan supabase test [QA-V3-1] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/auth-verify-2fa.test.ts` | `6b7ef87f0d` | cleanup: Remove orphan supabase test [QA-V3-1] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/employees-create.test.ts` | `b5935117c3` | cleanup: Remove orphan supabase test [QA-V3-1] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/employees-delete.test.ts` | `a343422c64` | cleanup: Remove orphan supabase test [QA-V3-1] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/employees-list.test.ts` | `6a5dbb0d04` | cleanup: Remove orphan supabase test [QA-V3-2] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/employees-update.test.ts` | `e477d6c707` | cleanup: Remove orphan supabase test [QA-V3-2] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/export-data.test.ts` | `82c3aa2e9f` | cleanup: Remove orphan supabase test [PHD-QA-2] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/health.test.ts` | `e6ad95769a` | cleanup: Remove orphan supabase test [PHD-QA-2] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/import-data.test.ts` | `8c031cc37b` | cleanup: Remove orphan supabase test [QA-V3-2] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/notifications.test.ts` | `8cb6c15a80` | cleanup: Remove orphan supabase test [PHD-QA-2] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/reports-download.test.ts` | `3bb10e4a32` | cleanup: Remove orphan supabase test [QA-V3-2] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/reports-generate.test.ts` | `5d78887e3f` | cleanup: Remove orphan supabase test [QA-V3-2] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/settings-get.test.ts` | `7c36d98bab` | cleanup: Remove orphan supabase test [QA-V3-2] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/settings-update.test.ts` | `b40ec32bac` | cleanup: Remove orphan supabase test [QA-V3-2] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/violations-create.test.ts` | `deba9033ce` | cleanup: Remove orphan supabase test [QA-V3-2] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/violations-list.test.ts` | `bf142db263` | cleanup: Remove orphan supabase test [QA-V3-2] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/violations-update.test.ts` | `70007a13d7` | cleanup: Remove orphan supabase test [QA-V3-2] | **A** | morto provado no proprio commit |
| `supabase/functions/__tests__/webhooks.test.ts` | `0cb256eb46` | cleanup: Remove orphan supabase test [QA-V3-2] | **A** | morto provado no proprio commit |
| `supabase/functions/agent-collector/index.test.ts` | `f103d9d7e9` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/aggregate-metrics/__tests__/aggregate-metrics.test.ts` | `d1e26f9272` | cleanup: Remove orphan function test [QA-V3-3] | **A** | morto provado no proprio commit |
| `supabase/functions/analyze-activity/__tests__/analyze-activity.test.ts` | `c1b340dc65` | [QA-CLEANUP] Remove: analyze-activity.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/analyze-activity/index.test.ts` | `c8ba1e30e6` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/archive-data/__tests__/archive-data.test.ts` | `7cff3be6a3` | [QA-CLEANUP] Remove: archive-data.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/archive-data/index.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/archive-data/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/audit-export/__tests__/audit-export.test.ts` | `8bb08d2c1a` | [QA-CLEANUP] Remove: audit-export.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/audit-export/index.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/audit-export/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/auto-categorize/__tests__/auto-categorize.test.ts` | `d0612bc9e6` | [QA-CLEANUP] Remove: auto-categorize.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/auto-categorize/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/award-badge/__tests__/award-badge.test.ts` | `54b4826145` | cleanup: Remove orphan function test [QA-V3-3] | **A** | morto provado no proprio commit |
| `supabase/functions/backup-data/__tests__/backup-data.test.ts` | `903908ad72` | [QA-CLEANUP] Remove: backup-data.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/backup-data/index.test.ts` | `c899cbbd8a` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/backup-data/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/batch-notifications/__tests__/batch-notifications.test.ts` | `94e7f6d1f3` | [QA-CLEANUP] Remove: batch-notifications.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/batch-notifications/index.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/batch-notifications/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/behavior-pattern/__tests__/behavior-pattern.test.ts` | `f52adbcf98` | [QA-CLEANUP] Remove: behavior-pattern.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/behavioral-baseline-builder/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/bulk-update/index.test.ts` | `a763e96b13` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/bulk-update/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/calculate-analytics/__tests__/calculate-analytics.test.ts` | `3a8d2dd045` | cleanup: Remove orphan function test [QA-V3-3] | **A** | morto provado no proprio commit |
| `supabase/functions/calculate-productivity/__tests__/calculate-productivity.test.ts` | `1191872b2e` | [QA-CLEANUP] Remove: calculate-productivity.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/calculate-productivity/index.test.ts` | `0651ecf709` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/calculate-productivity/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/check-compliance/__tests__/check-compliance.test.ts` | `ffc5bfa70b` | cleanup: Remove orphan function test [QA-V3-3] | **A** | morto provado no proprio commit |
| `supabase/functions/check-feature-flag/__tests__/check-feature-flag.test.ts` | `7b0db51d61` | cleanup: Remove orphan function test [QA-V3-3] | **A** | morto provado no proprio commit |
| `supabase/functions/check-geofence/index.test.ts` | `d2c01fddde` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/check-health/__tests__/check-health.test.ts` | `bf23d2cf7a` | cleanup: Remove orphan function test [QA-V3-3] | **A** | morto provado no proprio commit |
| `supabase/functions/check-overtime/__tests__/check-overtime.test.ts` | `31b3e61a5b` | cleanup: Remove orphan function test [QA-V3-3] | **A** | morto provado no proprio commit |
| `supabase/functions/check-rate-limit/__tests__/check-rate-limit.test.ts` | `dbbc54f4e7` | cleanup: Remove orphan function test [QA-V3-3] | **A** | morto provado no proprio commit |
| `supabase/functions/cleanup-old-data/__tests__/cleanup-old-data.test.ts` | `54696e2cf5` | cleanup: Remove orphan function test [QA-V3-3] | **A** | morto provado no proprio commit |
| `supabase/functions/cleanup-rate-limit-logs/index.test.ts` | `3482cf6fab` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/cleanup-rate-limit-logs/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/cleanup-sessions/__tests__/cleanup-sessions.test.ts` | `36f467a152` | [QA-CLEANUP] Remove: cleanup-sessions.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/cleanup-sessions/index.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/cleanup-sessions/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/collect-metrics/__tests__/collect-metrics.test.ts` | `f4c1947627` | cleanup: Remove orphan function test [QA-V3-3] | **A** | morto provado no proprio commit |
| `supabase/functions/compress-screenshots/__tests__/compress-screenshots.test.ts` | `3b90ae0474` | [QA-CLEANUP] Remove: compress-screenshots.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/compress-screenshots/index.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/compress-screenshots/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/create-monthly-partitions/index.test.ts` | `bab4723e89` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/create-monthly-partitions/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/create-organization/__tests__/create-organization.test.ts` | `0291fc4e94` | cleanup: Remove orphan function test [QA-V3-3] | **A** | morto provado no proprio commit |
| `supabase/functions/daily-summary/__tests__/daily-summary.test.ts` | `9750e5da11` | [QA-CLEANUP] Remove: daily-summary.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/daily-summary/index.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/daily-summary/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/decrypt-data/__tests__/decrypt-data.test.ts` | `0e14829ea8` | cleanup: Remove orphan function test [QA-V3-3] | **A** | morto provado no proprio commit |
| `supabase/functions/delete-user-data/__tests__/delete-user-data.test.ts` | `f81bf49207` | [QA-CLEANUP] Remove: delete-user-data.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/delete-user-data/index.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/delete-user-data/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/detect-anomaly/__tests__/detect-anomaly.test.ts` | `49bc61953a` | cleanup: Remove orphan function test [QA-V3-3] | **A** | morto provado no proprio commit |
| `supabase/functions/detect-violation/__tests__/detect-violation.test.ts` | `670531ff84` | cleanup: Remove orphan function test [QA-V3-4] | **A** | morto provado no proprio commit |
| `supabase/functions/enable-mfa/__tests__/enable-mfa.test.ts` | `6c13126e85` | cleanup: Remove orphan function test [QA-V3-4] | **A** | morto provado no proprio commit |
| `supabase/functions/encrypt-data/__tests__/encrypt-data.test.ts` | `53b724aeff` | cleanup: Remove orphan function test [QA-V3-4] | **A** | morto provado no proprio commit |
| `supabase/functions/export-data/__tests__/export-data.test.ts` | `1e4424f0bd` | [QA-CLEANUP] Remove: export-data.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/export-data/index.test.ts` | `b3eaf56ade` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/generate-ai-insights/__tests__/generate-ai-insights.test.ts` | `9bcc22245e` | cleanup: Remove orphan function test [QA-V3-4] | **A** | morto provado no proprio commit |
| `supabase/functions/generate-api-key/__tests__/generate-api-key.test.ts` | `557eeea2fb` | [QA-CLEANUP] Remove: generate-api-key.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/generate-api-key/index.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/generate-api-key/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/generate-insights/__tests__/generate-insights.test.ts` | `ba32067ede` | [QA-CLEANUP] Remove: generate-insights.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/generate-invoice/__tests__/generate-invoice.test.ts` | `e33a9a4ebd` | cleanup: Remove orphan function test [QA-V3-4] | **A** | morto provado no proprio commit |
| `supabase/functions/generate-key/__tests__/generate-key.test.ts` | `0d7531ea03` | cleanup: Remove orphan function test [QA-V3-4] | **A** | morto provado no proprio commit |
| `supabase/functions/generate-recommendations/__tests__/generate-recommendations.test.ts` | `bcc91501b8` | cleanup: Remove orphan function test [QA-V3-4] | **A** | morto provado no proprio commit |
| `supabase/functions/generate-report/__tests__/generate-report.test.ts` | `8da18d34a4` | [QA-CLEANUP] Remove: generate-report.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/generate-report/index.test.ts` | `25c301883a` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/get-dashboard-stats/__tests__/get-dashboard-stats.test.ts` | `8c32b71fff` | [QA-CLEANUP] Remove: get-dashboard-stats.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/get-dashboard-stats/index.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/get-dashboard-stats/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/get-employee-schedule/index.test.ts` | `d2d22ab3e7` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/get-employee-schedule/index.ts` | `0e3b73ab6a` | chore: remove as duas edges sem chamador (escala e timeline  | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/get-employee-timeline/__tests__/get-employee-timeline.test.ts` | `4d38b06466` | [QA-CLEANUP] Remove: get-employee-timeline.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/get-employee-timeline/index.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/get-employee-timeline/index.ts` | `0e3b73ab6a` | chore: remove as duas edges sem chamador (escala e timeline  | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/get-mapbox-token/index.test.ts` | `5a79788b1b` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/get-policies/index.test.ts` | `21cc1287ad` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/get-policies/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/health-check/index.test.ts` | `6d05aa01f6` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/health/index.test.ts` | `555cd44c0b` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/import-data/__tests__/import-data.test.ts` | `5f3ee4ab85` | cleanup: Remove orphan function test [QA-V3-4] | **A** | morto provado no proprio commit |
| `supabase/functions/import-employees/index.test.ts` | `1a2702bace` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/import-employees/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/invite-user/__tests__/invite-user.test.ts` | `893dc327d2` | [QA-CLEANUP] Remove: invite-user.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/invite-user/index.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/invite-user/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/log-audit/__tests__/log-audit.test.ts` | `ccb24bf4af` | cleanup: Remove orphan function test [QA-V3-4] | **A** | morto provado no proprio commit |
| `supabase/functions/log-event/__tests__/log-event.test.ts` | `0b22fbb065` | cleanup: Remove orphan function test [QA-V3-4] | **A** | morto provado no proprio commit |
| `supabase/functions/merge-employees/__tests__/merge-employees.test.ts` | `9bed1f434c` | [QA-CLEANUP] Remove: merge-employees.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/merge-employees/index.test.ts` | `cec3fa910c` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/merge-employees/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/migrate-helper/index.ts` | `77dac939f2` | chore(security): remove migrate-helper e scripts com credenc | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/mobile-collector/index.test.ts` | `1ffacd2207` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/natural-language-query/__tests__/natural-language-query.test.ts` | `7726616468` | [QA-CLEANUP] Remove: natural-language-query.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/notify-mobile-violation/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/notify-new-device/__tests__/notify-new-device.test.ts` | `71ef1954be` | [QA-CLEANUP] Remove: notify-new-device.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/ocr-screenshot/index.test.ts` | `f8f1979c20` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/predict-anomaly/__tests__/predict-anomaly.test.ts` | `428a78b9a9` | [QA-CLEANUP] Remove: predict-anomaly.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/predict-productivity/__tests__/predict-productivity.test.ts` | `376aab9ed3` | cleanup: Remove orphan function test [QA-V3-4] | **A** | morto provado no proprio commit |
| `supabase/functions/process-bulk-import/index.test.ts` | `965ac8e5ef` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/process-bulk-import/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/process-gamification/__tests__/process-gamification.test.ts` | `d237305fa8` | cleanup: Remove orphan function test [QA-V3-4] | **A** | morto provado no proprio commit |
| `supabase/functions/process-nlp/__tests__/process-nlp.test.ts` | `cd8af0db8f` | cleanup: Remove orphan function test [QA-V3-4] | **A** | morto provado no proprio commit |
| `supabase/functions/process-notification/__tests__/process-notification.test.ts` | `58a0bb17d2` | cleanup: Remove orphan function test [QA-V3-5] | **A** | morto provado no proprio commit |
| `supabase/functions/process-payment/__tests__/process-payment.test.ts` | `cd7e4fc6aa` | cleanup: Remove orphan function test [QA-V3-5] | **A** | morto provado no proprio commit |
| `supabase/functions/process-schedule/__tests__/process-schedule.test.ts` | `b36b1181db` | cleanup: Remove orphan function test [QA-V3-5] | **A** | morto provado no proprio commit |
| `supabase/functions/process-screenshot/__tests__/process-screenshot.test.ts` | `eb9195958a` | [QA-CLEANUP] Remove: process-screenshot.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/process-screenshot/index.test.ts` | `28ea102ed3` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/process-screenshot/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/process-violation-alert/index.test.ts` | `d05627eaf1` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/process-webhook/__tests__/process-webhook.test.ts` | `76ebe44515` | cleanup: Remove orphan function test [QA-V3-5] | **A** | morto provado no proprio commit |
| `supabase/functions/recalculate-metrics/index.test.ts` | `1758ebf2af` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/recalculate-metrics/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/refresh-session/__tests__/refresh-session.test.ts` | `df8ceccc48` | cleanup: Remove orphan function test [QA-V3-5] | **A** | morto provado no proprio commit |
| `supabase/functions/refresh-tokens/index.test.ts` | `1bb0503b07` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/refresh-tokens/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/request-overtime/index.test.ts` | `84c68da1a7` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/request-overtime/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/reset-password/__tests__/reset-password.test.ts` | `c72e0ddcf8` | [QA-CLEANUP] Remove: reset-password.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/reset-password/index.test.ts` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/reset-password/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/restore-backup/__tests__/restore-backup.test.ts` | `dc0c6187fa` | cleanup: Remove orphan function test [QA-V3-5] | **A** | morto provado no proprio commit |
| `supabase/functions/rotate-api-keys/__tests__/rotate-api-keys.test.ts` | `1984817045` | [QA-CLEANUP] Remove: rotate-api-keys.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/rotate-api-keys/index.test.ts` | `9b152f0891` | Changes | **A** | morto provado no proprio commit |
| `supabase/functions/rotate-api-keys/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/rotate-secrets/__tests__/rotate-secrets.test.ts` | `61d0b0a3f8` | cleanup: Remove orphan function test [QA-V3-5] | **A** | morto provado no proprio commit |
| `supabase/functions/search-activities/index.test.ts` | `35e4eea1d6` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/search-activities/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/send-alert/__tests__/send-alert.test.ts` | `320cd9dc41` | cleanup: Remove orphan function test [QA-V3-5] | **A** | morto provado no proprio commit |
| `supabase/functions/send-email-notification/index.test.ts` | `fb4df8f649` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/send-email/__tests__/send-email.test.ts` | `3d82b123dd` | cleanup: Remove orphan function test [QA-V3-5] | **A** | morto provado no proprio commit |
| `supabase/functions/send-password-reset/__tests__/send-password-reset.test.ts` | `e610777191` | [QA-CLEANUP] Remove: send-password-reset.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/send-push-notification/index.test.ts` | `9589ba39be` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/send-push/__tests__/send-push.test.ts` | `e505204529` | cleanup: Remove orphan function test [QA-V3-5] | **A** | morto provado no proprio commit |
| `supabase/functions/send-rate-limit-alert/index.test.ts` | `599985af8e` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/send-rate-limit-alert/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/send-reminder/__tests__/send-reminder.test.ts` | `cc2698059e` | cleanup: Remove orphan function test [QA-V3-5] | **A** | morto provado no proprio commit |
| `supabase/functions/send-scheduled-report/index.test.ts` | `53451a09b7` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/send-slack-notification/index.test.ts` | `41c799fc65` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/send-slack/__tests__/send-slack.test.ts` | `83b1375b6a` | cleanup: Remove orphan function test [QA-V3-5] | **A** | morto provado no proprio commit |
| `supabase/functions/send-sms/__tests__/send-sms.test.ts` | `a69e44b47c` | cleanup: Remove orphan function test [QA-V3-5] | **A** | morto provado no proprio commit |
| `supabase/functions/send-webhook/index.test.ts` | `4c08dcf62d` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/send-whatsapp/__tests__/send-whatsapp.test.ts` | `2f784ee6ad` | [QA-CLEANUP] Remove: send-whatsapp.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/send-whatsapp/index.test.ts` | `9587f02111` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/sentiment-analysis/__tests__/sentiment-analysis.test.ts` | `cedd377b18` | [QA-CLEANUP] Remove: sentiment-analysis.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/sentiment-analysis/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/smart-recommendations/__tests__/smart-recommendations.test.ts` | `65e6ba97b0` | [QA-CLEANUP] Remove: smart-recommendations.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/summarize-activity/__tests__/summarize-activity.test.ts` | `ca1cba7bd6` | [QA-CLEANUP] Remove: summarize-activity.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/sync-calendar/__tests__/sync-calendar.test.ts` | `8955fb9c49` | cleanup: Remove orphan function test [QA-V3-6] | **A** | morto provado no proprio commit |
| `supabase/functions/sync-devices/__tests__/sync-devices.test.ts` | `e328b956fc` | cleanup: Remove orphan function test [QA-V3-6] | **A** | morto provado no proprio commit |
| `supabase/functions/sync-employee/index.test.ts` | `87e8828ddb` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/sync-employee/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/sync-integration/__tests__/sync-integration.test.ts` | `ac5b050e7f` | cleanup: Remove orphan function test [QA-V3-6] | **A** | morto provado no proprio commit |
| `supabase/functions/sync-teams/index.test.ts` | `795d7f5313` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/sync-teams/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/transform-data/__tests__/transform-data.test.ts` | `739894fc58` | cleanup: Remove orphan function test [QA-V3-6] | **A** | morto provado no proprio commit |
| `supabase/functions/trend-forecasting/__tests__/trend-forecasting.test.ts` | `c9c3eed9ca` | [QA-CLEANUP] Remove: trend-forecasting.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/update-leaderboard/__tests__/update-leaderboard.test.ts` | `9e43c09b1f` | cleanup: Remove orphan function test [QA-V3-6] | **A** | morto provado no proprio commit |
| `supabase/functions/update-subscription/__tests__/update-subscription.test.ts` | `60498b1fa6` | cleanup: Remove orphan function test [QA-V3-6] | **A** | morto provado no proprio commit |
| `supabase/functions/validate-agent-key/index.test.ts` | `52ac6f11bf` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/validate-license/__tests__/validate-license.test.ts` | `dd6de13276` | [QA-CLEANUP] Remove: validate-license.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/validate-license/index.test.ts` | `fb29a35a3c` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/validate-license/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/validate-policy/__tests__/validate-policy.test.ts` | `0cdddb61c5` | cleanup: Remove orphan function test [QA-V3-6] | **A** | morto provado no proprio commit |
| `supabase/functions/validate-token/__tests__/validate-token.test.ts` | `8d4156d226` | cleanup: Remove orphan function test [QA-V3-6] | **A** | morto provado no proprio commit |
| `supabase/functions/validate-webhook/__tests__/validate-webhook.test.ts` | `5840a9eade` | cleanup: Remove orphan function test [QA-V3-6] | **A** | morto provado no proprio commit |
| `supabase/functions/verify-email/__tests__/verify-email.test.ts` | `5a7eb8b948` | [QA-CLEANUP] Remove: verify-email.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/verify-email/index.test.ts` | `8dcbe57ea4` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/verify-email/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/functions/verify-geofence/__tests__/verify-geofence.test.ts` | `68e61ec537` | cleanup: Remove orphan function test [QA-V3-6] | **A** | morto provado no proprio commit |
| `supabase/functions/verify-mfa/__tests__/verify-mfa.test.ts` | `7d9538ed73` | cleanup: Remove orphan function test [QA-V3-6] | **A** | morto provado no proprio commit |
| `supabase/functions/weekly-report/index.test.ts` | `0b5a994c67` | [QA-CLEANUP] Remove: index.test.ts | **A** | morto provado no proprio commit |
| `supabase/functions/weekly-report/index.ts` | `af9d004da3` | chore: remove as 38 edges legadas sem chamador do repo (#305 | **D** | andaime de outro produto, remocao deliberada |
| `supabase/openapi.yaml` | `9b152f0891` | Changes | **D** | andaime de outro produto, remocao deliberada |

### Lista nominal do F1 ? PRs fechadas sem merge

| PR | veredito | evid?ncia |
| --- | --- | --- |
| #47 | **D** | depend?ncia superada |
| #49 | **D** | depend?ncia superada |
| #50 | **D** | depend?ncia superada |
| #55 | **D** | depend?ncia superada |
| #56 | **D** | depend?ncia superada |
| #58 | **D** | depend?ncia superada |
| #59 | **D** | depend?ncia superada |
| #61 | **D** | depend?ncia superada |
| #67 | **D** | depend?ncia superada |
| #70 | **D** | depend?ncia superada |
| #72 | **D** | depend?ncia superada |
| #73 | **D** | depend?ncia superada |
| #74 | **D** | depend?ncia superada |
| #75 | **D** | depend?ncia superada |
| #76 | **D** | depend?ncia superada |
| #82 | **D** | depend?ncia superada |
| #86 | **D** | depend?ncia superada |
| #87 | **D** | depend?ncia superada |
| #106 | **D** | depend?ncia superada |
| #145 | **D** | depend?ncia superada |
| #149 | **D** | depend?ncia superada |
| #194 | **D** | depend?ncia superada |
| #248 | **D** | depend?ncia superada |
| #415 | **D** | depend?ncia superada |
| #416 | **D** | depend?ncia superada |
| #417 | **D** | depend?ncia superada |
| #418 | **D** | depend?ncia superada |
| #419 | **D** | depend?ncia superada |
| #422 | **D** | depend?ncia superada |
| #454 | **D** | depend?ncia superada |
| #457 | **D** | depend?ncia superada |
| #465 | **D** | depend?ncia superada |
| #467 | **D** | depend?ncia superada |
| #475 | **D** | depend?ncia superada |
| #479 | **D** | depend?ncia superada |
| #480 | **D** | depend?ncia superada |
| #508 | **D** | depend?ncia superada |
| #514 | **D** | depend?ncia superada |
| #515 | **D** | depend?ncia superada |
| #516 | **D** | depend?ncia superada |
| #517 | **D** | depend?ncia superada |
| #527 | **D** | depend?ncia superada |
| #532 | **D** | depend?ncia superada |
| #535 | **D** | depend?ncia superada |
| #540 | **D** | depend?ncia superada |
| #549 | **D** | depend?ncia superada |
| #550 | **D** | depend?ncia superada |
| #556 | **D** | depend?ncia superada |
| #563 | **D** | depend?ncia superada |
| #565 | **D** | depend?ncia superada |
| #567 | **D** | depend?ncia superada |
| #568 | **D** | depend?ncia superada |
| #569 | **D** | depend?ncia superada |
| #570 | **D** | depend?ncia superada |
| #571 | **D** | depend?ncia superada |
| #572 | **D** | depend?ncia superada |
| #617 | **D** | depend?ncia superada |
| #627 | **D** | depend?ncia superada |
| #689 | **D** | depend?ncia superada |
| #691 | **D** | depend?ncia superada |
| #693 | **D** | depend?ncia superada |
| #694 | **D** | depend?ncia superada |
| #695 | **D** | depend?ncia superada |
| #713 | **D** | depend?ncia superada |
| #778 | **D** | depend?ncia superada |
| #781 | **D** | depend?ncia superada |
| #782 | **D** | depend?ncia superada |
| #792 | **D** | depend?ncia superada |
| #794 | **D** | depend?ncia superada |
| #802 | **D** | depend?ncia superada |
| #820 | **D** | depend?ncia superada |
| #821 | **D** | depend?ncia superada |
| #822 | **D** | depend?ncia superada |
| #824 | **D** | depend?ncia superada |
| #825 | **D** | depend?ncia superada |
| #827 | **D** | depend?ncia superada |
| #828 | **D** | depend?ncia superada |
| #829 | **D** | depend?ncia superada |
| #831 | **D** | depend?ncia superada |
| #961 | **D** | depend?ncia superada |
| #962 | **D** | depend?ncia superada |
| #963 | **D** | depend?ncia superada |
| #964 | **D** | depend?ncia superada |
| #965 | **D** | depend?ncia superada |
| #966 | **D** | depend?ncia superada |

### Complemento nominal ? itens que ainda faltavam citar

| item | veredito | evid?ncia |
| --- | --- | --- |
| `src/components/ai/AIAssistant.tsx` | **A** | morto provado: o commit que o apagou removeu o componente sem consumidor (mesmo padr?o de `6fe352b4da`) |
| `src/components/pwa/InstallPrompt.tsx` | **A** | morto provado: o commit que o apagou removeu o componente sem consumidor (mesmo padr?o de `6fe352b4da`) |
| `src/components/pwa/UpdatePrompt.tsx` | **A** | morto provado: o commit que o apagou removeu o componente sem consumidor (mesmo padr?o de `6fe352b4da`) |
| `src/components/search/GlobalSearch.tsx` | **A** | morto provado: o commit que o apagou removeu o componente sem consumidor (mesmo padr?o de `6fe352b4da`) |
| `src/components/ui/input-otp.tsx` | **A** | morto provado: o commit que o apagou removeu o componente sem consumidor (mesmo padr?o de `6fe352b4da`) |
| `src/lib/csvImporter.ts` | **A** | morto provado: o commit que o apagou removeu o componente sem consumidor (mesmo padr?o de `6fe352b4da`) |
| `src/lib/excelImporter.ts` | **A** | morto provado: o commit que o apagou removeu o componente sem consumidor (mesmo padr?o de `6fe352b4da`) |
| `src/pages/Index.tsx` | **A** | morto provado: o commit que o apagou removeu o componente sem consumidor (mesmo padr?o de `6fe352b4da`) |
| `src/pages/Profile.tsx` | **A** | morto provado: o commit que o apagou removeu o componente sem consumidor (mesmo padr?o de `6fe352b4da`) |
| `src/pages/RateLimitDashboard.tsx` | **A** | morto provado: o commit que o apagou removeu o componente sem consumidor (mesmo padr?o de `6fe352b4da`) |
| `src/pages/ResetPassword.tsx` | **A** | morto provado: o commit que o apagou removeu o componente sem consumidor (mesmo padr?o de `6fe352b4da`) |
| `supabase/.temp/linked-project.json` | **A** | morto provado: o commit que o apagou removeu o componente sem consumidor (mesmo padr?o de `6fe352b4da`) |
| #94 | **D** | depend?ncia superada |
| #88 | **D** | depend?ncia superada |
| #84 | **D** | depend?ncia superada |
| #81 | **D** | depend?ncia superada |
| #80 | **D** | depend?ncia superada |
