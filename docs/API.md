# API Reference (indice)

> **A API publica nao esta publicada.** Este arquivo listava `POST /auth/login`, `GET /employees`,
> `GET /violations`, `GET /reports/:id/download` e `GET /analytics/ai-insights` como se fossem edge
> functions do repositorio. Nenhuma dessas rotas existe:
>
> - autenticacao e **Supabase Auth** no cliente, nao endpoint nosso;
> - as 60 edge functions vivem em `/functions/v1/<nome>` (`generate-report`, `health-check`,
>   `send-webhook`...), nunca em `/auth`, `/employees` ou `/analytics`;
> - o host `api.sentinela.app` e CNAME para `pixie.porkbun.com` (estacionado, TLS quebrado).

## Comece por aqui

- [api-reference.md](./api-reference.md) - o que fazer hoje para cada operacao (PostgREST, edge
  functions e webhooks), com a correlacao entre a rota planejada e o caminho real.
- [API_VERSIONING.md](./API_VERSIONING.md) - estrategia de versionamento da v1 **planejada**.
- [API_KEYS.md](./API_KEYS.md) - a chave que existe hoje (`agent_keys`, do agente desktop).
- [examples/API_USAGE.md](./examples/API_USAGE.md) - exemplos de codigo que rodam.

## Rotas planejadas na v1 e o caminho real de cada uma

| Rota planejada (nao publicada)                                               | Como fazer hoje                                                                     |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `POST /auth/login`, `/auth/register`, `/auth/logout`, `/auth/reset-password` | `supabase.auth.signInWithPassword` / `signUp` / `signOut` / `resetPasswordForEmail` |
| `GET /employees`, `GET /employees/:id`                                       | `supabase.from('employees').select(...)` - RLS limita por empresa e papel           |
| `POST/PUT/DELETE /employees/:id`                                             | `supabase.from('employees').insert/update/delete(...)` - RLS decide quem pode       |
| `GET/POST/PUT /violations`                                                   | `supabase.from('violations')...`                                                    |
| `GET /reports`, `POST /reports/generate`                                     | `supabase.functions.invoke('generate-report', ...)`                                 |
| `GET /reports/:id/download`                                                  | URL assinada do bucket privado (`createSignedUrl`)                                  |
| `GET /analytics/dashboard`, `/analytics/trends`                              | `supabase.from('<tabela de agregacao>').select(...)` ou a edge `trend-forecasting`  |
| `GET /analytics/ai-insights`                                                 | `supabase.functions.invoke('smart-recommendations', ...)`                           |

## Formato de resposta

O `{ "success": true, "data": {}, "error": null }` deste arquivo era o envelope da v1 planejada. O
PostgREST responde `data` + `error` no cliente do `supabase-js`, e as edge functions respondem
`{ ...payload }` ou `{ error }` com o status HTTP correspondente.
