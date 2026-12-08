# `inventario/estado/` — estado real medido, não documentação

Arquivos gerados por script a partir do código/banco. Leia-os **antes** de abrir PR ou procurar
no repositório: eles respondem "o que existe hoje" sem custo de busca.

| arquivo      | gerador                              | o que contém                                                                                                                                                                                                                                                                                                                                      | regerar                                                                 |
| ------------ | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `edges.json` | `scripts/inventario/gerar-repo.mjs`  | As 85+ edge functions: linhas, segredos lidos (`Deno.env.get`) e quantos chamadores há em `src/`, migrations, outras edges, e2e e CI; `sem_chamador` marca as órfãs                                                                                                                                                                               | `node scripts/inventario/gerar-repo.mjs < /dev/null`                    |
| `rotas.json` | `scripts/inventario/gerar-rotas.mjs` | As 120 URLs de `AppRoutes.tsx` (componente, arquivo, guards, permissão, se é só de dev), o menu real do `AppSidebar`, e para cada tela: hooks, tabelas, buckets, RPCs e edge functions que ela alcança. `problemas` lista menu apontando para rota inexistente, rota sem arquivo, constante de `ROUTES` morta e import local quebrado             | `node scripts/inventario/gerar-rotas.mjs`                               |
| `banco.json` | `scripts/inventario/gerar-banco.mjs` | O banco de produção medido: 208 tabelas (colunas, RLS, policies, triggers, tamanho), 9 cron jobs, ledger de migrations, 59 edges publicadas vs. as do repo, e `alertas` — tabela sem policy, fonte externa que falhou ou nunca sincronizou, edge publicada sem código no repo, tabela do banco fora das migrations. Exige `SUPABASE_ACCESS_TOKEN` | `SUPABASE_ACCESS_TOKEN=<sbp_…> node scripts/inventario/gerar-banco.mjs` |

Atualização automática: `.github/workflows/inventario-estado-semanal.yml` (segunda 10:31 UTC) regenera e
abre PR em `automation/inventario-estado` **só quando o conteúdo muda de verdade** —
`scripts/inventario/mudou-conteudo.mjs` ignora os carimbos de data (`gerado_em`, `medido_em`).

O secret `SUPABASE_ACCESS_TOKEN` liga o inventário do banco (`banco.json`) no mesmo workflow; sem ele o step
pula e o run fica verde, então o `banco.json` versionado só muda quando alguém roda o gerador localmente.
Nunca edite estes arquivos à mão: o próximo run sobrescreve.
