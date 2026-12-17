# Auditoria de órfãos em `src/` — 17/12/2026

Retrato **medido** no commit `fa60fc670`. Dado bruto em `docs/auditoria/orfaos-src.json`.

## Método

Fecho transitivo dos imports a partir de `src/main.tsx` (único entrypoint: `index.html:53`), resolvendo
os alias do `tsconfig.json` (`@/`, `@hooks/`, `@components/`, ...), `import()`/`lazy`, `require()` e import
de efeito colateral. Duas regras mais duras que as da guarda `scripts/ci/orphan-guard.mjs`:

- **reexport em `index.ts` não conta como uso**: um arquivo só é alcançado por um barrel se algum
  importador pedir, pelo nome, aquele export do barrel;
- **teste não confere alcance**: `*.test.*`, `__tests__/` e `src/test/` são entrada própria do vitest,
  então arquivo que só um teste importa continua órfão.

Por isso esta lista (105) é maior que a da guarda do CI (66 no mesmo commit, medido com
`node scripts/ci/orphan-guard.mjs`): os 66 são subconjunto, fora `src/test/setup.ts`,
`src/test/test-utils.tsx` e os dois `.d.ts`, que aqui saem por regra (sem export de runtime).

## Números

| item                                   | qtd     |
| -------------------------------------- | ------- |
| arquivos `.ts`/`.tsx` em `src/`        | 899     |
| arquivos de teste (entrada própria)    | 184     |
| alcançáveis a partir de `src/main.tsx` | 615     |
| **órfãos**                             | **105** |
| A — feature perdida                    | 0       |
| B — duplicata/substituído              | 54      |
| C — morto                              | 37      |
| D — intencional                        | 14      |

### Por pasta

| pasta                         | órfãos |
| ----------------------------- | ------ |
| `src/hooks`                   | 28     |
| `src/types`                   | 15     |
| `src/components/ui`           | 10     |
| `src/utils`                   | 7      |
| `src/components/charts`       | 6      |
| `src/lib/utils`               | 6      |
| `src/components/ui/progress`  | 5      |
| `src/components/ui/micro`     | 4      |
| `src/providers`               | 4      |
| `src/lib`                     | 3      |
| `src/components`              | 2      |
| `src/components/data-display` | 2      |
| `src/components/Cards`        | 1      |
| `src/components/auth`         | 1      |
| `src/components/dashboard`    | 1      |
| `src/components/employees`    | 1      |
| `src/components/forms`        | 1      |
| `src/components/layout`       | 1      |
| `src/components/navigation`   | 1      |
| `src/integrations`            | 1      |
| `src/layouts`                 | 1      |
| `src/lib/feature-flags`       | 1      |
| `src/lib/mfa`                 | 1      |
| `src/lib/permissions`         | 1      |
| `src/services`                | 1      |

## Nenhum arquivo é categoria A

Nenhuma **tela** está órfã: os 134 arquivos de `src/pages/` são alcançáveis, as 121 rotas de
`src/routes/AppRoutes.tsx` estão registradas e os 89 itens de menu de `src/components/AppSidebar.tsx`
e `src/components/Header.tsx` apontam todos para rota registrada (0 link quebrado).
O padrão `cadastros-nav-items` citado no pedido **não existe neste repo** (`find src -iname "*cadastro*"`
e `grep -rln cadastros src` não retornam nada).

Os 105 órfãos são de três origens, todas visíveis no `git log`:

1. **camada de biblioteca gerada em lote** — commits do tipo `[QA-HOOKS-3/173]`, `[41/270]`, `[v17]`,
   `[v18]`: hooks, utilitários, tipos e primitivos de UI criados para fechar um checklist, nunca ligados
   (`src/hooks/useQuery.ts`, `src/utils/*`, `src/components/ui/progress/*`, `src/components/ui/micro/*`);
2. **barrels órfãos** — `index.ts` que ninguém importa porque as telas importam o arquivo direto
   (`src/components/{auth,employees,layout,navigation,ui}/index.ts`, `src/providers/index.tsx`, `src/lib/index.ts`);
3. **duplicatas de algo vivo** — mesma capacidade implementada inline na tela ou em outro módulo
   (`useWebhooks`+`webhookService` x `WebhooksPage`, `useRealtimeActivity` x `useAuditTrail`,
   `src/utils/logger.ts` x `src/lib/logger.ts`).

Dois casos que custam confusão a quem lê o repo:

- `src/hooks/useSkipLinks.tsx` (61L) está **sombreado** por `src/hooks/useSkipLinks.ts` (146L): a resolução
  de módulo tenta `.ts` antes de `.tsx`, então `src/components/ui/SkipLinks.tsx:7` carrega o `.ts` e o `.tsx`
  é inalcançável por qualquer import. É o único par `.ts`/`.tsx` de mesmo nome em `src/`.
- `@/lib/utils` resolve para o **arquivo** `src/lib/utils.ts`, nunca para o diretório `src/lib/utils/`;
  por isso `src/lib/utils/index.ts` e os 5 arquivos que só ele reexporta formam uma ilha fechada
  (`debounce`, `throttle`, `identity`, `noop`, `once`) — mas `src/lib/utils/async.ts`, `date.ts`,
  `number.ts`, `string.ts` e `browser.ts`, importados direto, estão vivos.

