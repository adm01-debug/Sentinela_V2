# Metas internas de disponibilidade e atendimento

> **Nada disso foi medido e nao ha compromisso com cliente.** Em 31/12/2026 nao existe coletor de
> disponibilidade no repositorio (os diretorios `monitoring/`, `prometheus/` e `grafana/` sao referencia, sem
> deploy) e a producao respondia **503 `DEPLOYMENT_PAUSED`** na Vercel. Por isso este documento deixou de ser um
> SLA contratual (E036/D31): nao promete percentual de disponibilidade, nao promete ressarcimento por queda, nao tem
> numero de telefone nem pagina de status. O que o sistema **entrega de fato** hoje esta em
> `docs/prod-readiness.md`.

## O que existe hoje

- Um vigia externo gratuito (fora da Vercel e do Supabase) consulta a cada 5 minutos o site e a edge
  `health-check` e avisa o dono por e-mail se um deles cair. Servico, o que olha, quem recebe e como pausar
  estao em `docs/MONITORING.md`.
- A edge `health-check` responde o estado das dependencias (503 quando algo esta fora).
- Nao ha medicao continua de disponibilidade nem de latencia: qualquer numero de uptime so vale depois de
  30 dias de medicao e de revisao antes de ser oferecido a alguem.

## Metas internas (sem ressarcimento e sem compromisso)

- Disponibilidade: nenhuma meta publicada. A referencia interna e "o site e a health-check respondem 200".
- Manutencao: aos domingos, 2h-4h (UTC), com aviso previo de 72h quando houver.
- Atendimento: um responsavel, em horario comercial, sem plantao. Prazo de resposta e priorizacao, nao SLA.
- Recuperacao: backup e restore apontados em `docs/RUNBOOK.md`; `public.backup_probes` existe e ainda nao
  tem verificacao registrada.

## Related Documentation

- [INCIDENT_RESPONSE.md](./INCIDENT_RESPONSE.md)
- [COMPLIANCE_GUIDE.md](./COMPLIANCE_GUIDE.md)
