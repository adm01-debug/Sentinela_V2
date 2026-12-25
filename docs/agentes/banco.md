# Banco de dados — referência para agentes

Ler **antes** de rodar SQL, criar/aplicar migration, mexer em RLS ou fazer deploy de edge function.
Resumo das regras no `AGENTS.md`; aqui está o detalhe. Neste repo errar o banco é fácil: existem
**três project refs diferentes** no código, e o que o CLI usa por padrão **não é o de produção**.

## Os três refs — qual é qual

| Ref                        | Onde está                                                                                                                                                                                                                                                                                                         | O que é                                                                                                                                       |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **`jgnmwvzephsozsqmcpzb`** | `supabase/config.toml:1` (`project_id`), `desktop-agent/src/config.ts` (`API_URL`, com `SENTINELA_API_URL` como override), `.github/workflows/deploy.yml` (`--project-ref`) e 29 ocorrências em `seed/*.cjs`, `smoke_*.cjs`, `test_*.cjs`, `schema2.cjs`, `temp_schema.ps1`, `MIGRATION_PLAN_FOR_CLAUDE_WEB.md:6` | **Produção. É este o banco do projeto.** É o projeto do `config.toml`, do CLI e dos workflows, e o alvo de todo script de seed/smoke do repo. |

| Ref antigo             | Situação                                                                                  |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| `ybvdtjpyolbnjirjrthe` | Era o `project_id` do `config.toml` até a #138. Não aparece mais no código. **Não usar.** |
| `rmiznlzpbwqpbzaiyydw` | Era a `API_URL` literal do agente até a #154. Não aparece mais no código. **Não usar.**   |

Esses refs não aparecem em `.env.example`, `.env.local.example` nem `.env.production.example` — esses arquivos não trazem URL real. Consequência prática: **sempre passe `--project-ref jgnmwvzephsozsqmcpzb`**
em qualquer comando do CLI, mesmo que o `config.toml` já aponte para ele (mudança de perímetro → chame o dono).

## Onde se trabalha

| Situação                                    | Banco                             | Como                                                                     |
| ------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------ |
| Diagnóstico                                 | **produção, só leitura**          | `SELECT` por MCP/Management API; nunca escrita para "testar"             |
| Migration nova                              | arquivo em `supabase/migrations/` | arquivo → PR → merge; o job `migrate` do `deploy.yml` **aplica sozinho** |
| Teste de comportamento de banco             | **Postgres descartável**          | nunca no banco de produção                                               |
| DDL destrutivo, segredos, rotação de chaves | **só com o dono**                 | —                                                                        |

O front não tem desvio para banco local: `src/integrations/supabase/client.ts:5-6` lê
`VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` e, se faltarem, **não quebra** — só
`console.error` (`:8-14`) e cai em `https://placeholder.supabase.co` / `placeholder-anon-key`
(`:20-21`). Tela branca não acontece; o que acontece é todo request falhando contra um host fake.
Antes de testar tela, confira que as duas variáveis estão no `.env.local`.

**Nome de variável (corrigido em 12/12/2026):** `.env.local.example` define `VITE_SUPABASE_PUBLISHABLE_KEY`,
igual ao código. O nome antigo `VITE_SUPABASE_ANON_KEY` produz client com chave placeholder.
`.env.example` descreve o backend (Postgres próprio + Redis, `DATABASE_URL`/`REDIS_URL`, e `SUPABASE_*`
**sem** prefixo `VITE_`, que o Vite nunca expõe).

## Estrutura

```
supabase/
├── config.toml                  4 linhas: project_id (errado) + [functions.migrate-helper] verify_jwt=false
├── .temp/linked-project.json    COMITADO (não está no .gitignore) — é onde está o ref de produção
├── migrations/                  102 arquivos .sql, tudo plano, sem pasta de arquivo morto
└── functions/                   85 funções + _shared/ (cors, auth, logger, rateLimiting, schemas, validation, halfSpaceTrees)
```

- 95 das 102 migrations seguem o padrão Lovable `<timestamp14>_<uuid>.sql`; 7 têm nome descritivo, e
  duas delas (`20260102_activity_logs.sql`, `20260102_crud_improvements.sql`) têm timestamp de 8
  dígitos — **ordenação ambígua**, não copie esse padrão.
- `config.toml` **não** configura auth, db, storage, realtime, portas locais nem `verify_jwt` das
  outras 84 funções.
- Tipos gerados: `src/integrations/supabase/types.ts` (6.368 linhas, `PostgrestVersion: "14.5"`),
  consumido em `client.ts:3,19`. Augment manual em `src/types/supabase-augment.d.ts`.
  **Não existe script de regeneração** (`supabase gen` não aparece em nenhum lugar do repo) e nenhum
  workflow confere drift de tipos — regenerar é manual.

