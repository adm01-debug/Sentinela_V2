# public.forensic_case_activity

> Trilha append-only do caso forense: quem abriu, atribuiu, mudou prazo, fechou.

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
| 2 | `company_id` | `uuid` | não |  |  |  |
| 3 | `case_id` | `uuid` | não |  |  |  |
| 4 | `user_id` | `uuid` | sim |  |  |  |
| 5 | `action` | `text` | não |  |  |  |
| 6 | `detail` | `jsonb` | sim |  |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| forensic_case_activity_case_id_fkey | FOREIGN KEY | `FOREIGN KEY (case_id) REFERENCES forensic_cases(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| forensic_case_activity_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| forensic_case_activity_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| forensic_case_activity_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| forensic_case_activity_caso_idx | btree | {case_id,created_at} | não | sim |  | `CREATE INDEX forensic_case_activity_caso_idx ON public.forensic_case_activity USING btree (case_id, created_at DESC)` |
| forensic_case_activity_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX forensic_case_activity_pkey ON public.forensic_case_activity USING btree (id)` |


## Policies (RLS)

### `forensic_case_activity_insert`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `false` |

### `forensic_case_activity_select`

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
| authenticated | INSERT, SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
