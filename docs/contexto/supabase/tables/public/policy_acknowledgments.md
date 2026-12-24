# public.policy_acknowledgments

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
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `device_name` | `text` | sim |  |  |  |
| 4 | `acknowledged_at` | `timestamp with time zone` | não | `now()` |  |  |
| 5 | `ip_address` | `text` | sim |  |  |  |
| 6 | `policy_version` | `text` | sim | `'1.0'::text` |  |  |
| 7 | `photo_url` | `text` | sim |  |  |  |
| 8 | `latitude` | `double precision` | sim |  |  |  |
| 9 | `longitude` | `double precision` | sim |  |  |  |
| 10 | `location_address` | `text` | sim |  |  |  |
| 11 | `user_id` | `uuid` | sim |  |  |  |
| 12 | `policy_id` | `uuid` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| policy_acknowledgments_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| policy_acknowledgments_policy_id_fkey | FOREIGN KEY | `FOREIGN KEY (policy_id) REFERENCES security_policies(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| policy_acknowledgments_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| policy_acknowledgments_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX policy_acknowledgments_pkey ON public.policy_acknowledgments USING btree (id)` |
| policy_acknowledgments_policy_id_idx | btree | {policy_id} | não | sim |  | `CREATE INDEX policy_acknowledgments_policy_id_idx ON public.policy_acknowledgments USING btree (policy_id)` |
| policy_acknowledgments_user_id_acknowledged_at_idx | btree | {user_id,acknowledged_at} | não | sim |  | `CREATE INDEX policy_acknowledgments_user_id_acknowledged_at_idx ON public.policy_acknowledgments USING btree (user_id, acknowledged_at DESC)` |


## Policies (RLS)

### `Admins can insert acknowledgments`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view acknowledgments`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Allow employee confirmations with own user_id`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {anon,authenticated} |
| USING |  |
| WITH CHECK | `((employee_name IS NOT NULL) AND (length(employee_name) > 0) AND ((user_id IS NULL) OR (user_id = auth.uid())))` |

### `policy_acknowledgments_select_escopo`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (user_id = auth.uid()) OR (user_id IN ( SELECT uc.user_id    FROM user_companies uc   WHERE (uc.company_id = get_user_company_id(auth.uid())))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | INSERT, SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
