# public.tasks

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
| 2 | `project_id` | `uuid` | não |  |  |  |
| 3 | `name` | `text` | não |  |  |  |
| 4 | `description` | `text` | sim |  |  |  |
| 5 | `status` | `text` | não | `'todo'::text` |  |  |
| 6 | `priority` | `text` | não | `'medium'::text` |  |  |
| 7 | `assigned_to` | `uuid` | sim |  |  |  |
| 8 | `estimated_hours` | `numeric` | sim |  |  |  |
| 9 | `due_date` | `date` | sim |  |  |  |
| 10 | `completed_at` | `timestamp with time zone` | sim |  |  |  |
| 11 | `created_by` | `uuid` | sim |  |  |  |
| 12 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 13 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| tasks_assigned_to_fkey | FOREIGN KEY | `FOREIGN KEY (assigned_to) REFERENCES employees(id)` | NO ACTION | NO ACTION | sim |
| tasks_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| tasks_project_id_fkey | FOREIGN KEY | `FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| public.time_entries | time_entries_task_id_fkey | {task_id} | NO ACTION |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_tasks_assigned | btree | {assigned_to} | não | sim |  | `CREATE INDEX idx_tasks_assigned ON public.tasks USING btree (assigned_to)` |
| idx_tasks_created_at | btree | {created_at} | não | sim |  | `CREATE INDEX idx_tasks_created_at ON public.tasks USING btree (created_at DESC)` |
| idx_tasks_project | btree | {project_id} | não | sim |  | `CREATE INDEX idx_tasks_project ON public.tasks USING btree (project_id)` |
| tasks_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX tasks_pkey ON public.tasks USING btree (id)` |


## Policies (RLS)

### `Admins can delete tasks`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert tasks`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can update tasks`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `View tasks in own company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (EXISTS ( SELECT 1    FROM projects p   WHERE ((p.id = tasks.project_id) AND (p.company_id = get_user_company_id(auth.uid()))))))` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
