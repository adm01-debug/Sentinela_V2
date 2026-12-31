# public.behavioral_baselines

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
| 2 | `employee_id` | `uuid` | não |  |  |  |
| 3 | `company_id` | `uuid` | sim |  |  |  |
| 4 | `feature_name` | `text` | não |  |  |  |
| 5 | `mean` | `numeric` | não | `0` |  |  |
| 6 | `std_dev` | `numeric` | não | `0` |  |  |
| 7 | `min_value` | `numeric` | não | `0` |  |  |
| 8 | `max_value` | `numeric` | não | `0` |  |  |
| 9 | `p25` | `numeric` | sim |  |  |  |
| 10 | `p50` | `numeric` | sim |  |  |  |
| 11 | `p75` | `numeric` | sim |  |  |  |
| 12 | `sample_size` | `integer` | não | `0` |  |  |
| 13 | `period_days` | `integer` | não | `30` |  |  |
| 14 | `insufficient_data` | `boolean` | não | `false` |  |  |
| 15 | `computed_at` | `timestamp with time zone` | não | `now()` |  |  |
| 16 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 17 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| behavioral_baselines_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| behavioral_baselines_employee_id_feature_name_key | UNIQUE | `UNIQUE (employee_id, feature_name)` |  |  | sim |
| behavioral_baselines_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| behavioral_baselines_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| behavioral_baselines_employee_id_feature_name_key | btree | {employee_id,feature_name} | sim | sim |  | `CREATE UNIQUE INDEX behavioral_baselines_employee_id_feature_name_key ON public.behavioral_baselines USING btree (employee_id, feature_name)` |
| behavioral_baselines_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX behavioral_baselines_pkey ON public.behavioral_baselines USING btree (id)` |
| idx_behavioral_baselines_company | btree | {company_id} | não | sim |  | `CREATE INDEX idx_behavioral_baselines_company ON public.behavioral_baselines USING btree (company_id)` |
| idx_behavioral_baselines_employee | btree | {employee_id,computed_at} | não | sim |  | `CREATE INDEX idx_behavioral_baselines_employee ON public.behavioral_baselines USING btree (employee_id, computed_at DESC)` |


## Policies (RLS)

### `Admins manage all baselines`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Users view baselines in their company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `((company_id IS NULL) OR user_in_company(auth.uid(), company_id))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_behavioral_baselines_updated | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
