# Backup & Restore Guide

## Overview

Comprehensive backup strategy and disaster recovery procedures.

> **Estado medido em 14/12/2026 — este guia descreve backups que não operamos.** Não existe bucket S3, Glacier
> nem archive de WAL próprio: o Postgres, o Auth e o Storage são gerenciados pelo Supabase (projeto
> `jgnmwvzephsozsqmcpzb`), e a retenção de backup é a do plano contratado, não configurável por este repositório.
> `public.backup_health()` devolve **0 linhas**: nenhuma restauração foi executada e conferida nesta base, então
> o RPO de 15 minutos continua sendo meta, não medição. O caminho real de recuperação é o painel do Supabase
> (restauração point-in-time do plano) ou um `pg_dump` pontual; o que existe de automatizado aqui é
> `dr_record_backup_probe`/`backup_health()` para **provar** que um backup foi restaurado, e ele está vazio.

## O que existe de verdade no repositorio

`scripts/backup.sh` e `scripts/restore.sh` existem, mas sao de duas linhas uteis cada:

```bash
# scripts/backup.sh
pg_dump $DATABASE_URL > backup_$DATE.sql

# scripts/restore.sh <arquivo>
psql $DATABASE_URL < $1
```

Nao ha compressao, encriptacao, upload para storage, retencao nem agendamento. Os comandos que o
guia anterior mostrava (`./scripts/backup.sh --full`, `./scripts/verify-backup.sh`,
`./scripts/test-restore.sh`, `npm run db:migrate`, `npm run db:verify`, `systemctl stop
sentinela-api`) **nao existem**.

## Quem realmente guarda os backups

O projeto usa Supabase gerenciado (`jgnmwvzephsozsqmcpzb`): a copia de seguranca e o
point-in-time restore do plano contratado, feita pela plataforma. Nao existe bucket S3,
Glacier, archive de WAL proprio nem retencao configurada por este repositorio.

Para um dump pontual antes de uma mudanca arriscada, `scripts/backup.sh` serve — desde que
`DATABASE_URL` esteja exportado. `scripts/supabase_snapshot/snapshot.py` gera o `schema.sql`
(somente estrutura) quando o que se quer e comparar schema, nao recuperar dado.

## Provar que o backup volta

O repositorio tem duas funcoes para registrar e conferir restauracao de verdade:

- `dr_record_backup_probe` grava o resultado de uma restauracao testada.
- `backup_health()` compara a idade do ultimo backup restaurado e conferido com o RPO de
  `database` e devolve `rpo_estourado` ou `restore_falhou` quando o teste falhou.

Hoje `backup_health()` devolve **0 linhas** — nenhuma restauracao foi executada e conferida
nesta base. Enquanto isso, todo RPO/RTO desta documentacao e meta, nao medicao.

## Objetivos

Os objetivos ficam em `dr_objectives` e sao conferidos em `/admin/disaster-recovery`; a tabela
de RTO/RPO esta em [DISASTER_RECOVERY.md](./DISASTER_RECOVERY.md). Nao repita numeros aqui para
nao criar duas fontes que divergem.

## Related Documentation

- [DISASTER_RECOVERY.md](./DISASTER_RECOVERY.md)
- [INCIDENT_RESPONSE.md](./INCIDENT_RESPONSE.md)
