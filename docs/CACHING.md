# Cache

O que existe de cache no projeto, e onde. Substitui a versao anterior deste
arquivo, que descrevia Redis, policies de PgBouncer, cache-aside em TypeScript e
CDN CloudFlare/CloudFront - **nada disso existe no projeto**.

## Camadas que existem

### 1. TanStack Query (cache de dados no navegador)

`@tanstack/react-query` 5.106. O cache vive na memoria da aba: nao sobrevive a
reload e nao e compartilhado entre abas.

`src/lib/queryClient.ts:9-15` define os tempos:

| Constante   | Valor  | Uso                             |
| ----------- | ------ | ------------------------------- |
| `REALTIME`  | 10 s   | dado que muda ao vivo           |
| `FREQUENT`  | 60 s   | listas                          |
| `STABLE`    | 5 min  | detalhe, e o default global     |
| `STATIC`    | 15 min | configuracao e `gcTime` default |
| `IMMUTABLE` | 1 h    | dado que nao muda na sessao     |

Default global (`src/lib/queryClient.ts:233-247`): `staleTime` 5 min, `gcTime`
15 min, `retry` 3 vezes exceto 401/403/404, `refetchOnWindowFocus` **desligado**.
Presets por tipo de consulta em `:261-279`; invalidacao por
`invalidateQueries` (`:281+`), sem barramento de eventos.

### 2. Assets estaticos

Os assets do build tem hash no nome, entao sao imutaveis por definicao; a Vercel
serve o bundle assim por padrao.

`nginx.conf:15` faz o mesmo para quem servir `dist/` por nginx (`expires 1y` +
`Cache-Control: public, immutable`). **Na `main` esse arquivo nao e montado por
nenhum `docker-compose`** - a PR #636 e que liga o nginx no compose de producao.
Nao conte com esse cache hoje.

### 3. Service workers

| Arquivo                 | Estrategia                                                          | Registrado?                                              |
| ----------------------- | ------------------------------------------------------------------- | -------------------------------------------------------- |
| `public/push-sw.js`     | **sem** handler de `fetch`, de proposito (`:5-6`); so push e clique | **sim** - `src/hooks/usePWAPushNotifications.ts:50`      |
| `public/sw.js`          | cache-first de `/` e `/index.html`                                  | **nao** - `src/test/pwa-instalavel.test.ts:69-73` proibe |
| `public/sw-enhanced.js` | HTML network-first, assets cache-first, fallback `offline.html`     | **nao**                                                  |

O cache-first de `/index.html` e o defeito que o teste trava: o app nunca
recebia deploy novo. O `sw-enhanced.js` nao e registrado porque cacheia resposta
de `/rest/v1/` e `/functions/v1/` - dado autenticado; em navegador compartilhado
isso serve dado de uma conta para outra.

### 4. `Cache-Control` nas edge functions

So duas funcoes declaram cache, ambas explicitas:

| Funcao                                            | Header                                | Motivo                                     |
| ------------------------------------------------- | ------------------------------------- | ------------------------------------------ |
| `supabase/functions/dlp-policy-sync/index.ts:127` | `private, max-age=300`                | politica muda pouco e nao pode ir para CDN |
| `supabase/functions/health-check/index.ts:137`    | `no-cache, no-store, must-revalidate` | health nunca pode ser cacheado             |

O resto responde sem `Cache-Control`, que o `fetch` do navegador trata como
`no-store` na pratica.

## O que NAO existe

| Coisa                               | Situacao                                                  |
| ----------------------------------- | --------------------------------------------------------- |
| Redis / ioredis                     | nao e dependencia, nao ha cliente no codigo               |
| Cache-aside / write-through         | nenhum wrapper de cache em `src/`                         |
| `eventBus` e invalidacao por evento | nao existe; invalidacao e `invalidateQueries`             |
| CDN CloudFlare / CloudFront         | o front esta na Vercel                                    |
| `pgbouncer` com `pool_mode`         | acesso e PostgREST/Supabase; nao ha configuracao no repo  |
| `pg_stat_statements` como cache     | a extensao esta instalada, mas serve estatistica de query |

## Pendencia conhecida

`public/sw-enhanced.js` segue orfao e cacheia resposta autenticada. Ou vira o
unico service worker - com o push de `push-sw.js` dentro e sem cache de API - ou
sai do repo.

## Relacionados

- [PERFORMANCE.md](./PERFORMANCE.md)
- [deployment.md](./deployment.md)
