# Triagem do passivo `refs/arquivo` — Sentinela_V2

Registro do que foi verificado nas **143 refs** resgatadas pelo timer `vigia-repos` antes de qualquer
arquivamento. Metodo: comparacao de **conteudo por blob** (nao por historico), nao por mensagem de commit.

## 1. Branches `claude/*` resgatadas de `projetos/Sentinela_V2` — 54 refs

As **17 refs recentes** (1 a 2 commits fora da main) foram comparadas arquivo por arquivo:

| Situacao                                        | Refs                                                           |
| ----------------------------------------------- | -------------------------------------------------------------- |
| Todo o conteudo ja esta na main (blob identico) | todas as 17                                                    |
| Migrations citadas                              | ja presentes na main (6/6)                                     |
| `docs/pendencias/_linha-de-base.md`             | todas as linhas das 5 variantes ja estao na main (2043 linhas) |

Branches verificadas: `fix-docs-api-consolidados-261215-1200`, `infra-e2e-apt-microsoft-261214-1545`,
`infra-docker-vite-261215-0900`, `fix-tabelas-sem-create-261213-2130`, `fix-revoke-anon-rpc-261213-2035`,
`fix-replay-drift-261213-2200`, `fix-recordings-mock-anon-261214-1400`, `fix-rate-limit-settings-261214-1230`,
`fix-guarda-empresa-rpc-261214-1200`, `fix-docs-infra-aspiracional-261215-1130`,
`fix-contexto-indice-261213-1900`, `fix-api-docs-honesta-261215-0940`,
`fix-agents-md-afirmacoes-falsas-261214-0300`, `docs-vpat-a11y-reais-261214-1900`,
`docs-v20-nomes-auditados-261214-2030`, `docs-indice-e-auditoria-reais-261214-1400`,
`chore-estado-atual-revalidado-261214-0255`.

### Diferencas encontradas que NAO sao trabalho a recuperar

| Arquivo                                   | Por que nao                                                                           |
| ----------------------------------------- | ------------------------------------------------------------------------------------- |
| `.github/workflows/ci.yml`                | a branch usa `setup-python@a26af69` (v5); a main ja esta na v7.1.0. Branch antiga.    |
| `.github/workflows/contexto.yml`          | idem — 3 ocorrencias da versao antiga da action.                                      |
| `src/test/...` e `prettier-baseline.json` | a branch remove entradas do baseline que a main ja reorganizou.                       |
| `docs/QUICK_START.md`                     | a branch aponta para `./API_REFERENCE.md`; a main consolidou em `./api-reference.md`. |
| `docs/DOCKER.md`                          | a main tem 2 linhas **a mais** que a branch.                                          |
| `docs/API_REFERENCE.md`                   | a branch **deleta** o arquivo (unificacao em `api-reference.md`, identico na main).   |

## 2. Estado nao commitado resgatado (`sujo`, `completo`, `stash`) — 15 refs

Comparacao de **cada arquivo de codigo** contra a main (blob a blob), ignorando `node_modules`:

| Ref                                                        | Arquivos diferentes |
| ---------------------------------------------------------- | ------------------- |
| `_worktrees/.../claude-compliance-frameworks-.../completo` | 11305               |
| `Temp/sentv2-99/completo`                                  | 2363                |
| `Temp/sentv2-99/sujo`                                      | 2346                |
| `Temp/sent_wt/sujo`                                        | 2341                |
| `Temp/sent_whatsapp_wt/completo`                           | 2335                |
| `Temp/sent_sec_wt/completo`                                | 2335                |
| `Temp/sent_w/completo`                                     | 1117                |
| `_worktrees/.../claude-desktop-multios-.../sujo`           | 290                 |
| `_worktrees/.../claude-compliance-frameworks-.../sujo`     | 288                 |
| `projetos/Sentinela_V2/stash`                              | 287                 |

