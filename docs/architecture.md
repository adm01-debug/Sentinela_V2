# Architecture

O Sentinela e um **SPA React + Supabase + agente Electron**. Nao existe API
Node/Express, Redis, RabbitMQ nem app React Native.

A versao anterior deste arquivo descrevia exatamente isso — um sistema que
nunca existiu neste repositorio. Se voce leu aquilo em algum lugar, esta
desatualizado.

## Componentes

| Componente         | O que e                                                 | Onde                   |
| ------------------ | ------------------------------------------------------- | ---------------------- |
| **Frontend**       | SPA React 19 + Vite 8 + TypeScript, servida pela Vercel | `src/`                 |
| **Backend**        | Postgres + Auth + Storage + 59 edge functions (Deno)    | `supabase/`            |
| **Agente desktop** | Electron com captura, DLP e auto-update                 | `desktop-agent/`       |
| **Banco**          | 173 migrations, 208 tabelas em `public`, RLS em 100%    | `supabase/migrations/` |

### Frontend (`src/`)

- **React 19** + **react-router-dom 7** — rotas em `src/routes/AppRoutes.tsx`
  (lazy loading por modulo, guards de autenticacao e papel)
- **TanStack Query 5** para dados do servidor, **zustand 5** para estado global
- **Tailwind 4** + shadcn/ui (`src/components/ui/`)
- **react-hook-form 7** + **zod 4** nos formularios
- **i18next 27** com 6 idiomas (`pt-BR`, `en`, `es`, `fr`, `de`, `it`) em
  `src/i18n/locales/`; paridade de chaves travada por teste
  (`src/test/i18n.test.ts`)
- **recharts 3** nos graficos, **framer-motion** nas animacoes

### Backend (Supabase)

Nao ha servidor proprio. O cliente fala **direto** com o Supabase, e a logica
sensivel fica nas edge functions.

- **RLS em todas as 208 tabelas `public`** — quem segura o acesso e a policy,
  nao a UI. Um `select` do cliente ja vem filtrado pelo `auth.uid()`.
- **59 edge functions** em `supabase/functions/`. Cada uma valida o JWT do
  usuario (ou um segredo de cron) antes de tocar em dado.
- **173 migrations** em `supabase/migrations/`. Aplicadas em producao pelo job
  `migrate` (ver `deployment.md`).

### Agente desktop (`desktop-agent/`)

Electron com `electron-vite`. Servicos em `src/services/`:

| Servico                                   | Faz                                                         |
| ----------------------------------------- | ----------------------------------------------------------- |
| `screenshot.ts`                           | captura + marca d'agua + redacao antes do upload            |
| `ocrService.ts`                           | OCR local; acha a bbox do dado sensivel **dentro** do print |
| `privacy/imagePrivacy.ts`                 | pinta as regioes e aplica a marca d'agua                    |
| `privacy/screenRedaction.ts`              | decide regiao sensivel pelo titulo da janela                |
| `dlp/dlpEngine.ts`                        | motor de classificadores (CPF, chave AWS, ...)              |
| `dlp/fingerprintMatcher.ts`               | compara conteudo com documentos registrados                 |
| `clipboardDLP.ts`                         | vigia o clipboard                                           |
| `printScreenBlocker.ts` / `usbBlocker.ts` | bloqueio de exfiltracao                                     |
| `autoUpdater.ts`                          | `electron-updater`                                          |

## Fluxo de uma captura

```
1. screenshot.ts captura a tela         (screenshot-desktop)
2. decode para JPEG                     (jpeg-js)
3. OCR local na imagem                  (ocrService + tesseract opcional)
4. dlpEngine.scan() nas palavras        -> bbox das sensiveis
5. redactImage() pinta as bbox          (imagePrivacy)
6. watermarkImage() grava dono/hora/id  (prova de procedencia)
7. dataSender envia em lote             -> edge function
```

Sem `jpeg-js` e com a politica de privacidade ligada, a captura **nao sobe**:
mandar a tela crua e exatamente o que a politica existe para impedir.

## Autenticacao e autorizacao

- **Supabase Auth** (email/senha, recuperacao por codigo e por aprovacao do
  admin).
- O papel do usuario vem de uma tabela de perfis, e **toda** decisao de acesso
  e re-checada na policy do banco. Guard na UI e conveniencia, nao seguranca.
- Documentacao detalhada em `AUTHENTICATION.md` e `AUTHORIZATION.md`.

## Infraestrutura opcional

`Dockerfile` e `docker-compose{,.dev,.prod}.yml` na raiz, `k8s/`, `helm/`, `terraform/`,
`grafana/`, `prometheus/` e `monitoring/` existem no repositorio como material de
referencia. **Nenhum
workflow do CI os aplica**, e o Sentinela_V2 em producao **nao depende deles**.
Nao confunda presenca no repo com ambiente real.

## Testes

| Tipo                | Onde                                              | Roda no CI    |
| ------------------- | ------------------------------------------------- | ------------- |
| Unitario/integracao | `src/**/*.test.ts(x)` (176 arquivos, 2489 testes) | sim           |
| E2E                 | `e2e/*.spec.ts` (Playwright)                      | sim, chromium |
| Ratchets            | `scripts/ci/` (lint, format, typecheck)           | sim           |

## Leitura relacionada

- `DATABASE.md` — schema e RLS
- `deployment.md` — o que acontece no merge
- `DEVELOPMENT.md` — subir local
- `DOCUMENTATION_EDGE_FUNCTIONS.md` — contrato das functions
- `DESKTOP_AGENT.md` — agente
