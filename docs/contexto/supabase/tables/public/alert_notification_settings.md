# public.alert_notification_settings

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
| 2 | `setting_type` | `text` | não | `'violation_alerts'::text` |  |  |
| 3 | `recipient_emails` | `text[]` | não | `'{}'::text[]` |  |  |
| 4 | `notify_critical` | `boolean` | não | `true` |  |  |
| 5 | `notify_high` | `boolean` | não | `true` |  |  |
| 6 | `notify_medium` | `boolean` | não | `false` |  |  |
| 7 | `notify_low` | `boolean` | não | `false` |  |  |
| 8 | `enabled` | `boolean` | não | `true` |  |  |
| 9 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 10 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 11 | `created_by` | `uuid` | sim |  |  |  |
| 12 | `company_id` | `uuid` | sim |  |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| alert_notification_settings_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE NOT VALID` | CASCADE | NO ACTION | não |
| alert_notification_settings_created_by_fkey | FOREIGN KEY | `FOREIGN KEY (created_by) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| alert_notification_settings_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| alert_notification_settings_empresa_tipo_uniq | btree | {company_id,setting_type} | sim | sim |  | `CREATE UNIQUE INDEX alert_notification_settings_empresa_tipo_uniq ON public.alert_notification_settings USING btree (company_id, setting_type) NULLS NOT DISTINCT` |
| alert_notification_settings_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX alert_notification_settings_pkey ON public.alert_notification_settings USING btree (id)` |
| idx_alert_notification_settings_empresa | btree | {company_id} | não | sim |  | `CREATE INDEX idx_alert_notification_settings_empresa ON public.alert_notification_settings USING btree (company_id)` |


## Policies (RLS)

### `alert_notification_settings_select_empresa`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND ((company_id IS NULL) OR user_in_company(auth.uid(), company_id)))` |
| WITH CHECK |  |

### `alert_notification_settings_write_empresa`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) AND (user_in_company(auth.uid(), company_id) OR ((company_id IS NULL) AND (get_user_company_id(auth.uid()) IS NULL))))` |
| WITH CHECK | `(has_role(auth.uid(), 'admin'::app_role) AND (user_in_company(auth.uid(), company_id) OR ((company_id IS NULL) AND (get_user_company_id(auth.uid()) IS NULL))))` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| preenche_company_id | BEFORE | INSERT | ROW | enabled | public.preenche_company_id_do_chamador |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
