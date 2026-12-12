# public.evidence_exports

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 1 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `company_id` | `uuid` | sim |  |  |  |
| 3 | `title` | `text` | não |  |  |  |
| 4 | `reason` | `text` | não |  |  |  |
| 5 | `scope_from_seq` | `bigint` | não |  |  |  |
| 6 | `scope_to_seq` | `bigint` | não |  |  |  |
| 7 | `filter_module` | `text` | sim |  |  |  |
| 8 | `filter_action` | `text` | sim |  |  |  |
| 9 | `filter_entity_id` | `text` | sim |  |  |  |
| 10 | `item_count` | `integer` | não | `0` |  |  |
| 11 | `first_record_hash` | `text` | sim |  |  |  |
| 12 | `last_record_hash` | `text` | sim |  |  |  |
| 13 | `manifest` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 14 | `manifest_hash` | `text` | sim |  |  |  |
| 15 | `status` | `text` | não | `'pendente'::text` |  |  |
| 16 | `created_by` | `uuid` | sim |  |  |  |
| 17 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 18 | `last_verified_at` | `timestamp with time zone` | sim |  |  |  |
| 19 | `last_verification` | `jsonb` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| evidence_exports_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| evidence_exports_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| evidence_exports_scope_ok | CHECK | `CHECK (scope_to_seq >= scope_from_seq)` |  |  | sim |
| evidence_exports_status_check | CHECK | `CHECK (status = ANY (ARRAY['pendente'::text, 'selado'::text, 'verificado'::text, 'adulterado'::text]))` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.evidence_export_items | evidence_export_items_export_id_fkey | {export_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| evidence_exports_company_time_idx | btree | {company_id,created_at} | não | sim |  | `CREATE INDEX evidence_exports_company_time_idx ON public.evidence_exports USING btree (company_id, created_at DESC)` |
| evidence_exports_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX evidence_exports_pkey ON public.evidence_exports USING btree (id)` |


## Policies (RLS)

### `evidence_exports_admin_read`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
