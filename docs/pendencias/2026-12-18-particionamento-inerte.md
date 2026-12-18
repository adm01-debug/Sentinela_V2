# Registro de pendencias — Sentinela_V2

Estrategia: nenhum trabalho parcial de agente de IA e descartado. Item encontrado
= item verificado, integrado ou registrado com dono. Nada e deletado sem prova de
que ja foi incorporado a main ou ficou obsoleto.

## Sessao 2026-12-18 — particionamento mensal abandonado pela metade

Algum agente comecou a migrar as quatro tabelas de maior volume para particionamento
mensal e parou no meio. A estrutura inteira existe em producao e **nao e usada por
nada**. O que fechava o ciclo (a edge que criava a particao do mes) foi apagado como
"edge legada sem chamador" na PR #305.

### O que existe em producao

| Objeto                                                                                                                                       | Estado                             | Evidencia                                                                                                             |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 4 tabelas pai: `click_logs_partitioned`, `keystroke_logs_partitioned`, `mobile_activity_logs_partitioned`, `productivity_logs_partitioned`   | vivas, sem escrita                 | `types.ts` na regeneracao `02b138dbc` (2026-11-23) — ver ressalva abaixo                                              |
| 49 particoes mensais `*_partitioned_AAAA_MM`                                                                                                 | vivas, ultima em 2026_11 / 2026_12 | `types.ts`: `click_logs_partitioned_2026_12` e o mais recente; as outras tres param em `2026_11`                      |
| 4 views de leitura `all_click_logs`, `all_keystroke_logs`, `all_mobile_activity_logs`, `all_productivity_logs` (UNION legado + particionado) | vivas, sem leitor                  | DDL em `supabase/migrations/`; `git grep "from('all_"` em `src`/`supabase/functions`/`desktop-agent` nao retorna nada |
| `public.create_monthly_partition(text, date)` SECURITY DEFINER                                                                               | viva, sem chamador e sem agendador | ver abaixo                                                                                                            |

### Ate onde a evidencia alcanca