## Tabela — todos os 105 órfãos

`só-teste` = alcançável a partir de algum teste, nunca de `src/main.tsx`.

| #   | arquivo                                            | cat | L   | só-teste | evidência / destino                                                                                       |
| --- | -------------------------------------------------- | --- | --- | -------- | --------------------------------------------------------------------------------------------------------- |
| 1   | `src/components/auth/index.ts`                     | C   | 4   | —        | barrel nunca importado; os 3 componentes são importados direto                                            |
| 2   | `src/components/Breadcrumbs.tsx`                   | B   | 44  | —        | vivo: src/components/layout/Breadcrumbs.tsx, usado em src/layouts/MainLayout.tsx                          |
| 3   | `src/components/Cards/StatsCard.tsx`               | B   | 132 | sim      | vivo: src/components/StatCard.tsx; nasceu em 70452e327 "feat: add StatsCard [v18]"                        |
| 4   | `src/components/charts/BaseHeatmap.tsx`            | C   | 94  | sim      | primitivo exportado só pelo barrel charts/index.ts; nenhuma tela usa                                      |
| 5   | `src/components/charts/BasePieChart.tsx`           | C   | 76  | sim      | idem charts/                                                                                              |
| 6   | `src/components/charts/BaseRadarChart.tsx`         | C   | 89  | sim      | idem charts/                                                                                              |
| 7   | `src/components/charts/BaseScatterChart.tsx`       | C   | 97  | sim      | idem charts/                                                                                              |
| 8   | `src/components/charts/charts.types.ts`            | C   | 36  | —        | tipos de gráfico sem nenhum importador                                                                    |
| 9   | `src/components/charts/Sparkline.tsx`              | C   | 38  | sim      | idem charts/                                                                                              |
| 10  | `src/components/dashboard/DashboardSkeleton.tsx`   | B   | 149 | sim      | vivo: src/pages/dashboard/DashboardSkeleton.tsx                                                           |
| 11  | `src/components/DashboardSkeleton.tsx`             | B   | 271 | —        | vivo: src/pages/dashboard/DashboardSkeleton.tsx (importado por DashboardPage)                             |
| 12  | `src/components/data-display/DataTable.tsx`        | B   | 31  | —        | vivo: src/components/VirtualizedTable.tsx; nasceu em 7fa05a6fc "feat: add DataTable [41/270]"             |
| 13  | `src/components/data-display/VirtualList.tsx`      | B   | 23  | —        | vivo: src/components/VirtualList.tsx                                                                      |
| 14  | `src/components/employees/index.ts`                | C   | 6   | —        | barrel nunca importado; os 5 componentes são importados direto                                            |
| 15  | `src/components/forms/index.tsx`                   | B   | 258 | sim      | vivo: src/components/ui/form.tsx (shadcn) + react-hook-form nas telas                                     |
| 16  | `src/components/layout/index.ts`                   | C   | 4   | —        | barrel nunca importado; PageLayout/PageSection/PageGrid importados direto                                 |
| 17  | `src/components/navigation/index.ts`               | C   | 3   | —        | corpo é `export {}` + comentário "Breadcrumbs moved to layout"                                            |
| 18  | `src/components/ui/Code.tsx`                       | C   | 23  | —        | sem consumidor e sem tela prevista                                                                        |
| 19  | `src/components/ui/ErrorFallback.tsx`              | B   | 36  | sim      | vivo: ErrorBoundary de src/App.tsx                                                                        |
| 20  | `src/components/ui/index.ts`                       | C   | 80  | sim      | barrel de 80L nunca importado em produção; nasceu em a566f25e3                                            |
| 21  | `src/components/ui/LoadingOverlay.tsx`             | B   | 5   | sim      | só reexporta LoadingStates (também órfão)                                                                 |
| 22  | `src/components/ui/LoadingStates.tsx`              | B   | 294 | sim      | vivo: src/components/ui/skeleton.tsx + LoadingSpinner.tsx                                                 |
| 23  | `src/components/ui/micro/AnimatedButton.tsx`       | C   | 59  | —        | biblioteca de microinterações sem consumidor; a80ac92cc/21bd6814f                                         |
| 24  | `src/components/ui/micro/AnimatedEffects.tsx`      | C   | 56  | —        | idem micro/                                                                                               |
| 25  | `src/components/ui/micro/Ripple.tsx`               | C   | 34  | —        | idem micro/                                                                                               |
| 26  | `src/components/ui/micro/VisualEffects.tsx`        | C   | 63  | —        | idem micro/                                                                                               |
| 27  | `src/components/ui/progress/CircularProgress.tsx`  | B   | 42  | —        | vivo: src/components/ui/progress.tsx exporta CircularProgress                                             |
| 28  | `src/components/ui/progress/LinearProgress.tsx`    | C   | 38  | —        | progress/ sem consumidor; vivo é ui/progress.tsx                                                          |
| 29  | `src/components/ui/progress/RadialProgress.tsx`    | C   | 58  | —        | idem progress/                                                                                            |
| 30  | `src/components/ui/progress/SegmentedProgress.tsx` | C   | 22  | —        | idem progress/                                                                                            |
| 31  | `src/components/ui/progress/StepProgress.tsx`      | C   | 96  | —        | idem progress/; nasceu em 21bd6814f                                                                       |
| 32  | `src/components/ui/SimpleDataTable.tsx`            | B   | 80  | —        | vivo: src/components/VirtualizedTable.tsx; nasceu em 06e176407                                            |
| 33  | `src/components/ui/Spinner.tsx`                    | C   | 9   | —        | vivo paralelo: src/components/ui/LoadingSpinner.tsx                                                       |
| 34  | `src/components/ui/StatCard.tsx`                   | B   | 21  | —        | vivo: src/components/StatCard.tsx                                                                         |
| 35  | `src/components/ui/toaster.tsx`                    | B   | 25  | —        | vivo: src/components/ui/sonner.tsx (Toaster)                                                              |
| 36  | `src/components/ui/toggle.tsx`                     | C   | 38  | —        | primitivo shadcn sem consumidor (toggle-group.tsx é o usado)                                              |
| 37  | `src/hooks/use-mobile.tsx`                         | B   | 20  | —        | vivo: src/hooks/useMediaQuery.ts (useIsMobile)                                                            |
| 38  | `src/hooks/useAccessControl.ts`                    | B   | 26  | sim      | vivo: src/hooks/usePermissions.ts + src/lib/permissions                                                   |
| 39  | `src/hooks/useAlert.ts`                            | B   | 35  | —        | vivo: src/hooks/useAlerts.ts                                                                              |
| 40  | `src/hooks/useCounter.ts`                          | C   | 10  | sim      | scaffolding [QA-HOOKS-*]                                                                                  |
| 41  | `src/hooks/useCountUp.ts`                          | C   | 72  | sim      | só Cards/StatsCard.tsx (também órfão) o usa — ilha                                                        |
| 42  | `src/hooks/useEmployeeDetailPage.ts`               | B   | 98  | sim      | src/pages/EmployeeDetailPage.tsx usa useEmployee/useEmployeeStats/useDailyJourney direto                  |
| 43  | `src/hooks/useFilter.ts`                           | C   | 6   | sim      | scaffolding [QA-HOOKS-*] (6L)                                                                             |
| 44  | `src/hooks/useForm.ts`                             | C   | 7   | sim      | scaffolding [QA-HOOKS-*] (7L)                                                                             |
| 45  | `src/hooks/useFormContext.ts`                      | B   | 19  | —        | vivo: react-hook-form useFormContext                                                                      |
| 46  | `src/hooks/useInfiniteQuery.ts`                    | B   | 36  | —        | idem useQuery                                                                                             |
| 47  | `src/hooks/useList.ts`                             | C   | 8   | sim      | scaffolding [QA-HOOKS-*] (8L)                                                                             |
| 48  | `src/hooks/useMutation.ts`                         | B   | 27  | —        | idem useQuery                                                                                             |
| 49  | `src/hooks/usePagination.ts`                       | B   | 172 | sim      | vivo: src/types/pagination.ts + paginação local nas telas                                                 |
| 50  | `src/hooks/useQuery.ts`                            | B   | 43  | —        | wrapper de @tanstack/react-query, usado direto em 300+ arquivos                                           |
| 51  | `src/hooks/useQueryClient.ts`                      | B   | 30  | —        | idem useQuery                                                                                             |
| 52  | `src/hooks/useRealtimeActivity.ts`                 | B   | 57  | sim      | vivo: src/hooks/useAuditTrail.ts e useAuditLog.ts na mesma trilha settings_audit_log                      |
| 53  | `src/hooks/useReducedMotion.ts`                    | B   | 19  | —        | vivo: src/hooks/useMediaQuery.ts                                                                          |
| 54  | `src/hooks/useSchema.ts`                           | C   | 44  | sim      | scaffolding [QA-HOOKS-*]                                                                                  |
| 55  | `src/hooks/useSearchParams.ts`                     | B   | 32  | —        | vivo: react-router-dom useSearchParams                                                                    |
| 56  | `src/hooks/useSkipLinks.tsx`                       | B   | 62  | —        | sombreado por src/hooks/useSkipLinks.ts (146L): resolução .ts antes de .tsx; SkipLinks.tsx importa o .ts  |
| 57  | `src/hooks/useSort.ts`                             | C   | 8   | sim      | scaffolding [QA-HOOKS-*] (8L)                                                                             |
| 58  | `src/hooks/useTheme.ts`                            | B   | 23  | —        | vivo: src/providers/ThemeProvider.tsx (useTheme)                                                          |
| 59  | `src/hooks/useToast.ts`                            | B   | 61  | —        | vivo: src/hooks/use-toast.ts                                                                              |
| 60  | `src/hooks/useToggle.ts`                           | C   | 16  | sim      | scaffolding [QA-HOOKS-*]                                                                                  |
| 61  | `src/hooks/useTranslation.ts`                      | B   | 20  | —        | vivo: react-i18next useTranslation                                                                        |
| 62  | `src/hooks/useWebhooks.ts`                         | B   | 191 | —        | src/pages/WebhooksPage.tsx faz react-query inline sobre supabase                                          |
| 63  | `src/hooks/useWorker.ts`                           | C   | 35  | sim      | nasceu em fdd170ca1 [QA-HOOKS-171/173]; não há nenhum worker em src/                                      |
| 64  | `src/hooks/useWorkerFn.ts`                         | C   | 42  | sim      | idem useWorker                                                                                            |
| 65  | `src/integrations/index.ts`                        | B   | 3   | —        | vivo: src/integrations/supabase/client.ts (import direto em todo o src)                                   |
| 66  | `src/layouts/index.ts`                             | B   | 2   | —        | barrel; MainLayout é importado direto por AppRoutes                                                       |
| 67  | `src/lib/circuitBreaker.ts`                        | C   | 86  | sim      | nasceu em d94dae6e0; nunca plugado na camada supabase/react-query                                         |
| 68  | `src/lib/feature-flags/exports.ts`                 | B   | 3   | —        | vivo: src/lib/feature-flags/index.ts                                                                      |
| 69  | `src/lib/index.ts`                                 | B   | 6   | —        | barrel; os módulos são importados direto                                                                  |
| 70  | `src/lib/mfa/mfaSimulator.ts`                      | D   | 233 | sim      | fixture do teste src/test/mfa-simulator.test.ts (d39ce7550)                                               |
| 71  | `src/lib/permissions/exports.ts`                   | B   | 4   | —        | vivo: src/lib/permissions/index.ts                                                                        |
| 72  | `src/lib/requestDedup.ts`                          | C   | 31  | sim      | idem circuitBreaker                                                                                       |
| 73  | `src/lib/utils/debounce.ts`                        | B   | 5   | —        | vivo: src/lib/utils/async.ts (debounce)                                                                   |
| 74  | `src/lib/utils/identity.ts`                        | C   | 5   | —        | ilha sob src/lib/utils/                                                                                   |
| 75  | `src/lib/utils/index.ts`                           | B   | 10  | —        | @/lib/utils resolve para src/lib/utils.ts (arquivo), nunca para este diretório                            |
| 76  | `src/lib/utils/noop.ts`                            | C   | 11  | —        | ilha sob src/lib/utils/                                                                                   |
| 77  | `src/lib/utils/once.ts`                            | C   | 5   | —        | ilha sob src/lib/utils/                                                                                   |
| 78  | `src/lib/utils/throttle.ts`                        | B   | 11  | —        | vivo: src/lib/utils/async.ts (throttle)                                                                   |
| 79  | `src/providers/AnalyticsProvider.tsx`              | B   | 19  | —        | vivo: src/hooks/useAnalytics.ts                                                                           |
| 80  | `src/providers/FeatureFlagsProvider.tsx`           | B   | 6   | —        | vivo: src/lib/feature-flags/provider.tsx                                                                  |
| 81  | `src/providers/index.tsx`                          | B   | 28  | —        | vivo: src/providers/AppProviders.tsx                                                                      |
| 82  | `src/providers/QueryProvider.tsx`                  | B   | 7   | —        | vivo: QueryClientProvider em src/providers/AppProviders.tsx                                               |
| 83  | `src/services/webhookService.ts`                   | B   | 98  | —        | idem useWebhooks; ilha fechada (só os dois se importam)                                                   |
| 84  | `src/types/analytics.types.ts`                     | D   | 304 | —        | superfície de tipos publicada nominalmente em src/types/index.ts; nenhum consumidor pede esses nomes hoje |
| 85  | `src/types/api.types.ts`                           | D   | 321 | —        | superfície de tipos publicada nominalmente em src/types/index.ts; nenhum consumidor pede esses nomes hoje |
| 86  | `src/types/application.ts`                         | D   | 128 | —        | superfície de tipos publicada nominalmente em src/types/index.ts; nenhum consumidor pede esses nomes hoje |
| 87  | `src/types/auth.types.ts`                          | D   | 303 | —        | superfície de tipos publicada nominalmente em src/types/index.ts; nenhum consumidor pede esses nomes hoje |
| 88  | `src/types/dashboard.types.ts`                     | D   | 34  | —        | superfície de tipos publicada nominalmente em src/types/index.ts; nenhum consumidor pede esses nomes hoje |
| 89  | `src/types/device.ts`                              | D   | 122 | —        | superfície de tipos publicada nominalmente em src/types/index.ts; nenhum consumidor pede esses nomes hoje |
| 90  | `src/types/employee.ts`                            | B   | 36  | —        | vivo: src/types/employee.types.ts (este nem está no barrel src/types/index.ts)                            |
| 91  | `src/types/error.types.ts`                         | D   | 41  | —        | superfície de tipos publicada nominalmente em src/types/index.ts; nenhum consumidor pede esses nomes hoje |
| 92  | `src/types/geofence.types.ts`                      | D   | 7   | —        | superfície de tipos publicada nominalmente em src/types/index.ts; nenhum consumidor pede esses nomes hoje |
| 93  | `src/types/integration.ts`                         | D   | 157 | —        | superfície de tipos publicada nominalmente em src/types/index.ts; nenhum consumidor pede esses nomes hoje |
| 94  | `src/types/notification.ts`                        | D   | 144 | —        | superfície de tipos publicada nominalmente em src/types/index.ts; nenhum consumidor pede esses nomes hoje |
| 95  | `src/types/report.ts`                              | B   | 31  | —        | vivo: src/types/report.types.ts (este nem está no barrel)                                                 |
| 96  | `src/types/report.types.ts`                        | D   | 239 | —        | superfície de tipos publicada nominalmente em src/types/index.ts; nenhum consumidor pede esses nomes hoje |
| 97  | `src/types/response.types.ts`                      | D   | 7   | —        | superfície de tipos publicada nominalmente em src/types/index.ts; nenhum consumidor pede esses nomes hoje |
| 98  | `src/types/rule.types.ts`                          | D   | 9   | —        | superfície de tipos publicada nominalmente em src/types/index.ts; nenhum consumidor pede esses nomes hoje |
| 99  | `src/utils/auth.ts`                                | B   | 5   | sim      | vivo: src/lib/permissions/index.ts (hasPermission)                                                        |
| 100 | `src/utils/browser.ts`                             | B   | 144 | —        | vivo: src/lib/utils/browser.ts                                                                            |
| 101 | `src/utils/date.ts`                                | B   | 7   | —        | vivo: src/lib/utils/date.ts                                                                               |
| 102 | `src/utils/logger.ts`                              | B   | 7   | sim      | vivo: src/lib/logger.ts (44 importadores)                                                                 |
| 103 | `src/utils/number.ts`                              | B   | 8   | —        | vivo: src/lib/utils/number.ts                                                                             |
| 104 | `src/utils/string.ts`                              | B   | 9   | —        | vivo: src/lib/utils/string.ts                                                                             |
| 105 | `src/utils/validation.ts`                          | B   | 35  | —        | vivo: src/validators/schemas.ts + src/lib/schemas.ts (zod); nasceu em e81d9de89 [v17]                     |

