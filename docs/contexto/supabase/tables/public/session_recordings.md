# public.session_recordings

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 3 |
| realtime (publication) | sim |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `employee_name` | `text` | não |  |  |  |
| 3 | `device` | `text` | sim |  |  |  |
| 4 | `session_date` | `date` | não | `CURRENT_DATE` |  |  |
| 5 | `screenshot_url` | `text` | não |  |  |  |
| 6 | `app_name` | `text` | sim |  |  |  |
| 7 | `window_title` | `text` | sim |  |  |  |
| 8 | `events` | `jsonb` | sim | `'[]'::jsonb` |  |  |
| 9 | `recorded_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| session_recordings_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_session_recordings_employee_date | btree | {employee_name,session_date} | não | sim |  | `CREATE INDEX idx_session_recordings_employee_date ON public.session_recordings USING btree (employee_name, session_date)` |
| idx_session_recordings_recorded_at | btree | {recorded_at} | não | sim |  | `CREATE INDEX idx_session_recordings_recorded_at ON public.session_recordings USING btree (recorded_at DESC)` |
| session_recordings_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX session_recordings_pkey ON public.session_recordings USING btree (id)` |


## Policies (RLS)

### `Admins can delete session recordings`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert session recordings`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can view session recordings`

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
