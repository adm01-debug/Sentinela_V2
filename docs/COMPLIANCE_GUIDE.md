# Compliance

Situacao real de conformidade. Substitui a versao anterior deste arquivo, que
afirmava **SOC 2 Type II certificado**, **GDPR compliant** e **HIPAA ready** e
listava relatorio de SOC 2, de pentest e SIG Lite que nao existem. Nenhuma
dessas certificacoes foi emitida - e documento que afirma certificacao
inexistente vira promessa contratual no momento em que chega ao cliente.

## Certificacoes

| Certificacao  | Situacao                                           |
| ------------- | -------------------------------------------------- |
| SOC 2 Type II | **nao emitida**                                    |
| ISO 27001     | **nao emitida**                                    |
| HIPAA / BAA   | **nao emitido**                                    |
| GDPR / LGPD   | **nao auditado**; os controles existem, ver abaixo |

Contato para questionario de seguranca: `compliance@sentinela.app` (o endereco
existe no dominio, nao ha processo formal por tras).

## Controles que existem de fato

| Controle                 | Onde                                                                                                                        |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| RLS em todas as tabelas  | 204 tabelas, 204 com RLS e policy (producao)                                                                                |
| RBAC                     | `has_role`, `get_user_permissions`, `user_in_company`                                                                       |
| MFA                      | TOTP e telefone: `src/components/MFAEnroll.tsx`, `MFAVerify.tsx`, `src/components/security/MFAPhoneEnroll.tsx`              |
| Auditoria de acesso      | `audit_logs`, com envio a SIEM pelo job `siem-forwarder` (288 execucoes/dia)                                                |
| Retencao e expiracao     | `data_retention_policies` + job `expire-recordings`                                                                         |
| Direito de eliminacao    | `src/hooks/useDeleteSubjectData.ts` e `DeleteSubjectDataDialog.tsx`, com registro em `dsar_requests`                        |
| TLS em transito          | Vercel e Supabase (ver [ENCRYPTION.md](./ENCRYPTION.md))                                                                    |
| Varredura de dependencia | Dependabot (`.github/dependabot.yml`) e `npm audit --audit-level=high` em `ci.yml:53` e `security.yml:26` - roda, mas com ` |     | true`, entao **nao bloqueia merge** |
| Segredo do cron          | tabela `cron_secrets`, lida no header do job                                                                                |

## Controles que existem como documento (nao testados)

| Documento | O que cobre | Onde |
| --------- | ----------- | ---- |
| Plano de resposta a incidente | quem decide, severidade, passos, prazo de aviso a ANPD | [INCIDENT_RESPONSE.md](./INCIDENT_RESPONSE.md) |
| Plano de continuidade e recuperacao | cenarios de queda, o que pode ser feito em cada um, metas de RTO/RPO | [DISASTER_RECOVERY.md](./DISASTER_RECOVERY.md) |
| Encarregado e DPAs | canal de contato do titular e termos de tratamento dos provedores | [DATA_PRIVACY.md](./DATA_PRIVACY.md) |

Nenhum dos dois foi ensaiado: `dr_drills` tem 0 linhas e `backup_health()` devolve
0 linhas (ver DISASTER_RECOVERY.md). Estar escrito nao e estar testado.

## Controles que NAO existem

- Pentest contratado e relatorio de pentest
- Encarregado de dados nomeado (o canal de contato existe; o nome depende de D25)
- Criptografia por coluna
- DPO formal com processo de atendimento a titular fora do app

## Relacionados

- [DATA_PRIVACY.md](./DATA_PRIVACY.md)
- [ENCRYPTION.md](./ENCRYPTION.md)
- [SECURITY_PRACTICES.md](./SECURITY_PRACTICES.md)
