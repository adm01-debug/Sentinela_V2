# public.siem_event_outbox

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
| 2 | `connector_id` | `uuid` | não |  |  |  |
| 3 | `company_id` | `uuid` | sim |  |  |  |
| 4 | `event_type` | `siem_event_type` | não |  |  |  |
| 5 | `source_table` | `text` | sim |  |  |  |
| 6 | `source_id` | `uuid` | sim |  |  |  |
| 7 | `payload` | `jsonb` | não |  |  |  |
| 8 | `status` | `siem_outbox_status` | não | `'pending'::siem_outbox_status` |  |  |
| 9 | `attempts` | `integer` | não | `0` |  |  |
| 10 | `last_error` | `text` | sim |  |  |  |
| 11 | `next_retry_at` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `enqueued_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `sent_at` | `timestamp with time zone` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| siem_event_outbox_connector_id_fkey | FOREIGN KEY | `FOREIGN KEY (connector_id) REFERENCES siem_connectors(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| siem_event_outbox_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_siem_outbox_connector | btree | {connector_id,status} | não | sim |  | `CREATE INDEX idx_siem_outbox_connector ON public.siem_event_outbox USING btree (connector_id, status)` |
| idx_siem_outbox_enqueued | btree | {enqueued_at} | não | sim |  | `CREATE INDEX idx_siem_outbox_enqueued ON public.siem_event_outbox USING btree (enqueued_at DESC)` |
| idx_siem_outbox_pending | btree | {next_retry_at} | não | sim | `(status = 'pending'::siem_outbox_status)` | `CREATE INDEX idx_siem_outbox_pending ON public.siem_event_outbox USING btree (next_retry_at) WHERE (status = 'pending'::siem_outbox_status)` |
| siem_event_outbox_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX siem_event_outbox_pkey ON public.siem_event_outbox USING btree (id)` |


## Policies (RLS)

### `Admins view outbox in their company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| WITH CHECK |  |

### `Service role can insert siem_event_outbox`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {service_role} |
| USING |  |
| WITH CHECK | `true` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
