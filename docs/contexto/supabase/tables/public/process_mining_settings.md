# public.process_mining_settings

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
| 2 | `custo_hora` | `numeric(10,2)` | não | `80.00` |  |  |
| 3 | `sla_horas` | `integer` | não | `48` |  |  |
| 4 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| process_mining_settings_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| process_mining_settings_custo_hora_check | CHECK | `CHECK (custo_hora >= 0::numeric AND custo_hora <= 100000::numeric)` |  |  | sim |
| process_mining_settings_pkey | PRIMARY KEY | `PRIMARY KEY (company_id)` |  |  | sim |
| process_mining_settings_sla_horas_check | CHECK | `CHECK (sla_horas >= 1 AND sla_horas <= 8760)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| process_mining_settings_pkey | btree | {company_id} | sim | sim |  | `CREATE UNIQUE INDEX process_mining_settings_pkey ON public.process_mining_settings USING btree (company_id)` |


## Policies (RLS)

### `process_mining_settings_admin`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK | `(user_in_company(auth.uid(), company_id) AND has_role(auth.uid(), 'admin'::app_role))` |

### `process_mining_settings_select`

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
