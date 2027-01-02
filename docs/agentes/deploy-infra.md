# Deploy e infraestrutura — referência para agentes

Ler quando for confirmar um deploy, mexer em env vars, domínio, Docker, Kubernetes ou monitoramento.

**Resumo honesto:** o repo versiona **três arquiteturas de deploy mutuamente exclusivas** e nenhuma
delas está comprovadamente funcionando por pipeline. O único caminho com action real disparando em
`main` é a Vercel — e os secrets que ela precisa **não existem no repo**
(`docs/agentes/github-ci.md`). Antes de prometer deploy, leia esta página inteira.

## Vercel (o caminho real do front)

| O que                      | Valor                                                                                                                                                                                                                                                                                                             |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Projeto                    | `sentinela-v2` (ID `prj_…`: Vercel → Settings → General, ou `mcp__Vercel__list_projects`)                                                                                                                                                                                                                         |
| Team                       | `promo-brindes-2027` (ID `team_…`: Vercel → Team Settings, ou `mcp__Vercel__list_teams`)                                                                                                                                                                                                                          |
| URL oficial                | `https://sentinela-v2-promo-brindes-2027.vercel.app` — endereço do time atual e o `site_url` do Auth (E035/D35, opção A; medido 31/12: 503 `DEPLOYMENT_PAUSED`). O antigo `https://sentinela-v2.vercel.app` é a `homepage` do GitHub e continua na lista de retorno do Auth porque links já enviados podem usá-lo |
| Framework / build / output | Vite + React 19 · `npm run build` · `dist/`                                                                                                                                                                                                                                                                       |
| `vercel.json`              | **existe** (raiz do repo): só `rewrites` `/(.*)` → `/index.html` (fallback de SPA). Build, headers e env continuam só no dashboard                                                                                                                                                                                |
| MCP Vercel                 | `mcp__Vercel__*` — escrita = ação de produção                                                                                                                                                                                                                                                                     |

- **O deploy real vem da integração nativa Git↔Vercel, não do workflow.** Evidência: o app
  `vercel[bot]` comenta em PR deste repo com a tabela de deployment do projeto `sentinela-v2`
  (team `promo-brindes-2027`) — visto na PR #89.
- **O workflow `deploy.yml` não publica mais nada — ele audita.** Desde 2026-11-21 os jobs são
  `migrate` (aplica no banco de produção as migrations pendentes do repo) → `deploy-functions` (publica
  as edge functions) → `verify-production-deploy` (confere, pela API de Deployments do GitHub, que existe
  deployment de **produção** da Vercel para o commit da `main`, e falha se não houver). O
  `amondnet/vercel-action@v25` saiu do arquivo. Verde no run `47588041432`.
- **Commit com e-mail de autor que a Vercel não reconhece = deploy `Blocked`.** O `vercel[bot]`
  responde "GitHub couldn't verify an account for commit …" e nenhum preview sai. Commits deste repo
  (e do Zapp) usam `adm01@promobrindes.com.br`; use esse autor, ou o dono conecta o outro e-mail à
  conta Vercel. Não é falha de CI nem do seu código — não "conserte" com empty commit.
- **Histórico (não é o estado atual):** até 2026-11 o deployment `Production` do HEAD da `main`
  (`239f18a`, 03/10) estava com `state: failure` e o ar não correspondia à `main`. Causa apontada
  naquela época: `npm ci` quebrando com ERESOLVE e `npm run build` exigindo `bun` — as duas coisas foram
  resolvidas (`docs/agentes/github-ci.md`). A partir daí o `Deploy` passou a fechar verde, mas **o que
  está no ar só se confirma pelo próprio `verify-production-deploy`** e pelo `vercel[bot]` na PR.
