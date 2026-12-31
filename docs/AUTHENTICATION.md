# Authentication Guide

> **A autenticacao nao e implementada neste repositorio.** Quem autentica e o Supabase Auth (GoTrue):
> senha, hash, sessao, refresh token, recuperacao e MFA sao do servico. O front apenas chama a SDK.
> Nao existe `bcrypt`, `RedisStore`, `jwt.sign` nem `refreshTokens` no codigo: varredura em 15/12/2026
> devolveu zero ocorrencia dessas APIs em `src/` e `supabase/functions/`.

## Fluxos reais

| Fluxo                               | Arquivo                                                               |
| ----------------------------------- | --------------------------------------------------------------------- |
| Login e-mail/senha                  | `src/services/authService.ts:13` (`supabase.auth.signInWithPassword`) |
| Troca de senha com reautenticacao   | `src/components/security/ChangePasswordForm.tsx:96`                   |
| Pedido de redefinicao               | `src/pages/ForgotPasswordPage.tsx:43` (`resetPasswordForEmail`)       |
| Consumo do link de redefinicao      | `src/pages/ResetPasswordPage.tsx:5` (`type=recovery`)                 |
| Reautenticar antes de acao sensivel | `src/hooks/useReauthentication.ts:112`                                |

> Login Google (Lovable) retirado na E043 (D02): o projeto Supabase so tem e-mail/senha habilitado.
> A entrada e por e-mail e senha (ou SSO, ver E044). Para voltar ao Google, criar a credencial propria
> do projeto e usar `supabase.auth.signInWithOAuth`.
>
> Segundo fator (E045): o único fator cadastrável pela tela é o **aplicativo autenticador** (TOTP).
> O segundo fator por SMS foi retirado da tela (`useMFAPhone`, `MFAPhoneEnroll`, aba em `MFAEnroll`)
> porque o envio de SMS está desligado no Auth; a passkey também saiu (`useWebAuthn`,
> `WebAuthnSettings`, aba em `UnifiedSecurityPanel`) porque o login nunca a oferecia. As tabelas
> `webauthn_*` continuam no banco (sem DDL nesta etapa).

## 2FA obrigatorio para administradores (E046 / D17)

O interruptor `app_config.mfa_required` (tela Admin > Configuracoes ou Seguranca > painel unificado)
nasce **desligado**. Quando o dono o liga, o `MFAGuard` (`src/guards/MFAGuard.tsx`) passa a levar o
administrador (`user.isAdmin`, papel `admin` em `user_roles`) **sem fator verificado** para o cadastro
do aplicativo autenticador (`MFAEnroll`) em vez de abrir o app. Regras:

- **Prazo:** 7 dias contados de `app_config.updated_at` (a ultima alteracao da configuracao, gravada
  ao ligar o interruptor). Dentro do prazo aparece o aviso com o cadastro; cancelar segue para o app.
  Depois do prazo o cadastro e obrigatorio e cancelar encerra a sessao (`signOut`).
- **Quem tem fator verificado** continua pedindo o codigo (aal1 -> aal2) como antes.
- **Usuario comum** (`isAdmin` falso) nunca e afetado.
- **Falha aberta:** se a Auth API nao responder, o usuario segue para o app.

### Como o dono recupera o acesso se perder o aparelho

1. **Antes de ligar a chave**, cadastre o proprio fator (Configuracoes > Seguranca > 2FA) e guarde o
   segredo em local seguro (cofre de senhas). O `MFAEnroll` mostra o segredo TOTP uma unica vez.
2. Perdeu o celular e ainda tem o segredo: instale o autenticador em outro aparelho e cadastre o
   mesmo segredo; o codigo volta a funcionar.
3. Perdeu celular e segredo: como administrador de projeto do Supabase, em **Authentication > Users**
   abra o usuario e recrie o fator (ou remova o fator TOTP em **Authentication > Factors**). O
   cadastro do novo fator e feito de novo na proxima entrada (o codigo antigo deixa de valer).
4. Ultimo recurso, e o unico que nao depende de fator: **desligar** `app_config.mfa_required` no
   painel (ou por SQL de administrador) e entrar com e-mail e senha; depois cadastrar o fator novo e
   religar. O rollback da etapa e exatamente esse.
5. **Nunca ligue a chave** antes de o dono ter o proprio fator cadastrado; com a chave ligada e sem
   fator, o administrador so entra pelo fluxo de cadastro.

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
