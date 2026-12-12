# public.slack_delivery_events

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
| 2 | `integration_id` | `uuid` | sim |  |  |  |
| 3 | `company_id` | `uuid` | sim |  |  |  |
| 4 | `event_type` | `text` | não |  |  |  |
| 5 | `severity` | `text` | sim |  |  |  |
| 6 | `success` | `boolean` | não |  |  |  |
| 7 | `status_code` | `integer` | sim |  |  |  |
| 8 | `attempts` | `integer` | não | `1` |  |  |
| 9 | `duration_ms` | `integer` | sim |  |  |  |
| 10 | `error_message` | `text` | sim |  |  |  |
| 11 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| slack_delivery_events_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| slack_delivery_events_integration_id_fkey | FOREIGN KEY | `FOREIGN KEY (integration_id) REFERENCES slack_integrations(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| slack_delivery_events_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_slack_delivery_events_created | btree | {created_at} | não | sim |  | `CREATE INDEX idx_slack_delivery_events_created ON public.slack_delivery_events USING btree (created_at DESC)` |
| idx_slack_delivery_events_integration_created | btree | {integration_id,created_at} | não | sim |  | `CREATE INDEX idx_slack_delivery_events_integration_created ON public.slack_delivery_events USING btree (integration_id, created_at DESC)` |
| slack_delivery_events_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX slack_delivery_events_pkey ON public.slack_delivery_events USING btree (id)` |


## Policies (RLS)

### `Admins view slack delivery events`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR ((company_id IS NOT NULL) AND user_in_company(auth.uid(), company_id)))` |
| WITH CHECK |  |

### `Service role inserts slack delivery events`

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
