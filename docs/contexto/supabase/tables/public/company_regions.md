# public.company_regions

> Onde os binarios da empresa ficam. Sem linhas, a empresa usa a regiao padrao (`is_default`).

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 2 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `company_id` | `uuid` | não |  |  |  |
| 3 | `region_code` | `text` | não |  |  |  |
| 4 | `bucket_id` | `text` | sim |  |  |  |
| 5 | `is_default` | `boolean` | não | `false` |  |  |
| 6 | `notes` | `text` | sim |  |  |  |
| 7 | `created_by` | `uuid` | sim |  |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| company_regions_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| company_regions_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| company_regions_region_code_fkey | FOREIGN KEY | `FOREIGN KEY (region_code) REFERENCES data_regions(code)` | NO ACTION | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| company_regions_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX company_regions_pkey ON public.company_regions USING btree (id)` |
| uq_company_regions_bucket | btree | {company_id} | sim | sim |  | `CREATE UNIQUE INDEX uq_company_regions_bucket ON public.company_regions USING btree (company_id, COALESCE(bucket_id, ''::text))` |
| uq_company_regions_default | btree | {company_id} | sim | sim | `is_default` | `CREATE UNIQUE INDEX uq_company_regions_default ON public.company_regions USING btree (company_id) WHERE is_default` |


## Policies (RLS)

### `Admin escreve regiao da empresa`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |

### `Admin le regiao da empresa`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_log_company_region_change | AFTER | INSERT OR UPDATE | ROW | enabled | public.log_company_region_change |
| trg_log_company_region_delete | AFTER | DELETE | ROW | enabled | public.log_company_region_change |


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
