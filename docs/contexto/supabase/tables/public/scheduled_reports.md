# public.scheduled_reports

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
| 2 | `name` | `text` | não |  |  |  |
| 3 | `report_type` | `text` | não |  |  |  |
| 4 | `schedule` | `text` | não |  |  |  |
| 5 | `recipients` | `text[]` | não | `'{}'::text[]` |  |  |
| 6 | `filters` | `jsonb` | sim |  |  |  |
| 7 | `format` | `text` | não | `'pdf'::text` |  |  |
| 8 | `is_active` | `boolean` | não | `true` |  |  |
| 9 | `last_run_at` | `timestamp with time zone` | sim |  |  |  |
| 10 | `next_run_at` | `timestamp with time zone` | sim |  |  |  |
| 11 | `created_by` | `uuid` | sim | `auth.uid()` |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| scheduled_reports_created_by_fkey | FOREIGN KEY | `FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| scheduled_reports_format_check | CHECK | `CHECK (format = ANY (ARRAY['pdf'::text, 'csv'::text, 'xlsx'::text]))` |  |  | sim |
| scheduled_reports_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.report_logs | report_logs_report_id_fkey | {report_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_scheduled_reports_active | btree | {is_active,next_run_at} | não | sim |  | `CREATE INDEX idx_scheduled_reports_active ON public.scheduled_reports USING btree (is_active, next_run_at)` |
| scheduled_reports_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX scheduled_reports_pkey ON public.scheduled_reports USING btree (id)` |


## Policies (RLS)

### `Admins can manage scheduled reports`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
