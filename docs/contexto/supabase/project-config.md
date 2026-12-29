# Configuração do projeto (Management API, segredos redigidos)

| campo | valor |
|---|---|
| projeto | Sentinela_V2 |
| região | us-east-1 |
| URL | https://jgnmwvzephsozsqmcpzb.supabase.co |
| schemas expostos (PostgREST) | public,graphql_public |
| max_rows (PostgREST) | 1000 |
| extra_search_path | public, extensions |
| PITR | não |
| branches | 3 |

```json
{
  "backups_config": {
    "pitr_enabled": false,
    "region": "us-east-1",
    "walg_enabled": true
  },
  "branches": [
    {
      "git_branch": "copilot/feat-e318-porta-indicadores-360-261230-0025",
      "id": "add411c2-5bfd-4c6c-a385-68bebfffc0b5",
      "is_default": false,
      "name": "copilot/feat-e318-porta-indicadores-360-261230-0025",
      "persistent": false,
      "status": "MIGRATIONS_FAILED"
    },
    {
      "git_branch": "copilot/infra-deploy-nao-aplica-branch-221222-1840",
      "id": "30639580-c0c8-4e9e-bfb7-7ab72a3c4330",
      "is_default": false,
      "name": "copilot/infra-deploy-nao-aplica-branch-221222-1840",
      "persistent": false,
      "status": "MIGRATIONS_FAILED"
    },
    {
      "git_branch": "main",
      "id": "cddd0f0b-cddc-4540-97b5-c4d513bc3d20",
      "is_default": true,
      "name": "main",
      "persistent": false,
      "status": "FUNCTIONS_DEPLOYED"
    }
  ],
  "custom_hostname": null,
  "network_restrictions": {
    "applied_at": "2026-12-29T20:53:20.139912+00:00",
    "config": {
      "dbAllowedCidrs": [
        "0.0.0.0/0"
      ],
      "dbAllowedCidrsV6": [
        "::/0"
      ]
    },
    "entitlement": "allowed",
    "status": "applied"
  },
  "pooler_config": [
    {
      "connectionString": "postgresql://postgres.jgnmwvzephsozsqmcpzb:[REDACTED]@aws-0-us-east-1.pooler.supabase.com:6543/postgres",
      "connection_string": "[REDACTED]",
      "database_type": "PRIMARY",
      "db_host": "aws-0-us-east-1.pooler.supabase.com",
      "db_name": "postgres",
      "db_port": 6543,
      "db_user": "postgres.jgnmwvzephsozsqmcpzb",
      "default_pool_size": null,
      "identifier": "jgnmwvzephsozsqmcpzb",
      "is_using_scram_auth": true,
      "max_client_conn": null,
      "pool_mode": "transaction"
    }
  ],
  "postgres_config": {},
  "postgrest_config": {
    "db_extra_search_path": "public, extensions",
    "db_pool": null,
    "db_pool_acquisition_timeout": 10,
    "db_pool_max_idletime": 30,
    "db_pool_max_lifetime": 1800,
    "db_schema": "public,graphql_public",
    "jwt_secret": "[REDACTED]",
    "max_rows": 1000
  },
  "project": {
    "created_at": "2026-07-27T13:53:56.805105Z",
    "id": "jgnmwvzephsozsqmcpzb",
    "name": "Sentinela_V2",
    "organization_id": "zimgiqudhczztpjahthh",
    "region": "us-east-1",
    "status": "ACTIVE_HEALTHY"
  },
  "ssl_enforcement": {
    "appliedSuccessfully": true,
    "currentConfig": {
      "database": false
    }
  },
  "url": "https://jgnmwvzephsozsqmcpzb.supabase.co"
}
```
