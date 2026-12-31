# public.employee_badges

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
| 2 | `employee_id` | `uuid` | não |  |  |  |
| 3 | `badge_id` | `uuid` | não |  |  |  |
| 4 | `earned_at` | `timestamp with time zone` | não | `now()` |  |  |
| 5 | `context` | `jsonb` | sim |  |  |  |
| 6 | `notified` | `boolean` | não | `false` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| employee_badges_badge_id_fkey | FOREIGN KEY | `FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| employee_badges_employee_id_badge_id_key | UNIQUE | `UNIQUE (employee_id, badge_id)` |  |  | sim |
| employee_badges_employee_id_fkey | FOREIGN KEY | `FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| employee_badges_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| employee_badges_employee_id_badge_id_key | btree | {employee_id,badge_id} | sim | sim |  | `CREATE UNIQUE INDEX employee_badges_employee_id_badge_id_key ON public.employee_badges USING btree (employee_id, badge_id)` |
| employee_badges_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX employee_badges_pkey ON public.employee_badges USING btree (id)` |
| idx_employee_badges_employee | btree | {employee_id} | não | sim |  | `CREATE INDEX idx_employee_badges_employee ON public.employee_badges USING btree (employee_id)` |


## Policies (RLS)

### `Admins can manage employee badges`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can view employee badges`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {public} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `employee_badges_select_company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (employee_id IN ( SELECT e.id    FROM employees e   WHERE (e.company_id = get_user_company_id(auth.uid())))))` |
| WITH CHECK |  |

### `employee_badges_write_admin`

| campo | valor |
|---|---|
| comando | ALL |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