## Exports de arquivos vivos que ninguém chama

O corte por arquivo não pega a perda mais cara deste repo: o arquivo é importado por uma tela, mas
parte dos seus exports nunca é chamada. São **113** exports nessa situação (contagem: o identificador
aparece uma única vez em todo o código de produção — a própria declaração). `*` = citado por teste.

| arquivo                                | exports sem nenhuma chamada                                                                                                                                                                               |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/schemas.ts`                   | `idSchema`, `departmentSchema`, `internetAccessRuleSchema`, `LoginFormData`, `RegisterFormData`, `TeamFormData`, `AlertRuleFormData`, `WebhookFormData`, `SecurityPolicyFormData`, `WorkScheduleFormData` |
| `src/hooks/useGamification.ts`         | `useBadges`, `useEmployeeBadges`, `useEmployeePoints`, `useLeaderboard`, `usePointTransactions`, `useAwardPoints`, `getNextLevelPoints`, `getLevelProgress`, `getRarityColor`                             |
| `src/validators/schemas.ts`            | `LoginInput`, `RegisterInput`, `teamUpdateSchema`, `GeofenceCreateInput`, `WorkScheduleCreateInput`, `ApplicationRuleInput`, `AlertInput`, `DateRangeInput`                                               |
| `src/constants/index.ts`               | `APP_VERSION`, `PAGINATION*`, `DATE_FORMATS*`, `SEVERITY_COLORS*`, `FILE_LIMITS*`, `SESSION`                                                                                                              |
| `src/hooks/useGranularPermissions.ts`  | `RolePermission`, `useRolesList`, `useRolePermissions`, `useToggleRolePermission`, `useCheckPermissions`                                                                                                  |
| `src/components/EmptyStates.tsx`       | `NoPermissionEmptyState*`, `OfflineEmptyState*`, `ComingSoonEmptyState*`, `TableEmptyState*`                                                                                                              |
| `src/hooks/useSecurityViolations.ts`   | `useUnreadViolationsCount`, `useViolationStats`, `useBulkUpdateViolations`, `useDeleteViolation`                                                                                                          |
| `src/constants/routes.ts`              | `PUBLIC_ROUTES*`, `ADMIN_ROUTES*`, `SETTINGS_ROUTES`                                                                                                                                                      |
| `src/hooks/useMobileDevices.ts`        | `useMobileDeviceLocations`, `useMobileDevice`, `useDeleteMobileDevice`                                                                                                                                    |
| `src/hooks/useReports.ts`              | `useDeleteReport`, `useGenerateReport`, `useReportTemplates*`                                                                                                                                             |
| `src/hooks/useSecurity.ts`             | `validatePasswordStrength`, `generateSecureRandom`, `hashData`                                                                                                                                            |
| `src/hooks/useUsers.ts`                | `useUser`, `useCreateUser`, `useUpdateUser`                                                                                                                                                               |
| `src/integrations/supabase/types.ts`   | `TablesInsert`, `TablesUpdate`, `Constants*`                                                                                                                                                              |
| `src/utils/pdf/pdfHelpers.ts`          | `drawPieChart`, `drawLegend`, `drawAreaChart`                                                                                                                                                             |
| `src/config/edge-functions.ts`         | `EDGE_FUNCTION_NAMES`, `edgeFunctionsByGroup`                                                                                                                                                             |
| `src/hooks/useBlockedIPs.ts`           | `useBlockIP`, `useUnblockIP`                                                                                                                                                                              |
| `src/hooks/useFontesEspelho.ts`        | `useContatosEmpresa`, `useTecnicasProduto`                                                                                                                                                                |
| `src/hooks/useMediaQuery.ts`           | `useIsTablet`, `useIsDesktop`                                                                                                                                                                             |
| `src/hooks/useMessageTemplates.ts`     | `useMessageTemplate`, `useMessageTemplatesByType`                                                                                                                                                         |
| `src/hooks/usePermissions.ts`          | `useUserPermissions`, `useRoles`                                                                                                                                                                          |
| `src/hooks/useSettings.ts`             | `useNotificationSettings`, `useUpdateNotificationSettings`                                                                                                                                                |
| `src/i18n/index.ts`                    | `SUPPORTED_LANGUAGES`, `getCurrentLanguage`                                                                                                                                                               |
| `src/stores/commandStore.ts`           | `useCommandStore`, `selectFilteredCommands`                                                                                                                                                               |
| `src/components/MonitoringNotice.tsx`  | `EmployeeMonitoringWidget`                                                                                                                                                                                |
| `src/components/StatCard.tsx`          | `StatCardsGrid*`                                                                                                                                                                                          |
| `src/components/map/OsmMap.tsx`        | `unprojectFromWorld`                                                                                                                                                                                      |
| `src/hooks/google-analytics.ts`        | `initGA`                                                                                                                                                                                                  |
| `src/hooks/useAlerts.ts`               | `useAlertRules`                                                                                                                                                                                           |
| `src/hooks/useAuth.ts`                 | `useChangePassword`                                                                                                                                                                                       |
| `src/hooks/useBulkActions.ts`          | `BulkActionType`                                                                                                                                                                                          |
| `src/hooks/useComplianceFrameworks.ts` | `CHECK_KEYS`                                                                                                                                                                                              |
| `src/hooks/useDashboard.ts`            | `useTopEmployees`                                                                                                                                                                                         |
| `src/hooks/useDashboardLayout.ts`      | `useSaveDashboardLayout`                                                                                                                                                                                  |
| `src/hooks/useEmployeesPage.ts`        | `deviceTypeLabels*`                                                                                                                                                                                       |
| `src/hooks/useFeatureFlagsPage.ts`     | `isEnabledFlag*`                                                                                                                                                                                          |
| `src/hooks/useFileTransfers.ts`        | `DEFAULT_FILTERS`                                                                                                                                                                                         |
| `src/hooks/useIPWhitelist.ts`          | `useCheckIPWhitelist`                                                                                                                                                                                     |
| `src/hooks/usePolicies.ts`             | `PolicyRecord`                                                                                                                                                                                            |
| `src/hooks/useRateLimitLogs.ts`        | `useRateLimitStats`                                                                                                                                                                                       |
| `src/hooks/useRiskScores.ts`           | `useLatestRiskScore`                                                                                                                                                                                      |
| `src/hooks/useSavedFilters.ts`         | `useEntityFilters`                                                                                                                                                                                        |
| `src/hooks/useScreenshots.ts`          | `useDeleteScreenshot`                                                                                                                                                                                     |
| `src/hooks/useSsoProviders.ts`         | `ssoCallbackUrl`                                                                                                                                                                                          |
| `src/hooks/useTeams.ts`                | `useUpdateTeam`                                                                                                                                                                                           |
| `src/hooks/useVersions.ts`             | `useEntityVersions`                                                                                                                                                                                       |
| `src/hooks/useWorkSchedulesPage.ts`    | `calculateWorkHours`                                                                                                                                                                                      |
| `src/lib/exporters/xlsx.ts`            | `exportSimpleXlsx`                                                                                                                                                                                        |
| `src/lib/performanceBudget.ts`         | `createRenderTracker*`                                                                                                                                                                                    |
| `src/lib/webVitals.ts`                 | `getNavigationTiming*`                                                                                                                                                                                    |
| `src/utils/api-errors.ts`              | `isValidationError`                                                                                                                                                                                       |
| `src/utils/error.ts`                   | `isAppError`                                                                                                                                                                                              |

### O que foi conferido um a um nessa lista

| export                                                                     | veredito | evidência                                                                                                                                                                                      |
| -------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useGamification`: `useBadges`, `useLeaderboard`, `useEmployeePoints`, ... | B        | `src/pages/GamificationPage.tsx:33` usa `useGamificationPage`                                                                                                                                  |
| `useReports.useGenerateReport`                                             | B        | `src/hooks/useReportsPage.ts:58` invoca a edge `generate-report`                                                                                                                               |
| `useReports.useDeleteReport`                                               | B        | `src/hooks/useReportsPage.ts:71-96` tem `deleteMutation`/`handleDelete`                                                                                                                        |
| `useBlockedIPs.useBlockIP` / `useUnblockIP`                                | B        | `useBlockedIPs()` já devolve `blockMutation`/`unblockMutation` (`src/hooks/useBlockedIPs.ts:61,88`)                                                                                            |
| `useSecurityViolations.useBulkUpdateViolations`, `useDeleteViolation`      | B        | `src/pages/ViolationsPage.tsx:56,63` usa `useViolationsPage` + `useBulkActions`                                                                                                                |
| `useAuth.useChangePassword`                                                | B        | `src/components/security/ChangePasswordForm.tsx` + `src/hooks/useAuthPage.ts:285`                                                                                                              |
| `useSettings.useNotificationSettings`, `useUpdateNotificationSettings`     | B        | `src/pages/NotificationSettingsPage.tsx:15-32` lê/grava `alert_notification_settings` inline                                                                                                   |
| `useDashboardLayout.useSaveDashboardLayout`                                | B        | `src/components/DashboardCustomizer.tsx:57` usa `useDashboardLayout()`                                                                                                                         |
| `useScreenshots.useDeleteScreenshot`                                       | D        | o corpo lança de propósito: "a remoção é feita pela política de retenção" (`src/hooks/useScreenshots.ts:176-183`)                                                                              |
| `useGranularPermissions.useRolesList`, `useRolePermissions`, ...           | B        | `src/pages/RolesPage.tsx:22-28` usa `usePermissionsByModule` do mesmo arquivo                                                                                                                  |
| **`i18n`: `SUPPORTED_LANGUAGES`, `changeLanguage`, `getCurrentLanguage`**  | **A**    | 6 locales reais em `src/i18n/locales/` (~6 KB cada), `SUPPORTED_LANGUAGES` com nome+bandeira e `changeLanguage` gravando em `localStorage`; **nada na UI chama** — o app fica travado em pt-BR |
| **`MonitoringNotice.EmployeeMonitoringWidget`**                            | **A**    | aviso flutuante de monitoramento (LGPD) que leva a `/monitoring-policies`; 0 referências. O irmão `MonitoringNotice` foi ligado em `src/pages/LiveViewPage.tsx:102`, este ficou para trás      |

