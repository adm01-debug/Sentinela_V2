# Disaster Recovery Plan

Uma pagina. Continuidade e recuperacao do Sentinela depois de uma queda.
Escrito em 08/12/2026 na E063.

> **O que existe de fato (medido em 14/12/2026 no projeto Supabase `jgnmwvzephsozsqmcpzb`):**
> Postgres, Auth, Storage e as edge functions rodam no **Supabase** (regiao `us-east-1`);
> o front na **Vercel**; as rotinas periodicas em `pg_cron`. Nao existe RDS Multi-AZ,
> ElastiCache, Route 53 nem regiao de DR propria - o failover de banco, quando ocorre,
> e o da plataforma Supabase, fora do nosso controle e nao medido por nos.
> Metas em `dr_objectives` (5 servicos); `dr_drills` tem **0 linhas**, `dr_drill_status()`
> devolve `sem_drill` e `backup_health()` devolve **0 linhas**: nenhum backup foi
> restaurado e conferido. Todo RTO/RPO aqui e **meta, nao resultado medido**.
> A verdade operacional fica na seção "Registro e verificação no sistema",
> no fim deste documento, e no painel `/admin/disaster-recovery`.

## Recovery Objectives

| Metric                         | Target | Maximum |
| ------------------------------ | ------ | ------- |
| RTO (Recovery Time Objective)  | 1 hour | 4 hours |
| RPO (Recovery Point Objective) | 15 min | 1 hour  |
| Uptime SLA                     | 99.9%  | 99.5%   |

## O que fazer em cada cenario

| Cenario | Sinais | O que fazer (dono decide, operacao executa) |
| ------- | ------ | --------------------------------------------- |
| 1. Banco fora ou inacessivel | `/admin/disaster-recovery` sem resposta, erros de conexao em toda a edge | Conferir o status da plataforma Supabase. Se for do provedor, aguardar a restauracao e avisar usuarios. Se for dado corrompido, isolar a quebra, usar o ponto-no-tempo do Supabase e, ao voltar, registrar o drill. |
| 2. Regiao us-east-1 indisponivel | Supabase inteiro fora | Nao existe regiao de reserva para onde mudar: o servico fica fora ate a plataforma voltar. Avisar o dono e registrar a duracao real como RTO observado. |
| 3. Dado corrompido ou apagado por engano | relatos de alteracao, auditoria divergente | Parar quem esta causando, identificar o escopo (tabelas, periodo), restaurar pelo ponto-no-tempo do Supabase, conferir e comunicar. Se houver dado pessoal afetado, abrir [INCIDENT_RESPONSE.md](./INCIDENT_RESPONSE.md). |
| 4. Ransomware ou credencial vazada | alteracao em massa, login estranho, segredo exposto | Isolar os acessos envolvidos, trocar os segredos afetados (pelo cofre, nunca por chat), verificar backups/restores da plataforma, e so religar depois de trocar as chaves. Chamar apoio externo se o dono decidir. |

## Infrastructure

Nao ha infraestrutura propria de DR. O que existe, e o que nao existe:

| Item que o plano antigo citava   | Realidade                                                           |
| -------------------------------- | ------------------------------------------------------------------- |
| RDS Multi-AZ + ElastiCache       | Postgres e Redis gerenciados pelo Supabase (o codigo nao usa Redis) |
| Replicas de leitura em us-west-2 | nao existem                                                         |
| Route 53 health check / failover | nao existe - DNS da Vercel, sem secundario                          |
| S3 cross-region replication      | nao existe - Storage do Supabase                                    |
| Standby cold em outra regiao     | nao existe                                                          |

O banco, o Auth, o Storage e as 59 edge functions rodam na regiao `us-east-1` do Supabase; o
front na Vercel. Perder a regiao derruba o servico por tempo indeterminado, e a recuperacao
depende do que a plataforma oferecer - nao de um runbook nosso.

## Checklist de continuidade

- [ ] O dono foi avisado e decidiu se e incidente
- [ ] Status do Supabase e da Vercel conferidos antes de agir local
- [ ] Se e dado, restauracao point-in-time e conferencia feita
- [ ] Usuarios avisados em pelo menos um caso real
- [ ] Drill registrado em `/admin/disaster-recovery` (`dr_drills`) apos a volta
- [ ] Post-mortem em ate 48h (modelo em [INCIDENT_RESPONSE.md](./INCIDENT_RESPONSE.md))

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
