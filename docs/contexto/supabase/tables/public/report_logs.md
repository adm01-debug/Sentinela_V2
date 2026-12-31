# public.report_logs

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
| 2 | `report_id` | `uuid` | sim |  |  |  |
| 3 | `executed_at` | `timestamp with time zone` | não | `now()` |  |  |
| 4 | `manual` | `boolean` | não | `false` |  |  |
| 5 | `status` | `text` | não | `'success'::text` |  |  |
| 6 | `records_count` | `integer` | não | `0` |  |  |
| 7 | `error_message` | `text` | sim |  |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| report_logs_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| report_logs_report_id_fkey | FOREIGN KEY | `FOREIGN KEY (report_id) REFERENCES scheduled_reports(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| report_logs_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX report_logs_pkey ON public.report_logs USING btree (id)` |
| report_logs_report_idx | btree | {report_id,executed_at} | não | sim |  | `CREATE INDEX report_logs_report_idx ON public.report_logs USING btree (report_id, executed_at DESC)` |


## Policies (RLS)

### `report_logs_select_admin`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
