# public.dr_objectives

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
| 3 | `description` | `text` | sim |  |  |  |
| 4 | `rto_minutes` | `integer` | não |  |  |  |
| 5 | `rpo_minutes` | `integer` | não |  |  |  |
| 6 | `drill_frequency_days` | `integer` | não | `90` |  |  |
| 7 | `is_active` | `boolean` | não | `true` |  |  |
| 8 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 9 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| dr_objectives_drill_frequency_days_check | CHECK | `CHECK (drill_frequency_days > 0)` |  |  | sim |
| dr_objectives_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| dr_objectives_rpo_minutes_check | CHECK | `CHECK (rpo_minutes >= 0)` |  |  | sim |
| dr_objectives_rto_minutes_check | CHECK | `CHECK (rto_minutes > 0)` |  |  | sim |
| dr_objectives_service_key | UNIQUE | `UNIQUE (service)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.dr_drills | dr_drills_service_fkey | {service} | RESTRICT |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| dr_objectives_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX dr_objectives_pkey ON public.dr_objectives USING btree (id)` |
| dr_objectives_service_key | btree | {service} | sim | sim |  | `CREATE UNIQUE INDEX dr_objectives_service_key ON public.dr_objectives USING btree (service)` |


## Policies (RLS)

### `dr_objectives_admin_write`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `dr_objectives_read`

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
