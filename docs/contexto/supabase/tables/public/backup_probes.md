# public.backup_probes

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
| 2 | `source` | `text` | não |  |  |  |
| 3 | `backup_taken_at` | `timestamp with time zone` | não |  |  |  |
| 4 | `probe_ran_at` | `timestamp with time zone` | não | `now()` |  |  |
| 5 | `restored_ok` | `boolean` | não | `true` |  |  |
| 6 | `rows_checked` | `bigint` | sim |  |  |  |
| 7 | `details` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| backup_probes_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| backup_probes_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX backup_probes_pkey ON public.backup_probes USING btree (id)` |
| backup_probes_source_time_idx | btree | {source,backup_taken_at} | não | sim |  | `CREATE INDEX backup_probes_source_time_idx ON public.backup_probes USING btree (source, backup_taken_at DESC)` |


## Policies (RLS)

### `backup_probes_admin_insert`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `backup_probes_admin_read`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
