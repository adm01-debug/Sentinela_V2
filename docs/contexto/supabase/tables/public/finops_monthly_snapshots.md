# public.finops_monthly_snapshots

> Fechamento mensal do custo por empresa, para tendencia. O valor ao vivo vem de compute_company_finops.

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
| 3 | `period_start` | `date` | não |  |  |  |
| 4 | `storage_bytes` | `bigint` | não | `0` |  |  |
| 5 | `ai_analyses` | `integer` | não | `0` |  |  |
| 6 | `edge_invocations` | `integer` | não | `0` |  |  |
| 7 | `storage_usd` | `numeric(14,4)` | não | `0` |  |  |
| 8 | `ai_usd` | `numeric(14,4)` | não | `0` |  |  |
| 9 | `edge_usd` | `numeric(14,4)` | não | `0` |  |  |
| 10 | `total_usd` | `numeric(14,4)` | não | `0` |  |  |
| 11 | `headcount` | `integer` | não | `0` |  |  |
| 12 | `cost_per_employee_usd` | `numeric(14,4)` | não | `0` |  |  |
| 13 | `generated_by` | `uuid` | sim |  |  |  |
| 14 | `generated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| finops_monthly_snapshots_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| finops_monthly_snapshots_company_id_period_start_key | UNIQUE | `UNIQUE (company_id, period_start)` |  |  | sim |
| finops_monthly_snapshots_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| finops_monthly_snapshots_company_id_period_start_key | btree | {company_id,period_start} | sim | sim |  | `CREATE UNIQUE INDEX finops_monthly_snapshots_company_id_period_start_key ON public.finops_monthly_snapshots USING btree (company_id, period_start)` |
| finops_monthly_snapshots_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX finops_monthly_snapshots_pkey ON public.finops_monthly_snapshots USING btree (id)` |


## Policies (RLS)

### `Admin le fechamento FinOps`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
