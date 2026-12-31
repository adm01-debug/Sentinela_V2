# Self-Hosting Guide

> **Estado real.** Nao existe instalacao self-hosted em producao nem caminho pronto para ela.
> Este documento descreve o que o repositorio permite hoje e o que ainda falta. O guia anterior
> mandava rodar `psql sentinela < schema.sql` — `schema.sql` **nao existe** no repositorio; o
> schema vive em `supabase/migrations/` (173 arquivos `.sql`).

## Requisitos

- Node.js 20 ou 22 (o CI usa exatamente essas duas versoes: `.github/workflows/ci.yml:38,102`).
  O guia antigo pedia "Node 18+", que nunca foi testado.
- PostgreSQL 15 (a imagem do compose e `postgres:15-alpine`).
- Redis 7 (`redis:7-alpine`), presente no compose mas **nao usado pelo codigo**: nenhuma
  referencia a Redis em `src/` nem em `supabase/functions/`. O rate limit de servidor e
  `consume_rate_limit`, uma funcao do Postgres
  (`supabase/functions/_shared/rateLimitTiered.ts:134`).

## Instalacao

```bash
git clone https://github.com/adm01-debug/Sentinela_V2.git
cd Sentinela_V2
npm install
npm run build      # gera dist/ (SPA Vite)
```

Nao existe script de producao no `package.json` (`dev`, `build`, `preview`, `lint`,
`type-check`, `test`, `format`, `analyze`, `bundle-check`). O guia antigo mandava rodar
`npm run start:prod`, que nunca existiu. Para servir o `dist/` use `npm run preview`
(somente para conferencia) ou um servidor estatico proprio.

## Banco de dados

O schema **nao** se aplica com um arquivo unico. Use as migrations em ordem:

```bash
supabase db push        # aplica supabase/migrations/ no projeto configurado
```

Antes disso e preciso ter um projeto Supabase e as variaveis `VITE_SUPABASE_URL` /
`VITE_SUPABASE_ANON_KEY` no `.env` (`VITE_*` vai para o bundle e e publico — a
`service_role` nunca entra no front).

## O que ainda impede um self-hosting completo

- Edge functions (59 arquivos em `supabase/functions/`) rodam no runtime Deno do Supabase; nao ha
  empacotamento para rodar fora dele.
- Nao ha imagem publicada, Helm chart nem script de provisionamento.
- O `Dockerfile` atual nao serve esta SPA (ver `docs/DOCKER.md`).
