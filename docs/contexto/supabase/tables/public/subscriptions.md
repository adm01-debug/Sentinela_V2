# public.subscriptions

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
| 2 | `user_id` | `uuid` | não |  |  |  |
| 3 | `company_id` | `uuid` | sim |  |  |  |
| 4 | `plan` | `text` | não | `'free'::text` |  |  |
| 5 | `status` | `text` | não | `'active'::text` |  |  |
| 6 | `current_period_start` | `timestamp with time zone` | não | `now()` |  |  |
| 7 | `current_period_end` | `timestamp with time zone` | não | `(now() + '30 days'::interval)` |  |  |
| 8 | `cancel_at_period_end` | `boolean` | não | `false` |  |  |
| 9 | `features` | `text[]` | não | `'{}'::text[]` |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| subscriptions_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| subscriptions_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| subscriptions_plan_check | CHECK | `CHECK (plan = ANY (ARRAY['free'::text, 'starter'::text, 'professional'::text, 'enterprise'::text]))` |  |  | sim |
| subscriptions_status_check | CHECK | `CHECK (status = ANY (ARRAY['active'::text, 'inactive'::text, 'cancelled'::text, 'past_due'::text, 'trialing'::text]))` |  |  | sim |
| subscriptions_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| subscriptions_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX subscriptions_pkey ON public.subscriptions USING btree (id)` |
| subscriptions_user_id_key | btree | {user_id} | sim | sim |  | `CREATE UNIQUE INDEX subscriptions_user_id_key ON public.subscriptions USING btree (user_id)` |
| subscriptions_user_uniq | btree | {user_id} | sim | sim |  | `CREATE UNIQUE INDEX subscriptions_user_uniq ON public.subscriptions USING btree (user_id)` |


## Policies (RLS)

### `Admins can manage subscriptions`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Users can view own subscription`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_id = auth.uid())` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
