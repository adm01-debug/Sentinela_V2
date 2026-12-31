# Criptografia e segredos

O que protege o dado hoje. Substitui a versao anterior deste arquivo, que
descrevia Terraform/AWS RDS com KMS, AES-256-GCM por campo em `users.ssn` e
`sessions.data`, `bcrypt` no codigo e certificacao SOC 2 - **nada disso existe no
projeto**, e `users`, `sessions` e `api_keys` nem sao tabelas aqui.

## Em transito

TLS e terminado pelos provedores, nao pelo repo:

| Trecho                                       | Quem termina TLS                             |
| -------------------------------------------- | -------------------------------------------- |
| Front publicado                              | Vercel (TLS 1.2/1.3, certificado gerenciado) |
| API PostgREST, Auth, Realtime, Storage, Edge | Supabase (TLS obrigatorio)                   |
| Banco                                        | conexao direta exige `sslmode=require`       |

`nginx.conf` na raiz e **HTTP puro na porta 80**, sem `ssl_certificate`, e serve o
ambiente de desenvolvimento. Nao ha `certbot` nem renovacao de certificado no
repo.

## Em repouso

Disco do Postgres e buckets de Storage sao gerenciados pelo Supabase; a
criptografia do volume esta fora do controle deste repo e nao da para prova-la
por codigo. O que o repo controla de fato e **quem pode ler** - ver RLS abaixo.

## A camada real de protecao: RLS

204 tabelas em `public`, **204 com RLS ligada e 204 com pelo menos uma policy**
(medido em producao). Edge function que precisa furar RLS usa
`SUPABASE_SERVICE_ROLE_KEY` e roda com autorizacao propria.

Criptografia por coluna nao existe: nenhuma migration usa `pgcrypto`
(`crypt(`, `gen_salt(`, `digest(` = 0 ocorrencias), apesar de a extensao estar
instalada.

## Segredos

### Nas edge functions

`Deno.env.get`, nunca no bundle. As mais usadas:

| Variavel                                            | Funcoes                         |
| --------------------------------------------------- | ------------------------------- |
| `SUPABASE_SERVICE_ROLE_KEY`                         | 39                              |
| `SUPABASE_ANON_KEY`                                 | 7                               |
| `RESEND_API_KEY`                                    | 5                               |
| `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | 2 cada                          |
| `MAPBOX_PUBLIC_TOKEN`                               | 3 - token publico por definicao |
| `VAPID_*`                                           | push                            |

Regra do bundle: **so `VITE_*` vai para o navegador**, e portanto e publico.

### No banco

- `cron_secrets`: criada em `20261202020000_cron_behavioral_baseline_builder.sql`,
  usada tambem por `20261202030000_cron_siem_forwarder.sql` e
  `20261202060000_retencao_fk_e_cron.sql`. O job le o segredo dali e manda no
  header do request, sem segredo em texto na definicao do job.
- `supabase_vault` esta instalado mas **vazio** neste projeto - registrado em
  `20261121200500_fix_slack_cron_auth.sql:4`.

### Senhas

Hash e responsabilidade do Supabase Auth (GoTrue), nao do codigo. Nao ha
`bcrypt` no repo.

## O que NAO existe

| Coisa                                             | Situacao                                                                                     |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Terraform, AWS RDS, KMS                           | nenhum `.tf` no repo, nenhum `@aws-sdk`                                                      |
| AES-256-GCM por campo                             | nenhum `createCipheriv`, nenhuma `ENCRYPTION_KEY`                                            |
| `users.ssn`, `sessions.data`, `api_keys.key_hash` | tabelas e colunas inexistentes                                                               |
| `audit_logs.details` criptografado                | `details` so existe em `dsar_requests` e `backup_probes`, em texto                           |
| `scripts/rotate-encryption-key.sh`                | arquivo inexistente                                                                          |
| SOC 2 / HIPAA / GDPR certificado                  | nao ha certificacao tecnica; ha tratamento de titular em `src/hooks/useDeleteSubjectData.ts` |

## Pendencia conhecida

`public/sw-enhanced.js` guarda resposta de `/rest/v1/` em Cache Storage - cache
persistente de dado autenticado. Nao esta registrado hoje; ver
[CACHING.md](./CACHING.md).

## Relacionados

- [DATA_PRIVACY.md](./DATA_PRIVACY.md)
- [COMPLIANCE_GUIDE.md](./COMPLIANCE_GUIDE.md)
