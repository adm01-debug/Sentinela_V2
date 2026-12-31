# Security Audit Guide

## Overview

Security audit procedures and checklists.

## Audit Schedule

- **Weekly**: Automated vulnerability scans
- **Monthly**: Access review
- **Quarterly**: Penetration testing
- **Annual**: Full security audit

## Audit Checklist

### Authentication & Authorization

- [ ] Password policy enforcement
- [ ] 2FA implementation
- [ ] Session management
- [ ] Role-based access control
- [ ] API key security

### Data Protection

- [ ] Encryption at rest
- [ ] Encryption in transit
- [ ] Data retention policies
- [ ] Backup security

### Infrastructure

- [ ] Firewall rules
- [ ] Network segmentation
- [ ] Security groups
- [ ] Patch management

### Application Security

- [ ] OWASP Top 10 review
- [ ] Dependency vulnerabilities
- [ ] Code security review
- [ ] Input validation

## Veredito medido no repositorio (21/12/2026)

O checklist acima e um **template generico** — as caixas nunca foram preenchidas por ninguem e
nao descrevem o Sentinela. O que o repositorio tem de fato, com a evidencia:

| Item do checklist           | Estado       | Evidencia no `main`                                                                                                                                |
| --------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2FA                         | existe       | `src/guards/MFAGuard.tsx`, montado em `src/routes/AppRoutes.tsx`, teste `src/test/mfa-guard.test.tsx`; ligado por `mfa_required` em `useAppConfig` |
| RBAC                        | existe       | roles no banco + RLS; 188 `ENABLE ROW LEVEL SECURITY` nas migrations                                                                               |
| API key security            | existe       | tabela `agent_keys` (`src/integrations/supabase/types.ts:159`), tela `useAgentKeysPage`                                                            |
| Retencao de dados           | existe       | `data_retention_policies` + cron em `20261212210000_gravacao_continua_retencao_7_dias.sql`                                                         |
| Vulnerabilidades de deps    | existe       | `security.yml` roda `npm audit --audit-level=high` (informativo) + Snyk quando `SNYK_TOKEN` existe + CodeQL                                        |
| Revisao OWASP / input       | parcial      | validacao em `src/lib/utils/validation.ts` (CPF/CNPJ) e testes de postura em `src/test/security-*.test.*`; nao ha pentest                          |
| Firewall / segmentacao / SO | fora do repo | infraestrutura, nao versionada aqui                                                                                                                |

## Ferramentas de verdade

- **GitHub CodeQL** — `.github/workflows/security.yml` (push na main + semanal).
- **npm audit** — no mesmo workflow, em modo informativo (`|| true`).
- **Snyk** — so roda se o secret `SNYK_TOKEN` existir.
- **SonarQube, OWASP ZAP, Trivy** — listados na versao anterior deste doc, **nao existem** em nenhum
  workflow nem script.

## Bloqueio por pais (E050)

O painel `GeoBlockingManager` e o hook `useGeoBlocking` foram retirados da tela em 07/12/2026
(etapa E050, decisao D02 pelo caminho seguro de retirada). O motivo e medido, nao suposto:
`geo_blocking_settings` e gravada, mas a funcao `is_country_blocked` nao tem chamador em
nenhuma edge function ? o bloqueio nunca era aplicado. No painel unificado de seguranca:

- saiu a aba "Geo" (e as chaves de VPN, proxy e Tor);
- o item "Bloqueio por Pais" do compliance deixou de contar como parcial e aparece como
  `nao-aplicavel`;
- `useSecurityScore` nao consulta mais `geo_blocking_settings` (o peso foi redistribuido
  entre RBAC, IP Blocking, MFA, politicas e auditoria);
- `geo_blocking_enabled` no `useComplianceFrameworks` responde `not_applicable`.

As tabelas `geo_blocking_settings` e `geo_blocks` e a funcao `is_country_blocked` continuam no
banco (a remocao de objeto sem uso e a etapa PI-0179). Para religar o bloqueio, primeiro medir
em edge de teste qual cabecalho traz o pais e criar o chamador.
