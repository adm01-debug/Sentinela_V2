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
- **Telefone (SMS)**: `src/hooks/useMFAPhone.ts:71-172`, incluindo `unenroll` de fator orfao.
- **Painel**: `src/components/security/UnifiedMFAPanel.tsx` unifica os dois.
- **Guard**: `src/guards/MFAGuard.tsx` monta a sessao em tres passos: garante o nivel de garantia
  (`aal1` com `nextLevel=aal2` cai em `MFAVerify`), libera usuario comum e quem ja tem fator
  `verified`, e so entao aplica o interruptor global.

### Exigir segundo fator do administrador (E046)

Quem decide e uma unica chave, `app_config.mfa_required` (booleana, padrao `false`). Duas telas
gravam nela: `Configuracoes > Administracao e Seguranca` (`src/pages/admin/AppConfigPage.tsx`,
campo "Exigir MFA para administradores") e o switch de mesmo rotulo em
`src/components/security/UnifiedSecurityPanel.tsx`. O `MFAGuard` le a mesma chave; nao existe
leitura em `monitoring_settings`.

Com a chave ligada, o administrador **sem** fator verificado recebe o aviso "Proteja sua conta de
administrador", que libera o acesso por `MFA_ENFORCE_GRACE_DAYS` (7) dias ? a contagem comeca no
primeiro acesso sem fator e fica em `localStorage` (`mfa_required_desde:<user_id>`), porque o
Supabase nao registra quando a chave foi ligada. Depois do prazo o cadastro passa a ser obrigatorio
(a tela de `MFAEnroll` nao oferece saida). Usuario comum e administrador com fator `verified`
seguem sem mudanca; erro de leitura da chave ou da Auth API falha aberta, como antes.

**Recuperacao de administrador que perdeu o aparelho** (nao ha tela no front, por decisao de
seguranca):

1. Remover o fator com a conta de servico, no painel do Supabase (Authentication > Users > usuario >
   MFA factors > Remove) ou por
   `supabase.auth.admin.mfa.deleteFactor({ userId, id: factorId })`, com `factorId` listado em
   `auth.mfa_factors`.
2. Se o acesso pela senha continua funcionando, o administrador tambem pode remover o proprio fator
   em `UnifiedMFAPanel` depois de entrar.
3. Remover o fator derruba a sessao `aal2`; o proximo login exige so a senha e reabre o aviso de
   cadastro.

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
