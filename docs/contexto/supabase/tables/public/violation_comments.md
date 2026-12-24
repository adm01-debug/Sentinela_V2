# public.violation_comments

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
| 2 | `violation_id` | `uuid` | não |  |  |  |
| 3 | `user_id` | `uuid` | não |  |  |  |
| 4 | `content` | `text` | não |  |  |  |
| 5 | `comment_type` | `text` | não | `'note'::text` |  |  |
| 6 | `is_internal` | `boolean` | não | `false` |  |  |
| 7 | `is_edited` | `boolean` | não | `false` |  |  |
| 8 | `edited_at` | `timestamp with time zone` | sim |  |  |  |
| 9 | `mentions` | `uuid[]` | sim |  |  |  |
| 10 | `attachments` | `jsonb` | sim | `'[]'::jsonb` |  |  |
| 11 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 12 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| violation_comments_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| violation_comments_user_id_fkey | FOREIGN KEY | `FOREIGN KEY (user_id) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| violation_comments_violation_id_fkey | FOREIGN KEY | `FOREIGN KEY (violation_id) REFERENCES security_violations(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_violation_comments_user | btree | {user_id} | não | sim |  | `CREATE INDEX idx_violation_comments_user ON public.violation_comments USING btree (user_id)` |
| idx_violation_comments_violation | btree | {violation_id,created_at} | não | sim |  | `CREATE INDEX idx_violation_comments_violation ON public.violation_comments USING btree (violation_id, created_at)` |
| violation_comments_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX violation_comments_pkey ON public.violation_comments USING btree (id)` |


## Policies (RLS)

### `Users can create comments`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `(user_id = auth.uid())` |

### `Users can delete own comments`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_id = auth.uid())` |
| WITH CHECK |  |

### `Users can edit own comments`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(user_id = auth.uid())` |
| WITH CHECK |  |

### `violation_comments_select_company`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `(has_role(auth.uid(), 'admin'::app_role) OR (violation_id IN ( SELECT v.id    FROM security_violations v   WHERE (v.company_id = get_user_company_id(auth.uid())))))` |
| WITH CHECK |  |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trigger_violation_comment_updated | BEFORE | UPDATE | ROW | enabled | public.update_violation_comment_updated_at |


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
