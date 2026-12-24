# public.file_transfers

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 4 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `company_id` | `uuid` | sim |  |  |  |
| 3 | `employee_id` | `uuid` | sim |  |  |  |
| 4 | `device_id` | `uuid` | sim |  |  |  |
| 5 | `file_name` | `text` | não |  |  |  |
| 6 | `file_extension` | `text` | sim |  |  |  |
| 7 | `file_size_bytes` | `bigint` | não | `0` |  |  |
| 8 | `file_hash` | `text` | sim |  |  |  |
| 9 | `source_path` | `text` | sim |  |  |  |
| 10 | `destination_path` | `text` | sim |  |  |  |
| 11 | `channel` | `text` | não |  |  |  |
| 12 | `direction` | `text` | não | `'out'::text` |  |  |
| 13 | `application` | `text` | sim |  |  |  |
| 14 | `process_name` | `text` | sim |  |  |  |
| 15 | `destination_domain` | `text` | sim |  |  |  |
| 16 | `removable_device_label` | `text` | sim |  |  |  |
| 17 | `removable_device_serial` | `text` | sim |  |  |  |
| 18 | `verdict` | `text` | não | `'allowed'::text` |  |  |
| 19 | `sensitivity` | `text` | não | `'unclassified'::text` |  |  |
| 20 | `dlp_policy_id` | `uuid` | sim |  |  |  |
| 21 | `dlp_incident_id` | `uuid` | sim |  |  |  |
| 22 | `violation_id` | `uuid` | sim |  |  |  |
| 23 | `recording_session_id` | `uuid` | sim |  |  |  |
| 24 | `metadata` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 25 | `occurred_at` | `timestamp with time zone` | não | `now()` |  |  |
| 26 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 27 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| file_transfers_channel_check | CHECK | `CHECK (channel = ANY (ARRAY['usb'::text, 'browser_upload'::text, 'browser_download'::text, 'cloud_sync'::text, 'email_attach'::text, 'network_share'::text, 'print'::text]))` |  |  | sim |
| file_transfers_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| file_transfers_device_id_fkey | FOREIGN KEY | `FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| file_transfers_direction_check | CHECK | `CHECK (direction = ANY (ARRAY['in'::text, 'out'::text]))` |  |  | sim |
| file_transfers_dlp_incident_id_fkey | FOREIGN KEY | `FOREIGN KEY (dlp_incident_id) REFERENCES dlp_incidents(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| file_transfers_dlp_policy_id_fkey | FOREIGN KEY | `FOREIGN KEY (dlp_policy_id) REFERENCES dlp_policies(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| file_transfers_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| file_transfers_file_size_bytes_check | CHECK | `CHECK (file_size_bytes >= 0)` |  |  | sim |
| file_transfers_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| file_transfers_recording_session_id_fkey | FOREIGN KEY | `FOREIGN KEY (recording_session_id) REFERENCES recording_sessions(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| file_transfers_sensitivity_check | CHECK | `CHECK (sensitivity = ANY (ARRAY['unclassified'::text, 'public'::text, 'internal'::text, 'confidential'::text, 'restricted'::text]))` |  |  | sim |
| file_transfers_verdict_check | CHECK | `CHECK (verdict = ANY (ARRAY['allowed'::text, 'blocked'::text, 'flagged'::text]))` |  |  | sim |
| file_transfers_violation_id_fkey | FOREIGN KEY | `FOREIGN KEY (violation_id) REFERENCES security_violations(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| file_transfers_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX file_transfers_pkey ON public.file_transfers USING btree (id)` |
| idx_file_transfers_channel | btree | {channel,occurred_at} | não | sim |  | `CREATE INDEX idx_file_transfers_channel ON public.file_transfers USING btree (channel, occurred_at DESC)` |
| idx_file_transfers_company_time | btree | {company_id,occurred_at} | não | sim |  | `CREATE INDEX idx_file_transfers_company_time ON public.file_transfers USING btree (company_id, occurred_at DESC)` |
| idx_file_transfers_dedup | btree | {employee_id,file_hash,channel,occurred_at} | sim | sim | `((file_hash IS NOT NULL) AND (employee_id IS NOT NULL))` | `CREATE UNIQUE INDEX idx_file_transfers_dedup ON public.file_transfers USING btree (employee_id, file_hash, channel, occurred_at) WHERE ((file_hash IS NOT NULL) AND (employee_id IS NOT NULL))` |
| idx_file_transfers_employee_time | btree | {employee_id,occurred_at} | não | sim |  | `CREATE INDEX idx_file_transfers_employee_time ON public.file_transfers USING btree (employee_id, occurred_at DESC)` |
| idx_file_transfers_hash | btree | {file_hash} | não | sim | `(file_hash IS NOT NULL)` | `CREATE INDEX idx_file_transfers_hash ON public.file_transfers USING btree (file_hash) WHERE (file_hash IS NOT NULL)` |
| idx_file_transfers_verdict | btree | {verdict} | não | sim | `(verdict <> 'allowed'::text)` | `CREATE INDEX idx_file_transfers_verdict ON public.file_transfers USING btree (verdict) WHERE (verdict <> 'allowed'::text)` |


## Policies (RLS)

### `Admins can delete file transfers`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can update file transfers`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Company members can view file transfers`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR ((company_id IS NOT NULL) AND user_in_company(auth.uid(), company_id)))` |
| WITH CHECK |  |

### `Service role inserts file_transfers`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {service_role} |
| USING |  |
| WITH CHECK | `true` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| update_file_transfers_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
