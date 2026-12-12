# public.user_companies

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `user_id` | `uuid` | não |  |  |  |
| 3 | `company_id` | `uuid` | não |  |  |  |
| 4 | `role` | `text` | sim | `'member'::text` |  |  |
| 5 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| user_companies_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| user_companies_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| user_companies_user_id_company_id_key | UNIQUE | `UNIQUE (user_id, company_id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_user_companies_company_id | btree | {company_id} | não | sim |  | `CREATE INDEX idx_user_companies_company_id ON public.user_companies USING btree (company_id)` |
| idx_user_companies_user_id | btree | {user_id} | não | sim |  | `CREATE INDEX idx_user_companies_user_id ON public.user_companies USING btree (user_id)` |
| user_companies_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX user_companies_pkey ON public.user_companies USING btree (id)` |
| user_companies_user_id_company_id_key | btree | {user_id,company_id} | sim | sim |  | `CREATE UNIQUE INDEX user_companies_user_id_company_id_key ON public.user_companies USING btree (user_id, company_id)` |


## Policies (RLS)

### `user_companies_select_admin`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `user_companies_select_own`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_id = auth.uid())` |
| WITH CHECK |  |

### `user_companies_write_admin`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
