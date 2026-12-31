# Authentication Guide

> **A autenticacao nao e implementada neste repositorio.** Quem autentica e o Supabase Auth (GoTrue):
> senha, hash, sessao, refresh token, recuperacao e MFA sao do servico. O front apenas chama a SDK.
> Nao existe `bcrypt`, `RedisStore`, `jwt.sign` nem `refreshTokens` no codigo: varredura em 15/12/2026
> devolveu zero ocorrencia dessas APIs em `src/` e `supabase/functions/`.

## Fluxos reais

| Fluxo                               | Arquivo                                                               |
| ----------------------------------- | --------------------------------------------------------------------- |
| Login e-mail/senha                  | `src/services/authService.ts:13` (`supabase.auth.signInWithPassword`) |
| Login Google                        | `src/pages/Auth.tsx:473` via `src/integrations/lovable/index.ts:14`   |
| Troca de senha com reautenticacao   | `src/components/security/ChangePasswordForm.tsx:96`                   |
| Pedido de redefinicao               | `src/pages/ForgotPasswordPage.tsx:43` (`resetPasswordForEmail`)       |
| Consumo do link de redefinicao      | `src/pages/ResetPasswordPage.tsx:5` (`type=recovery`)                 |
| Reautenticar antes de acao sensivel | `src/hooks/useReauthentication.ts:112`                                |

## Sessao e token

A sessao e um JWT do GoTrue, mantido e renovado pelo `supabase-js` no navegador. O repositorio nao
guarda token em `localStorage` proprio nem assina JWT: o client oficial cuida do refresh. O estado de
sessao no front vem de `src/hooks/useAuth.ts`, e as rotas protegidas passam pelos guardas de
`src/guards` (`AuthGuard`, `GuestGuard`, `AdminGuard`, `SupervisorGuard`, `PermissionGuard`,
`MFAGuard`), montados em `src/routes/AppRoutes.tsx:133`. Nao existe componente `ProtectedRoute`.

## MFA

- **TOTP**: `src/components/MFAEnroll.tsx` (enroll + QR) e `src/components/MFAVerify.tsx:45-94`
  (`listFactors` / `challenge` / `verify`).
- **Telefone (SMS)**: desligado no Auth e retirado da tela na E045; o cadastro por SMS est? desativado no projeto, ent?o n?o h? mais caminho para cadastrar.
- **Painel**: `src/components/security/UnifiedMFAPanel.tsx` lista os fatores; s? o aplicativo autenticador pode ser cadastrado.

## Politica de senha

Tamanho minimo, complexidade e lista de senhas vazadas sao configuracao do projeto Supabase, **nao
do repositorio** — nenhum arquivo aqui define ou audita essas regras. Bloqueio por tentativas tambem
e do GoTrue; o front nao faz lockout proprio.

## Pendencias conhecidas

- Dos 60 diretorios em `supabase/functions/`, apenas 5 chamam `supabase.auth.getUser()`; os demais
  dependem do `verify_jwt` do gateway e/ou de `_shared/` — revisao por funcao pendente.
- Nao ha tela de "sessoes ativas"/revogacao de sessao por dispositivo.

## Related Documentation

- [AUTHORIZATION.md](./AUTHORIZATION.md)
- [SECURITY_PRACTICES.md](./SECURITY_PRACTICES.md)
- [PERMISSIONS.md](./PERMISSIONS.md)
