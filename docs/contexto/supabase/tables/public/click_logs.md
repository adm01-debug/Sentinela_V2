# public.click_logs

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 2 |
| realtime (publication) | sim |
| replica identity | default |
| vem de extensão | não |
| usada por views | public.all_click_logs |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `device` | `text` | sim |  |  |  |
| 4 | `app_name` | `text` | sim |  |  |  |
| 5 | `window_title` | `text` | sim |  |  |  |
| 6 | `click_type` | `text` | não | `'left'::text` |  |  |
| 7 | `x_position` | `integer` | sim |  |  |  |
| 8 | `y_position` | `integer` | sim |  |  |  |
| 9 | `target_element` | `text` | sim |  |  |  |
| 10 | `url` | `text` | sim |  |  |  |
| 11 | `recorded_at` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `company_id` | `uuid` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| click_logs_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE NOT VALID` | CASCADE | NO ACTION | não |
| click_logs_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| click_logs_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX click_logs_pkey ON public.click_logs USING btree (id)` |
| idx_click_logs_company | btree | {company_id} | não | sim |  | `CREATE INDEX idx_click_logs_company ON public.click_logs USING btree (company_id)` |
| idx_click_logs_employee | btree | {employee_name} | não | sim |  | `CREATE INDEX idx_click_logs_employee ON public.click_logs USING btree (employee_name)` |
| idx_click_logs_empresa_data | btree | {company_id,recorded_at} | não | sim |  | `CREATE INDEX idx_click_logs_empresa_data ON public.click_logs USING btree (company_id, recorded_at DESC)` |
| idx_click_logs_recorded | btree | {recorded_at} | não | sim |  | `CREATE INDEX idx_click_logs_recorded ON public.click_logs USING btree (recorded_at)` |


## Policies (RLS)

### `click_logs_insert_empresa`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |

### `click_logs_select_empresa`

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
