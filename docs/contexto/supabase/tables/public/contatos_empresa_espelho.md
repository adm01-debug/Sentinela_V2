# public.contatos_empresa_espelho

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
| 2 | `fonte` | `text` | não | `'singu'::text` |  |  |
| 3 | `origem_id` | `uuid` | não |  |  |  |
| 4 | `empresa_espelho_id` | `uuid` | sim |  |  |  |
| 5 | `empresa_origem_id` | `uuid` | não |  |  |  |
| 6 | `nome` | `text` | não |  |  |  |
| 7 | `sobrenome` | `text` | sim |  |  |  |
| 8 | `cargo` | `text` | sim |  |  |  |
| 9 | `papel` | `text` | sim |  |  |  |
| 10 | `email` | `text` | sim |  |  |  |
| 11 | `telefone` | `text` | sim |  |  |  |
| 12 | `whatsapp` | `text` | sim |  |  |  |
| 13 | `linkedin` | `text` | sim |  |  |  |
| 14 | `aniversario` | `date` | sim |  |  |  |
| 15 | `observacoes` | `text` | sim |  |  |  |
| 16 | `tags` | `text[]` | sim | `'{}'::text[]` |  |  |
| 17 | `sincronizado_em` | `timestamp with time zone` | não | `now()` |  |  |
| 18 | `ativo` | `boolean` | não | `true` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| contatos_empresa_espelho_empresa_espelho_id_fkey | FOREIGN KEY | `FOREIGN KEY (empresa_espelho_id) REFERENCES empresas_espelho(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| contatos_empresa_espelho_origem_uk | UNIQUE | `UNIQUE (fonte, origem_id)` |  |  | sim |
| contatos_empresa_espelho_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| contatos_empresa_empresa_idx | btree | {empresa_origem_id} | não | sim |  | `CREATE INDEX contatos_empresa_empresa_idx ON public.contatos_empresa_espelho USING btree (empresa_origem_id)` |
| contatos_empresa_espelho_origem_uk | btree | {fonte,origem_id} | sim | sim |  | `CREATE UNIQUE INDEX contatos_empresa_espelho_origem_uk ON public.contatos_empresa_espelho USING btree (fonte, origem_id)` |
| contatos_empresa_espelho_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX contatos_empresa_espelho_pkey ON public.contatos_empresa_espelho USING btree (id)` |
| idx_contatos_espelho_empresa | btree | {empresa_espelho_id} | não | sim |  | `CREATE INDEX idx_contatos_espelho_empresa ON public.contatos_empresa_espelho USING btree (empresa_espelho_id)` |


## Policies (RLS)

### `contatos_espelho_select_auth`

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