- **Produção fora do ar por `DEPLOYMENT_PAUSED` (incidente aberto em 14/12/2026).**
  `curl -sI https://sentinela-v2-promo-brindes-2027.vercel.app` responde **503** (e o antigo `sentinela-v2.vercel.app` também) com `X-Vercel-Error: DEPLOYMENT_PAUSED`;
  um alias de preview (`sentinela-v2-itjsj11um-juca1.vercel.app`) responde **200** no mesmo momento, então
  **não é a conta inteira nem o código** — é o deployment de produção que está pausado na Vercel. Toda PR
  do repo mostra o check `Vercel` com "Deployment was blocked" e o workflow `Deploy` fica vermelho na
  `main` porque `verify-production-deploy` não encontra deployment de produção saudável para o commit.
  `Deploy` e `Performance` (Lighthouse recebe o mesmo 503) **não são veredito de código** enquanto isso.
  Diagnóstico rápido: `curl -sI https://sentinela-v2-promo-brindes-2027.vercel.app | findstr Vercel-Error`. Quem despausa é
  o dono, no dashboard (Deployments → … → Resume) ou via `PATCH /v9/deployments/{id}/unpause` — o repo
  não tem credencial da Vercel, então agente nenhum resolve isso sozinho.
- **Nunca** coloque segredo de servidor na Vercel (`SUPABASE_SERVICE_KEY`, `JWT_SECRET`, `SMTP_*`,
  `AWS_*`): não há serverless neste projeto. Toda var `VITE_*` entra no bundle e **é pública**.

## Secrets das edge functions — onde o dono cola cada chave

Não ficam na Vercel nem no repositório. Entram em **Supabase → Project Settings → Edge Functions →
Secrets** do projeto `jgnmwvzephsozsqmcpzb`, ou pelo CLI:

```sh
npx supabase secrets set NOME=valor --project-ref jgnmwvzephsozsqmcpzb
```

O catálogo vive em `supabase/functions/_shared/env.ts` (`SEGREDOS`), e é dele que sai a mensagem de
erro de cada função. **Credencial ausente = HTTP 503 com `code` e `hint`** — nunca 200 nem dado
falso no banco (corrigido em 02/12/2026; antes o OCR gravava o nome da variável dentro de
`screen_captures.extracted_text` e o push respondia sucesso sem notificar ninguém).

| Secret                                           | O que destrava se faltar                                                            | Sem ele, hoje                                                                                            |
| ------------------------------------------------ | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `RESEND_API_KEY`                                 | e-mail de alerta de violação, aviso de dispositivo novo, fallback de alerta crítico | **nenhum e-mail sai**; as funções respondem 503 `resend_not_configured`                                  |
| `FCM_SERVER_KEY`                                 | push no aparelho (Android/iOS): decisão de contestação, escalada de SLA             | nenhum push; 503 `fcm_not_configured`, e a escalada reporta `sem_entrega` em vez de contar como escalada |
| `VAPID_PUBLIC_KEY` + `VAPID_PRIVATE_KEY`         | push no navegador                                                                   | 503 `web_push_not_configured`                                                                            |
| `VAPID_SUBJECT`                                  | remetente do push no navegador                                                      | opcional; cai em `mailto:suporte@sentinela.app`                                                          |
| `LOVABLE_API_KEY`                                | OCR do texto das capturas de tela (alimenta busca e DLP)                            | 503 `ocr_not_configured`; nenhuma captura é marcada como processada                                      |
| `SLACK_WEBHOOK_URL`                              | notificação no Slack                                                                | a função reporta o motivo no corpo                                                                       |
| `MAPBOX_PUBLIC_TOKEN` / `MAPBOX_TEMPORARY_TOKEN` | mapa da geolocalização                                                              | 503 `nao_configurado`; o mapa cai no motor OSM, sem erro na tela                                         |
| `TURN_CREDENTIALS`                               | visualização ao vivo atrás de NAT                                                   | degrada para STUN público e **reporta** o `skipped`                                                      |
| `MCP_SECRET`                                     | acesso de agente ao banco pela `mcp-query`                                          | fecha, não abre: sem ele nada passa                                                                      |
| `SITE_URL`, `RESEND_FROM_EMAIL`                  | link e remetente nos e-mails                                                        | caem em valor padrão                                                                                     |
| `WHATSAPP_*` / `EVOLUTION_*`                     | canal WhatsApp                                                                      | 500 nomeando as variáveis                                                                                |