#### Destino dos tres itens A

| item                                                                     | destino                 | evidencia                                                                                                  |
| ------------------------------------------------------------------------ | ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| A1 `i18n`: `SUPPORTED_LANGUAGES`, `changeLanguage`, `getCurrentLanguage` | ligado                  | `src/components/LanguageSwitcher.tsx` + `src/components/Header.tsx` (seletor de idioma no menu do usuario) |
| A2 `useTeams.useUpdateTeam`                                              | ligado                  | `src/pages/TeamsPage.tsx` (item "Renomear" no menu da equipe + dialog com validacao de nome duplicado)     |
| A3 `MonitoringNotice.EmployeeMonitoringWidget`                           | ligado por outra sessao | PR #699, commit `4383c6b7` em `src/components/PolicyGate.tsx`, na `main` em 17/12/2026 02:30               |

A linha de `EmployeeMonitoringWidget` na tabela "Veredito dos demais exports" abaixo chegou a dizer **B**
("versao flutuante do irmao no mesmo arquivo"). Esse veredito estava **errado**: o export nao tinha nenhum
chamador e era uma feature perdida, como a tabela acima ja dizia. A #699 confirmou isso ao liga-lo.

### Veredito dos demais exports

Os 113 foram conferidos. Resumo por veredito, com o irmão vivo que faz o trabalho:

