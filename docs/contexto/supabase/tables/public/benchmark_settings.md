# public.benchmark_settings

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
| 2 | `janela_dias` | `integer` | não | `30` |  |  |
| 3 | `minimo_registros` | `integer` | não | `3` |  |  |
| 4 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| benchmark_settings_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| benchmark_settings_janela_dias_check | CHECK | `CHECK (janela_dias >= 7 AND janela_dias <= 365)` |  |  | sim |
| benchmark_settings_minimo_registros_check | CHECK | `CHECK (minimo_registros >= 1 AND minimo_registros <= 100)` |  |  | sim |
| benchmark_settings_pkey | PRIMARY KEY | `PRIMARY KEY (company_id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| benchmark_settings_pkey | btree | {company_id} | sim | sim |  | `CREATE UNIQUE INDEX benchmark_settings_pkey ON public.benchmark_settings USING btree (company_id)` |


## Policies (RLS)

### `benchmark_settings_admin`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |

### `benchmark_settings_select`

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
