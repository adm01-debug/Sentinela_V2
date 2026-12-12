# public.data_regions

> Regioes de residencia de dados oferecidas. `storage_endpoint` NULL significa o bucket do projeto atual.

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
| 1 | `code` | `text` | não |  |  |  |
| 2 | `name` | `text` | não |  |  |  |
| 3 | `storage_endpoint` | `text` | sim |  |  |  |
| 4 | `legal_basis` | `text` | sim |  |  |  |
| 5 | `is_active` | `boolean` | não | `true` |  |  |
| 6 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| data_regions_code_lower | CHECK | `CHECK (code = lower(code))` |  |  | sim |
| data_regions_pkey | PRIMARY KEY | `PRIMARY KEY (code)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.company_regions | company_regions_region_code_fkey | {region_code} | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| data_regions_pkey | btree | {code} | sim | sim |  | `CREATE UNIQUE INDEX data_regions_pkey ON public.data_regions USING btree (code)` |


## Policies (RLS)

### `Regioes visiveis a qualquer autenticado`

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
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
