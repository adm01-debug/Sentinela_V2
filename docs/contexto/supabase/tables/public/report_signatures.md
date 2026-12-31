# public.report_signatures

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
| 2 | `report_id` | `text` | não |  |  |  |
| 3 | `report_type` | `text` | não | `'violations'::text` |  |  |
| 4 | `signature` | `text` | não |  |  |  |
| 5 | `payload` | `jsonb` | não |  |  |  |
| 6 | `event_count` | `integer` | não | `0` |  |  |
| 7 | `period_label` | `text` | sim |  |  |  |
| 8 | `generated_by` | `uuid` | sim |  |  |  |
| 9 | `company_id` | `uuid` | sim |  |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| report_signatures_generated_by_fkey | FOREIGN KEY | `FOREIGN KEY (generated_by) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| report_signatures_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| report_signatures_report_id_key | UNIQUE | `UNIQUE (report_id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_report_signatures_generated_by | btree | {generated_by} | não | sim |  | `CREATE INDEX idx_report_signatures_generated_by ON public.report_signatures USING btree (generated_by)` |
| idx_report_signatures_report_id | btree | {report_id} | não | sim |  | `CREATE INDEX idx_report_signatures_report_id ON public.report_signatures USING btree (report_id)` |
| idx_report_signatures_signature | btree | {signature} | não | sim |  | `CREATE INDEX idx_report_signatures_signature ON public.report_signatures USING btree (signature)` |
| report_signatures_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX report_signatures_pkey ON public.report_signatures USING btree (id)` |
| report_signatures_report_id_key | btree | {report_id} | sim | sim |  | `CREATE UNIQUE INDEX report_signatures_report_id_key ON public.report_signatures USING btree (report_id)` |


## Policies (RLS)

### `Users insert their own signatures`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `(generated_by = auth.uid())` |

### `report_signatures_select_company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (company_id = get_user_company_id(auth.uid())))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
