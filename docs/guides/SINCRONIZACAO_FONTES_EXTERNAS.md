# Sincronização entre sistemas

## Princípio

Cada assunto tem **uma única fonte da verdade**. O Sentinela não edita cadastro
comercial nem dados de RH: ele lê espelhos somente-leitura alimentados por
sincronização. Assim não existem duas verdades sobre o mesmo fornecedor, o mesmo
colaborador ou o mesmo produto.

| Assunto                                                 | Sistema de origem         | Tabelas de origem                                | Espelho no Sentinela                           |
| ------------------------------------------------------- | ------------------------- | ------------------------------------------------ | ---------------------------------------------- |
| Clientes, fornecedores, transportadoras e seus contatos | `Singu_V2`                | `companies`, `contacts`, `suppliers`, `carriers` | `empresas_espelho`, `contatos_empresa_espelho` |
| Colaboradores da Promo Brindes, cargos e departamentos  | `Departamento_Pessoal_V3` | `vw_colaboradores_completo`                      | `colaboradores_espelho`                        |
| Produtos e técnicas de personalização                   | `Promo_Gifts_V4`          | `products`, `product_personalization_options`    | `produtos_espelho`, `produto_tecnicas_espelho` |

Nenhuma dessas tabelas de espelho aceita escrita pela aplicação: as políticas de
RLS liberam apenas `SELECT` para usuários autenticados. A escrita existe somente
na função `fn_espelhar_empresa` e no caminho `service_role` da edge function
`sync-fonte-externa`.

## Como o papel da empresa é resolvido

No Singu, `companies` é a tabela base e não diz o papel da empresa. Quem diz são
as tabelas 1:1 `suppliers` e `carriers`, ligadas por `company_id UNIQUE`. Toda
empresa é ao menos **cliente**; se tiver linha em `suppliers`, também é
**fornecedor**; se tiver linha em `carriers`, também é **transportadora**. O
resultado vai para `empresas_espelho.papeis` (array), porque uma empresa pode ter
mais de um papel.

`contacts` não distingue o tipo de contato — o vínculo vem de `company_id`. Por
isso o contato é espelhado sempre amarrado à empresa, herdando os papéis dela.

## Mascaramento de dados pessoais

`cpf_mascarado` guarda apenas `XXX.***.***-XX`. O CPF completo nunca é copiado
para o Sentinela.

## Execução

```bash
curl -X POST "$SUPABASE_URL/functions/v1/sync-fonte-externa" \
  -H "Authorization: Bearer $SYNC_FONTE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"fonte":"singu"}'
```

`fonte` aceita `singu`, `departamento_pessoal` ou `promo_gifts`. Cada execução
grava uma linha em `fonte_sync_runs` com status, contadores e erro. A página
**Administração → Sincronização de Fontes** mostra o resultado por fonte,
o catálogo e o histórico.

### Segredos necessários

| Variável                                               | Uso                              |
| ------------------------------------------------------ | -------------------------------- |
| `SINGU_SUPABASE_URL` / `SINGU_SERVICE_KEY`             | ler o Singu                      |
| `DP_SUPABASE_URL` / `DP_SERVICE_KEY`                   | ler o Departamento Pessoal       |
| `PROMO_GIFTS_SUPABASE_URL` / `PROMO_GIFTS_SERVICE_KEY` | ler o Promo Gifts                |
| `SYNC_FONTE_TOKEN`                                     | autenticar a chamada da function |

Sem as credenciais de uma fonte, a function responde `503` e registra a falha no
ledger — não grava nada parcial.

## Recorrência

As execuções são idempotentes (`upsert` por `fonte + origem_id`), então repetir a
sincronização não duplica registro. O agendamento deve ser feito por fora, com
frequência diária por fonte.

## Se a origem mudar

O espelho é tolerante a campos ausentes: o que não existir na origem vira `NULL`.
Ao adicionar uma coluna útil na origem, é preciso adicioná-la também na tabela de
espelho e no mapeamento da edge function.
