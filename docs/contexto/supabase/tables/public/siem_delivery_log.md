# public.siem_delivery_log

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
| 4 | `outbox_id` | `uuid` | sim |  |  |  |
| 5 | `event_type` | `siem_event_type` | sim |  |  |  |
| 6 | `status` | `text` | não |  |  |  |
| 7 | `http_code` | `integer` | sim |  |  |  |
| 8 | `latency_ms` | `integer` | sim |  |  |  |
| 9 | `error` | `text` | sim |  |  |  |
| 10 | `response_excerpt` | `text` | sim |  |  |  |
| 11 | `delivered_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| siem_delivery_log_connector_id_fkey | FOREIGN KEY | `FOREIGN KEY (connector_id) REFERENCES siem_connectors(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| siem_delivery_log_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_siem_delivery_log_connector | btree | {connector_id,delivered_at} | não | sim |  | `CREATE INDEX idx_siem_delivery_log_connector ON public.siem_delivery_log USING btree (connector_id, delivered_at DESC)` |
| idx_siem_delivery_log_status | btree | {status,delivered_at} | não | sim |  | `CREATE INDEX idx_siem_delivery_log_status ON public.siem_delivery_log USING btree (status, delivered_at DESC)` |
| siem_delivery_log_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX siem_delivery_log_pkey ON public.siem_delivery_log USING btree (id)` |


## Policies (RLS)

### `Admins view delivery log in their company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| WITH CHECK |  |

### `Service role can insert siem_delivery_log`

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
