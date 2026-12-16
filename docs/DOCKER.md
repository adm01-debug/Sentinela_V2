# Docker e Compose

> Estado verificado em 15/12/2026, HEAD `a0276a8ec`: imagem construida e executada de verdade
> (`docker build` + `docker run`), com `HTTP 200` na raiz, fallback de SPA e `HEALTHCHECK` saudavel.
> O texto antigo deste guia dizia que o `Dockerfile` era Next.js e que o caminho Docker nao funcionava;
> isso nao vale mais — o `Dockerfile` serve a SPA Vite a partir de `dist/` via nginx.
> **A producao do Sentinela nao usa Docker**: o front vai para a Vercel e o backend e Supabase
> gerenciado. Estes arquivos existem para self-host e para desenvolvimento local.

## Arquivos

| Arquivo                   | Para que serve                                                                                       |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| `Dockerfile`              | producao: `node:20-alpine` compila o bundle Vite e `nginx:1.27-alpine` serve `dist/` na porta **80** |
| `Dockerfile.dev`          | desenvolvimento com hot reload: `npm run dev` (Vite) na porta **8081**                               |
| `nginx.conf`              | config da SPA: `try_files` para `/index.html`, cache de 1 ano nos assets, proxy `/api`               |
| `docker-compose.yml`      | self-host: app em **3000 -> 80**, mais `postgres:15` e `redis:7` opcionais                           |
| `docker-compose.prod.yml` | self-host na porta 80 com `restart: always`                                                          |
| `docker-compose.dev.yml`  | desenvolvimento: app na **8081**, mais postgres/redis locais                                         |
| `.dockerignore`           | tira `node_modules`, `.env*`, `dist` e artefatos de teste do contexto de build                       |
| `scripts/docker-dev.sh`   | sobe o compose de desenvolvimento e imprime a URL                                                    |

## Build de producao

As URLs do Supabase entram no bundle em **tempo de build** (prefixo `VITE_`). Passar no runtime
nao funciona: o bundle ja foi gerado. Sem elas o app sobe sem backend.

```bash
docker build \
  --build-arg VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co \
  --build-arg VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_... \
  --build-arg VITE_API_URL=/api \
  -t sentinela:latest .
docker run -p 3000:80 sentinela:latest
```

So a **publishable** key vai no build. `sb_secret_*` e `service_role` nunca: tudo que comeca com
`VITE_` fica visivel no bundle do navegador.

O `npm run build` do `package.json` tambem gera um PDF de auditoria
(`scripts/generate-audit-pdf.js`) e exige `bun`; a imagem nao serve esse PDF, entao o Dockerfile
roda `npx vite build`.

## Desenvolvimento

```bash
cp .env.example .env     # preencha VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY
./scripts/docker-dev.sh  # equivale a: docker compose -f docker-compose.dev.yml up
```

O app abre em <http://localhost:8081>. O volume `.:/app` monta o codigo para hot reload e o
volume `/app/node_modules` mantem as dependencias que vieram na imagem.

## Verificacao executada

| Passo                                  | Resultado                                                                                    |
| -------------------------------------- | -------------------------------------------------------------------------------------------- |
| `docker build` (Dockerfile)            | exit 0, imagem de **108 MB**                                                                 |
| `docker run -p 18082:80`               | `HTTP 200`, `<title>Sentinela - Monitoramento Corporativo</title>`                           |
| rota inexistente `/dashboard`          | `HTTP 200` (fallback da SPA)                                                                 |
| `HEALTHCHECK`                          | `healthy`                                                                                    |
| `/api/health` sem servico `api`        | `HTTP 502` - o proxy responde erro e o nginx **nao cai** (resolver dinamico em `nginx.conf`) |
| `docker build -f Dockerfile.dev`       | exit 0; Vite `ready in 730 ms`, `HTTP 200` na 8081                                           |
| `docker compose config` nos 3 arquivos | validos                                                                                      |

## `postgres` e `redis` dos composes

Nenhum codigo do front usa `DATABASE_URL` ou `REDIS_URL`: o app fala direto com o Supabase
(REST + Realtime). Os dois servicos continuam no compose para quem quiser subir um Postgres local
para as migrations, e por isso o servico `app` nao depende mais deles.

## Kubernetes

Os 8 manifests de `k8s/` esperam `containerPort: 80`, probes na 80 e `targetPort: 80` -
coerente com o Dockerfile atual, que serve nginx na 80 e traz `HEALTHCHECK`. Nenhum deploy real
contra cluster foi feito neste repositorio (ver `docs/agentes/deploy-infra.md`).
