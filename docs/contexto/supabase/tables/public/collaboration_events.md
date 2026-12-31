# public.collaboration_events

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
| 2 | `company_id` | `uuid` | não |  |  |  |
| 3 | `connector_id` | `uuid` | sim |  |  |  |
| 4 | `provider` | `text` | não |  |  |  |
| 5 | `channel_kind` | `text` | não | `'message'::text` |  |  |
| 6 | `channel_ref` | `text` | sim |  |  |  |
| 7 | `participants` | `text[]` | não | `'{}'::text[]` |  |  |
| 8 | `subject_hash` | `text` | sim |  |  |  |
| 9 | `occurred_at` | `timestamp with time zone` | não |  |  |  |
| 10 | `duration_min` | `integer` | sim |  |  |  |
| 11 | `external_id` | `text` | sim |  |  |  |
| 12 | `metadata` | `jsonb` | não | `'{}'::jsonb` |  |  |
| 13 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| collaboration_events_channel_kind_check | CHECK | `CHECK (channel_kind = ANY (ARRAY['message'::text, 'call'::text, 'meeting'::text, 'issue'::text, 'comment'::text, 'email'::text]))` |  |  | sim |
| collaboration_events_company_id_fkey | FOREIGN KEY | `FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE` | CASCADE | NO ACTION | sim |
| collaboration_events_connector_id_fkey | FOREIGN KEY | `FOREIGN KEY (connector_id) REFERENCES collaboration_connectors(id) ON DELETE SET NULL` | SET NULL | NO ACTION | sim |
| collaboration_events_duration_min_check | CHECK | `CHECK (duration_min IS NULL OR duration_min >= 0)` |  |  | sim |
| collaboration_events_participants_check | CHECK | `CHECK (cardinality(participants) > 0)` |  |  | sim |
| collaboration_events_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| collaboration_events_provider_check | CHECK | `CHECK (provider = ANY (ARRAY['slack'::text, 'teams'::text, 'jira'::text, 'salesforce'::text, 'o365'::text]))` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| collaboration_events_company_time | btree | {company_id,occurred_at} | não | sim |  | `CREATE INDEX collaboration_events_company_time ON public.collaboration_events USING btree (company_id, occurred_at DESC)` |
| collaboration_events_dedupe | btree | {company_id,provider,external_id} | sim | sim | `(external_id IS NOT NULL)` | `CREATE UNIQUE INDEX collaboration_events_dedupe ON public.collaboration_events USING btree (company_id, provider, external_id) WHERE (external_id IS NOT NULL)` |
| collaboration_events_participants | gin | {participants} | não | sim |  | `CREATE INDEX collaboration_events_participants ON public.collaboration_events USING gin (participants)` |
| collaboration_events_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX collaboration_events_pkey ON public.collaboration_events USING btree (id)` |


## Policies (RLS)

### `collaboration_events_select`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `user_in_company(auth.uid(), company_id)` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| authenticated | SELECT |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
