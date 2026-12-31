# Sincronização entre sistemas

## Princípio

Cada assunto tem **uma única fonte da verdade**. O Sentinela não edita cadastro
comercial nem dados de RH: ele lê espelhos somente-leitura alimentados por
sincronização. Assim não existem duas verdades sobre o mesmo fornecedor, o mesmo
colaborador ou o mesmo produto.

| Assunto                                                 | Sistema de origem         | Tabelas de origem                                | Espelho no Sentinela                           |
| ------------------------------------------------------- | ------------------------- | ------------------------------------------------ | ---------------------------------------------- |
| Clientes, fornecedores, transportadoras e seus contatos | `Singu_V2`                | `companies`, `contacts`                          | `empresas_espelho`, `contatos_empresa_espelho` |
| Colaboradores da Promo Brindes, cargos e departamentos  | `Departamento_Pessoal_V3` | `vw_colaboradores_completo`                      | `colaboradores_espelho`                        |
| Produtos e como podem ser personalizados                | `Promo_Gifts_V4`          | `v_products_complete`, `product_print_positions` | `produtos_espelho`, `produto_tecnicas_espelho` |

Nenhuma dessas tabelas de espelho aceita escrita pela aplicação: as políticas de
RLS liberam apenas `SELECT` para usuários autenticados **com papel `admin`**
(E039, migration `20270102090000_espelhos_leitura_admin.sql`): a tela de fontes
é administrativa e as bases trazem clientes, contatos e colaboradores de outros
sistemas. Usuário comum lê 0 linhas; `anon` não tem grant. A escrita existe somente
no caminho `service_role` da edge function `sync-fonte-externa` (upsert em lote)
e na função `fn_vincular_contatos_espelho`.

## Como o papel da empresa é resolvido

No Singu, as flags booleanas de `companies` dizem o papel: `is_customer`,
`is_supplier` e `is_carrier`. Uma empresa pode ter os três ao mesmo tempo, e o
resultado vai para `empresas_espelho.papeis` como array. Empresa sem nenhuma flag
ainda é cadastro comercial do Singu e entra como **cliente**.

`deleted_at` marca soft delete na origem: linha apagada não é espelhada.

`contacts` não distingue o tipo de contato — o vínculo vem de `company_id`. Por
isso o contato é espelhado sempre amarrado à empresa, herdando os papéis dela.
A FK para o espelho da empresa (`empresa_espelho_id`) é resolvida em lote por
`fn_vincular_contatos_espelho`, depois da carga.

## Nomes de coluna que a origem mudou

`companies` em produção **não tem** `name`, `phone`, `email`, `address`, `city`
nem `state`: usa `razao_social`, `nome_fantasia`, `cnpj` e `ramo_atividade`. O
primeiro espelhamento falhou com `column companies.name does not exist` justamente
por isso. `contacts` usa `full_name` além de `first_name`/`last_name`, e
`role_title` em vez de `cargo`.

## Volume

O Singu tem ~57 mil empresas e ~4,7 mil contatos. A carga lê em páginas de 500 e
grava em lotes de 500 — antes fazia uma chamada por empresa e nunca terminava.

## Mascaramento de dados pessoais

Colaboradores guardam o CPF apenas como `XXX.***.***-XX`. O CPF completo nunca é
copiado para o Sentinela. A tabela de contatos de empresa não recebe CPF.

## Execução

```bash
curl -X POST "$SUPABASE_URL/functions/v1/sync-fonte-externa" \
  -H "x-cron-secret: $CRON_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"fonte":"singu"}'
```

`fonte` aceita `singu`, `departamento_pessoal` ou `promo_gifts`. Cada execução
grava uma linha em `fonte_sync_runs` com status, contadores e erro. A página
**Administração → Sincronização de Fontes** mostra o resultado por fonte,
o catálogo e o histórico.

### Segredos necessários

| Variável                                               | Uso                        |
| ------------------------------------------------------ | -------------------------- |
| `SINGU_SUPABASE_URL` / `SINGU_SERVICE_KEY`             | ler o Singu                |
| `DP_SUPABASE_URL` / `DP_SERVICE_KEY`                   | ler o Departamento Pessoal |
| `PROMO_GIFTS_SUPABASE_URL` / `PROMO_GIFTS_SERVICE_KEY` | ler o Promo Gifts          |

A chamada é autenticada por `requireCronOrServiceRole`: header `x-cron-secret`
cujo valor mora em `public.cron_secrets` (name `sync-fonte-externa`), ou o
`service_role`. Sem as credenciais de uma fonte, a function responde `503` e
registra a falha no ledger — não grava nada parcial.

## Recorrência

As execuções são idempotentes (`upsert` por `fonte + origem_id`), então repetir a
sincronização não duplica registro. O job `sync-fonte-externa-every-6h` roda a
cada 6 horas (minuto 17) e é criado pela migration
`20261207030000_cron_sync_fontes_externas.sql`.

## Se a origem mudar

O espelho é tolerante a campos ausentes: o que não existir na origem vira `NULL`.
Ao adicionar uma coluna útil na origem, é preciso adicioná-la também na tabela de
espelho e no mapeamento da edge function.
