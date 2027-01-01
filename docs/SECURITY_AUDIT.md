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
| 2FA                         | existe       | `src/guards/MFAGuard.tsx`, montado em `src/routes/AppRoutes.tsx`, teste `src/test/mfa-guard.test.tsx`; ligado por `mfa_required` em `useAppConfig`; modo de manutencao em `src/hooks/useMaintenanceGuard.ts` (MainLayout) e tempo de sessao em `src/hooks/useSecurity.ts` |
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
