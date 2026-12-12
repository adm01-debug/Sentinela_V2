# public.data_retention_policies

> Retencao por tipo de dado. Aplicada por: upload-recording-chunk (recordings), expire-recordings (file_transfers) e data-retention-enforcer (screenshots, keystrokes, activity_logs, violations). Sem politica ativa nada e descartado.

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 5 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `company_id` | `uuid` | sim |  |  |  |
| 3 | `data_type` | `text` | não |  |  |  |
| 4 | `retention_days` | `integer` | não | `30` |  |  |
| 5 | `is_active` | `boolean` | não | `true` |  |  |
| 6 | `updated_by` | `uuid` | sim |  |  |  |
| 7 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 8 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| data_retention_policies_company_id_data_type_key | UNIQUE | `UNIQUE (company_id, data_type)` |  |  | sim |
| data_retention_policies_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| data_retention_policies_data_type_check | CHECK | `CHECK (data_type = ANY (ARRAY['recordings'::text, 'screenshots'::text, 'keystrokes'::text, 'activity_logs'::text, 'violations'::text, 'file_transfers'::text]))` |  |  | sim |
| data_retention_policies_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| data_retention_policies_retention_days_check | CHECK | `CHECK (retention_days >= 1 AND retention_days <= 3650)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| data_retention_policies_company_id_data_type_key | btree | {company_id,data_type} | sim | sim |  | `CREATE UNIQUE INDEX data_retention_policies_company_id_data_type_key ON public.data_retention_policies USING btree (company_id, data_type)` |
| data_retention_policies_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX data_retention_policies_pkey ON public.data_retention_policies USING btree (id)` |
| idx_retention_company | btree | {company_id} | não | sim |  | `CREATE INDEX idx_retention_company ON public.data_retention_policies USING btree (company_id)` |


## Policies (RLS)

### `data_retention_policies_delete_company_admin`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((company_id IS NOT NULL) AND is_company_admin(company_id))` |
| WITH CHECK |  |

### `data_retention_policies_insert_company_admin`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `((company_id IS NOT NULL) AND is_company_admin(company_id))` |

### `data_retention_policies_select_tenant`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((company_id IS NULL) OR user_in_company(auth.uid(), company_id))` |
| WITH CHECK |  |

### `data_retention_policies_update_company_admin`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((company_id IS NOT NULL) AND is_company_admin(company_id))` |
| WITH CHECK | `((company_id IS NOT NULL) AND is_company_admin(company_id))` |

### `retention_select_company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((company_id IS NULL) OR user_in_company(auth.uid(), company_id))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_retention_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
