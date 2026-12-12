# public.user_known_devices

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
| 2 | `user_id` | `uuid` | não |  |  |  |
| 3 | `device_fingerprint` | `text` | não |  |  |  |
| 4 | `ip_address` | `text` | sim |  |  |  |
| 5 | `user_agent` | `text` | sim |  |  |  |
| 6 | `browser_name` | `text` | sim |  |  |  |
| 7 | `os_name` | `text` | sim |  |  |  |
| 8 | `device_type` | `text` | sim |  |  |  |
| 9 | `location` | `text` | sim |  |  |  |
| 10 | `first_seen_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `last_seen_at` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `is_trusted` | `boolean` | sim | `false` |  |  |
| 13 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| user_known_devices_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| user_known_devices_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_user_known_devices_user_fingerprint | btree | {user_id,device_fingerprint} | não | sim |  | `CREATE INDEX idx_user_known_devices_user_fingerprint ON public.user_known_devices USING btree (user_id, device_fingerprint)` |
| user_known_devices_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX user_known_devices_pkey ON public.user_known_devices USING btree (id)` |


## Policies (RLS)

### `Users can delete their own devices`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(auth.uid() = user_id)` |
| WITH CHECK |  |

### `Users can insert their own devices`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `(auth.uid() = user_id)` |

### `Users can update their own devices`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(auth.uid() = user_id)` |
| WITH CHECK |  |

### `Users can view their own devices`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `(auth.uid() = user_id)` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
