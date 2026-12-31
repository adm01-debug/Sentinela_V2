# public.rate_limit_alerts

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
| 2 | `ip` | `text` | não |  |  |  |
| 3 | `endpoint` | `text` | sim |  |  |  |
| 4 | `request_count` | `integer` | não | `0` |  |  |
| 5 | `threshold` | `integer` | não | `0` |  |  |
| 6 | `window_seconds` | `integer` | não | `60` |  |  |
| 7 | `alerted_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| rate_limit_alerts_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| rate_limit_alerts_ip_idx | btree | {ip,alerted_at} | não | sim |  | `CREATE INDEX rate_limit_alerts_ip_idx ON public.rate_limit_alerts USING btree (ip, alerted_at DESC)` |
| rate_limit_alerts_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX rate_limit_alerts_pkey ON public.rate_limit_alerts USING btree (id)` |


## Policies (RLS)

### `rate_limit_alerts_admin_read`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(EXISTS ( SELECT 1    FROM user_roles   WHERE ((user_roles.user_id = auth.uid()) AND (user_roles.role = ANY (ARRAY['admin'::app_role, 'Admin'::app_role])))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
