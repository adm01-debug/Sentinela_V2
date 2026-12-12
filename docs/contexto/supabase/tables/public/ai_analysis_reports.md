# public.ai_analysis_reports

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
| 2 | `employee_name` | `text` | sim |  |  |  |
| 3 | `report_type` | `text` | não |  |  |  |
| 4 | `analysis_period_start` | `timestamp with time zone` | sim |  |  |  |
| 5 | `analysis_period_end` | `timestamp with time zone` | sim |  |  |  |
| 6 | `summary` | `text` | sim |  |  |  |
| 7 | `risk_score` | `integer` | sim |  |  |  |
| 8 | `recommendations` | `jsonb` | sim |  |  |  |
| 9 | `insights` | `jsonb` | sim |  |  |  |
| 10 | `raw_data` | `jsonb` | sim |  |  |  |
| 11 | `generated_by` | `uuid` | sim |  |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| ai_analysis_reports_generated_by_fkey | FOREIGN KEY | `FOREIGN KEY (generated_by) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| ai_analysis_reports_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| ai_analysis_reports_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX ai_analysis_reports_pkey ON public.ai_analysis_reports USING btree (id)` |


## Policies (RLS)

### `Admins can delete AI reports`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert AI reports`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view AI reports`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
