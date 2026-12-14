# Performance Guide

Metas e o que ja esta medido. As secoes de tecnica (code splitting, memoizacao,
virtualizacao) continuam validas; as afirmacoes de infraestrutura da versao
anterior nao - nao ha Redis, os service workers nao estao registrados e o
`analyze-bundle.ts` citado nunca existiu.

## Metas de Web Vitals

Lab, medidas pelo Lighthouse CI (`.github/workflows/performance.yml`):

| Metrica | Meta     |
| ------- | -------- |
| LCP     | < 2,5 s  |
| CLS     | < 0,1    |
| TBT     | < 200 ms |

Nao ha coleta de campo (real user monitoring): a biblioteca `web-vitals` nao e
dependencia do projeto.

## Limite de bundle

`npm run bundle-check` roda `scripts/check-bundle-size.sh`:

| Medida                         | Valor           | Limite    |
| ------------------------------ | --------------- | --------- |
| Caminho critico (`index.html`) | 2.131.560 bytes | 2.400.000 |
| Total de todos os chunks       | 5.013.474 bytes | 5.500.000 |

O limite existe para impedir que um import estatico arraste biblioteca pesada
(`xlsx`, `vendor-charts`, `vendor-pdf`, `html2canvas`) para o primeiro acesso.

## Code splitting

O `vite.config.ts:67-69` usa funcao `manualChunks` com 7 grupos (Vite 8/rolldown
nao aceita objeto). Rota ja e dividida por `lazy`; ver `src/App.tsx`.

## Memoizacao e virtualizacao

`useMemo`/`useCallback`/`memo` onde a computacao e cara; lista longa usa
`@tanstack/react-virtual` quando precisa. Nao ha regra automatica - medir antes.

## Cache

Cache de dado no navegador e TanStack Query, com os tempos em
`src/lib/queryClient.ts`. Detalhe completo em [CACHING.md](./CACHING.md).

## Banco

- Indice em coluna filtrada e ordenada e o que sustenta as telas de lista; os
  indices atuais foram criados junto com as tabelas.
- Paginacao obrigatoria em tabela grande.
- `EXPLAIN ANALYZE` antes de criar indice novo.

## Monitoramento

| Ferramenta                               | Existe?                                                                                  |
| ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| Lighthouse CI                            | **sim** - `performance.yml`                                                              |
| `bundle-check`                           | **sim** - `npm run bundle-check`                                                         |
| `pg_stat_statements`                     | **sim** - instalado no banco                                                             |
| APM dedicado                             | **nao**                                                                                  |
| Dashboard de performance em rota propria | **nao** - as telas sao `MonitoringPage` e `AnalyticsPage`, sem rota de metricas de infra |

## Relacionados

- [CACHING.md](./CACHING.md)
- [SCALING.md](./SCALING.md)
- [MONITORING.md](./MONITORING.md)
