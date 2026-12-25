# public.sync_logs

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
| 2 | `employee_id` | `uuid` | sim |  |  |  |
| 3 | `source` | `text` | sim |  |  |  |
| 4 | `synced_at` | `timestamp with time zone` | não | `now()` |  |  |
| 5 | `status` | `text` | não | `'success'::text` |  |  |
| 6 | `data` | `jsonb` | sim |  |  |  |
| 7 | `error_message` | `text` | sim |  |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| sync_logs_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| sync_logs_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| sync_logs_employee_idx | btree | {employee_id,synced_at} | não | sim |  | `CREATE INDEX sync_logs_employee_idx ON public.sync_logs USING btree (employee_id, synced_at DESC)` |
| sync_logs_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX sync_logs_pkey ON public.sync_logs USING btree (id)` |


## Policies (RLS)

### `sync_logs_select_company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (employee_id IN ( SELECT e.id    FROM employees e   WHERE (e.company_id = get_user_company_id(auth.uid())))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
