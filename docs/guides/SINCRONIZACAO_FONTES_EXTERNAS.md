# Sincronizacao entre sistemas

## Principio

Cada assunto tem **uma unica fonte da verdade**. O Sentinela nao edita cadastro
comercial nem dados de RH: ele le espelhos somente-leitura alimentados por
sincronizacao. Assim nao existem duas verdades sobre o mesmo fornecedor, o mesmo
colaborador ou o mesmo produto.

| Assunto                                                 | Sistema de origem         | Tabelas de origem                                | Espelho no Sentinela                           |
| ------------------------------------------------------- | ------------------------- | ------------------------------------------------ | ---------------------------------------------- |
| Clientes, fornecedores, transportadoras e seus contatos | `Singu_V2`                | `companies`, `contacts`                          | `empresas_espelho`, `contatos_empresa_espelho` |
| Colaboradores da Promo Brindes, cargos e departamentos  | `Departamento_Pessoal_V3` | `vw_colaboradores_completo`                      | `colaboradores_espelho` e `employees`          |
| Produtos e como podem ser personalizados                | `Promo_Gifts_V4`          | `v_products_complete`, `product_print_positions` | `produtos_espelho`, `produto_tecnicas_espelho` |

Nenhuma dessas tabelas de espelho aceita escrita pela aplicacao: as politicas de
RLS liberam apenas `SELECT` para usuarios autenticados. A escrita existe somente
no caminho `service_role` da edge function `sync-fonte-externa` (upsert em lote)
e na funcao `fn_vincular_contatos_espelho`.

### Campo de origem para destino

| Fonte                | Origem                                                                                | Destino                                                                         |
| -------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Singu                | `companies` (`razao_social`, `nome_fantasia`, cnpj, `ramo_atividade`, flags de papel) | `empresas_espelho` (`fonte + origem_id` unico)                                  |
| Singu                | `contacts` (`full_name`, `role_title`, `company_id`)                                  | `contatos_empresa_espelho`, ligado a empresa por `fn_vincular_contatos_espelho` |
| Departamento Pessoal | `vw_colaboradores_completo` (CPF mascarado, cargo, departamento, situacao)            | `colaboradores_espelho` (historico de carga)                                    |
| Departamento Pessoal | mesma view                                                                            | `employees` (cadastro operacional), pelo `origem_id` unico                      |
| Promo Gifts          | `v_products_complete` (`product_name`, `sku`, categoria, materiais, `product_active`) | `produtos_espelho`                                                              |
| Promo Gifts          | `product_print_positions`                                                             | `produto_tecnicas_espelho`                                                      |

## Como o papel da empresa e resolvido

No Singu, as flags booleanas de `companies` dizem o papel: `is_customer`,
`is_supplier` e `is_carrier`. Uma empresa pode ter os tres ao mesmo tempo, e o
resultado vai para `empresas_espelho.papeis` como array. Empresa sem nenhuma flag
ainda e cadastro comercial do Singu e entra como **cliente**.

`deleted_at` marca soft delete na origem: linha apagada nao e espelhada.

`contacts` nao distingue o tipo de contato: o vinculo vem de `company_id`. Por
isso o contato e espelhado amarrado a empresa, herdando os papeis dela. Parte
dos contatos nao tem empresa (cerca de 59% na carga medida); esses contatos
continuam existindo no espelho sem `empresa_espelho_id`, sem descartar a linha.
A FK para o espelho da empresa e resolvida em lote por
`fn_vincular_contatos_espelho`, depois da carga.

## Como o colaborador e ligado ao Sentinela

`employees` ganhou a coluna `origem_id` (unica) na migration
`20270102140000_e236_sync_diaria_dados_mestres.sql`. A cada carga do
Departamento Pessoal a function faz upsert por `origem_id` com
`defaultToNull: false`: grava identidade, cargo, departamento e situacao vindos
do DP e **preserva** campos do Sentinela (e-mail, telefone, grupos, etc.).

`situacaoDoColaborador` (em `syncRules.ts`) le o status da origem: apenas
`desligado` vira `inactive`; `ativo` ou status desconhecido continua `active`.
Linha ausente na origem **nao desliga nem apaga** o funcionario no Sentinela:
o departamento e dono do quadro de ativos, o Sentinela e dono do que fez com
ele. Se a origem vier vazia (0 linhas), a execucao registra `origem_vazia: 1` no
ledger e nao mexe em nenhum funcionario.

