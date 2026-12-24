# public.geofence_events

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 4 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_id` | `uuid` | não |  |  |  |
| 3 | `device_id` | `text` | não |  |  |  |
| 4 | `geofence_id` | `uuid` | não |  |  |  |
| 5 | `event_type` | `text` | não |  |  |  |
| 6 | `location` | `jsonb` | sim |  |  |  |
| 7 | `occurred_at` | `timestamp with time zone` | não |  |  |  |
| 8 | `created_at` | `timestamp with time zone` | sim | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| geofence_events_event_type_check | CHECK | `CHECK (event_type = ANY (ARRAY['enter'::text, 'exit'::text, 'stay'::text]))` |  |  | sim |
| geofence_events_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| geofence_events_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX geofence_events_pkey ON public.geofence_events USING btree (id)` |
| idx_geofence_events_geofence_occurred | btree | {geofence_id,occurred_at} | não | sim |  | `CREATE INDEX idx_geofence_events_geofence_occurred ON public.geofence_events USING btree (geofence_id, occurred_at DESC)` |
| idx_geofence_events_occurred_at | btree | {occurred_at} | não | sim |  | `CREATE INDEX idx_geofence_events_occurred_at ON public.geofence_events USING btree (occurred_at DESC)` |


## Policies (RLS)

### `Admins can view geofence_events`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Escopo de empresa`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(EXISTS ( SELECT 1    FROM geofences g   WHERE ((g.id = geofence_events.geofence_id) AND ((g.company_id IS NULL) OR COALESCE(has_role(auth.uid(), 'admin'::app_role), false) OR COALESCE(user_in_company(auth.uid(), g.company_id), false)))))` |
| WITH CHECK |  |

### `Service role full access on geofence_events`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {service_role} |
| USING | `true` |
| WITH CHECK | `true` |

### `Service role inserts geofence_events`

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
