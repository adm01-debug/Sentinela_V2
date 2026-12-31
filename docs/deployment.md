# Deployment Guide

O que acontece quando alguem mergeia na `main`. Substitui a versao anterior
deste arquivo, que descrevia Docker/ECS/Kubernetes/Terraform e **nada disso
existe no projeto** — descrevia um sistema que nunca foi este.

## Pipeline real

Tres jobs em `.github/workflows/deploy.yml`, disparados por `push` na `main`,
**em serie**. A ordem nao e decorativa: cada `needs` existe por causa de um
incidente registrado no proprio arquivo.

```
push na main
   |
   v
[migrate]  supabase db push --remote --include-all --yes
   |
   v
[deploy-functions]  supabase functions deploy --yes --use-api
   |
   v
[verify-production-deploy]  confere que o commit virou `Production` na Vercel
```

### 1. `migrate`

Aplica em producao as migrations de `supabase/migrations` que ainda nao foram
aplicadas. O Supabase CLI mantem o registro em
`supabase_migrations.schema_migrations`, entao o job e idempotente: roda so o
que falta.

```bash
supabase link --project-ref jgnmwvzephsozsqmcpzb
supabase db push --remote --include-all --yes
```

- `--yes` e **obrigatorio**: sem terminal o CLI aborta pedindo confirmacao e a
  migration nao e aplicada (deploy de 261122).
- Toda migration nova precisa ser **reaplicavel** — `DROP ... IF EXISTS` antes
  de `CREATE`.
- CLI fixado em `3.2.0`. `latest` fazia o `setup-cli` resolver a release pela
  API do GitHub e o rate limit do runner derrubou o job em 261122.

### 2. `deploy-functions`

Publica **todas** as edge functions de `supabase/functions` (56 hoje).

```bash
supabase functions deploy --yes --use-api
```

- `--use-api` empacota no servidor: **nao precisa de Docker** no runner.
- Sem nome de funcao, o CLI publica todas.
- Roda **depois** de `migrate` de proposito: os dois rodavam em paralelo e uma
  edge function ja subiu contra banco antigo, sem o segredo de cron que a
  migration criaria (run 46804295439).

### 3. `verify-production-deploy`

O frontend **nao** e publicado por este workflow. Quem publica e a integracao
nativa **Vercel <-> GitHub**: cada push na `main` vira um deployment de
`Production`.

Este job so confere que o deployment existe para o `sha` do commit, esperando
ate ~6 minutos. Ele **nao** publica nada — fazer isso duplicaria a integracao.

```bash
gh api "repos/$REPO/deployments?sha=$SHA&per_page=100" \
  | jq -r '[.[] | select(.environment == "Production")][0].id'
```

**Rajada de merges nao e falha.** Quando o commit seguinte assume producao, o
deployment do anterior vira `inactive`. A run so fica vermelha se **nenhum**
deployment mais novo subiu.

## Retry de erro transitorio

`scripts/lib/supabase-retry.sh` envolve `supabase link` e os `deploy`, com
retry para 5xx. `api.supabase.com` devolve 502 intermitente do Cloudflare, e
sem o retry um 502 transitorio abortava o pipeline antes de publicar as
functions. Token invalido e erro de bundling **nao** entram no retry, de
proposito.

## Frontend

| Item         | Valor                                                          |
| ------------ | -------------------------------------------------------------- |
| Hospedagem   | Vercel, integracao nativa com o GitHub                         |
| SPA fallback | `vercel.json` -> `rewrites: /(.*) -> /index.html`              |
| Build        | `npm ci` + `npm run build` (Vite)                              |
| Variaveis    | `VITE_*` no painel da Vercel. **Sao publicas** — vao no bundle |

## Agente desktop

`desktop-build.yml` gera o instalador; `release.yml` publica a release. O
agente usa `electron-updater` apontando para `CONFIG.UPDATE_URL`
(`desktop-agent/src/config.ts`).

## Infra opcional

`terraform/` e `k8s/` existem no repositorio mas **nao** fazem parte do deploy
do Sentinela_V2. Nenhum job do CI os aplica.

## Secrets que o deploy usa

| Secret                  | Para que                                                   |
| ----------------------- | ---------------------------------------------------------- |
| `SUPABASE_ACCESS_TOKEN` | `supabase link` / `db push` / `functions deploy`           |
| `SUPABASE_DB_PASSWORD`  | `db push`                                                  |
| `GITHUB_TOKEN`          | consulta de deployments no job de verificacao (automatico) |

## Verificacao pos-deploy

1. Job `verify-production-deploy` verde no commit da `main`.
2. `select version from supabase_migrations.schema_migrations order by version desc limit 5;`
3. Uma edge function alterada responde o comportamento novo.
