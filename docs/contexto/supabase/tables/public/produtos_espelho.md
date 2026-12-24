# public.produtos_espelho

> Espelho somente-leitura do catalogo de produtos (Promo_Gifts_V4), com tecnicas de personalizacao.

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 1 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `fonte` | `text` | não | `'promo_gifts'::text` |  |  |
| 3 | `origem_id` | `uuid` | não |  |  |  |
| 4 | `sku` | `text` | sim |  |  |  |
| 5 | `nome` | `text` | não |  |  |  |
| 6 | `categoria` | `text` | sim |  |  |  |
| 7 | `descricao` | `text` | sim |  |  |  |
| 8 | `material` | `text` | sim |  |  |  |
| 9 | `imagem_url` | `text` | sim |  |  |  |
| 10 | `ativo` | `boolean` | não | `true` |  |  |
| 11 | `origem_atualizada_em` | `timestamp with time zone` | sim |  |  |  |
| 12 | `sincronizado_em` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| produtos_espelho_origem_uk | UNIQUE | `UNIQUE (fonte, origem_id)` |  |  | sim |
| produtos_espelho_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.produto_tecnicas_espelho | produto_tecnicas_espelho_produto_espelho_id_fkey | {produto_espelho_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| produtos_espelho_origem_uk | btree | {fonte,origem_id} | sim | sim |  | `CREATE UNIQUE INDEX produtos_espelho_origem_uk ON public.produtos_espelho USING btree (fonte, origem_id)` |
| produtos_espelho_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX produtos_espelho_pkey ON public.produtos_espelho USING btree (id)` |
| produtos_espelho_sku_idx | btree | {sku} | não | sim |  | `CREATE INDEX produtos_espelho_sku_idx ON public.produtos_espelho USING btree (sku)` |


## Policies (RLS)

### `produtos_espelho_select_auth`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `true` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
