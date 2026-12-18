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
| **80 particoes** mensais, de `2025_12` ate `2027_06` (20 por tabela)                                                                       | vivas e **vazias**                                | `tables/public/*_partitioned_AAAA_MM.md`; `stats.md`: **0 linhas** em todas as 80 |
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
(`AGENTS.md`, "Deixe aberta e chame o dono"). Com as 80 particoes vazias, nenhum dos dois apaga dado:

- **Terminar**: apontar a escrita dos quatro volumes para as tabelas particionadas, trocar os
  leitores para as views `all_*` e restaurar a automacao de particao (edge + job no agendador).
  Ganho: consulta e expurgo por periodo mais baratos quando essas tabelas crescerem. Hoje elas estao
  vazias e as legadas tambem (`click_logs` e `keystroke_logs` com 0 linhas em `stats.md`), entao o
  ganho e futuro, nao atual.
- **Encerrar**: dropar as 4 tabelas pai (as 80 particoes caem junto), as 4 views e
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
