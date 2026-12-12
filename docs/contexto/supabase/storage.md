# Storage

Policies de `storage.objects`/`storage.buckets` em `policies.md`. Contagens em `stats.md`.

| bucket | público | limite por arquivo | mime permitidos | criado em |
|---|---|---|---|---|
| acknowledgment-photos | não |  |  | 2026-08-04 11:36:29.521514+00 |
| backups | não |  |  | 2026-11-22 11:42:59.36318+00 |
| session-recordings | não |  |  | 2026-08-04 11:36:29.521514+00 |
| violation-screenshots | não | 5.0 MB | image/png, image/jpeg, image/webp | 2026-08-04 10:59:47.919348+00 |

## Configuração (Management API)

```json
{
  "capabilities": {
    "iceberg_catalog": true,
    "list_v2": true,
    "object_versioning": true
  },
  "external": {
    "upstreamTarget": "canary"
  },
  "features": {
    "icebergCatalog": {
      "enabled": true,
      "maxCatalogs": 2,
      "maxNamespaces": 10,
      "maxTables": 10
    },
    "imageTransformation": {
      "enabled": true
    },
    "purgeCache": {
      "enabled": true
    },
    "s3Protocol": {
      "enabled": true
    },
    "vectorBuckets": {
      "enabled": false,
      "maxBuckets": 10,
      "maxIndexes": 5
    }
  },
  "fileSizeLimit": 52428800,
  "migrationVersion": "s3-multipart-uploads-parts-index"
}
```
