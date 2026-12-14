# Service Level Agreement (SLA)

> **Proposta contratual — nao e medicao.** Nenhum item abaixo foi provado por monitoramento continuo: nao existe
> coletor de uptime neste repositorio (os diretorios `monitoring/`, `prometheus/` e `grafana/` sao referencia, sem
> deploy), e em 14/12/2026 a producao respondia **503 `DEPLOYMENT_PAUSED`** na Vercel. Os 99,99% / 99,9% / 99,5%
> sao metas a negociar com o cliente, nao um numero apurado. O que o sistema **entrega de fato** hoje esta em
> `docs/prod-readiness.md` (medido na `main` `a0276a8ec`).

## Overview

Service level objectives and agreements for Sentinela.

## Availability

### Uptime Commitment

| Tier       | Monthly Uptime | Max Downtime |
| ---------- | -------------- | ------------ |
| Enterprise | 99.99%         | 4.32 minutes |
| Business   | 99.9%          | 43.2 minutes |
| Standard   | 99.5%          | 3.6 hours    |

### Scheduled Maintenance

- Window: Sundays 2:00-4:00 AM UTC
- Advance notice: 72 hours minimum
- Not counted against uptime SLA

## Performance

### Response Time SLOs

| Endpoint Type     | P50   | P95   | P99   |
| ----------------- | ----- | ----- | ----- |
| API Read          | 50ms  | 200ms | 500ms |
| API Write         | 100ms | 300ms | 800ms |
| Dashboard Load    | 1s    | 3s    | 5s    |
| Report Generation | 5s    | 15s   | 30s   |

### Throughput

- API: 10,000 requests/second
- WebSocket: 100,000 concurrent connections
- File Upload: 100MB/file, 1GB/day per user

## Support

### Response Times

| Priority | Initial Response | Resolution Target |
| -------- | ---------------- | ----------------- |
| Critical | 15 minutes       | 4 hours           |
| High     | 1 hour           | 8 hours           |
| Medium   | 4 hours          | 24 hours          |
| Low      | 24 hours         | 72 hours          |

### Support Channels

- Email: support@sentinela.app (24/7)
- Chat: In-app (Business hours)
- Phone: Enterprise tier (24/7)

## Data

### Backup & Recovery

| Metric                         | Commitment |
| ------------------------------ | ---------- |
| RPO (Recovery Point Objective) | 1 hour     |
| RTO (Recovery Time Objective)  | 4 hours    |
| Backup Retention               | 30 days    |

### Data Security

- Encryption at rest: responsabilidade do Supabase (disco gerenciado) — nao ha KMS nem cifra
  aplicada pelo repositorio, ver [ENCRYPTION.md](./ENCRYPTION.md)
- Encryption in transit: TLS nas pontas Vercel e Supabase
- Autorizacao por linha: 204 de 204 tabelas com RLS e policy (medido em 15/12/2026)
- Trilha de alteracao com encadeamento por hash em `audit_logs`, ver [AUDIT_TRAIL.md](./AUDIT_TRAIL.md)
- **Nao existe** auditoria de seguranca anual, certificacao SOC 2 nem pentest contratado por este
  projeto — nada disso pode ser prometido ao cliente como certificado

## Credits

### Downtime Credits

| Monthly Uptime | Credit |
| -------------- | ------ |
| < 99.9%        | 10%    |
| < 99.5%        | 25%    |
| < 99.0%        | 50%    |
| < 95.0%        | 100%   |

### Exclusions

- Scheduled maintenance
- Customer-caused issues
- Force majeure events
- Third-party service outages

## Monitoring

### Status Page

- URL: status.sentinela.app
- Real-time system status
- Incident history
- Maintenance schedule

### Metrics Reporting

- Monthly uptime reports
- Performance metrics dashboard
- Incident summaries

## Related Documentation

- [INCIDENT_RESPONSE.md](./INCIDENT_RESPONSE.md)
- [COMPLIANCE_GUIDE.md](./COMPLIANCE_GUIDE.md)
