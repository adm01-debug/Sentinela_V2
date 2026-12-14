# Disaster Recovery Plan

## Overview

Business continuity and disaster recovery procedures for Sentinela.

> **Leia isto antes de usar o runbook.** Medido em 14/12/2026 no projeto Supabase `jgnmwvzephsozsqmcpzb`.
>
> - **Infraestrutura real:** Postgres, Auth, Storage e as 59 edge functions rodam no **Supabase** (região
>   `us-east-1`), o front na **Vercel**, e as rotinas periódicas em `pg_cron`. **Não existe** RDS Multi-AZ
>   próprio, ElastiCache, Route 53 nem região de DR em `us-west-2` — o bloco "Infrastructure" e o YAML de
>   health check abaixo descrevem uma arquitetura que nunca foi provisionada. O failover de banco, quando
>   ocorre, é o da plataforma Supabase, fora do nosso controle e não medido por nós.
> - **Metas registradas:** `dr_objectives` tem 5 serviços (auth 15/0, database 60/15, desktop-agent 120/60,
>   edge-functions 30/5, storage 60/15 minutos de RTO/RPO).
> - **Medição:** `dr_drills` está com **0 linhas** e `dr_drill_status()` devolve `sem_drill` para os 5 serviços.
>   `backup_health()` devolve **0 linhas**: nenhum backup foi restaurado e conferido nesta base. Logo, todo
>   RTO/RPO desta página é **meta contratual, não resultado medido**.
> - A verdade operacional fica na seção "Registro e verificação no sistema", no fim do documento, e no painel
>   `/admin/disaster-recovery`.

## Recovery Objectives

| Metric                         | Target | Maximum |
| ------------------------------ | ------ | ------- |
| RTO (Recovery Time Objective)  | 1 hour | 4 hours |
| RPO (Recovery Point Objective) | 15 min | 1 hour  |
| Uptime SLA                     | 99.9%  | 99.5%   |

## Disaster Scenarios

### Scenario 1: Database Failure

**Trigger**: Primary database unresponsive
**Impact**: Complete application outage
**Recovery Steps**:

1. Automatic failover to replica (< 30 seconds)
2. Verify data integrity
3. Investigate root cause
4. Repair/replace primary
5. Resync and switch back

### Scenario 2: Regional Outage

**Trigger**: AWS region unavailable
**Impact**: Full service disruption
**Recovery Steps**:

1. Update DNS to DR region
2. Activate standby infrastructure
3. Verify all services operational
4. Monitor for anomalies
5. Plan region failback

### Scenario 3: Data Corruption

**Trigger**: Malicious activity or bug
**Impact**: Data integrity compromised
**Recovery Steps**:

1. Isolate affected systems
2. Identify corruption scope
3. Point-in-time recovery
4. Verify data integrity
5. Resume operations

### Scenario 4: Ransomware Attack

**Trigger**: Malware encryption
**Impact**: System and data access blocked
**Recovery Steps**:

1. Isolate all systems immediately
2. Activate incident response team
3. Assess damage scope
4. Restore from offline backups
5. Security audit and hardening

## Infrastructure

Nao ha infraestrutura propria de DR. O que existe, e o que nao existe:

| Item que o plano antigo citava   | Realidade                                                           |
| -------------------------------- | ------------------------------------------------------------------- |
| RDS Multi-AZ + ElastiCache       | Postgres e Redis gerenciados pelo Supabase (o codigo nao usa Redis) |
| Replicas de leitura em us-west-2 | nao existem                                                         |
| Route 53 health check / failover | nao existe — DNS da Vercel, sem secundario                          |
| S3 cross-region replication      | nao existe — Storage do Supabase                                    |
| Standby cold em outra regiao     | nao existe                                                          |

O banco, o Auth, o Storage e as 59 edge functions rodam na regiao `us-east-1` do Supabase; o
front na Vercel. Perder a regiao derruba o servico por tempo indeterminado, e a recuperacao
depende do que a plataforma oferecer — nao de um runbook nosso.

### O que de fato pode ser feito numa queda

1. Conferir o status do Supabase e da Vercel antes de qualquer acao local.
2. Se o front caiu e o banco esta de pe, o problema e deploy (Vercel), nao dado.
3. Se o banco esta em restauracao point-in-time, o front fica sem API; avisar o cliente em vez
   de tentar contornar.
4. Registrar o episodio: um drill em `/admin/disaster-recovery` (`dr_drills`) e o unico jeito de
   o RTO/RPO deixar de ser meta e virar medicao.

## Manual Failover Checklist

- [ ] Confirm primary region unavailable
- [ ] Notify stakeholders
- [ ] Activate DR runbook
- [ ] Update DNS records
- [ ] Verify DR services
- [ ] Monitor closely
- [ ] Document timeline

## Communication

### Escalation Matrix

> Papeis-alvo: hoje nao ha on-call, Team Lead nem CTO na operacao. Ver
> [INCIDENT_RESPONSE.md](./INCIDENT_RESPONSE.md).


| Severity | Contact             | Time      |
| -------- | ------------------- | --------- |
| SEV1     | On-call + CTO       | Immediate |
| SEV2     | On-call + Team Lead | 15 min    |
| SEV3     | On-call             | 1 hour    |

### Status Page Updates

- Initial acknowledgment: 5 minutes
- Regular updates: Every 30 minutes
- Resolution notice: Immediately

## Testing

### DR Drill Schedule

- Quarterly: Full failover test
- Monthly: Backup restore verification
- Weekly: Health check validation

### Test Checklist

- [ ] Failover completes within RTO
- [ ] Data loss within RPO
- [ ] All services functional
- [ ] External integrations working
- [ ] Monitoring operational

## Registro e verificação no sistema

Os objetivos acima **não são só este documento**: estão em `dr_objectives` e
são conferidos pelo painel `/admin/disaster-recovery`.

- **Registrar um drill** — informe falha começou, serviço voltou, último dado
  gravado antes e último dado recuperado. O banco calcula o RTO e o RPO
  (trigger `trg_dr_fill_metrics`) e compara com a meta do serviço. Horário
  incoerente é rejeitado em vez de virar número plausível.
- **Saúde do backup** — `backup_health()` compara a idade do último backup
  restaurado e conferido com o RPO de `database`. Backup velho ou restauração
  que falhou aparece como `rpo_estourado` / `restore_falhou`.
- **Vencimento** — `dr_drill_status()` marca `sem_drill`, `vencido` (passou da
  frequência do objetivo) ou `fora_da_meta`, e ordena os problemas primeiro.

Enquanto um serviço estiver `sem_drill` ou `vencido`, a frase "failover
completa dentro do RTO" deste documento é uma intenção, não um fato medido.

## Related Documentation

- [BACKUP_RESTORE.md](./BACKUP_RESTORE.md)
- [INCIDENT_RESPONSE.md](./INCIDENT_RESPONSE.md)
- [RUNBOOK.md](./RUNBOOK.md)