Nenhum deles é `VITE_*`: **nenhum vai para o bundle do front**.

## Variáveis de ambiente — os três `.env*.example` discordam entre si e do código

O código lê (medido em `src/`): `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`
(`src/integrations/supabase/client.ts:5-6`), `VITE_API_URL` (2 usos), `VITE_SENTRY_DSN`,
`VITE_VAPID_PUBLIC_KEY`.

| Arquivo                   | O que traz                                                                                                                                                     | Problema                                                                                                                                                                                      |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.env.local.example`      | `VITE_SUPABASE_URL=http://localhost:54321`, **`VITE_SUPABASE_PUBLISHABLE_KEY`**, `VITE_API_URL=http://localhost:3000`, flags                                   | coerente com o código (`client.ts:5-6`) desde 12/12/2026                                                                                                                                      |
| `.env.production.example` | `VITE_API_URL=https://api.sentinela.app`, `VITE_APP_NAME`, `VITE_SENTRY_DSN`                                                                                   | não traz nenhuma var do Supabase                                                                                                                                                              |
| `.env.example`            | `DATABASE_URL`, `REDIS_URL`, `SUPABASE_URL`/`ANON_KEY`/`SERVICE_ROLE_KEY` (**sem** `VITE_`), `JWT_SECRET`, `SESSION_SECRET`, `SMTP_*`, `S3_*`, `AWS_*`, `PORT` | descreve o backend, não o front: sem prefixo `VITE_`, o Vite não expõe nada disso. `scripts/setup.sh:5` copia este arquivo para `.env.local` — o setup não produz ambiente funcional de front |

Para rodar local: `.env.local` com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` apontando
para o projeto de produção (`docs/agentes/banco.md`) — **ciente de que o dev server fala com
produção**, porque não há desvio para banco local no client.

## Domínios — quatro variações, nenhuma consolidada

- `sentinela-v2.vercel.app` — homepage do repo (o que existe de fato)
- `sentinela.app` — `performance.yml:13` (Lighthouse), `k8s/ingress.yaml:15`, `helm/values.yaml:12`
- `app.sentinela.com` — segundo Ingress, embutido em `k8s/service.yaml:27`
- `api.sentinela.com` (`k8s/configmap.yaml:6`) × `api.sentinela.app` (`.env.production.example:2`)

O Lighthouse mede um domínio que pode não ser o do projeto; o resultado não reprova PR (sem budgets,
sem `lighthouserc.*`).

## Docker — quebrado

- **`Dockerfile` é de um projeto Next.js**: `:15,22` `ENV NEXT_TELEMETRY_DISABLED`, `:25` cria user
  `nextjs`, `:28-29` copia `/app/.next/standalone` e `/app/.next/static`, `:34`
  `CMD ["node","server.js"]`. Este projeto é Vite/SPA e gera `dist/` — o build quebra no `COPY` do
  `.next/`. `:16 RUN npm run build` também precisaria de `bun` na imagem.
- `docker-compose.yml` usa esse Dockerfile e sobe redis 7 + postgres 15, serviços que **nenhum código
  do front usa** (o app fala com Supabase).
- `docker-compose.dev.yml:7` aponta para **`Dockerfile.dev`, que não existe**. É o arquivo que
  `scripts/docker-dev.sh:3` chama.
- `docker-compose.prod.yml` mapeia `80:80`, mas o Dockerfile expõe 3000.
- `nginx.conf` é uma config **correta** de SPA (`try_files … /index.html`), com proxy `/api` →
  `http://api:8080` para um serviço `api` que não existe em compose algum. **Nenhum Dockerfile copia
  este arquivo** — está órfão.
- **Nenhum workflow builda imagem Docker.**

## Kubernetes — aplicável só à mão, com defeitos

8 manifests em `k8s/`. A postura de segurança do `deployment.yaml:22-29` é boa
(`allowPrivilegeEscalation:false`, `readOnlyRootFilesystem:true`, `runAsNonRoot`, drop ALL). Os
defeitos:

