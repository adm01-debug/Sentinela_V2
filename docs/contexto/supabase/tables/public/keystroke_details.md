# public.keystroke_details

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 2 |
| realtime (publication) | sim |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `device` | `text` | sim |  |  |  |
| 4 | `app_name` | `text` | sim |  |  |  |
| 5 | `window_title` | `text` | sim |  |  |  |
| 6 | `key_pressed` | `text` | não |  |  |  |
| 7 | `key_code` | `integer` | sim |  |  |  |
| 8 | `modifiers` | `text[]` | sim |  |  |  |
| 9 | `is_sensitive` | `boolean` | sim | `false` |  |  |
| 10 | `recorded_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| keystroke_details_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_keystroke_details_employee | btree | {employee_name} | não | sim |  | `CREATE INDEX idx_keystroke_details_employee ON public.keystroke_details USING btree (employee_name)` |
| idx_keystroke_details_recorded | btree | {recorded_at} | não | sim |  | `CREATE INDEX idx_keystroke_details_recorded ON public.keystroke_details USING btree (recorded_at)` |
| keystroke_details_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX keystroke_details_pkey ON public.keystroke_details USING btree (id)` |


## Policies (RLS)

### `Admins can insert keystroke details`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view keystroke details`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
