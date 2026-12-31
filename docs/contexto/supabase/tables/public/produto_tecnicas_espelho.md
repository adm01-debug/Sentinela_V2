# public.produto_tecnicas_espelho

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
| 4 | `produto_espelho_id` | `uuid` | sim |  |  |  |
| 5 | `produto_origem_id` | `uuid` | não |  |  |  |
| 6 | `tecnica` | `text` | não |  |  |  |
| 7 | `max_cores` | `text` | sim |  |  |  |
| 8 | `local_aplicacao` | `text` | sim |  |  |  |
| 9 | `area_maxima` | `text` | sim |  |  |  |
| 10 | `prazo_dias` | `integer` | sim |  |  |  |
| 11 | `quantidade_minima` | `integer` | sim |  |  |  |
| 12 | `sincronizado_em` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| produto_tecnicas_espelho_origem_uk | UNIQUE | `UNIQUE (fonte, origem_id)` |  |  | sim |
| produto_tecnicas_espelho_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| produto_tecnicas_espelho_produto_espelho_id_fkey | FOREIGN KEY | `FOREIGN KEY (produto_espelho_id) REFERENCES produtos_espelho(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_tecnicas_espelho_produto | btree | {produto_espelho_id} | não | sim |  | `CREATE INDEX idx_tecnicas_espelho_produto ON public.produto_tecnicas_espelho USING btree (produto_espelho_id)` |
| produto_tecnicas_espelho_origem_uk | btree | {fonte,origem_id} | sim | sim |  | `CREATE UNIQUE INDEX produto_tecnicas_espelho_origem_uk ON public.produto_tecnicas_espelho USING btree (fonte, origem_id)` |
| produto_tecnicas_espelho_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX produto_tecnicas_espelho_pkey ON public.produto_tecnicas_espelho USING btree (id)` |
| produto_tecnicas_produto_idx | btree | {produto_origem_id} | não | sim |  | `CREATE INDEX produto_tecnicas_produto_idx ON public.produto_tecnicas_espelho USING btree (produto_origem_id)` |


## Policies (RLS)

### `produto_tecnicas_espelho_select_auth`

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
