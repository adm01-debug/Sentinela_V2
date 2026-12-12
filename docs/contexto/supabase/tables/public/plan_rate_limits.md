# public.plan_rate_limits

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
| 1 | `plan` | `text` | não |  |  |  |
| 2 | `endpoint` | `text` | não |  |  |  |
| 3 | `max_requests` | `integer` | não |  |  |  |
| 4 | `window_seconds` | `integer` | não | `60` |  |  |
| 5 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 6 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| plan_rate_limits_max_requests_check | CHECK | `CHECK (max_requests > 0)` |  |  | sim |
| plan_rate_limits_pkey | PRIMARY KEY | `PRIMARY KEY (plan, endpoint)` |  |  | sim |
| plan_rate_limits_plan_check | CHECK | `CHECK (plan = ANY (ARRAY['free'::text, 'starter'::text, 'professional'::text, 'enterprise'::text]))` |  |  | sim |
| plan_rate_limits_window_seconds_check | CHECK | `CHECK (window_seconds > 0)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| plan_rate_limits_pkey | btree | {plan,endpoint} | sim | sim |  | `CREATE UNIQUE INDEX plan_rate_limits_pkey ON public.plan_rate_limits USING btree (plan, endpoint)` |


## Policies (RLS)

### `plan_rate_limits_admin_write`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `plan_rate_limits_select_authenticated`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `true` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
