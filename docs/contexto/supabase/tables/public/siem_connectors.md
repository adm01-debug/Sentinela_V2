# public.siem_connectors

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
| 3 | `name` | `text` | não |  |  |  |
| 4 | `description` | `text` | sim |  |  |  |
| 5 | `connector_type` | `siem_connector_type` | não |  |  |  |
| 6 | `endpoint` | `text` | não |  |  |  |
| 7 | `encrypted_credentials` | `text` | sim |  |  |  |
| 8 | `config` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 9 | `event_filters` | `siem_event_type[]` | não | `ARRAY['security_violation'::siem_event_type, 'dlp_incident'::siem_event_type, 'ueba_anomaly'::siem_event_type]` |  |  |
| 10 | `min_severity` | `text` | não | `'low'::text` |  |  |
| 11 | `is_active` | `boolean` | não | `true` |  |  |
| 12 | `paused_until` | `timestamp with time zone` | sim |  |  |  |
| 13 | `consecutive_failures` | `integer` | não | `0` |  |  |
| 14 | `last_success_at` | `timestamp with time zone` | sim |  |  |  |
| 15 | `last_error` | `text` | sim |  |  |  |
| 16 | `last_error_at` | `timestamp with time zone` | sim |  |  |  |
| 17 | `timeout_ms` | `integer` | não | `5000` |  |  |
| 18 | `created_by` | `uuid` | sim |  |  |  |
| 19 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 20 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| siem_connectors_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| siem_connectors_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.siem_delivery_log | siem_delivery_log_connector_id_fkey | {connector_id} | CASCADE |
| public.siem_event_outbox | siem_event_outbox_connector_id_fkey | {connector_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_siem_connectors_active | btree | {is_active,connector_type} | não | sim |  | `CREATE INDEX idx_siem_connectors_active ON public.siem_connectors USING btree (is_active, connector_type)` |
| idx_siem_connectors_company | btree | {company_id} | não | sim | `(is_active = true)` | `CREATE INDEX idx_siem_connectors_company ON public.siem_connectors USING btree (company_id) WHERE (is_active = true)` |
| siem_connectors_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX siem_connectors_pkey ON public.siem_connectors USING btree (id)` |


## Policies (RLS)

### `Admins manage SIEM connectors in their company`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_siem_connectors_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