## Como o DDL entra em produção

**Não há aprovação humana — e, desde o deploy automático, também não há passo manual.**
(Corrigido em 25/11/2026: este trecho afirmava que nenhum workflow tocava o banco. Hoje o job
`migrate` do `deploy.yml:36-65` roda `supabase db push --remote --include-all --yes` a cada push na
`main`, com retry em `scripts/lib/supabase-retry.sh` — **migration mergeada vai para produção sem
ninguém rodar SQL**. São 13 workflows, não 12.) Caminhos existentes:

- `scripts/migrate.sh:4` → `npx supabase migration up`
- `scripts/seed.sh:4` → `npx supabase db push` (**o script chamado "seed" é o que aplica DDL**)
- `Makefile` tem `db-migrate`/`db-seed`/`db-reset`, que chamam scripts npm **inexistentes** — alvos quebrados
- MCP / Management API (`api.supabase.com/v1/projects/<ref>/database/query`), que é o caminho real
  usado nas sessões anteriores (`MIGRATION_PLAN_FOR_CLAUDE_WEB.md:7`)

Regras que valem mesmo assim:

1. **Ordem obrigatória: arquivo em `supabase/migrations/` → PR → merge em `main` → apply.** Nunca DDL
   a partir de branch aberta.
2. `REVOKE`, `DROP`, rename ou mudança de contrato de função usada pelo front/edges: **nunca** antes
   do deploy do código correspondente.
3. Sempre `--project-ref jgnmwvzephsozsqmcpzb` (ou corrija o `config.toml` primeiro).
4. `CREATE INDEX CONCURRENTLY` e `VACUUM` não rodam por gateway que envolve em transação — use
   `CREATE INDEX` simples.
5. Antes de criar arquivo de migration: confira o maior timestamp em `ls supabase/migrations | tail`
   **e** as PRs abertas que toquem `supabase/migrations/`.

### O ledger existe e está em dia — esta seção dizia o contrário