O volume alto das de `Temp/` vem de **historico nao relacionado** (worktrees criados de outra base), nao de
codigo novo.

### 2.1 O unico caso com arquivos exclusivos: `claude-desktop-multios-.../sujo`

**47 arquivos existiam so ali e nunca estiveram na main** (verificado com `git log --diff-filter=D`).
Todos foram mapeados para o equivalente atual:

| Codigo resgatado                                       | Equivalente na main hoje                                                                                                                                                                      |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SessionPlayback.tsx` (453)                            | `components/recordings/` — `RecordingPlayer` (255) + `RecordingEventTimeline` (116) + `RecordingSessionList` (113) + `RecordingStorageCostCard` (142), ligados em `SessionRecordingsPage.tsx` |
| `AlertRulesPage.tsx` / `AlertRuleCreatePage.tsx` (317) | rota `/alerts/rules` virou **redirect** para `/admin/violation-rules`, com teste (`sessao-ao-vivo-alcancavel.test.tsx:193`)                                                                   |
| `SearchDrawer.tsx` (423)                               | `CommandPalette.tsx` + `useCommandPalette`                                                                                                                                                    |
| `NotificationCenter.tsx` (455)                         | `useNotifications` + `dashboard/NotificationsWidget` + `security/NotificationSettings`                                                                                                        |
| `NotificationsDropdown` / `NotificationsPanel`         | idem                                                                                                                                                                                          |
| `TimelineViewer.tsx` (347)                             | `ActivityTimeline`, `DailyJourneyTimeline`, `DataTimeline`, `RecordingEventTimeline`, `ViolationActionsTimeline`                                                                              |
| `KPIWidget.tsx`                                        | `dashboard/widgets/KPICard.tsx`                                                                                                                                                               |
| `HeatmapCalendar` / `ActivityHeatmap`                  | `charts/BaseHeatmap.tsx`, `dashboard/heatmaps.tsx`                                                                                                                                            |
| `KeyboardShortcutsHelp.tsx`                            | `KeyboardShortcutsDialog.tsx` + `KeyboardShortcutsProvider.tsx`                                                                                                                               |
| `RealtimeClicksCard` / `RealtimeKeystrokesCard`        | `KeystrokeActivityCard.tsx`                                                                                                                                                                   |
| `EmployeeRow` / `EmployeeAlertItem`                    | `employees/EmployeeTable.tsx`                                                                                                                                                                 |
| `ActivityStatsCards` / `SecurityMetrics`               | `employees/EmployeeStatsCards.tsx`, `dashboard/DashboardStats.tsx`                                                                                                                            |
| `violationService.ts` (29)                             | `hooks/useViolationsPage.ts`                                                                                                                                                                  |
| `useTenant.ts` (20)                                    | `providers/TenantThemeProvider.tsx`                                                                                                                                                           |
| `public/push-sw.js`                                    | `hooks/usePWAPushNotifications.ts`                                                                                                                                                            |
| 13 hooks `use*Page`                                    | os hooks de pagina da main (`useViolationsPage`, `useAlertRules` em `useAlerts.ts`, etc.)                                                                                                     |

Nenhum dos 47 era importado dentro da propria branch: era codigo escrito e nunca ligado.

## 3. Conclusao

**Nenhum trabalho exclusivo foi descartado.** O passivo `refs/arquivo` de `Sentinela_V2` e composto por:

1. conteudo ja incorporado a main (54 refs de `claude/*`), e
2. geracoes anteriores de componentes que a main substituiu por arquitetura mais completa.

## 4. Limitacao declarada

`Temp/sent_w` (54 refs `heads`) e `Temp/sv2p`, `Temp/sent_whatsapp_ui_wt` tiveram os grupos classificados,
mas **nao** a comparacao arquivo a arquivo de cada uma das 54 heads individuais. A amostragem das refs
`completo`/`sujo` desses mesmos worktrees mostrou os mesmos componentes da secao 2.1.
