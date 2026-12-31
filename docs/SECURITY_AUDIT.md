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

### Modo de manutencao, tempo de sessao e MFA (E048)

`app_config` e a fonte da verdade; cada campo que a tela `/admin/app-config` mostra tem leitor fora dela:

| Campo de `app_config`      | Quem le                                                                                                     | Teste                                             |
| -------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `maintenance_mode` / `maintenance_message` | `src/layouts/MainLayout.tsx` bloqueia usuarios comuns com a mensagem e botao "Sair"; o admin segue com a mensagem | `src/test/maintenance-guard.test.tsx`            |
| `session_timeout` (segundos) | `src/hooks/useSecurity.ts` (min. 5, max. 1440, padrao 15 min) e `UnifiedSecurityPanel` le `app_config` com fallback em `session_timeout_hours` | `src/test/session-timeout-guard.test.tsx`        |
| `mfa_required`             | `src/guards/MFAGuard.tsx` (prazo de 7 dias para cadastrar o autenticador)                                   | `src/test/mfa-guard.test.tsx`                     |

Campos retirados da tela (IPs permitidos, limite de upload, idiomas/cores) continuam no banco sem efeito; a
fiacao da tela com esses leitores esta em `src/test/app-config-fiacao.test.tsx`.

## Ferramentas de verdade

- **GitHub CodeQL** — `.github/workflows/security.yml` (push na main + semanal).
- **npm audit** — no mesmo workflow, em modo informativo (`|| true`).
- **Snyk** — so roda se o secret `SNYK_TOKEN` existir.
- **SonarQube, OWASP ZAP, Trivy** — listados na versao anterior deste doc, **nao existem** em nenhum
  workflow nem script.
