# Data Privacy Guide

Praticas reais de privacidade. A versao anterior deste arquivo documentava
`GET /api/users/:id/export`, `DELETE /api/users/:id/data` e
`PUT /api/users/:id/consent` - **essa API nao existe** (ver
[CACHING.md](./CACHING.md) e [API.md](./API.md)), e tabela de retencao com prazos
que nao batem com o banco.

## Classificacao do dado

| Nivel        | Exemplos                                             |
| ------------ | ---------------------------------------------------- |
| Publico      | pagina de marketing, documentacao                    |
| Interno      | agregados de produtividade, tendencias               |
| Confidencial | dado de colaborador, screenshots, gravacao de sessao |
| Restrito     | credencial, segredo de cron, chave de API            |

## Direitos do titular

Nao ha API publica de exportacao, eliminacao ou consentimento. O que existe:

| Direito             | Como e atendido hoje                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| Eliminacao          | `src/hooks/useDeleteSubjectData.ts` + `DeleteSubjectDataDialog.tsx`, com registro em `dsar_requests` |
| Acesso e exportacao | consulta pela tela; a solicitacao entra em `dsar_requests` e e tratada a mao                         |
| Consentimento       | **nao ha fluxo de consentimento no app**                                                             |
| Retificacao         | edicao pela tela de cadastro do colaborador                                                          |

## Retencao real

`data_retention_policies` em producao, ambas globais:

| Tipo             | Dias | Quem expira                             |
| ---------------- | ---- | --------------------------------------- |
| `recordings`     | 7    | job `expire-recordings` (a cada 30 min) |
| `file_transfers` | 90   | politica da tabela                      |

`audit_logs`, screenshots e conta de usuario **nao tem expiracao automatica** -
nao existe prazo configurado para eles no banco. Qualquer prazo que apareca em
contrato precisa de implementacao antes de ser prometido.

## Compartilhamento com terceiros

- Nao ha venda de dado pessoal.
- Provedores usados: Supabase (banco, auth, storage, edge), Vercel (front),
  Resend (e-mail), WhatsApp Cloud API, Mapbox (mapa).
- Contrato de tratamento de dado (DPA) com esses provedores **nao esta
  registrado no repo**.

## Relacionados

- [COMPLIANCE_GUIDE.md](./COMPLIANCE_GUIDE.md)
- [ENCRYPTION.md](./ENCRYPTION.md)
