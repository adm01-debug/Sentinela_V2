# Registro de pendencias — Sentinela_V2

Estrategia: nenhum trabalho parcial de agente de IA e descartado. Item encontrado
= item verificado, integrado ou registrado com dono. Nada e deletado sem prova de
que ja foi incorporado a main ou ficou obsoleto.

## Sessao 2026-12-18 — particionamento mensal abandonado pela metade

Algum agente comecou a migrar as quatro tabelas de maior volume para particionamento mensal e parou
no meio. A estrutura inteira existe em producao e **nao e usada por nada**. O que fechava o ciclo (a
edge que criava a particao do mes) foi apagado como "edge legada sem chamador" na PR #305.

### Fonte da verdade usada aqui

Retrato do banco ao vivo em `docs/contexto/supabase/`, na branch gerada `contexto`, snapshot
`2026-12-18T02:42:05Z` (`manifest.json`), produzido por `scripts/supabase_snapshot/snapshot.py`.
Tabela por tabela em `tables/public/`, agendador em `cron.md`, volume em `stats.md`. O MCP do
Supabase respondeu `401` em todas as chamadas desta sessao e o endpoint
`/v1/projects/{ref}/database/query` da Management API negou privilegio — o snapshot substitui os dois.

### O que existe em producao

| Objeto                                                                                                                                     | Estado                                            | Evidencia                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- | --------------------------------------------------------------------------------- |
| 4 tabelas pai: `click_logs_partitioned`, `keystroke_logs_partitioned`, `mobile_activity_logs_partitioned`, `productivity_logs_partitioned` | vivas, `RANGE (recorded_at)`, RLS on, sem escrita | `tables/public/*_partitioned.md`                                                  |
| **76 particoes** mensais, de `2025_12` ate `2027_06` (19 por tabela)                                                                       | vivas e **vazias**                                | `tables/public/*_partitioned_AAAA_MM.md`; `stats.md`: **0 linhas** em todas as 76 |
| 4 views de uniao `all_click_logs`, `all_keystroke_logs`, `all_mobile_activity_logs`, `all_productivity_logs`                               | vivas, sem leitor                                 | `views.md`; o pai declara `usada por views: public.all_click_logs`                |
| `public.create_monthly_partition(text, date)` SECURITY DEFINER                                                                             | viva, sem chamador e sem agendador                | `functions/public/create_monthly_partition__d8b74d8ea628f050.sql`                 |

### Por que esta inerte — o que foi medido

1. **Ninguem escreve nas tabelas particionadas.** `git grep -E "from\(['\"][a-z_]*_partitioned"` em
   `src`, `supabase/functions` e `desktop-agent` nao retorna nada. A aplicacao continua gravando nas
   tabelas legadas. Nao ha trigger nem view com `INSTEAD OF` redirecionando a escrita.
2. **Ninguem le as views de uniao.** Mesma busca para `from('all_...')`: zero ocorrencias.
3. **Nada chama `create_monthly_partition`.** Zero ocorrencias em `src`, `supabase/functions` e
   `desktop-agent`.
4. **Nenhum job do agendador chama a funcao.** `cron.md` do snapshot lista os **12 jobs ativos** de
   producao: `cleanup-edge-function-logs-daily`, `cleanup-slack-dlq-daily`,
   `escalate-dispute-sla-every-15min`, `expire-recordings-hourly`, `slack-mttr-monitor-hourly`,
   `slack-weekly-digest-monday`, `behavioral-baseline-builder-daily`, `siem-forwarder-every-5min`,
   `data-retention-enforcer-daily` e os tres `sync-*-every-6h`. Nenhum cita
   `create_monthly_partition`, `cleanup_rate_limit_logs` ou `cleanup_expired_webauthn_challenges`.
   (Mesmo resultado, por caminho independente, na execucao de sucesso do workflow `estado-cron.yml`
   de 2026-12-15 — run 49499750681, job 152386900561.)
5. **O chamador original foi apagado.** `supabase/functions/create-monthly-partitions/index.ts` saiu
   na PR #305 (`af9d004da`). Na mesma PR saiu `cleanup-rate-limit-logs`, unico chamador de
   `cleanup_rate_limit_logs`.

**Nao ha risco imediato.** As particoes cobrem ate 2027-06-30 e estao todas vazias; nada quebra em
janeiro. O risco e de prazo longo: sem automacao, em julho de 2027 acaba a cobertura, e se ate la a
escrita tiver sido apontada para as particionadas o primeiro insert fora do intervalo falha com
`no partition of relation ... found for row`.

### Funcoes de manutencao na mesma situacao

