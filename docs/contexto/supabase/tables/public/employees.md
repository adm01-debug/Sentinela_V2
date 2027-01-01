# public.employees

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
| 2 | `name` | `text` | não |  |  |  |
| 3 | `email` | `text` | sim |  |  |  |
| 4 | `department` | `text` | sim |  |  |  |
| 5 | `position` | `text` | sim |  |  |  |
| 6 | `team_id` | `uuid` | sim |  |  |  |
| 7 | `status` | `text` | não | `'active'::text` |  |  |
| 8 | `hire_date` | `date` | sim |  |  |  |
| 9 | `phone` | `text` | sim |  |  |  |
| 10 | `avatar_url` | `text` | sim |  |  |  |
| 11 | `notes` | `text` | sim |  |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |
| 14 | `created_by` | `uuid` | sim |  |  |  |
| 15 | `company_id` | `uuid` | sim |  |  |  |
| 16 | `origem_id` | `uuid` | sim |  |  | E236: id do colaborador no Departamento Pessoal (vw_colaboradores_completo). NULL para funcionario cadastrado a mao no Sentinela. |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| employees_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| employees_created_by_fkey | FOREIGN KEY | `FOREIGN KEY (created_by) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| employees_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| employees_team_id_fkey | FOREIGN KEY | `FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.attendance_records | attendance_records_employee_id_fkey | {employee_id} | CASCADE |
| public.attrition_risk_snapshots | attrition_risk_snapshots_employee_id_fkey | {employee_id} | CASCADE |
| public.behavioral_baselines | behavioral_baselines_employee_id_fkey | {employee_id} | CASCADE |
| public.devices | devices_employee_id_fkey | {employee_id} | SET NULL |
| public.dsar_requests | dsar_requests_employee_id_fkey | {employee_id} | SET NULL |
| public.edge_function_logs | edge_function_logs_employee_id_fkey | {employee_id} | NO ACTION |
| public.employee_badges | employee_badges_employee_id_fkey | {employee_id} | CASCADE |
| public.employee_devices | employee_devices_employee_id_fkey | {employee_id} | CASCADE |
| public.employee_geofences | employee_geofences_employee_id_fkey | {employee_id} | CASCADE |
| public.employee_points | employee_points_employee_id_fkey | {employee_id} | CASCADE |
| public.employee_schedules | employee_schedules_employee_id_fkey | {employee_id} | CASCADE |
| public.employee_status | employee_status_employee_id_fkey | {employee_id} | CASCADE |
| public.file_transfers | file_transfers_employee_id_fkey | {employee_id} | CASCADE |
| public.overtime_requests | overtime_requests_employee_id_fkey | {employee_id} | CASCADE |
| public.points_history | points_history_employee_id_fkey | {employee_id} | CASCADE |
| public.recording_sessions | recording_sessions_employee_id_fkey | {employee_id} | CASCADE |
| public.sync_logs | sync_logs_employee_id_fkey | {employee_id} | CASCADE |
| public.tasks | tasks_assigned_to_fkey | {assigned_to} | NO ACTION |
| public.time_entries | time_entries_employee_id_fkey | {employee_id} | CASCADE |
| public.timesheets | timesheets_employee_id_fkey | {employee_id} | CASCADE |
| public.user_risk_scores | user_risk_scores_employee_id_fkey | {employee_id} | CASCADE |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| employees_origem_id_uk | btree | {origem_id} | sim | sim |  | `CREATE UNIQUE INDEX employees_origem_id_uk ON public.employees USING btree (origem_id)` |
| employees_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX employees_pkey ON public.employees USING btree (id)` |
| idx_employees_company_id | btree | {company_id} | não | sim |  | `CREATE INDEX idx_employees_company_id ON public.employees USING btree (company_id)` |
| idx_employees_name | btree | {name} | não | sim |  | `CREATE INDEX idx_employees_name ON public.employees USING btree (name)` |
| idx_employees_status | btree | {status} | não | sim |  | `CREATE INDEX idx_employees_status ON public.employees USING btree (status)` |
| idx_employees_team_id | btree | {team_id} | não | sim |  | `CREATE INDEX idx_employees_team_id ON public.employees USING btree (team_id)` |


## Policies (RLS)

### `Admins can delete employees`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert employees`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can update employees`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can view employees`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Users can view own company employees`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `((company_id IS NULL) OR (company_id = get_user_company_id(auth.uid())) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| audit_employees | AFTER | INSERT OR DELETE OR UPDATE | ROW | enabled | public.audit_trigger_func |
| update_employees_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |
| version_employees | BEFORE | UPDATE | ROW | enabled | public.create_entity_version |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
