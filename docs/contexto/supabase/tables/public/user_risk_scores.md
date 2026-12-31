# public.user_risk_scores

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


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_id` | `uuid` | não |  |  |  |
| 3 | `company_id` | `uuid` | sim |  |  |  |
| 4 | `score` | `numeric` | não | `0` |  |  |
| 5 | `level` | `text` | não | `'low'::text` |  |  |
| 6 | `hst_score` | `numeric` | sim |  |  |  |
| 7 | `z_score_max` | `numeric` | sim |  |  |  |
| 8 | `factors` | `jsonb` | não | `'[]'::jsonb` |  |  |
| 9 | `mitre_techniques` | `text[]` | sim | `ARRAY[]::text[]` |  |  |
| 10 | `period` | `text` | não | `'24h'::text` |  |  |
| 11 | `shadow_mode` | `boolean` | não | `false` |  |  |
| 12 | `alert_triggered` | `boolean` | não | `false` |  |  |
| 13 | `calculated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 14 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| user_risk_scores_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| user_risk_scores_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| user_risk_scores_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_user_risk_scores_company | btree | {company_id} | não | sim |  | `CREATE INDEX idx_user_risk_scores_company ON public.user_risk_scores USING btree (company_id)` |
| idx_user_risk_scores_employee_calc | btree | {employee_id,calculated_at} | não | sim |  | `CREATE INDEX idx_user_risk_scores_employee_calc ON public.user_risk_scores USING btree (employee_id, calculated_at DESC)` |
| idx_user_risk_scores_level | btree | {level,calculated_at} | não | sim |  | `CREATE INDEX idx_user_risk_scores_level ON public.user_risk_scores USING btree (level, calculated_at DESC)` |
| user_risk_scores_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX user_risk_scores_pkey ON public.user_risk_scores USING btree (id)` |


## Policies (RLS)

### `Admins manage all risk scores`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Users view risk scores in their company`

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
| trg_siem_dispatch_ueba | AFTER | INSERT | ROW | enabled | public.enqueue_siem_event |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