## Nomes de coluna que a origem mudou

`companies` em producao **nao tem** `name`, `phone`, `email`, `address`, `city`
nem `state`: usa `razao_social`, `nome_fantasia`, `cnpj` e `ramo_atividade`.
`contacts` usa `full_name` alem de `first_name`/`last_name`, e `role_title` em
vez de `cargo`.

## Volume e paginacao

A carga pagina a origem inteira em paginas de 500 (`PAGINA_FONTE`), em ordem
estavel, por keyset. Nao existe mais limite de 1.000 linhas: quando o total e
multiplo da pagina, a leitura faz uma pagina extra e recebe 0 linhas, fechando o
total exato (1.000, 1.001, 2.500 registros chegam completos). A gravacao e em
lotes por `fonte, origem_id`.

## Mascaramento de dados pessoais

Colaboradores guardam o CPF apenas como `XXX.***.***-XX`. O CPF completo nunca e
copiado para o Sentinela. A tabela de contatos de empresa nao recebe CPF.

## Execucao

```bash
curl -X POST "$SUPABASE_URL/functions/v1/sync-fonte-externa" \
  -H "x-cron-secret: $CRON_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"fonte":"singu"}'
```

`fonte` aceita `singu`, `departamento_pessoal` ou `promo_gifts`. Cada execucao
grava uma linha em `fonte_sync_runs` com status, contadores e erro. A pagina
**Administracao ? Sincronizacao de Fontes** mostra o resultado por fonte, o
catalogo e o historico.

### Execucao unica

A migration `20270102140000` criou o indice parcial unico
`fonte_sync_runs_uma_em_andamento (fonte) WHERE status = 'em_andamento'`. Duas
chamadas simultaneas para a mesma fonte: a segunda recebe `409`, nao grava nada
e nao abre outra execucao. Execucao antiga finalizada nao bloqueia a proxima.

### Segredos necessarios

| Variavel                                               | Uso                        |
| ------------------------------------------------------ | -------------------------- |
| `SINGU_SUPABASE_URL` / `SINGU_SERVICE_KEY`             | ler o Singu                |
| `DP_SUPABASE_URL` / `DP_SERVICE_KEY`                   | ler o Departamento Pessoal |
| `PROMO_GIFTS_SUPABASE_URL` / `PROMO_GIFTS_SERVICE_KEY` | ler o Promo Gifts          |

A chamada e autenticada por `requireCronOrServiceRole`: header `x-cron-secret`
cujo valor mora em `public.cron_secrets` (name `sync-fonte-externa`), ou o
`service_role`. Sem as credenciais de uma fonte, a function responde `503` e
registra a falha no ledger: nao grava nada parcial.

## Recorrencia

As execucoes sao idempotentes (`upsert` por `fonte + origem_id`), entao repetir a
sincronizacao nao duplica registro. A migration `20270102140000` reagenda os tres
jobs para uma vez ao dia (horario de Brasilia, equivalente a 08:17/08:22/08:27
UTC):

| Job no `cron.job`           | Fonte                  | Horario BRT |
| --------------------------- | ---------------------- | ----------- |
| `sync-singu-every-6h`       | `singu`                | 05:17       |
| `sync-dp-every-6h`          | `departamento_pessoal` | 05:22       |
| `sync-promo-gifts-every-6h` | `promo_gifts`          | 05:27       |

Os nomes antigos foram mantidos por compatibilidade (o `cron.job` so aceita
reagendar pelo jobname existente). O timeout de cada chamada e 180 s.

## Pendencia conhecida: porta oficial

A sincronizacao direta pela view do DP, pelas tabelas do Singu e do Promo Gifts
ainda depende de porta oficial (E123/E124, decisao D12). Ate la, a carga usa as
credenciais de service key das fontes.

## Se a origem mudar

O espelho e tolerante a campos ausentes: o que nao existir na origem vira `NULL`.
Ao adicionar uma coluna util na origem, e preciso adiciona-la tambem na tabela de
espelho e no mapeamento da edge function.
