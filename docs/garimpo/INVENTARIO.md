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