| Funcao                                  | Chamador original (apagado)             | Estado medido                                                                                     |
| --------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `cleanup_rate_limit_logs()`             | edge `cleanup-rate-limit-logs` (#305)   | sem chamador e sem job; `rate_limit_logs` tem **0 linhas** (`stats.md`), entao nao ha o que podar |
| `create_monthly_partition(text, date)`  | edge `create-monthly-partitions` (#305) | sem chamador e sem job                                                                            |
| `cleanup_expired_webauthn_challenges()` | nunca teve chamador no repo             | sem chamador e sem job                                                                            |

`GRANT EXECUTE ... TO service_role` para as tres esta em
`supabase/migrations/20261122020000_fix_tenant_rpcs_and_permission_seed.sql` — alguem preparou o
acesso e o consumidor nunca veio (ou foi embora).

### Chame o dono — decisao de negocio, nao de engenharia

Os dois caminhos mexem em DDL de producao, o que esta fora do que o agente decide sozinho
(`AGENTS.md`, "Deixe aberta e chame o dono"). Com as 76 particoes vazias, nenhum dos dois apaga dado:

- **Terminar**: apontar a escrita dos quatro volumes para as tabelas particionadas, trocar os
  leitores para as views `all_*` e restaurar a automacao de particao (edge + job no agendador).
  Ganho: consulta e expurgo por periodo mais baratos quando essas tabelas crescerem. Hoje elas estao
  vazias e as legadas tambem (`click_logs` e `keystroke_logs` com 0 linhas em `stats.md`), entao o
  ganho e futuro, nao atual.
- **Encerrar**: dropar as 4 tabelas pai (as 76 particoes caem junto), as 4 views e
  `create_monthly_partition`. Ganho: menos 85 objetos mortos no schema, fim de 160 policies de RLS
  que o `lints.md` ja aponta como nao otimizadas, e fim do risco de alguem reativar pela metade.
  Custo: zero dado perdido; perde-se o trabalho ja construido, que esta preservado no historico.

### Decisao tomada nesta sessao

Nada foi apagado e nada foi religado. O particionamento fica registrado aqui, inteiro, com a
evidencia de cada afirmacao, ate o dono escolher terminar ou encerrar.

## Varredura das 50 PRs fechadas sem merge

Teste aplicado a **todas** as 50 PRs fechadas sem merge do repositorio (lista via
`state=closed` + `merged_at==null`, refs recuperadas por `refs/pull/N/head`, que o GitHub guarda
mesmo depois de a branch sumir): para cada arquivo adicionado ou alterado pela PR, o arquivo existe
em `origin/main` hoje?

**Resultado: 5 arquivos ausentes em 50 PRs, todos explicados. Zero trabalho perdido.**

| Arquivo ausente                          | PR   | Por que nao e perda                                                                                                                                           |
| ---------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node_modules`                           | #693 | commit acidental de dependencia numa PR de documentacao; nunca deveria estar no repo                                                                          |
| `src/utils/validation.ts`                | #777 | o arquivo saiu na limpeza #779; a correcao vive em `src/lib/utils/validation.ts:37,55` (`/^(\d)\1{10}$/` e `/^(\d)\1{13}$/`), com 19 asserts no teste         |
| `src/components/user/UserMenu.tsx`       | #570 | o menu foi consolidado em `Header.tsx`; a funcionalidade esta inteira: item em `Header.tsx:406`, rota em `AppRoutes.tsx:216`, `src/pages/HelpPage.tsx` existe |
| `src/test/fontes-sincronizacao.test.tsx` | #790 | PR fechada em 2026-12-18; os 3 arquivos sao **byte a byte identicos** aos da #786, que segue aberta (mesmos blobs: `b833338505`, `a0fcf55de4`, `8237703b53`)  |

Casos grandes conferidos arquivo a arquivo, todos presentes em `main`:

- **#475** (custodia da prova, 17 arquivos: 3 migrations, 3 hooks, 3 paginas admin, 3 testes de
  wiring) — 17/17 existem.
- **#508** (agente no macOS e Linux, 14 arquivos: entitlements, systemd, postinst, `displayServer`,
  `permissions` e testes) — 14/14 existem.
- **#514/#515/#516/#517** (puxar para atualizar, lista desatualizada, ponto pulsante, estado de erro)
  — todos vivos em `ViolationsPage.tsx`: `PullToRefresh` em `:229`, `isStale` em `:321`,
  `DotIndicator ... pulse` em `:610`, ramo `isError` em `:202`.
- **#617** (guarda de empresa nas RPCs) — a migration
  `20261214120000_guarda_de_escopo_de_empresa_nas_rpc.sql` esta em `main`. A versao da PR era mais
  **restrita** e quebraria o caminho de cron: `main` tem a versao corrigida, que deixa
  `resolve_rate_limit(NULL, ...)` acessivel sem JWT de usuario, com o comentario explicando por que.

As 10 PRs de Dependabot (#415-#422, #457, #465, #467, #549, #627) nao sao trabalho de agente e foram
fechadas pelo mantenedor.

### Pendencia real que sobrou dessa varredura

A tela de sincronizacao de fontes **nao tem** contatos da empresa nem tecnicas do produto em `main`:
a #790 foi fechada e a #786, identica, continua aberta sem merge. Nao e trabalho perdido (o codigo
esta na #786), mas e funcionalidade nao entregue. Decidir qual mergear e do dono.

## Fechamento da auditoria de descartes

Vetores varridos nesta sessao e veredito de cada um. O indice de contexto
(`docs/contexto/` na branch `contexto`) foi usado como fonte cruzada: `componentes.json`,
`edge-functions.json`, `rotas.json` (retrato do codigo em `2205b0d2`, 2026-12-08) e
`docs/contexto/supabase/` (retrato do banco em 2026-12-18T02:42Z).

| Vetor                                         | Varrido                                          | Veredito                                                                                                          |
| --------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| PRs fechadas sem merge                        | **50**, arquivo a arquivo via `refs/pull/N/head` | 5 ausencias, todas explicadas; zero trabalho perdido                                                              |
| Branches remotas                              | todas                                            | cada uma tem PR aberta, fora a `contexto`, que e gerada                                                           |
| Branches apagadas (eventos do GitHub)         | 6                                                | as 6 tinham PR **mergeada**                                                                                       |
| Issues                                        | abertas e fechadas                               | **zero** issues ja abertas no repositorio                                                                         |
| Migrations apagadas no historico              | todo o historico de `supabase/migrations`        | **nenhuma** migration foi apagada                                                                                 |
| Arquivos apagados no historico                | **701** (PRs #680, #681, #682, #779, #305, #312) | referencias a tabela/RPC/edge extraidas e cruzadas; so sobraram as 3 funcoes de manutencao e o particionamento    |
| Componentes marcados orfaos pelo indice       | **47**                                           | **0 continuam orfaos**: 35 apagados, 11 ligados por outro agente depois de 2026-12-08, 1 e o duplicado da PR #796 |
| Edges marcadas orfas pelo indice              | **7**                                            | **0 orfas de verdade**: todas tem chamador no front, em outra edge ou no cron (`sync-fonte-externa` tem 3 jobs)   |
| Paginas sem rota                              | todas de `src/pages`                             | **nenhuma**; `Settings.tsx` chega na rota via o reexport `SettingsPage.tsx`                                       |
| Exports de hook sem consumidor                | **97 em 52 arquivos**                            | nenhum e feature inacabada; o gerador passou a enxerga-los na PR #791                                             |
| Arquivos sombreados por resolucao de extensao | todo `src/`                                      | **1** (`useSkipLinks.tsx`), removido na PR #796                                                                   |

Trabalho parcial que estava de fato inacabado e foi **terminado** nesta sessao: o bloqueio de IP, que
tinha tabela, UI e funcoes de decisao no banco mas nenhuma edge consultando (PR #795).

Trabalho parcial que **nao da para terminar sem o dono**: este particionamento (DDL em producao) e as
tres funcoes de manutencao sem agendador.

## Correcao do numero de particoes

Tres contagens diferentes circularam para o mesmo objeto: **80** (minha primeira versao deste
documento), **49** (comentario na PR #797 dizendo ter medido pela Management API) e **76** (auditoria
desta sessao). A medida que fecha a questao, refeita sobre o snapshot ao vivo de
`2026-12-18T02:42:05Z`:

```
grep -oE 'click_logs_partitioned_[0-9]{4}_[0-9]{2}' stats.md | sort -u   # 19
```

Os quatro pais tem **exatamente os mesmos 19 meses**, de `2025_12` a `2027_06` — conferido um a um em
`click_logs`, `keystroke_logs`, `mobile_activity_logs` e `productivity_logs`. Logo: **4 pais + 76
particoes + 4 views + `create_monthly_partition` = 85 objetos**. O total de 85 ja estava certo; o que
estava errado era a decomposicao ("80 particoes", "20 por tabela"). A cobertura ate **2027-06-30** nao
muda, e continua sem risco iminente.

## Varredura de tabelas, funcoes e edges sem referencia

Feita contra `origin/main` (nunca contra o checkout primario, que esta em branch antiga) cruzado com o
snapshot ao vivo. Nenhum SQL rodado: o MCP do Supabase responde 401 e a Management API nega a query.

| Vetor                                | Varrido | Veredito                                                                                           |
| ------------------------------------ | ------- | -------------------------------------------------------------------------------------------------- |
| Edges implantadas sem codigo no repo | **59**  | **0** — nenhum trabalho de outro agente perdido; tambem 0 pastas no repo sem deploy                |
| Tabelas do `public`                  | **235** | 76 particoes filhas, 153 referenciadas, **6 sem referencia** — todas com 0 linhas                  |
| Funcoes do `public`                  | **80**  | **14 sem chamador** (nenhum `.rpc()`, trigger, policy RLS, cron ou cadeia funcao→funcao)           |
| Edges implantadas                    | **59**  | **3 sem chamador** (`get-mapbox-token`, `mcp-query`, `send-slack-notification`)                    |
| `.from()` para relacao inexistente   | **19**  | **0 reais** — 18 em `scripts/ai-context/gerar.unit.mjs` (fixture) e 1 no cliente do projeto origem |

As 6 tabelas sem referencia, com 0 linhas cada: `achievements`, `employee_locations`,
`session_recordings`, `sync_logs` (metade de feature) e `_arquivo_gamification_leaderboard`,
`_arquivo_productivity_metrics` (residuo de rename). Ressalva de leitura: as tres primeiras aparecem
como _string_ nas listas de expurgo da LGPD (`supabase/functions/_shared/lgpdPurge.ts`), consumidas
dinamicamente por `delete-user-data/index.ts:137` — so o DELETE do direito ao esquecimento as alcanca.

## Controles de seguranca que nao tem efeito

Cadastro existe, tela existe, funcao de decisao existe no banco — falta so a chamada. Nenhum dos tres
precisa de DDL para a decisao ser consultada, mas os dois ultimos precisam para ser ligados no lugar
certo.

- **Geobloqueio**: `src/components/security/GeoBlockingManager.tsx` cadastra pais bloqueado e
  `src/hooks/useGeoBlocking.ts:81` le `geo_blocking_settings` direto; `is_country_blocked` e
  `get_geo_blocking_info` (ambas `STABLE SECURITY DEFINER`, com `GRANT`) **nunca sao chamadas por
  ninguem**. Pendencia real para ligar: a fonte do pais. **NAO VERIFICADO** que Edge Function do
  Supabase receba `cf-ipcountry` — nao ha documentacao oficial disso, e o exemplo oficial de
  geolocalizacao do Supabase resolve por IP via API externa lendo `x-forwarded-for`. Amarrar o bloqueio
  num cabecalho suposto entregaria um controle que talvez nunca dispare. `block_vpn`, `block_tor` e
  `block_proxy` de `geo_blocking_settings` nao tem nenhuma fonte de deteccao no projeto.
- **Whitelist de IP nao escapa do rate limit**: `ip_bypasses_rate_limit` existe e nao e consultada por
  `resolve_rate_limit` nem por `consume_rate_limit`. Ligar exige `CREATE OR REPLACE FUNCTION` — DDL.
- **Filtro padrao duplicado**: `ensure_single_default_filter` existe sem nenhum trigger preso
  (`triggers.md`), e a exclusividade e feita a mao no cliente (`src/hooks/useSavedFilters.ts:141`).
  Duas sessoes simultaneas deixam dois filtros marcados como padrao. Ligar exige `CREATE TRIGGER` — DDL.

## Features pela metade dentro da `main`

Varredura de `origin/main` por marcador de pendencia, botao morto, formulario sem destino, rota
declarada sem `<Route>`, dado falso em producao e tabela sem writer. Os numeros brutos quase todos
morreram no criterio "o usuario percebe": 1360 marcadores → **0** (11 eram a palavra portuguesa
"TODOS"), 16 botoes mortos → **0** (so em teste), 15 formularios → **0** (todos chegam a mutation),
mock/fake/sample fora de teste → **0**. O que sobrou vem de **tabela sem writer**: 23 tabelas lidas no
front sem ninguem escrever, das quais 6 viraram defeito visivel.

| O que falta                                                                               | arquivo:linha                                          | O usuario ve                                                    | DDL?    |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------- | ------- |
| Painel de rate limit le `rate_limit_alerts`; o limitador grava em `rate_limit_violations` | `src/hooks/useRateLimitLogs.ts:80`                     | "0 requisicoes bloqueadas" com o limitador barrando de verdade  | nao     |
| Aprovar mudanca de plano nao escreve em `subscriptions`                                   | `src/hooks/usePlanChangeRequests.ts:184`               | Admin aprova e `/settings/billing` segue "sem assinatura ativa" | nao     |
| WhatsApp: config em `whatsapp_config`, paineis leem `whatsapp_notification_settings`      | `src/hooks/useIntegrations.ts:19`                      | "Notificacoes WhatsApp desabilitadas" com o envio funcionando   | nao     |
| `send-whatsapp` nunca insere em `whatsapp_message_logs`                                   | `supabase/functions/send-whatsapp/index.ts`            | Historico e metricas de entrega sempre vazios                   | nao     |
| `/admin/keystrokes` sem produtor: o agente so conta teclas                                | `desktop-agent/src/services/keystroke.ts:26`           | Pagina de 311 linhas que nunca tera registro                    | nao     |
| Matriz de permissoes de `/admin/roles`: `PermissionGuard` so em 2 rotas                   | `src/routes/AppRoutes.tsx:272`                         | Permissao por papel configurada e ignorada pela aplicacao       | nao     |
| `employee_geofences` so e lida; atribuir funcionario a cerca nao existe                   | `src/hooks/useGeofencingPage.ts:86`                    | Cerca sempre com "0 funcionarios"                               | nao     |
| Seletor de 6 idiomas, 16 de 371 arquivos usam `useTranslation`                            | `src/i18n/index.ts:12`                                 | Troca para English e ~95% da tela continua em portugues         | nao     |
| Checklist de onboarding so no `localStorage`                                              | `src/components/onboarding/OnboardingChecklist.tsx:51` | Troca de navegador zera o progresso                             | **sim** |
| DLP sem extracao de texto de PDF/DOCX                                                     | `src/hooks/useDlpFingerprintsPage.ts:436`              | So aceita .txt/.csv/.md/.json/.log/.xml                         | nao     |

**Ressalva de metodo, vale para a tabela inteira**: a existencia e o RLS dessas tabelas foram
confirmados pelas **migrations do repositorio**, nao pelo banco ao vivo — o MCP do Supabase devolve
`UNAUTHORIZED_NO_AUTH_HEADER` e nao ha ledger `schema_migrations`. Antes de aplicar qualquer conserto,
confirmar por `information_schema`/`pg_get_functiondef`.

## Tres afirmacoes do `AGENTS.md` que a medicao derrubou

O `AGENTS.md` manda corrigir o que divergiu da realidade no mesmo PR do fix. Estas tres estao
desatualizadas e a correcao fica para o PR que mexer em cada area:

1. **"`get_user_permissions` e stub vazio"** — o `ARRAY[]::text[]` foi substituido por implementacao
   real em `supabase/migrations/20261122020000_fix_tenant_rpcs_and_permission_seed.sql:50-62`, com seed
   de `role_permissions` nas linhas 65-74. Continua **inerte** por outro motivo: o unico consumidor,
   `useCurrentUserPermissions` (`src/hooks/useGranularPermissions.ts:326`), nao e chamado por componente
   nenhum. **NAO VERIFICADO** no banco ao vivo.
2. **"os graficos do dashboard sao constantes"** — `src/pages/dashboard/DashboardCharts.tsx` recebe
   `activity`/`productivity` por prop e `DashboardPage.tsx:63-71` alimenta com `useActivityChart` e
   `useProductivityChart`, com estados de loading, erro e vazio.
3. **"os guards liberam por sufixo de e-mail"** — nao ha nenhum `endsWith(` nem comparacao de dominio em
   `src/guards/`, no `AuthProvider` ou em `usePermissions`. `AdminGuard` e `SupervisorGuard`
   (`src/guards/index.tsx:48,87`) decidem por `user_roles`.

## Varredura byte a byte das branches com commit fora da `main`

Feita em 2026-12-18, depois de `git fetch --prune`, sobre **todas** as branches remotas
(`git rev-list --count origin/main..<branch>`). Dezoito tinham commit fora da `main`; nove sao de
outro agente (`copilot/*`). Para cada branch fechada sem merge, o criterio nao foi "a PR entrou",
e sim: aplicar o `prettier` nos dois lados e comparar o conteudo, para separar diferenca real de
reformatacao.

| Branch (PR)                                                          | Delta que ainda nao esta na `main`                                                                                      | Veredito                                                                                                                                                                                                                                                                                               |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `copilot/fix-validacao-de-cpf-na-sincronizacao-1228` (#777, fechada) | cria `src/utils/validation.ts` (34 linhas) + teste de 48 linhas; mexe em `syncRules.ts` (+3) e `syncRules_test.ts` (+8) | O modulo novo duplica `src/lib/utils/validation.ts`, que ja existe, e **nenhum arquivo o importaria** — por isso a PR tambem alterava `scripts/ci/orphan-baseline.json`. A parte util (`syncRules`) **continua viva na #798**, aberta pelo proprio Copilot, agora com +18/+27. Nada perdido.           |
| `copilot/feat-button-loading-nos-botoes-1227` (#778, fechada)        | so `className="mr-2"` no `<ButtonLoading>` de 3 telas                                                                   | **Pioraria a tela.** `ButtonLoading` (`src/components/ui/LoadingStates.tsx:288`) ja renderiza `inline-flex items-center gap-2` e e filho unico do `<Button>`: `mr-2` adiciona margem so a direita e desalinha o rotulo. A `main` esta correta.                                                         |
| `claude/fix-cpf-plausivel-sincronizacao-261218-0116` (#788, fechada) | 3 linhas de comentario no teste                                                                                         | Entrou na `main` pela #784 (`0869e45bc`).                                                                                                                                                                                                                                                              |
| `claude/feat-button-loading-botoes-261218-0116` (#789, fechada)      | reordenacao de classes Tailwind em `CustomReportsPage.tsx` e **remocao** de um comentario                               | Apos normalizar o formato, o unico delta e ordem de classe (`p-6 space-y-6` -> `space-y-6 p-6`). O comentario que explica o `ButtonLoading` existe na `main` e **falta** na branch: a `main` e estritamente melhor.                                                                                    |
| `claude/feat-fontes-contatos-tecnicas-261218-0130` (#790, fechada)   | 319 linhas (hook + pagina + teste de 155 linhas)                                                                        | Conteudo identico ao da **#786, que segue aberta** (blob SHA conferido). Decisao do dono, nao perda.                                                                                                                                                                                                   |
| `claude/chore-deno-lock-hashes-esmsh-261218-0210` (#792, fechada)    | 2 linhas do hash do `tslib` no `deno.lock`                                                                              | **Corrigido 2x em 18/12.** O hash do `tslib` que esta PR trazia e o que **este sandbox** ve; o runner do GitHub ve o outro. Entrou na #813 e **nao destravou o CI** — so trocou quais runners falham. Fechar esta PR nao custou CI nenhum. Analise com os logs em `docs/agentes/github-ci.md`, item 7. |

Conclusao: **nenhuma das seis PRs fechadas sem merge descartou trabalho util**. Tres eram duplicata
de algo ja na `main`, uma vive numa PR aberta, uma pioraria a UI e uma foi substituida por abordagem
melhor. As branches continuam no remoto — nada foi apagado.

### Duas afirmacoes do `AGENTS.md` que esta varredura derrubou

- `AGENTS.md` diz "**nao ha `vercel.json`** no repo". Ha: `git ls-tree origin/main` lista
  `vercel.json` na raiz.
- `AGENTS.md` diz que `delete_branch_on_merge=false`. Esta `true`: a branch da #577 sumiu sozinha ao
  mergear, sem nenhum `github_delete_branch`.

### Um modulo sem consumidor que a varredura encontrou de passagem

`src/lib/utils/validation.ts` so e importado por `src/lib/utils/__tests__/validation.test.ts`.
Nenhuma tela usa. A validacao de CPF que roda de verdade e a `cpfPlausivel` da edge
`sync-fonte-externa`. Ou seja, o repo tem duas implementacoes de validacao de documento e a do
front nao e chamada por ninguem.

## As 11 PRs fechadas sem merge cuja branch ja nao existe

A varredura anterior cobriu as 6 branches que ainda estao no remoto. Faltavam as que tiveram a branch
apagada: elas nao aparecem em `git branch -r`, mas o commit continua acessivel em
`refs/pull/<n>/head`. Sao 17 PRs fechadas sem merge no total. Para cada uma, o metodo foi o mesmo:
achar o `merge-base`, listar os arquivos que a PR tocou e comparar **so esses arquivos** contra a
`main` (comparar a arvore inteira nao diz nada quando a branch e antiga).

| PR                               | Delta nos arquivos que ela tocou                                                        | Veredito                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| -------------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #695 `feat-renomear-equipe`      | **nenhum**                                                                              | Conteudo integralmente na `main`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| #694 `feat-seletor-idioma`       | **nenhum**                                                                              | Conteudo integralmente na `main`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| #693 `docs-auditoria-orfaos-src` | so um **symlink `node_modules` commitado por engano**                                   | Os dois docs ja batem com a `main`. Otimo que nao entrou.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| #782 e #713 (`veredito-a3`)      | 33 linhas a mais, 37 a menos, nos mesmos 2 docs                                         | As duas sao a mesma edicao. A `main` tem a versao **mais rica**: conserva o paragrafo que explica por que o veredito "B" de `EmployeeMonitoringWidget` estava errado, que as PRs removiam. Nada perdido.                                                                                                                                                                                                                                                                                                                                                       |
| #617 `fix-guarda-empresa-rpc`    | `assert_company_access` mais restrita: `RAISE insufficient_privilege` quando nao ha JWT | **Descarte correto, e por um motivo que vale registrar.** A versao da PR quebraria `resolve_rate_limit(NULL, ...)`, de que cron e edge dependem. O afrouxamento da `main` nao abre buraco: as 15 funcoes que chamam `assert_company_access` tem EXECUTE so para `authenticated, service_role` — **o `anon` nao alcanca nenhuma** (conferido no `functions.md` do snapshot ao vivo, coluna de grants). Com `authenticated`, `auth.uid()` nunca e nulo, entao o ramo permissivo so e alcancado por `service_role` (ja tratado antes dele) e por chamada interna. |
| #783 e #689                      | mesmo arquivo de baseline, 882/158 linhas                                               | Baseline de lint: diverge porque a `main` tem outro baseline hoje. Nao e trabalho, e registro.                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| #781 e #691                      | 5 arquivos de baseline/formato                                                          | Idem.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| #627 `dependabot codeql-action`  | bump de SHA do `codeql-action/init` em 2 workflows                                      | **Ja esta na `main` — correcao da minha leitura anterior.** Em `origin/main` tanto `init` quanto `analyze` apontam para `819595899d1cfe1cc8699600736abce75d59edb3` nos dois workflows (`git show origin/main:.github/workflows/security-scan.yml` linhas 23-24 e `security.yml` linhas 32 e 34). O bump entrou por outro caminho. Nada a fazer.                                                                                                                                                                                                                |

Conclusao das 17: **16 nao descartaram nada util**; a unica pendencia real e o bump do
`codeql-action`, que e mudanca de workflow.

## Veredito final da varredura

Com a conferencia do #627 acima, **as 17 PRs fechadas sem merge nao deixaram nenhum item
aplicavel de fora**: 16 ja estavam na `main` ou eram piores que ela, e o #627 tambem ja esta
na `main`. Nao resta nenhum pedaco de trabalho de outro agente pendente nessas PRs.

Tres fatos do perimetro que estavam errados na documentacao e foram corrigidos no mesmo PR
(medidos em 18/12/2026, `GET /repos/adm01-debug/Sentinela_V2` e `git ls-tree origin/main`):

| onde                                        | dizia                                                    | realidade                                  |
| ------------------------------------------- | -------------------------------------------------------- | ------------------------------------------ |
| `AGENTS.md`, `docs/agentes/deploy-infra.md` | "nao ha `vercel.json`"                                   | existe na raiz, so com o `rewrites` de SPA |
| `docs/agentes/github-ci.md`                 | `allow_auto_merge=false`, `delete_branch_on_merge=false` | os dois sao `true`                         |
| `docs/agentes/github-ci.md`                 | `allow_merge_commit=true`, `allow_rebase_merge=true`     | os dois sao `false` — so squash            |

## Varredura de objetos orfaos no banco (18/12/2026)

Metodo: cruzamento do snapshot `docs/contexto/supabase` (02:42) com `origin/main` (`src/`,
`supabase/functions/`, `desktop-agent/src/`, excluindo `types.ts`, que e gerado) e com os corpos das
80 funcoes, `triggers.md`, `policies.md`, `cron.md`, `views.md` e `webhooks.md`.

**Tabelas: 235 analisadas, 0 orfas de verdade.** As 29 candidatas sao 27 particoes mensais (referidas
pela tabela pai, nao pelo nome) e as 2 tabelas `_arquivo_*`, citadas por migration.

**Funcoes: 80 analisadas, 9 sem chamador.** Veredito de cada uma:

| funcao                                | situacao                                                                     | veredito                                                                                                                                                      |
| ------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ip_bypasses_rate_limit`              | orfa — admin marcava "isento de rate limit" e nada acontecia                 | **resolvida**: ligada em `consumeTieredRateLimit` (PR #808)                                                                                                   |
| `is_ip_whitelisted`                   | orfa                                                                         | **resolvida**: consultada pelo `ipGuard` (PR #795)                                                                                                            |
| `ensure_single_default_filter`        | orfa **e quebrada**: filtra `NEW.module`, coluna que `saved_filters` nao tem | regra garantida no hook (PR #809); apagar a funcao e decisao do dono                                                                                          |
| `get_geo_blocking_info`               | sem chamador no front                                                        | reescrita na PR #805; ligar na tela depende da PR entrar                                                                                                      |
| `cleanup_rate_limit_logs`             | sem cron                                                                     | **nao agendar como esta**: apaga `rate_limit_logs` com mais de 1 h e o painel de rate limit le 24 h (`useRateLimitLogs.ts`). Agendar hoje esvaziaria o painel |
| `cleanup_old_activity_logs(90)`       | sem cron                                                                     | agendar e delecao de dado em producao — decisao do dono. `activity_logs` tem 0 linhas, entao nao ha urgencia                                                  |
| `cleanup_expired_webauthn_challenges` | sem cron                                                                     | seguro agendar (desafio expirado nao serve para nada), mas e cron em producao — decisao do dono. `webauthn_challenges` tem 0 linhas                           |
| `auto_log_activity`                   | funcao de trigger **sem nenhum trigger**                                     | ligar significa auditar tabelas inteiras; e decisao de arquitetura, nao conserto                                                                              |
| `create_monthly_partition`            | sem chamador                                                                 | ja registrada neste documento: particionamento inerte                                                                                                         |

### Ranking de gamificacao: a migration rodou, os dados nao estao mais la

`20261215140000_restaura_ranking_gamificacao_arquivado.sql` (trabalho de outro agente) **esta no
ledger**, ou seja, foi aplicada. Mas hoje:

- `employee_points`: 0 linhas vivas, **~7 mortas**.
- `points_history`: 0 linhas vivas, **~7 mortas**.
- `_arquivo_gamification_leaderboard` (a origem): vazia.
- `employees`: 8 linhas vivas, 0 mortas — ou seja, **nao foi cascata de FK**.
- Nenhuma migration posterior a `20261215140000` apaga essas tabelas.

Existe caminho legitimo de delecao que cobre exatamente essas tabelas: o direito ao esquecimento
(`src/hooks/useDeleteSubjectData.ts:102` e a edge `delete-user-data`, que apaga `employee_points` e
`points_history`).

**Veredito: nao re-restaurar.** Reaplicar a migration seria reinserir dado que um pedido de
apagamento pode ter removido — e, com o arquivo vazio, ela e no-op de qualquer forma. Confirmar qual
dos dois caminhos apagou exige consulta em producao, que esta indisponivel nesta sessao (MCP do
Supabase responde `UNAUTHORIZED_NO_AUTH_HEADER` e o endpoint `database/query` da API de gestao
responde "does not have the necessary privileges"). **NAO VERIFICADO** qual caminho apagou.

## Varredura das PRs fechadas sem merge (18/12/2026)

Todas as 10 PRs fechadas sem merge entre #777 e #802 foram conferidas arquivo a arquivo contra
`origin/main`. Nenhum trabalho de agente ficou de fora: o que nao esta na `main` esta em PR aberta.

| PR   | branch                                         | conteudo             | evidencia                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---- | ---------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #777 | `copilot/fix-validacao-de-cpf-...-1228`        | na `main`            | `cpfPlausivel` com `/^(\d)\1{10}$/` em `supabase/functions/sync-fonte-externa/syncRules.ts:33-38`; 8 referencias em `syncRules_test.ts` (entrou pela #784)                                                                                                                                                                                                                                                                                                                                                                      |
| #778 | `copilot/feat-button-loading-nos-botoes-1227`  | na `main`            | `ButtonLoading` em `src/pages/CustomReportsPage.tsx`, `NotificationSettingsPage.tsx`, `ProfileSettingsPage.tsx` e no teste `src/components/ui/__tests__/button-loading.test.tsx` (entrou pela #785)                                                                                                                                                                                                                                                                                                                             |
| #781 | `copilot/chore-baixa-baseline-lint-format-...` | obsoleta             | o baseline da PR **afrouxa** a regra: 256 arquivos / 606 issues contra 236 / 560 na `main`, com o mesmo `eslintConfigSha256`. A `main` ja e mais rigorosa                                                                                                                                                                                                                                                                                                                                                                       |
| #782 | `copilot/chore-veredito-a3-261217`             | na `main`            | `docs/auditoria/orfaos-src.md:287,308` ja traz o veredito A corrigido (entrou pela #780)                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| #783 | `copilot/chore-para-de-cobrar-divida-paga-...` | obsoleta             | mesmo baseline da #781, mesma conclusao                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| #788 | `claude/fix-cpf-plausivel-sincronizacao-...`   | na `main`            | `src/lib/utils/__tests__/validation.test.ts` da `main` e superconjunto: mesmos 8 casos `isCPF`/`isCNPJ` mais dois comentarios explicando o regex antigo                                                                                                                                                                                                                                                                                                                                                                         |
| #789 | `claude/feat-button-loading-botoes-...`        | na `main`            | mesmos 4 arquivos da #778, ja com `ButtonLoading`                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| #790 | `claude/feat-fontes-contatos-tecnicas-...`     | **em PR aberta**     | `useFontesEspelho.ts`, `FontesSincronizacaoPage.tsx` e `src/test/fontes-sincronizacao.test.tsx` sao **byte a byte identicos** aos da PR #786, que segue aberta. A funcionalidade nao esta na `main` — depende da #786                                                                                                                                                                                                                                                                                                           |
| #792 | `claude/chore-deno-lock-hashes-esmsh-...`      | recuperada na #813   | **Segunda correcao (07:15).** Eu havia escrito que o `tslib` "nao e por PoP" e que os dois lados mediam `c38da5dd...`. **Errado:** os logs do CI do mesmo dia mostram o runner servindo `ebce3cd5...` com o lock em `c38da5dd...` (run `50236062573`, `50241524914`) e `c38da5dd...` com o lock antigo (run `50229519696`). O `tslib` tem a mesma divisao por runner que o `zod`. Logo esta PR nao foi "descartada por engano": travar qualquer um dos dois hashes quebra o outro lado. Ver `docs/agentes/github-ci.md`, item 7 |
| #802 | `claude/fix-hash-tslib-deno-lock-...`          | recuperada na #813   | fechei com motivo errado (PoP) e depois **corrigi a correcao**: o `tslib` **e** por runner, entao o motivo original estava mais perto da verdade que a minha "correcao". O conteudo entrou na #813 e nao destravou o CI                                                                                                                                                                                                                                                                                                         |
| #713 | `claude/docs-corrige-veredito-a3-...`          | recuperada na #816   | fechada em 17/12 **sem nenhuma justificativa** (o unico comentario era billing de bot). Corrige `docs/auditoria/orfaos-src.{md,json}`: tira 3 linhas de meta-comentario sobre um veredito ja corrigido e poe `arquivo:linha` + commit nos tres itens A. Conferido antes de recuperar: 25 linhas de tabela antes e depois, nenhum export perdido, e `3f9a9265`/`777eb0b3`/`4383c6b7` sao ancestrais da `main`                                                                                                                    |
| #793 | `copilot/fix-deno-lock-zod-261218`             | corretamente fechada | fixava `2302c597` para o `zod` — que e o que o **runner** recebe e este sandbox rejeita; travar qualquer um dos dois hashes quebra o outro lado. O mesmo diff reverteria o `tslib` para `ebce3cd5`, que e justamente o que o runner serve: nenhum dos dois estados deixa o CI verde. As outras 14 linhas sao redirects duplicados apontando para a versao mais velha (2.119.2) — deriva de lock, nao conserto                                                                                                                   |
| #794 | `copilot/fix-ci-retry-cdn-261218`              | corretamente fechada | retry 3x inline no `ci.yml`. Nao ataca nenhuma das duas causas: no `tslib` as 3 tentativas recebem o mesmo hash (medido no log da #806) e no `zod` a mesma maquina serve os mesmos bytes. A saida e nao baixar (#807)                                                                                                                                                                                                                                                                                                           |

`src/utils/validation.ts`, alterado pela #777, nao existe mais: o arquivo virou
`src/lib/utils/validation.ts`, que na `main` ja tem o regex corrigido (`linhas 37 e 55`).

## Varredura completa das 102 PRs fechadas sem merge (18/12/2026)

A varredura acima cobria so as 10 PRs recentes. Esta cobre **todas as 102** PRs que o repo tem
fechadas sem merge, desde a #2. O historico estava raso (`git rev-parse --is-shallow-repository`
respondia `true`, 506 commits): 50 PRs nem tinham `merge-base` com a `main`. Depois de
`git fetch --unshallow` (15.553 commits) o calculo passou a ser possivel para todas.

Triagem mecanica, em tres passos: (1) comparar o blob de cada arquivo tocado contra o da `main`;
(2) para o que diferia, tentar `git apply --check -R` do diff contra a `main` — reverter limpo
significa que a mudanca ja esta la; (3) o que sobrou foi lido por agente, PR a PR, confrontando a
**intencao** com o codigo atual da `main`.

- **30 PRs** sao bump de dependencia do dependabot: nao sao trabalho de agente e cada uma foi
  superada por versao mais nova ou recusada de proposito.
- **26 PRs** de trabalho real foram auditadas uma a uma. **21 estao na `main`**, 4 ficaram
  obsoletas e 1 era parcial.

As de impacto alto que ja estao na `main`, com a evidencia que fecha cada uma:

| PR   | o que era                                                 | onde esta na `main`                                                                                                                                                                                                                                  |
| ---- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #617 | guarda de empresa nas RPCs que recebem `company_id`       | `supabase/migrations/20261214120000_guarda_de_escopo_de_empresa_nas_rpc.sql`, as 14 RPCs com a guarda (`:14` `assert_company_access`, `:79`, `:186`, `:232`, `:253`, `:284`, `:360`, `:414`, `:441`, `:476`, `:506`, `:588`, `:652`, `:699`, `:759`) |
| #517 | erro com "tentar novamente" em vez de "tudo sob controle" | `src/pages/ViolationsPage.tsx` ja renderiza o estado de erro                                                                                                                                                                                         |
| #508 | empacotar e iniciar o agente desktop no macOS e no Linux  | presente                                                                                                                                                                                                                                             |
| #475 | pacote de custodia da prova sobre a trilha imutavel       | presente                                                                                                                                                                                                                                             |

As 4 obsoletas: #556 (equipe Vercel antiga, corrigida pela #563), #550 (snapshot de inventario que
o `contexto.yml` substituiu), #479 (parametro de `Uint8Array` em arquivo que mudou), #106 (workflow
descartavel de teste de runner).

### A unica parcial, e por que nao deve ser "terminada"

A **#12** ("hardening de seguranca, 17 pontos, 1.193 arquivos") esta quase toda na `main` — 17 dos
pontos foram conferidos no codigo atual, de `GuestGuard` em `src/routes/AppRoutes.tsx:175-179` ao
lockout de 5 tentativas em `desktop-agent/src/main.ts:532-609`. Sobraram dois pontos, e **nenhum
dos dois deve entrar**:

1. Trocar `await activeWin.default()` por `await activeWin.activeWindow()` em
   `desktop-agent/src/services/{keystroke.ts:74,appTracker.ts:38,screenRecorder.ts:221,screenshot.ts:190}`
   **quebraria a coleta**. `desktop-agent/package.json:21` fixa `active-win: ^8.1.0`, e a 8.1.0 e
   CommonJS (`"main": "./index"`, sem `"type"`, `module.exports = options => …`, `export = activeWindow`
   no `.d.ts`). Baixei o pacote do registro e rodei `await import('active-win')` nele:
   `typeof m.default === "function"` e `typeof m.activeWindow === "undefined"`; as chaves do modulo
   sao `default,getOpenWindows,getOpenWindowsSync,sync`. Ou seja: o codigo da `main` esta certo pela
   interoperabilidade CommonJS→ESM, e `activeWindow()` so existe da v9 em diante. A #12 foi escrita
   para outra versao. **Obsoleto, nao perdido.**
2. O resto e refatoracao de tipo em `src/lib/error-handling/handler.ts` (`any` → `unknown` com uma
   interface) junto de reformatacao do prettier. E melhoria de qualidade, nao defeito com dano
   demonstrado, e entraria como churn num arquivo que ninguem pediu para mexer.

**Conclusao da varredura: nenhum trabalho de agente de IA se perdeu.** O unico conteudo de PR
fechada que ainda nao esta na `main` e o da #790, preservado byte a byte na #786, que segue aberta.

## Auditoria das PRs abertas de outros agentes e do perímetro de RLS (18/12/2026)

Varredura feita depois da varredura das 102 PRs fechadas, para responder a uma
pergunta diferente: **sobrou trabalho pela metade nas PRs que continuam abertas,
ou buraco de segurança que outro agente deixou aberto?**

Tudo abaixo foi medido no retrato ao vivo do banco em `origin/contexto`
(`docs/contexto/supabase/manifest.json`, `gerado_em 2026-12-18T02:42:05Z`), não
lido de migration — o banco é a verdade, o repositório é aproximação.

### 1. As seis PRs abertas de outra sessão

| PR   | o que faz                                         | veredito                                                                            |
| ---- | ------------------------------------------------- | ----------------------------------------------------------------------------------- |
| #786 | liga contatos e técnicas na tela de sincronização | completa; é o único conteúdo de PR fechada que não está na `main` (idêntica à #790) |
| #787 | 2 colunas ausentes + `types.ts` regerado          | completa; carrega DDL de produção                                                   |
| #798 | espelha contato sem empresa                       | completa; carrega DDL de produção                                                   |
| #800 | spinner do UI nos botões de convite e de chave    | completa                                                                            |
| #804 | guarda de órfãos aceita arquivo só de teste       | completa; mexe em `scripts/ci/`                                                     |
| #807 | teste com `supabase-js` roda com import map       | completa; mexe em `.github/workflows/`; está `behind`                               |

Nenhuma delas tem código morto, mock, hardcode ou TODO. Nenhuma está pela metade.
As seis esperam decisão do dono, não trabalho de engenharia.

### 2. As três colunas que #787 e #798 dizem faltar — confirmadas

| objeto                                       | afirmação    | medido no banco                                    |
| -------------------------------------------- | ------------ | -------------------------------------------------- |
| `policy_acknowledgments.policy_id`           | não existe   | **não existe** (11 colunas, nenhuma é `policy_id`) |
| `security_violations.source`                 | não existe   | **não existe**                                     |
| `contatos_empresa_espelho.empresa_origem_id` | é `NOT NULL` | **é `NOT NULL`** (`nullable = não`)                |

Consequência hoje, em produção: outro agente contornou as duas colunas ausentes
com _fallback_ no front em vez de criá-las. Com isso, o relatório de aceites
(`AcknowledgmentReportPage`) não consegue dizer quem assinou qual política, e o
check `device_alerts` de `useComplianceFrameworks` reporta "indisponível". É
funcionalidade perdida agora, não risco futuro — e as duas PRs a devolvem.

### 3. Nenhuma RPC órfã

As 35 chamadas `.rpc(...)` existentes em `src/` e `supabase/functions/` na `main`
foram cruzadas com as 80 funções vivas do banco: **as 35 existem**. Nenhuma
chamada aponta para função que não está lá.

### 4. Nenhum buraco de RLS nas 235 tabelas

Varredura de todas as 235 tabelas do retrato, procurando os três defeitos:

| defeito                                                                | encontrado         |
| ---------------------------------------------------------------------- | ------------------ |
| RLS desligada **com** policy escrita (policy inerte, não protege nada) | **0**              |
| RLS desligada e sem policy nenhuma (tabela aberta)                     | **0**              |
| RLS ligada com 0 policies (tabela trancada)                            | 31, todas corretas |

As 31 trancadas são 27 partições mensais (herdam a policy da tabela-mãe, por isso
não têm policy própria), 2 tabelas `_arquivo_*`, mais `cron_secrets` e
`rate_limit_buckets` — essas duas devem mesmo ficar fechadas, e nenhum código de
front lê qualquer uma delas.

**Isso significa que `scripts/ci/schema-drift-baseline.json` está desatualizado.**
Ele é de 13/12 e ainda descreve `gamification_leaderboard`, `geo_blocks`,
`geofence_events` e `policy_acknowledgments` como tendo policies inertes, e
`achievements` e `gamification_leaderboard` como tendo RLS desabilitada. Nenhuma
dessas seis afirmações vale mais: outros agentes já fecharam todas. Não corrigi o
arquivo aqui porque a #787 está aberta nele — fica para quando ela se resolver.

## Teste de completude da propria varredura (18/12/2026)

A descoberta da #713 (fechada sem justificativa, ausente da tabela, recuperada na #816) provou que a
varredura acima tinha furo. Em vez de confiar nela, testei sua cobertura contra a lista inteira.

**Primeiro erro corrigido: a contagem.** Enumerar `pulls?state=closed` parando em 6 paginas devolve
**55**; paginando ate o fim sao **798 fechadas, das quais 105 sem merge** (a #2 nao existe mais; o
"102" do titulo acima era o numero de 17/12, mais 3 fechadas depois). Cruzando as 105 contra esta
tabela, **64 nao apareciam** — nao as 17 que a lista truncada sugeria.

As 64 foram julgadas uma a uma. **Nenhuma tem trabalho recuperavel.** Metodo: para cada arquivo
tocado, comparar o blob contra o da `main`; onde divergia, conferir se cada linha adicionada pela PR
existe hoje na `main`; onde nao existia, ler o codigo dos dois lados. A porcentagem de linha sozinha
da falso alarme — arquivo que a `main` reescreveu depois diverge sem ter perdido nada.

| grupo                                      | n   | veredito                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------ | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| #565 #567 #568 #569 #572                   | 5   | **100% na `main`**. A keyset pagination da #565 (OFFSET profundo derrubava o PostgREST da fonte com 57 mil linhas) esta em `sync-fonte-externa/index.ts:150-183`, identica.                                                                                                                                                    |
| #454                                       | 1   | Reaplicada pela #460 sobre `main` mais novo; os 14 arquivos conferidos linha a linha. O commit `b30272378` nunca sera ancestral — e como squash com reaplicacao funciona.                                                                                                                                                      |
| #480 #527 #532 #535 #571                   | 5   | **Superadas por versao superior na `main`.** #480 queria `zip` + upload; a `main` monta nsis/dmg/AppImage/deb/rpm/pkg por SO e arquitetura. #527/#535 checavam ancestralidade com `git merge-base`; a `main` usa `gh api compare`, porque o job nao faz checkout e `git merge-base` nao funcionaria la (`deploy.yml:218-224`). |
| #88                                        | 1   | Texto-mestre do dono (secoes 1-8 do `AGENTS.md`). Comparei **regra a regra** contra o `AGENTS.md` da `main`: as 8 secoes estao todas la, condensadas pela reescrita posterior. So 5% das linhas batem porque o texto foi reescrito, nao porque caiu.                                                                           |
| #194                                       | 1   | Na `main`: o bloco "ate 261121 este job rodava `npx vercel deploy`" esta em `deploy.yml:13` e o passo `npx vercel@latest deploy --prod` nao existe mais.                                                                                                                                                                       |
| Dependabot (#5…#149, #248, #416-419, #540) | 51  | **Nada perdido, conferido item a item** (secao logo abaixo). A prova e o `package-lock.json`, nao o `package.json`: os pisos `^` ficaram velhos, a versao instalada nao.                                                                                                                                                       |

**Duas excecoes deliberadas, nao perdas:** `eslint` segue em 9.39.5 (a #248 pedia 10.15.0 — e exatamente
o ERESOLVE contra `eslint-plugin-import` que quebra `npm ci`) e `typescript` em 5.9.3 (a #70 pedia 7.0.2,
major). Ambas sao decisao de custo/arquitetura: ficam em "Proximos passos", nao em merge silencioso.

### Dependabot conferido item a item, nao em grupo (18/12/2026, 07:30)

O veredito acima primeiro saiu em grupo, conferindo uns 17 pacotes. Isso e insuficiente: PRs como a
#82 (grupo `react`, 32 atualizacoes) ou a #80 (grupo `lint`, 4) nomeiam pacotes que aquela amostra nao
tocava. Refeito extraindo **toda** linha de dependencia adicionada pelas 51 PRs (323 linhas, em
`package.json` e `desktop-agent/package.json`) e comparando cada pacote com o lock da `main` por
semver real, nao por string.

| resultado                    | n                        |
| ---------------------------- | ------------------------ |
| pacotes distintos conferidos | **185**                  |
| `main` >= alvo da PR         | **175**                  |
| `main` atras do alvo         | 9 linhas = **2 pacotes** |
| ausente do lock              | 1 pacote                 |

Os 2 atrasados sao os dois majors ja conhecidos, e a recusa de ambos e deliberada:

- **`eslint` 9.39.5** (as PRs #13, #21, #23, #61, #80, #94 e #248 pediam de 10.5.0 a 10.15.0) — e
  exatamente o ERESOLVE contra `eslint-plugin-import` que quebra `npm ci`. Subir sem resolver o peer
  derruba a instalacao inteira.
- **`typescript` 5.9.3** (#70 pedia 7.0.2) — major, custo de migracao em 479 hooks.

O ausente e **`autoprefixer`** (#17 pedia 10.5.0): saiu do projeto junto com o `postcss` quando a
`main` passou para `@tailwindcss/vite` (Tailwind 4.3.5 prefixa internamente). Nao ha `postcss.config`
no repo. Bump sem objeto, nao perda.

**Conclusao:** nenhuma das 51 tem conteudo que falte na `main`. As duas excecoes sao decisao de
custo/arquitetura — ficam em "Proximos passos", nao em merge silencioso.

## Varredura por BRANCH, nao por PR (18/12/2026, 07:45)

Tudo acima varre **PRs**. Branch abandonada que nunca virou PR e invisivel para isso, e a regra do dono
fala em "todas as BRANCHS". Varrido separado.

`git fetch --prune` + `for-each-ref`: **29 refs remotas, 28 fora da `main`** (a 29a e `contexto`, orfa
gerada por workflow). Cruzando cada uma contra as 800 PRs do repo (qualquer estado): **toda branch tem
PR correspondente.** Nenhuma branch invisivel. Superficie fechada.

O cruzamento trouxe 5 PRs fechadas para reconferencia — #777, #778, #788, #789, #790 — e as 5 ja
estavam nas 105 e nesta auditoria. Duas delas sao regra de negocio e mereciam olhar direto:

**#777 e #788, validacao de CPF na sincronizacao** (dois agentes diferentes, as duas fechadas sem
merge). A #777 consertava um defeito serio em `src/utils/validation.ts`:

```
-  if (clean.length !== 11 || /^(\d)+$/.test(clean)) return false;
+  if (clean.length !== 11 || /^(\d)\1{10}$/.test(clean)) return false;
```

`/^(\d)+$/` casa **qualquer** sequencia de digitos — a intencao era recusar repetidos (111.111.111-11)
e o efeito era recusar **todo CPF**. Verificado na `main`: o arquivo `src/utils/validation.ts` nao
existe mais (virou `src/lib/utils/validation.ts`) e **o conserto esta la**, em `validation.ts:37`
(`/^(\d)\1{10}$/`) e `:55` (`/^(\d)\1{13}$/`), com o defeito antigo documentado em comentario no proprio
teste (`src/lib/utils/__tests__/validation.test.ts:4`). `git grep` da regex defeituosa em `src/` e
`supabase/`: **zero ocorrencias** fora desse comentario. O lado edge tambem esta integrado
(`syncRules.ts:21,33` e `index.ts:361`). Nada perdido.

**Superficies ja varridas e fechadas:** 105 PRs fechadas sem merge (byte a byte, com os 51 bumps do
Dependabot conferidos pacote a pacote), 29 branches remotas, e as 6 PRs abertas de outras sessoes
(auditadas inteiras: nenhuma pela metade).

## O documento canonico nega uma feature que esta LIGADA em producao (18/12/2026, 07:55)

Achado ao fechar a ultima ponta solta desta sessao. **Nao e perda de trabalho — e o oposto: trabalho
que existe e que o registro diz nao existir**, e o dado e sensivel (LGPD).

`docs/pendencias/_linha-de-base.md` e documento vivo ("Linha de base - estado real", alterado em
17/12/2026) e e o que todo agente le como verdade. Ele afirma, em **quatro** lugares, que a gravacao
de tela nao foi religada:

| linha  | o que diz                                                                          |
| ------ | ---------------------------------------------------------------------------------- |
| `1050` | "`screenRecorder.ts` continua **nao religado por decisao**"                        |
| `1115` | lista "religar `screenRecorder` (desenho de consentimento)" como pendencia do dono |
| `1302` | "Nada de `screenRecorder` foi tocado: a decisao de 10/12/2026 continua valendo"    |
| `1353` | "`SessionPlayback` ... so tem o que tocar quando a gravacao de tela for religada"  |

**Esta ligada desde 12/12/2026.** Medido na `main` (`4259fe3d24`):

- `desktop-agent/src/config.ts:14` — `RECORDING_ENABLED: process.env.SENTINELA_RECORDING_ENABLED !== "false"`, ou seja **`true` por padrao**.
- `desktop-agent/src/main.ts:467-478` — dentro de `if (CONFIG.RECORDING_ENABLED)` o agente faz
  `notifyRecording(await recorder.start())`: **inicia a gravacao de fato**, com
  `reason: "continuous_monitoring"` e `consentAcknowledged: true` **fixo no codigo**.
- Entrou pelo commit `8ff254f3c7`, "feat(agente): gravacao continua de tela com retencao de 7 dias
  (#602)", mergeado em **2026-12-12 11:04**, cujo corpo diz "Decisao de negocio aprovada (opcao B)" —
  isto e, o dono autorizou **dois dias depois** da decisao de 10/12 que os trechos acima citam.

Os dois trechos datados de 12/12 foram escritos no mesmo dia do merge, por sessoes que nao sabiam, e
nunca foram corrigidos ate 17/12. O risco concreto: um agente lendo a linha de base conclui que a
gravacao esta desligada e pode reimplementa-la, ou informar errado ao dono sobre uma feature que grava
a tela de todo colaborador continuamente.

**Nao corrigi o arquivo, de proposito.** A PR **#787**, de outra sessao, adiciona 33 linhas em
`docs/pendencias/_linha-de-base.md` (e nao toca em gravacao: zero mencoes). A regra do `AGENTS.md` —
"PR aberta nos mesmos arquivos: pare e avise o dono; nao trabalhe nela nem abra outra por cima" —
manda parar. Fica registrado aqui para o dono decidir.

**Dois pontos para o dono, que nao sao de engenharia:**

1. `consentAcknowledged: true` esta fixo no codigo. O aviso ao colaborador e uma notificacao do
   desktop (`notifyRecording()`) mais o indicador no tray; o comentario em `main.ts:471-473` apoia a
   base legal no TOS do colaborador. Se a politica exigir aceite registrado por pessoa, isso ainda nao
   existe — a coluna `consent_acknowledged` guarda o que o agente enviou, nao um aceite do colaborador.
2. O texto que a **#787** adiciona sobre o `Integrity check failed` recomenda "regravar o `deno.lock`
   quando o hash novo estiver estavel". **Nunca vai estabilizar**: ha dois bundles em circulacao por
   runner (ver `docs/agentes/github-ci.md`, item 7). Vale ajustar esse paragrafo antes de mergear a #787.

### Quarta superficie: regressao por revert (18/12/2026, 08:00)

As varreduras de PR e de branch nao pegam um caso: trabalho que **entrou** na `main` e foi desfeito
depois. Varrido o historico da `main` por revert e por pares desativa/religa. Dois pares, os dois
resolvidos — verificado no retrato ao vivo do banco (`origin/contexto`, `gerado_em 2026-12-18T06:41:20Z`),
nao por leitura de migration:

- **PolicyGate** — a #225 o desativou ("trancava todo o sistema") e a #239 o religou lendo o proprio
  aceite. Hoje esta montado em `src/routes/AppRoutes.tsx:205-207`, dentro do `AuthGuard`, e a RPC
  `my_policy_acknowledgment_status` **existe no banco**, `SECURITY DEFINER`, `search_path=public`,
  com grant para `authenticated, service_role` (`functions.md:72`). O gate e _fail-open_ por desenho
  documentado (`PolicyGate.tsx:17-20`): consulta que falha libera o acesso, para um gate de
  conformidade nunca virar lockout. `policy_acknowledgments` tem 0 linhas — ninguem aceitou ainda,
  o que nao trava ninguem justamente por causa do fail-open.
- **Cron do SLA de disputa** — a #269 removeu um gate incompativel com a anon key e a #270 devolveu o
  gate com segredo proprio. Hoje o job `escalate-dispute-sla-every-15min` (id 32) esta **ativo**, com
  `x-cron-secret` lido de `cron_secrets` (`cron.md`). Os 12 jobs do banco estao ativos.

Os dois unicos reverts literais do historico sao de dependencia e antigos (`f50b7f515f`, typescript
5.8.3 por peer do typescript-eslint; `cf1a120be3`, `optimizeDeps`). Nenhuma funcionalidade perdida.
