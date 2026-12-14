# public.company_rate_limit_overrides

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
| 2 | `endpoint` | `text` | não |  |  |  |
| 3 | `max_requests` | `integer` | não |  |  |  |
| 4 | `window_seconds` | `integer` | sim |  |  |  |
| 5 | `note` | `text` | sim |  |  |  |
| 6 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 7 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| company_rate_limit_overrides_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| company_rate_limit_overrides_max_requests_check | CHECK | `CHECK (max_requests > 0)` |  |  | sim |
| company_rate_limit_overrides_pkey | PRIMARY KEY | `PRIMARY KEY (company_id, endpoint)` |  |  | sim |
| company_rate_limit_overrides_window_seconds_check | CHECK | `CHECK (window_seconds IS NULL OR window_seconds > 0)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| company_rate_limit_overrides_pkey | btree | {company_id,endpoint} | sim | sim |  | `CREATE UNIQUE INDEX company_rate_limit_overrides_pkey ON public.company_rate_limit_overrides USING btree (company_id, endpoint)` |


## Policies (RLS)

### `company_rate_limit_overrides_admin`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `company_rate_limit_overrides_membro_leitura`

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
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
