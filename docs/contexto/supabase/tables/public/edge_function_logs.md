# public.edge_function_logs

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
| 2 | `function_name` | `text` | não |  |  |  |
| 3 | `request_id` | `text` | não |  |  |  |
| 4 | `agent_key_id` | `uuid` | sim |  |  |  |
| 5 | `employee_id` | `uuid` | sim |  |  |  |
| 6 | `company_id` | `uuid` | sim |  |  |  |
| 7 | `method` | `text` | sim |  |  |  |
| 8 | `status` | `integer` | sim |  |  |  |
| 9 | `duration_ms` | `integer` | sim |  |  |  |
| 10 | `error_message` | `text` | sim |  |  |  |
| 11 | `payload_summary` | `jsonb` | sim |  |  |  |
| 12 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| edge_function_logs_agent_key_id_fkey | FOREIGN KEY | `FOREIGN KEY (agent_key_id) REFERENCES agent_keys(id)` | NO ACTION | NO ACTION | sim |
| edge_function_logs_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id)` | NO ACTION | NO ACTION | sim |
| edge_function_logs_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| edge_function_logs_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX edge_function_logs_pkey ON public.edge_function_logs USING btree (id)` |
| idx_edge_function_logs_company | btree | {company_id} | não | sim |  | `CREATE INDEX idx_edge_function_logs_company ON public.edge_function_logs USING btree (company_id)` |
| idx_edge_function_logs_created | btree | {created_at} | não | sim |  | `CREATE INDEX idx_edge_function_logs_created ON public.edge_function_logs USING btree (created_at)` |
| idx_edge_function_logs_function | btree | {function_name} | não | sim |  | `CREATE INDEX idx_edge_function_logs_function ON public.edge_function_logs USING btree (function_name)` |
| idx_edge_logs_function_created | btree | {function_name,created_at} | não | sim |  | `CREATE INDEX idx_edge_logs_function_created ON public.edge_function_logs USING btree (function_name, created_at DESC)` |


## Policies (RLS)

### `Admins can view their company logs`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `((company_id IN ( SELECT user_companies.company_id    FROM user_companies   WHERE (user_companies.user_id = auth.uid()))) OR (EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = 'admin'::app_role)))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
