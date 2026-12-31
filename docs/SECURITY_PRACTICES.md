# Security Best Practices

> Resumo do que o repositorio aplica de fato. Cada item cita o arquivo que prova; o que e promessa
> sem codigo aparece em "Pendencias".

> **Segundo fator (E045):** o único fator oferecido na tela é o aplicativo autenticador (TOTP).
> SMS e passkey foram retirados do painel de segurança porque não têm servidor/início de sessão
> correspondentes neste ambiente.

## Autenticacao

Supabase Auth (GoTrue). O front nunca valida senha: `src/services/authService.ts:13` chama
`supabase.auth.signInWithPassword`, e a sessao e mantida pelo client oficial. Detalhes em
[AUTHENTICATION.md](./AUTHENTICATION.md).

## MFA

- TOTP: `src/components/MFAEnroll.tsx` e `src/components/MFAVerify.tsx` (`supabase.auth.mfa.*` em `MFAVerify.tsx:45-94`).
- Telefone: `src/hooks/useMFAPhone.ts:71-172`.
- Painel unico: `src/components/security/UnifiedMFAPanel.tsx`.
- Operacoes sensiveis pedem reautenticacao: `src/hooks/useReauthentication.ts:112`.

## Autorizacao por dados

Medido na producao em 15/12/2026: **204 tabelas, 204 com `relrowsecurity` e 204 com pelo menos uma
policy**. As RPCs de tenant (`has_role`, `get_user_company_id`, `user_in_company`,
`get_user_permissions`) sao `SECURITY DEFINER` com `search_path` fixo e sem `EXECUTE` para `anon`.

## Rate limiting

Existe **no servidor**, em `public.consume_rate_limit` (contador atomico em `rate_limit_buckets`),
chamado por `supabase/functions/_shared/rateLimitTiered.ts:134`. Hoje **so `upload-recording-chunk`
usa** — os limites por plano estao em [RATE_LIMITING.md](./RATE_LIMITING.md).
`src/lib/rateLimiter.ts` e limitador **client-side** (token bucket em memoria): reduz rajada do
proprio front, nao protege o servidor.

## Validacao de entrada

- Formularios com `zod` + `react-hook-form` (`zod` em `package.json`).
- Edge functions escrevem por RPC/`supabase-js` parametrizado; nao ha SQL concatenado no front.

## Transporte e armazenamento

- TLS terminado por Vercel (front) e Supabase (API/banco).
- Segredos em variavel de ambiente/secret do servico; `VITE_*` vai para o bundle e e publico.

## Trilha de auditoria

`public.audit_logs` com encadeamento por hash (`chain_seq`, `prev_hash`, `record_hash`) escrito por
11 triggers de cadastro. Ver [AUDIT_TRAIL.md](./AUDIT_TRAIL.md).

## Pendencias conhecidas

| Pendencia                                                                | Evidencia                                                        |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| `npm audit --audit-level=high` roda com `\|\| true` e nao bloqueia merge | `.github/workflows/ci.yml:53`, `security.yml:26`                 |
| Rate limit tiered ligado em 1 de 60 edge functions                       | so `upload-recording-chunk` importa `_shared/rateLimitTiered.ts` |
| `sql/create_missing_rpcs.sql` e orfao e concede `has_role` a `anon`      | `docs/agentes/banco.md:146` — nao executar                       |

## Related Documentation

- [AUTHENTICATION.md](./AUTHENTICATION.md)
- [AUTHORIZATION.md](./AUTHORIZATION.md)
- [RATE_LIMITING.md](./RATE_LIMITING.md)
- [AUDIT_TRAIL.md](./AUDIT_TRAIL.md)
