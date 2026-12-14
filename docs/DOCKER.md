# Docker Deployment Guide

> **Leia antes de rodar `docker build`.** O `Dockerfile` deste repositorio e de uma aplicacao
> Next.js e nao constroi este projeto: o app e uma SPA Vite cujo build sai em `dist/`
> (`vite.config.ts:63`), e o `Dockerfile` copia `/app/.next/standalone`, que `npm run build`
> nunca gera. `server.js` e `.next/` nao existem no repo. Ou seja: `docker build .` falha hoje,
> e o `docs/DOCKER.md` antigo descrevia um compose que tambem nao existia.

## O que existe de verdade

- `docker-compose.yml` na raiz: tres servicos. `app` (build a partir do `Dockerfile`, porta 3000,
  `DATABASE_URL` e `REDIS_URL` por variavel de ambiente), `redis` (`redis:7-alpine`, porta 6379,
  volume `redis_data`) e `postgres` (`postgres:15-alpine`, porta 5432, volume `postgres_data`,
  credenciais por `DB_USER`/`DB_PASSWORD`/`DB_NAME`).
- `Dockerfile`: multi-stage `node:20-alpine` (`deps` -> `builder` -> `runner`), usuario nao-root
  `nextjs`, `EXPOSE 3000`, `CMD ["node", "server.js"]`.

## O compose nao e o alvo de producao

Producao roda na Vercel (configuracao em `vercel.json`) com Supabase gerenciado. O compose da
raiz nao e usado por nenhum workflow de `.github/workflows/` e nao ha passo de deploy que o
invoque. Ele serve como esqueleto para uma instalacao local, e nao funciona como esta.

## O que falta para o Dockerfile ficar honesto

1. Trocar o estagio `runner` para servir a SPA: copiar `dist/` e usar um servidor estatico
   (por exemplo `nginx:alpine`) em vez de `node server.js`.
2. Remover as variaveis `NEXT_TELEMETRY_DISABLED` e os `COPY` de `.next/standalone`/`.next/static`.
3. `npm ci` precisa do `package-lock.json` — o repo usa `bun`/`npm` conforme o workflow; conferir
   qual lockfile esta versionado antes de prometer `npm ci`.

Enquanto os tres itens acima nao forem feitos, trate o caminho Docker como **nao funcional**
(`docs/agentes/banco.md:182` ja registra a mesma lacuna do lado do banco).
