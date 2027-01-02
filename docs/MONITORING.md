# Monitoring Guide

> **O que este repositorio instrumenta de fato.** Nao existe Prometheus, Grafana, Loki, Jaeger nem
> `/metrics`: os diretorios `monitoring/`, `prometheus/` e `grafana/` sao referencia sem deploy
> (o SLA deixou de ter metas contratuais em E036/D31). O que roda hoje esta listado abaixo, com o arquivo que prova cada item.

## Erros de aplicacao

- Sentry no front: `src/lib/errorTracker.ts:8` importa `@sentry/react`; o DSN vem de
  `VITE_SENTRY_DSN`. Sem gravacao de tela e sem dado de pessoa
  (`src/lib/sentryPrivacidade.ts`); o build nao publica sourcemap.
- Sem Sentry configurado o `errorTracker` continua funcionando, so nao envia.

## Saude do servico

- Edge function `supabase/functions/health-check` responde o estado das dependencias e manda
  `Cache-Control: no-store` (`health-check/index.ts:137`).
- Nao existem rotas `/health`, `/live`, `/ready` ou `/metrics` no front: zero ocorrencia em `src/`.

## Telas de acompanhamento

| Tela                        | Arquivo                                                                       | Mostra                                |
| --------------------------- | ----------------------------------------------------------------------------- | ------------------------------------- |
| Monitoramento em tempo real | `src/pages/MonitoringPage.tsx:96`                                             | atividade dos funcionarios            |
| Rate limit                  | `src/pages/admin/RateLimitDashboardPage.tsx` (`src/routes/AppRoutes.tsx:610`) | buckets, violacoes, limites por plano |

## Agendamentos

Os jobs do banco sao a unica automacao continua. Histórico em `cron.job_run_details`
(em 14/12/2026: 12 jobs, 100% `succeeded` nas ultimas 24h). Segredos de job em `public.cron_secrets`
(o cofre `supabase_vault` esta vazio, `20261121200500_fix_slack_cron_auth.sql:4`).

## Profiling de SQL

`pg_stat_statements` esta instalado no banco de producao. Nao ha coletor no repo: a leitura e manual.

## O que **nao** e medido

- **Uptime**: nenhum coletor de uptime no repositorio. Em 14/12/2026 a Vercel respondia `503 DEPLOYMENT_PAUSED`
  sem nenhum alerta disparar. Ver "Vigia externo (E036)" abaixo.
- **Backup**: `public.backup_probes` existe e tem 0 linhas — ninguem registra verificacao de restore.
- **Latencia p50/p95/p99**: nenhuma medicao; `docs/SLA.md` deixou de ter metas contratuais (E036/D31).

## Vigia externo (E036/D31)

Estado em 31/12/2026: **NAO LIGADO** - depende de aprovacao humana registrada (a etapa E036 e R3) e de uma
conta gratuita escolhida pelo dono (o repositorio nao tem credencial de nenhum servico de vigia).

Plano aprovado no papel (D31, opcao A):

| Item           | Valor                                                                                               |
| -------------- | --------------------------------------------------------------------------------------------------- |
| Servico        | um vigia gratuito fora da Vercel e do Supabase (ex.: UptimeRobot, Better Stack free)                |
| Monitor 1      | `https://sentinela-v2-promo-brindes-2027.vercel.app/` - espera HTTP 200                             |
| Monitor 2      | `https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/health-check` - espera HTTP 200              |
| Intervalo      | 5 minutos                                                                                           |
| Quem recebe    | so o e-mail do dono (canal sem telefone, sem SMS, sem numero publico)                               |
| Como pausar    | pausar ou apagar os 2 monitores no painel do servico; nada no repositorio depende deles             |
| Teste do aviso | criar um monitor temporario para uma URL que devolve 503, confirmar o e-mail em ate 10 min e apagar |

O `health-check` sozinho nao alerta ninguem; o vigia externo e que compara o codigo HTTP com 200. Um 503 da
Vercel por `DEPLOYMENT_PAUSED` dispara o aviso do monitor 1, como deve ser.

## Related Documentation

- [SLA.md](./SLA.md)
- [RATE_LIMITING.md](./RATE_LIMITING.md)
- [AUDIT_TRAIL.md](./AUDIT_TRAIL.md)
