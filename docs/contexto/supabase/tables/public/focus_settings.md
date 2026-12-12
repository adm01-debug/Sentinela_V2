# public.focus_settings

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
| 1 | `company_id` | `uuid` | não |  |  |  |
| 2 | `focus_min_block_seconds` | `integer` | não | `900` |  |  |
| 3 | `focus_min_break_seconds` | `integer` | não | `300` |  |  |
| 4 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 5 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| focus_settings_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| focus_settings_focus_min_block_seconds_check | CHECK | `CHECK (focus_min_block_seconds >= 60 AND focus_min_block_seconds <= 14400)` |  |  | sim |
| focus_settings_focus_min_break_seconds_check | CHECK | `CHECK (focus_min_break_seconds >= 0 AND focus_min_break_seconds <= 3600)` |  |  | sim |
| focus_settings_pkey | PRIMARY KEY | `PRIMARY KEY (company_id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| focus_settings_pkey | btree | {company_id} | sim | sim |  | `CREATE UNIQUE INDEX focus_settings_pkey ON public.focus_settings USING btree (company_id)` |


## Policies (RLS)

### `focus_settings_admin_write`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |

### `focus_settings_read`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `user_in_company(auth.uid(), company_id)` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