**Correção medida em 18/12/2026** (`docs/contexto/supabase/migrations.md`, snapshot de 02:42):
`supabase_migrations.schema_migrations` **existe** e tem **183 linhas × 183 arquivos** em
`supabase/migrations/` — 0 faltando, 0 extra. Bate com `AGENTS.md:112` (173×173 em 14/12) e com
`ESTADO_ATUAL.md:996`. O texto antigo desta seção ("não existe", "as 102 migrations não são
rastreadas", ecoado de `ESTADO_ATUAL.md:25-26` e `:243`) está **errado** e mandava o agente
desconfiar das migrations sem motivo.

O que se pode concluir do ledger: **se uma migration está lá, ela rodou**. O que ele _não_ diz:
mudança feita pelo Dashboard/SQL Editor não aparece ali, então a **estrutura** continua sendo
confirmada no banco.

O drift antigo registrado em `ESTADO_ATUAL.md:263-264` (6 funções do repo ausentes do banco, 2
funções vivas sem migration, `entity_versions` declarada e ausente, 9 tabelas vivas sem migration)
foi medido antes dessa reconciliação; trate aqueles números como históricos e remeça antes de agir
sobre eles.

Portanto: **o banco ao vivo é a verdade**; o repo é uma aproximação. Confirme estrutura por
`pg_get_functiondef` / `pg_indexes` / `information_schema`, nunca por leitura de migration.

A lista das 9 tabelas está congelada em `scripts/ci/schema-drift-baseline.json` e conferida a cada push
pela guarda `schema-drift-guard` (`.github/workflows/ci.yml`): **tabela ou view que exista no
`types.ts` gerado sem `CREATE TABLE`/`CREATE VIEW` em nenhuma migration quebra o build**. Resolver um
item = escrever a migration de baseline (DDL + RLS) e apagar a entrada da lista. A guarda não vê o banco
— ela cruza `types.ts` (snapshot do vivo) com `supabase/migrations/`, então objeto criado no banco
depois do último `gen types` não aparece. As partições mensais (`x_partitioned_AAAA_MM`) foram
**encerradas em 22/12/2026** (migration `20261222210000`): não existem mais tabelas `*_partitioned`,
partições, views `all_*` nem a função `create_monthly_partition`. Se o `types.ts` ainda as listar, é
snapshot anterior — rode `gen types`.

Dois itens dessa lista foram encontrados durante o port da guarda e ainda estão abertos:
`gamification_leaderboard` e `policy_acknowledgments` têm policy em migration mas **nenhum
`ENABLE ROW LEVEL SECURITY`** (`20261122030000:24` e `20261122090000:30-33`), ou seja a policy nunca
teve efeito e a tabela seguia aberta a qualquer autenticado. `geofence_events` e `geo_blocks` estão no
mesmo estado (3 e 2 policies, zero `ENABLE`).

## RLS

Nas migrations: **364 `CREATE POLICY`** e **121 `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`** (há
repetições). Convenção consistente: habilita RLS e cria policy na mesma migration.

Lacunas já medidas — não são hipótese:

- `ESTADO_ATUAL.md:296-299` (§5.6): `achievements`, `departments`, `gamification_leaderboard` com
  `relrowsecurity = false`, contra 151 tabelas com RLS ativo. As três estão entre as 9 criadas fora
  de migration. `departments` foi corrigido em `20261122021000:14`; as outras oito estão na migration
  `20261126120000_habilitar_rls_policies_inertes.sql` (mergeada em 26/11/2026): habilita
  RLS, dá SELECT a `authenticated` onde há consumidor vivo (`policy_acknowledgments`, `geo_blocks`,
  `geo_blocking_settings`) e escrita a admin, e fecha as sem consumidor (`achievements`,
  `gamification_leaderboard`, `geofence_events`, `geofence_states`, `employee_locations`). Antes disso,
  as policies dessas tabelas eram decorativas: `gamification_leaderboard` (3 policies),
  `policy_acknowledgments` (7), `geofence_events` (3) e `geo_blocks` (2) têm policy em migration e
  nenhum `ENABLE ROW LEVEL SECURITY`, então qualquer chave com GRANT — inclusive anon — lia e gravava.
- `MIGRATION_PLAN_FOR_CLAUDE_WEB.md:30-32`: `audit_logs` com RLS habilitado e **zero policies** →
  acesso totalmente bloqueado. `:35-37`: partição `click_logs_partitioned_2026_12` sem policy — a
  partição não existe mais (ver `20261222210000`).
  `:43-56`: INSERT policy faltando em `file_transfers`, `dlp_redaction_log`, `siem_delivery_log`,
  `siem_event_outbox`.
- As 4 tabelas de coleta — `keystroke_logs`, `click_logs`, `productivity_logs`, `screen_captures` —
  tinham 9 policies `has_role(auth.uid(), 'admin')` **puro**
  (`20251217225419...:56-77`, `20251217231936...:74-75`, `20251218115533...:2-5`), e `user_roles` não
  tem empresa (`20251217201405...:14-20`): o papel é global, então o admin de qualquer empresa lia
  teclas digitadas, cliques, produtividade e capturas de tela de todas. Nenhuma delas tinha cláusula
  `TO`, então valiam para qualquer papel, inclusive `anon`. Fechado em
  `20261202100000_escopo_empresa_logs_volume.sql` com o idioma de `dlp_policies`
  (`has_role AND user_in_company`), provado em `scripts/sql-tests/escopo-logs-volume.sql`.
  A coluna `company_id` dessas 4 **existia no banco e em migration nenhuma** — essa migration também
  é o baseline dela.
- `sql/create_missing_rpcs.sql:55-58` concede `EXECUTE` de `has_role` também ao papel `anon`.

Mexeu em RLS de uma tabela → confira a tabela ao vivo (`relrowsecurity` + `pg_policies`), não a migration.

## Edge functions

85 funções. CORS centralizado existe (`supabase/functions/_shared/cors.ts:1-12`, `Allow-Origin: '*'`)
mas **só 2 das 85 o importam**; 72 declaram `Access-Control-Allow-Origin` inline. Ao criar função
nova, use `_shared/cors.ts`.

Duas funções exigem atenção antes de qualquer deploy:

- **`migrate-helper`** (`supabase/functions/migrate-helper/index.ts`): o próprio comentário `:1-3` diz
  que é temporária e deve ser removida. Está com `verify_jwt = false` (`supabase/config.toml:3-4`),
  autentica por **chave estática escrita no repo** (`:5`) e a action `credentials` (`:24-30`)
  **devolve em JSON** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `SUPABASE_DB_URL`. Se estiver
  publicada, qualquer um com o repo exfiltra a service role e a string de conexão.
  Se está publicada em `jgnmwvzephsozsqmcpzb`: **NÃO VERIFICADO** (não há MCP deste projeto na sessão).
- **`external-db-bridge`** (`index.ts:1-4,14-25`): proxy genérico com `action` `query|insert|update|delete|rpc`
  e `table`/`rpc_name` arbitrários. **Removida na #305 (25/11/2026)** e apagada de produção (404).

Funções invocadas pelo front que **não existem** em `supabase/functions/`:
`sync-whatsapp-templates` e `award-gamification-points` (`ESTADO_ATUAL.md:285-291`, §5.5).

## Serviços externos que o banco toca — não escrever neles

1. **Lovable Cloud (auth de terceiro):** `@lovable.dev/cloud-auth-js` em `package.json`,
   `src/integrations/lovable/index.ts:1-15`, usado no OAuth Google em `src/pages/Auth.tsx:13,419`.
2. **Lovable AI:** `supabase/functions/ocr-screenshot/index.ts:27` chama `api.lovable.dev`, com
   `LOVABLE_API_KEY` (`:81`, conferido em 02/12/2026; desde essa data a ausência da chave devolve 503 em vez de gravar o nome da variável em `extracted_text`). `docs/FUNCIONALIDADES_COMPLETAS.md:158` afirma "sem API key
   necessária" — está errado.
3. **`https://lovable.dev` como fallback de reset de senha:**
   `supabase/functions/send-password-reset/index.ts:48` usa `SITE_URL` ou, sem ela, o domínio de
   terceiro. Confira `SITE_URL` antes de mexer em reset.
4. **Postgres self-hosted:** `docs/SELF_HOSTING.md`, `scripts/init-db.sh`, `scripts/restore.sh`
   operam em `DATABASE_URL` via `psql` — backend paralelo, não é o Supabase do projeto
   (e o `schema.sql` que o doc manda aplicar não existe no repo).
5. **SIEM externo:** `siem_connectors`, `siem_event_outbox`, `siem_delivery_log`.
6. MCPs rotulados "GESTÃO DE CLIENTES" / "GESTÃO DE PRODUTOS" na sessão **não são deste projeto** —
   escrever por eles atinge bancos de outros produtos.

## Segredos comitados — tratar como vazados

A **HEAD não carrega credencial real** (verificado com `git grep`: `eyJ…`, `sbp_…` e `sb_publishable_`/`sb_secret_` só aparecem como regex de detector e exemplo em documentação). Mas o **histórico carrega**, e isso basta: segredo removido da HEAD continua no `git log` e continua válido até ser rotacionado.

| Tipo                                 | Onde já esteve comitado                                                                                                           |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| PAT de Management API (`sbp_…`)      | `schema2.cjs:2`, `seed/probe_emp_status.cjs:3`                                                                                    |
| JWT do projeto (anon e service_role) | `smoke-test.cjs`, `smoke_*.cjs` (6), `test_auth.cjs`, `test_severity.cjs`, `debug_fail.cjs`, `temp_schema.ps1`, `seed/*.cjs` (9+) |
| Chave estática de acesso             | `supabase/functions/migrate-helper/index.ts:5`                                                                                    |
| Ref + `organization_id` do projeto   | `supabase/.temp/linked-project.json:1`                                                                                            |

Nenhum desses arquivos existe na HEAD hoje — a coluna acima é histórico, não estado atual. A pendência real é confirmar a rotação dessas três credenciais com o dono: o repositório é **público** (`private=false`), então esse histórico é legível por qualquer pessoa.

Regra: segredo novo **nunca** em código, commit ou resposta — só em env/secret do serviço
(`supabase secrets set` ou painel). Achou segredo em commit → reporte `arquivo:linha` + tipo, nunca o
valor, e trate rotação com o dono.

## Integridade da trilha de auditoria

A trilha **oficial** é `audit_logs`, exibida em `AuditLogPage` (aba "Alterações de cadastro" →
`AuditTrailPanel` → `useAuditTrail`). Triggers `audit_trigger_func` gravam em `employees`, `teams`,
`violation_rules`, `work_schedules`, `geofences`, `webhooks` e, desde
`20261127090000_auditoria_integridade_e_user_roles.sql`, também em `user_roles` — é o evento de maior
valor probatório (quem concedeu ou revogou papel, e quando). `AuditTrailPanel` monta os tipos de
registro a partir dos dados (`useAuditTrail.ts:200`), então entidade nova aparece na tela sem mudança
de front.

Escrita de auditoria é **exclusiva de `service_role` e das triggers**: `create_audit_log`,
`audit_trigger_func`, `log_activity` e `auto_log_activity` não têm EXECUTE para `anon`,
`authenticated` nem PUBLIC. Antes dessa migration, `create_audit_log` nasceu com o GRANT default do
Postgres e qualquer chave autenticada podia inserir linha de auditoria com `user_id`/`email`/`action`
inventados — a policy de INSERT de `audit_logs` já tinha sido fechada em `20261122010000:58-63`, mas a
RPC SECURITY DEFINER passava por cima. As triggers continuam funcionando porque `audit_trigger_func` é
SECURITY DEFINER e executa a RPC como dono.

`activity_logs` (`20260102000000_activity_logs.sql`) é uma **segunda trilha, nunca ligada**: nenhum
`CREATE TRIGGER` usa `auto_log_activity` e nenhum consumidor vivo a lê (`useActivityHistory` e
`useRealtimeActivity` são órfãos). As policies abertas saíram, a tabela ficou restrita a
`service_role` e ganhou `COMMENT` de obsoleta — os dados existentes foram preservados. Não criar
trilha paralela: use `audit_logs`.
