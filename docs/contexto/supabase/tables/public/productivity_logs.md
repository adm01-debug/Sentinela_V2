# public.productivity_logs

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
| usada por views | public.all_productivity_logs |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `device` | `text` | sim |  |  |  |
| 4 | `productive_time_seconds` | `integer` | não | `0` |  |  |
| 5 | `unproductive_time_seconds` | `integer` | não | `0` |  |  |
| 6 | `neutral_time_seconds` | `integer` | não | `0` |  |  |
| 7 | `apps_used` | `jsonb` | sim | `'[]'::jsonb` |  |  |
| 8 | `recorded_date` | `date` | não | `CURRENT_DATE` |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `company_id` | `uuid` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| productivity_logs_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE NOT VALID` | CASCADE | NO ACTION | não |
| productivity_logs_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_productivity_logs_company | btree | {company_id} | não | sim |  | `CREATE INDEX idx_productivity_logs_company ON public.productivity_logs USING btree (company_id)` |
| idx_productivity_logs_employee_date | btree | {employee_name,recorded_date} | não | sim |  | `CREATE INDEX idx_productivity_logs_employee_date ON public.productivity_logs USING btree (employee_name, recorded_date DESC)` |
| idx_productivity_logs_empresa_data | btree | {company_id,recorded_date} | não | sim |  | `CREATE INDEX idx_productivity_logs_empresa_data ON public.productivity_logs USING btree (company_id, recorded_date DESC)` |
| idx_productivity_logs_recorded_date | btree | {recorded_date} | não | sim |  | `CREATE INDEX idx_productivity_logs_recorded_date ON public.productivity_logs USING btree (recorded_date DESC)` |
| productivity_logs_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX productivity_logs_pkey ON public.productivity_logs USING btree (id)` |


## Policies (RLS)

### `productivity_logs_insert_empresa`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |

### `productivity_logs_select_empresa`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| preenche_company_id | BEFORE | INSERT | ROW | enabled | public.preenche_company_id_do_funcionario |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
