# public.dr_drills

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
| 2 | `service` | `text` | não |  |  |  |
| 3 | `kind` | `text` | não | `'drill'::text` |  |  |
| 4 | `started_at` | `timestamp with time zone` | não |  |  |  |
| 5 | `recovered_at` | `timestamp with time zone` | sim |  |  |  |
| 6 | `last_write_before_failure` | `timestamp with time zone` | sim |  |  |  |
| 7 | `last_write_restored` | `timestamp with time zone` | sim |  |  |  |
| 8 | `restore_began_at` | `timestamp with time zone` | sim |  |  |  |
| 9 | `restore_finished_at` | `timestamp with time zone` | sim |  |  |  |
| 10 | `rto_minutes` | `numeric` | sim |  |  |  |
| 11 | `rpo_minutes` | `numeric` | sim |  |  |  |
| 12 | `within_rto` | `boolean` | sim |  |  |  |
| 13 | `within_rpo` | `boolean` | sim |  |  |  |
| 14 | `passed` | `boolean` | sim |  |  |  |
| 15 | `notes` | `text` | sim |  |  |  |
| 16 | `runbook_url` | `text` | sim |  |  |  |
| 17 | `conducted_by` | `uuid` | sim |  |  |  |
| 18 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| dr_drills_kind_check | CHECK | `CHECK (kind = ANY (ARRAY['drill'::text, 'incident'::text, 'restore'::text]))` |  |  | sim |
| dr_drills_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| dr_drills_service_fkey | FOREIGN KEY | `FOREIGN KEY (service) REFERENCES dr_objectives(service) ON DELETE RESTRICT` | RESTRICT | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| dr_drills_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX dr_drills_pkey ON public.dr_drills USING btree (id)` |
| dr_drills_service_time_idx | btree | {service,started_at} | não | sim |  | `CREATE INDEX dr_drills_service_time_idx ON public.dr_drills USING btree (service, started_at DESC)` |


## Policies (RLS)

### `dr_drills_admin_write`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `dr_drills_read`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `true` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_dr_fill_metrics | BEFORE | INSERT OR UPDATE | ROW | enabled | public.dr_fill_metrics |


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