| export(s)                                                                                                                                                                                                                                            | veredito | evidência                                                                                                                                                                                                      |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useAlerts.useAlertRules`                                                                                                                                                                                                                            | B        | `/alerts/rules` é `<Navigate to="/admin/violation-rules">` (`src/routes/AppRoutes.tsx:246`): regra de alerta virou regra de violação                                                                           |
| `useMediaQuery.useIsTablet`, `useIsDesktop`                                                                                                                                                                                                          | B        | o app usa `useIsMobile` do mesmo arquivo (`src/hooks/useMediaQuery.ts:18-19` são variantes)                                                                                                                    |
| `usePermissions.useUserPermissions`, `useRoles`                                                                                                                                                                                                      | B        | `src/guards/index.tsx:5` usa `usePermissions` do mesmo arquivo                                                                                                                                                 |
| `useRiskScores.useLatestRiskScore`                                                                                                                                                                                                                   | B        | açúcar sobre `useRiskScores`, que é o usado (`src/hooks/useRiskScores.ts:63`)                                                                                                                                  |
| `useSavedFilters.useEntityFilters`                                                                                                                                                                                                                   | B        | `src/components/SavedFiltersBar.tsx:52` usa `useSavedFilters`                                                                                                                                                  |
| `useVersions.useEntityVersions`                                                                                                                                                                                                                      | B        | `src/components/versions/EntityVersionsPanel.tsx:61` usa `useVersions`                                                                                                                                         |
| `useSecurity.validatePasswordStrength`, `generateSecureRandom`, `hashData`                                                                                                                                                                           | B        | `src/components/security/ChangePasswordForm.tsx:13` tem o próprio `changePasswordSchema` (zod); de `useSecurity` o app usa `useSecurity` e `isSecureContext`                                                   |
| `commandStore.useCommandStore`, `selectFilteredCommands`                                                                                                                                                                                             | B        | a paleta real usa `useUIStore` (`src/components/Header.tsx:23`, `src/components/AppSidebar.tsx:69`) — `commandStore` é store paralela sem consumidor                                                           |
| `lib/exporters/xlsx.exportSimpleXlsx`                                                                                                                                                                                                                | B        | `src/components/exports/XlsxExportButton.tsx:3` usa `exportToXlsx`                                                                                                                                             |
| `MonitoringNotice.EmployeeMonitoringWidget`                                                                                                                                                                                                          | A        | ligado por outra sessao na PR #699 (`src/components/PolicyGate.tsx`, commit `4383c6b7` na `main` em 17/12/2026 02:30) — o veredito B desta linha estava errado e a linha da tabela de itens A acima esta certa |
| `useMobileDevices.useMobileDevice`, `useDeleteMobileDevice`                                                                                                                                                                                          | C        | a página usa `useMobileDevices` (lista); não existe tela de detalhe nem exclusão de dispositivo móvel                                                                                                          |
| `useUsers.useUser`, `useCreateUser`, `useUpdateUser`                                                                                                                                                                                                 | C        | `src/pages/UserDetailPage.tsx:18` usa `useUserDetail` e não tem formulário de edição; a criação real é o convite (`InviteUserPage` + edge)                                                                     |
| `useRateLimitLogs.useRateLimitStats`                                                                                                                                                                                                                 | C        | `src/pages/admin/RateLimitDashboardPage.tsx:60` usa `useRateLimitAlerts`/`useRateLimitLogs`                                                                                                                    |
| `useMessageTemplates.useMessageTemplate`, `useMessageTemplatesByType`                                                                                                                                                                                | C        | a tela usa `useMessageTemplates` (lista); não há detalhe nem filtro por tipo                                                                                                                                   |
| `useIPWhitelist.useCheckIPWhitelist`                                                                                                                                                                                                                 | C        | `src/components/security/IPWhitelistManager.tsx:62` importa o módulo, mas o "este IP é permitido?" seria para um guard que não existe                                                                          |
| `useDashboard.useTopEmployees`                                                                                                                                                                                                                       | C        | não existe card "Top colaboradores" em nenhuma tela; o ranking vivo é o da gamificação (`useGamificationPage`)                                                                                                 |
| `useFontesEspelho.useContatosEmpresa`, `useTecnicasProduto`                                                                                                                                                                                          | C        | a aba se chama "Empresas e contatos" (`src/pages/FontesSincronizacaoPage.tsx:153`) e a tabela tem coluna "Contato" (`:195`), mas o drill-down por empresa (contatos) e as técnicas do produto não têm tela     |
| `utils/pdf/pdfHelpers.drawPieChart`, `drawLegend`, `drawAreaChart`                                                                                                                                                                                   | C        | dos helpers, os PDFs usam só `colors` e `drawMetricCard` (`src/utils/analysisReportPdf.ts:4`): nenhum PDF desenha gráfico                                                                                      |
| `useSsoProviders.ssoCallbackUrl`                                                                                                                                                                                                                     | C        | helper de URL de callback sem consumidor                                                                                                                                                                       |
| `useWorkSchedulesPage.calculateWorkHours`                                                                                                                                                                                                            | C        | do mesmo arquivo o app usa `formatWorkDays`                                                                                                                                                                    |
| `useComplianceFrameworks.CHECK_KEYS`, `useFileTransfers.DEFAULT_FILTERS`, `constants/index.*`, `constants/routes.PUBLIC_ROUTES`/`ADMIN_ROUTES`/`SETTINGS_ROUTES`, `config/edge-functions.EDGE_FUNCTION_NAMES`/`edgeFunctionsByGroup`                 | C        | catálogos de constantes publicados e não consumidos                                                                                                                                                            |
| `map/OsmMap.unprojectFromWorld`, `utils/error.isAppError`, `utils/api-errors.isValidationError`, `lib/schemas.idSchema`/`departmentSchema`/`internetAccessRuleSchema`, `validators/schemas.teamUpdateSchema`                                         | C        | utilitários sem chamador                                                                                                                                                                                       |
| `hooks/google-analytics.initGA`                                                                                                                                                                                                                      | D        | o arquivo é `// Stub for google-analytics` e o corpo é vazio (`src/hooks/google-analytics.ts:4`)                                                                                                               |
| `integrations/supabase/types.TablesInsert`/`TablesUpdate`/`Constants`, `lib/schemas.*FormData`, `validators/schemas.*Input`, `useBulkActions.BulkActionType`, `useGranularPermissions.RolePermission`, `usePolicies.PolicyRecord`                    | D        | tipos inferidos publicados junto do schema/validator                                                                                                                                                           |
| `components/EmptyStates.*`, `StatCard.StatCardsGrid`, `useEmployeesPage.deviceTypeLabels`, `useFeatureFlagsPage.isEnabledFlag`, `lib/performanceBudget.createRenderTracker`, `lib/webVitals.getNavigationTiming`, `i18n.SUPPORTED_LANGUAGES` (antes) | D/A      | variantes cobertas por teste; `SUPPORTED_LANGUAGES` era o item A1, ligado                                                                                                                                      |

## Como refazer a medição

```bash
node scripts/ci/orphan-guard.mjs          # guarda do CI (barrel conta, teste conta)
```

A medição estrita deste documento está em `docs/auditoria/orfaos-src.json`; a guarda do CI é o que
trava PR nova e deve continuar sendo o portão.
