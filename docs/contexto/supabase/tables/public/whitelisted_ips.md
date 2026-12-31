# public.whitelisted_ips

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
| 2 | `ip_address` | `text` | não |  |  |  |
| 3 | `description` | `text` | sim |  |  |  |
| 4 | `created_by` | `uuid` | sim |  |  |  |
| 5 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 6 | `expires_at` | `timestamp with time zone` | sim |  |  |  |
| 7 | `is_active` | `boolean` | não | `true` |  |  |
| 8 | `bypass_rate_limit` | `boolean` | não | `true` |  |  |
| 9 | `bypass_auth` | `boolean` | não | `false` |  |  |
| 10 | `allowed_endpoints` | `text[]` | sim | `ARRAY[]::text[]` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| whitelisted_ips_created_by_fkey | FOREIGN KEY | `FOREIGN KEY (created_by) REFERENCES auth.users(id)` | NO ACTION | NO ACTION | sim |
| whitelisted_ips_ip_address_key | UNIQUE | `UNIQUE (ip_address)` |  |  | sim |
| whitelisted_ips_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| idx_whitelisted_ips_ip | btree | {ip_address} | não | sim | `(is_active = true)` | `CREATE INDEX idx_whitelisted_ips_ip ON public.whitelisted_ips USING btree (ip_address) WHERE (is_active = true)` |
| whitelisted_ips_ip_address_key | btree | {ip_address} | sim | sim |  | `CREATE UNIQUE INDEX whitelisted_ips_ip_address_key ON public.whitelisted_ips USING btree (ip_address)` |
| whitelisted_ips_pkey | btree | {id} | sim | sim |  | `CREATE UNIQUE INDEX whitelisted_ips_pkey ON public.whitelisted_ips USING btree (id)` |


## Policies (RLS)

### `Admins can delete whitelisted IPs`

| campo | valor |
|---|---|
| comando | DELETE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can insert whitelisted IPs`

| campo | valor |
|---|---|
| comando | INSERT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING |  |
| WITH CHECK | `has_role(auth.uid(), 'admin'::app_role)` |

### `Admins can update whitelisted IPs`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |

### `Admins can view whitelisted IPs`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | {authenticated} |
| USING | `has_role(auth.uid(), 'admin'::app_role)` |
| WITH CHECK |  |


## Triggers

_nenhum_


## Grants

| role | privilégios |
|---|---|
| anon | SELECT |
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
