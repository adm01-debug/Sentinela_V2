# public.evidence_export_items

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
| 1 | `export_id` | `uuid` | não |  |  |  |
| 2 | `chain_seq` | `bigint` | não |  |  |  |
| 3 | `record_hash` | `text` | não |  |  |  |
| 4 | `prev_hash` | `text` | não |  |  |  |
| 5 | `audit_log_id` | `uuid` | não |  |  |  |
| 6 | `created_at` | `timestamp with time zone` | não |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| evidence_export_items_export_id_fkey | FOREIGN KEY | `FOREIGN KEY (export_id) REFERENCES evidence_exports(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| evidence_export_items_pkey | PRIMARY KEY | `PRIMARY KEY (export_id, chain_seq)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| evidence_export_items_pkey | btree | {export_id,chain_seq} | sim | sim |  | `CREATE UNIQUE INDEX evidence_export_items_pkey ON public.evidence_export_items USING btree (export_id, chain_seq)` |


## Policies (RLS)

### `evidence_export_items_admin_read`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(EXISTS ( SELECT 1    FROM evidence_exports e   WHERE ((e.id = evidence_export_items.export_id) AND has_role(auth.uid(), 'admin'::app_role) AND ((e.company_id IS NULL) OR user_in_company(auth.uid(), e.company_id)))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | DELETE, INSERT, SELECT, UPDATE |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
