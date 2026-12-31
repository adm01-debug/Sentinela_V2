# public.departments

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 4 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `name` | `text` | não |  |  |  |
| 3 | `description` | `text` | sim |  |  |  |
| 4 | `manager_id` | `uuid` | sim |  |  |  |
| 5 | `parent_id` | `uuid` | sim |  |  |  |
| 6 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |
| 7 | `updated_at` | `timestamp with time zone` | sim | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| departments_name_key | UNIQUE | `UNIQUE (name)` |  |  | sim |
| departments_parent_id_fkey | FOREIGN KEY | `FOREIGN KEY (parent_id) REFERENCES departments(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| departments_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.departments | departments_parent_id_fkey | {parent_id} | SET NULL |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| departments_name_key | btree | {name} | sim | sim |  | `CREATE UNIQUE INDEX departments_name_key ON public.departments USING btree (name)` |
| departments_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX departments_pkey ON public.departments USING btree (id)` |


## Policies (RLS)

### `departments_delete_auth`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(get_user_company_id(auth.uid()) IS NOT NULL)` |
| WITH CHECK |  |

### `departments_insert_auth`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `(get_user_company_id(auth.uid()) IS NOT NULL)` |

### `departments_select_auth`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(get_user_company_id(auth.uid()) IS NOT NULL)` |
| WITH CHECK |  |

### `departments_update_auth`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(get_user_company_id(auth.uid()) IS NOT NULL)` |
| WITH CHECK | `(get_user_company_id(auth.uid()) IS NOT NULL)` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| audit_departments | AFTER | INSERT OR DELETE OR UPDATE | ROW | enabled | public.audit_trigger_func |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
