# public.attrition_risk_snapshots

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
| 2 | `company_id` | `uuid` | não |  |  |  |
| 3 | `employee_id` | `uuid` | não |  |  |  |
| 4 | `employee_name` | `text` | sim |  |  |  |
| 5 | `level` | `text` | não |  |  |  |
| 6 | `score` | `integer` | não |  |  |  |
| 7 | `signals` | `jsonb` | não | `'[]'::jsonb` |  |  |
| 8 | `analysis_period_days` | `integer` | não | `30` |  |  |
| 9 | `activities_analyzed` | `integer` | não | `0` |  |  |
| 10 | `computed_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| attrition_risk_snapshots_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| attrition_risk_snapshots_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| attrition_risk_snapshots_level_check | CHECK | `CHECK (level = ANY (ARRAY['low'::text, 'moderate'::text, 'high'::text]))` |  |  | sim |
| attrition_risk_snapshots_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| attrition_risk_snapshots_score_check | CHECK | `CHECK (score >= 0 AND score <= 100)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| attrition_risk_snapshots_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX attrition_risk_snapshots_pkey ON public.attrition_risk_snapshots USING btree (id)` |
| idx_attrition_risk_snapshots_company | btree | {company_id,computed_at} | não | sim |  | `CREATE INDEX idx_attrition_risk_snapshots_company ON public.attrition_risk_snapshots USING btree (company_id, computed_at DESC)` |
| idx_attrition_risk_snapshots_employee | btree | {employee_id,computed_at} | não | sim |  | `CREATE INDEX idx_attrition_risk_snapshots_employee ON public.attrition_risk_snapshots USING btree (employee_id, computed_at DESC)` |


## Policies (RLS)

### `Users can view attrition snapshots of their company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `user_in_company(auth.uid(), company_id)` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