- imagem `sentinela/web:latest` (`deployment.yaml:19`) que **nenhum pipeline builda ou publica**;
- probes `/health` e `/ready` (`:34-43`) que um SPA servido por nginx não responde;
- **Ingress duplicado**: `k8s/ingress.yaml` (host `sentinela.app`) e um segundo embutido em
  `k8s/service.yaml:14-37` (host `app.sentinela.com`), ambos com `secretName: sentinela-tls` e
  apontando para Services de nomes diferentes — e `sentinela-service` não existe;
- `pdb.yaml:9-11` seleciona `app: sentinela-web`, mas os pods têm label `app: sentinela`
  (`deployment.yaml:14-15`) → **o PDB não casa nenhum pod**;
- `deployment.yaml` e `service.yaml` **sem `namespace:`**, enquanto `hpa`/`ingress`/`pdb`/`secrets`
  usam `namespace: sentinela`.

Aplicado só por `scripts/deploy.sh:6` (`kubectl apply -f k8s/`), à mão.

## Helm e Terraform — esqueletos

- `helm/` tem `Chart.yaml`, 3 `values*.yaml` e **apenas `templates/_helpers.tpl`**: não há template de
  recurso nenhum, então `helm install` não cria nada. `Chart.yaml:6` diz `appVersion: "15.0.0"` contra
  `package.json:3` `17.0.0`.
- `terraform/main.tf:5-6` referencia `./modules/vpc` e `./modules/ecs` — **`terraform/modules/` não
  existe**, e a sintaxe de módulo em uma linha com `;` não é HCL válido. `terraform init` falha. Sem
  backend, sem outputs. Descreve ECS, enquanto `k8s/` descreve Kubernetes: **duas arquiteturas
  incompatíveis versionadas juntas**. (O antigo `cd.yml` com S3/CloudFront foi removido.)

## Monitoramento — tudo declarado, nada ligado

| Arquivo                                                                                               | Estado                                                                                                                                                                                                                                |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `monitoring/prometheus.yml` (job → `api:8080`) × `prometheus/prometheus.yml` (job → `localhost:3000`) | **duplicados e divergentes**; nenhum carrega `rule_files:`                                                                                                                                                                            |
| `prometheus/alerts.yml`                                                                               | 2 regras (`HighErrorRate`, `HighLatency`) que **nunca são lidas**; `HighLatency` sem `annotations`                                                                                                                                    |
| `monitoring/alertmanager.yml`                                                                         | receiver Slack `#alerts` **sem `slack_api_url`** → não envia                                                                                                                                                                          |
| `monitoring/grafana-dashboard.json` × `grafana/dashboards/{main,performance}.json`                    | duplicados; sem `uid`/`schemaVersion`/`targets` — não são dashboards importáveis                                                                                                                                                      |
| `sentry.properties` (org `sentinela`, project `sentinela-web`)                                        | nenhum workflow define `SENTRY_AUTH_TOKEN` nem sobe sourcemap. `@sentry/vite-plugin` está em `package.json` mas **não é usado em `vite.config.ts`** (plugins = só `react()`), e `sourcemap: false` (código-fonte não é publicado)     |
| `codecov.yml` (target 80%)                                                                            | nenhum job gera coverage → o status nunca chega                                                                                                                                                                                       |
| `release.config.js` (semantic-release)                                                                | **nenhum workflow o roda**; usa `module.exports` em repo `"type": "module"`; nenhum plugin de semantic-release está instalado; e `package.json` **não tem `"private": true`** — se alguém rodar, o plugin npm tenta publicar o pacote |

## Regras

1. Merge em `main` **pode** ser produção (a Vercel está ligada ao repo). Depois do merge, confira o
   deploy e reporte; se não conseguir confirmar, diga "não verificado", não "deveria funcionar".
2. Não mexa em `Dockerfile`, compose, `k8s/`, `helm/`, `terraform/`, workflows ou secrets sem chamar o
   dono — é item de "deixe a PR aberta" no fluxo Git.
3. Não "conserte" infraestrutura que não foi pedida, mesmo quebrada. Registre em "Próximos passos".
