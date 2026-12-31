# public.indicadores_360_leituras

> Uma linha por chamada da porta indicadores-360. Prova da vigilia de 1 dia exigida pela E318.

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 0 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `bigint` | não | `nextval('indicadores_360_leituras_id_seq'::regclass)` |  |  |
| 2 | `lido_em` | `timestamp with time zone` | não | `now()` |  |  |
| 3 | `consumidor` | `text` | sim |  |  |  |
| 4 | `ok` | `boolean` | não |  |  |  |
| 5 | `itens` | `integer` | sim |  |  |  |
| 6 | `contrato_versao` | `text` | sim |  |  |  |
| 7 | `erro` | `text` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| indicadores_360_leituras_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| indicadores_360_leituras_lido_em_idx | btree | {lido_em} | não | sim |  | `CREATE INDEX indicadores_360_leituras_lido_em_idx ON public.indicadores_360_leituras USING btree (lido_em DESC)` |
| indicadores_360_leituras_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX indicadores_360_leituras_pkey ON public.indicadores_360_leituras USING btree (id)` |


## Policies (RLS)

> ⚠️ RLS habilitado **sem policies**: nenhum acesso via API (anon/authenticated).



## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