A existencia desses objetos **em producao** vem de `src/integrations/supabase/types.ts`, que e gerado
do banco — mas a ultima regeneracao declarada e o commit `02b138dbc` de **2026-11-23**
("regenera tipos do Supabase a partir do banco real", #260). Depois dela o arquivo so recebeu edicoes
aditivas feitas a mao, junto da feature de cada PR (por exemplo `8657a7a08`: +38 linhas, zero
remocoes). Entao types.ts prova que as 4 tabelas, as 49 particoes e as 4 views existiam em
**2026-11-23**; nao prova que existem hoje. Mesma ressalva vale para `whatsapp_settings`, que
continua em types.ts embora `20261127100000_consolidar_config_duplicada.sql` (merge #365, 2026-11-26)
a derrube: a migration e tres dias **posterior** a regeneracao, entao isso e atraso do arquivo, nao
prova de que o DROP nao foi aplicado.

Quem fecha essa lacuna de uma vez e regenerar types.ts do schema real — exatamente o que a PR #787
faz, e que depende de decisao do dono por carregar DDL.

### Por que esta inerte — o que foi medido

1. **Ninguem escreve nas tabelas particionadas.** `git grep -E "from\(['\"][a-z_]*_partitioned"` em
   `src`, `supabase/functions` e `desktop-agent` nao retorna nada. A aplicacao continua gravando nas
   tabelas legadas (`click_logs`, `keystroke_logs`, `productivity_logs`, `mobile_activity_logs`).
   Nao ha trigger nem view com `INSTEAD OF` redirecionando a escrita.
2. **Ninguem le as views de uniao.** Mesma busca para `from('all_...')`: zero ocorrencias.
3. **Nada chama `create_monthly_partition`.** Zero ocorrencias em `src`, `supabase/functions` e
   `desktop-agent`.
4. **Nenhum job do agendador de producao chama a funcao.** Medido na execucao de sucesso do
   workflow `estado-cron.yml` de 2026-12-15 (run 49499750681, job 152386900561): producao tem
   **12 jobs**, todos apontando para 8 edges existentes no repo. Nenhum deles cita
   `create_monthly_partition`, `cleanup_rate_limit_logs` ou `cleanup_expired_webauthn_challenges`.
5. **O chamador original foi apagado.** `supabase/functions/create-monthly-partitions/index.ts` saiu
   na PR #305 (`af9d004da`, "remove as 38 edges legadas sem chamador"). Na mesma PR saiu
   `cleanup-rate-limit-logs`, unico chamador de `cleanup_rate_limit_logs`.

Consequencia pratica hoje: **nenhuma**. Como nada escreve nas particionadas, a ausencia de particao
para dezembro em tres das quatro tabelas nao derruba insert nenhum. O risco e de ressuscitar o
particionamento sem antes restaurar a automacao: no dia em que a escrita for apontada para la, o
primeiro insert fora do intervalo falha com `no partition of relation ... found for row`.

### Funcoes de manutencao na mesma situacao

| Funcao                                  | Chamador original (apagado)             | Estado                                             |
| --------------------------------------- | --------------------------------------- | -------------------------------------------------- |
| `cleanup_rate_limit_logs()`             | edge `cleanup-rate-limit-logs` (#305)   | sem chamador e sem job; `rate_limit_logs` sem poda |
| `create_monthly_partition(text, date)`  | edge `create-monthly-partitions` (#305) | sem chamador e sem job                             |
| `cleanup_expired_webauthn_challenges()` | nunca teve chamador no repo             | sem chamador e sem job                             |

Sobre `rate_limit_logs`: nenhuma rotina poda essa tabela. O `data-retention-enforcer-daily` nao a
cobre — as tabelas que ele poda sao `activities`, `activity_logs`, `file_transfers`, `keystroke_logs`,
`keystrokes`, `recording_sessions`, `recordings`, `screen_captures`, `screenshots`,
`security_violations` e `violations` (`supabase/functions/_shared/retention.ts`). O unico INSERT na
tabela e `checkRateLimitDB` (`supabase/functions/_shared/rateLimiting.ts:112`), que tambem **nao tem
consumidor**: as 20 edges que importam `_shared/rateLimiting.ts` usam o `checkRateLimit` em memoria,
que nao grava no banco. Quem le e so o painel (`src/hooks/useRateLimitLogs.ts`, janela de 24 h) e a
edge `rate-limit-logs`. Ou seja, hoje a tabela nao cresce pela aplicacao; o que nao existe e poda
para o que ja esta la. **NAO VERIFICADO**: quantas linhas a tabela tem (mesmo bloqueio de acesso).

`GRANT EXECUTE ... TO service_role` para as tres esta em
`supabase/migrations/20261122020000_fix_tenant_rpcs_and_permission_seed.sql` — alguem preparou o
acesso e o consumidor nunca veio (ou foi embora).

### Chame o dono — decisao de negocio, nao de engenharia

Os dois caminhos sao DDL destrutivo em producao, o que esta fora do que o agente decide sozinho
(`AGENTS.md`, "Deixe aberta e chame o dono"):

- **Terminar**: apontar a escrita dos quatro volumes para as tabelas particionadas, trocar os
  leitores para as views `all_*`, restaurar a automacao de particao (edge + job no agendador) e
  criar as particoes em falta. Ganho: consulta e expurgo por periodo muito mais baratos nas quatro
  tabelas de maior volume. Custo: migracao de dados e janela de escrita.
- **Encerrar**: dropar as 4 tabelas pai, as 49 particoes, as 4 views e `create_monthly_partition`.
  Ganho: menos 57 objetos mortos no schema e fim do risco de alguem reativar pela metade. Custo:
  perder o que ja foi construido; se houver dado dentro das particoes, e deleção de dado.

Antes de qualquer das duas e preciso contar linha das 49 particoes — nao consegui: o MCP do Supabase
responde `401 UNAUTHORIZED_NO_AUTH_HEADER` em todas as chamadas nesta sessao e o endpoint
`/v1/projects/{ref}/database/query` da Management API responde que a conta nao tem privilegio.
**NAO VERIFICADO**: volume de dados dentro das tabelas particionadas.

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
