# public.error_reports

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
| 2 | `message` | `text` | não |  |  |  |
| 3 | `stack` | `text` | sim |  |  |  |
| 4 | `component` | `text` | sim |  |  |  |
| 5 | `context` | `jsonb` | sim |  |  |  |
| 6 | `severity` | `text` | não | `'medium'::text` |  |  |
| 7 | `url` | `text` | sim |  |  |  |
| 8 | `user_agent` | `text` | sim |  |  |  |
| 9 | `occurred_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| error_reports_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| error_reports_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX error_reports_pkey ON public.error_reports USING btree (id)` |
| idx_error_reports_occurred_at | btree | {occurred_at} | não | sim |  | `CREATE INDEX idx_error_reports_occurred_at ON public.error_reports USING btree (occurred_at DESC)` |
| idx_error_reports_severity | btree | {severity} | não | sim |  | `CREATE INDEX idx_error_reports_severity ON public.error_reports USING btree (severity)` |


## Policies (RLS)

### `Admins can view error reports`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Authenticated users can insert error reports`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `(auth.uid() IS NOT NULL)` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
