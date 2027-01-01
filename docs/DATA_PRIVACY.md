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
- Contrato de tratamento de dado (DPA): os provedores abaixo publicam o DPA
  padrao nos termos de uso; o dono aceita esses termos ao criar a conta. O
  sistema nao guarda um PDF assinado.

  | Provedor | O que trata | DPA padrao | Aceite do dono |
  | -------- | ----------- | ---------- | -------------- |
  | Supabase | banco, auth, storage, edge | https://supabase.com/dpa | conta criada pelo dono  -  data nao registrada no repo |
  | Vercel | front e hospedagem | https://vercel.com/legal/dpa | conta criada pelo dono  -  data nao registrada no repo |
  | Resend | envio de e-mail | https://resend.com/legal/dpa | conta criada pelo dono  -  data nao registrada no repo |

  Quando o dono responder D25 (quem e o encarregado e se o Sentinela sera
  vendido ou auditado por fora), a coluna "data de aceite" deve ser preenchida
  com a data da aceitacao - nao inventada aqui.

## Encarregado de dados (DPO)

- **Encarregado de dados (DPO):** a definir (o dono nao respondeu D25).
- **Canal de contato:** `compliance@sentinela.app` (endereco de funcao, existe
  no dominio). Pedidos de titular tambem podem ser feitos pelo proprio app, em
  dsar_requests (ver Direitos do titular acima).

## Resposta a incidente de dado pessoal

Ver [INCIDENT_RESPONSE.md](./INCIDENT_RESPONSE.md): o dono decide; em vazamento
que possa acarretar risco relevante aos titulares, o prazo da LGPD (art. 48) e
comunicar a ANPD e os titulares em prazo razoavel - a operacao registra o
momento da descoberta e o prazo de 72 horas como meta interna de aviso.

## Relacionados

- [COMPLIANCE_GUIDE.md](./COMPLIANCE_GUIDE.md)
- [ENCRYPTION.md](./ENCRYPTION.md)
