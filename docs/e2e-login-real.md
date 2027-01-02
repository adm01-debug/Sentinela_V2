# Login real (E175) ? `e2e/login-real.spec.ts`

Prova de ponta a ponta que uma pessoa **entra de verdade**: o navegador fala
com o Supabase (GoTrue + PostgREST), sem `page.route` e sem mock. Cobre senha
errada, segundo fator (TOTP), papeis de admin e usuario comum e as telas que
cada papel abre.

Os outros specs (`auth.spec.ts`, `guards.spec.ts`) trocam as respostas do
GoTrue por `page.route`: provam a tela, nao o login. Este fecha essa lacuna.

## O que o teste precisa

Dois arquivos JSON, apontados por variavel de ambiente. Sem eles o teste se
declara pulado (nao "passa" sem ter entrado):

- `E175_ARQUIVO_CREDENCIAIS` ? contas de teste:

  ```json
  {
    "admin": { "email": "admin@example.com", "senha": "..." },
    "comum": { "email": "comum@example.com", "senha": "..." },
    "senhaErrada": "..."
  }
  ```

- `E175_ARQUIVO_TOTP` ? segredo TOTP (base32) do fator ja cadastrado para a
  conta admin: `{ "secret": "..." }`.

`E175_TOTP_ERRADO=0` desliga o caso do codigo errado (numa conta real cada
tentativa errada consome tentativa de verdade).

O e-mail da conta precisa passar na validacao do app (`z.string().email()`):
use dominio comum (`@example.com`). `@localhost` e recusado com "Email
invalido" antes de qualquer chamada ao servidor.

## O que precisa estar no banco

- Contas com e-mail confirmado e papel em `user_roles` (`admin` / `user`).
- Um fator TOTP verificado para a conta admin (`auth.mfa_factors`).
- As tabelas `roles`, `permissions`, `role_permissions` com o papel admin
  ligado a tela de papeis (o `PermissionGuard` usa essa cadeia).

## Como rodar contra um Supabase descartavel

O `webServer` do repositorio (`npm run build:dev && vite preview`) **nao serve**
para o banco local: o build sai com `placeholder.supabase.co`. Para rodar de
verdade, gere o build com as variaveis apontando para o banco local e sirva o
`dist/`:

```bash
export VITE_SUPABASE_URL=http://127.0.0.1:55321
export VITE_SUPABASE_PUBLISHABLE_KEY="$ANON_KEY_LOCAL"
npm run build:dev
```

Duas pegadinhas do ambiente local, ambas de **teste**, nao de producao:

1. A CSP que o app injeta (`src/lib/securityHeaders.ts`) tem
   `connect-src 'self' https://*.supabase.co` ? ela bloqueia o endereco
   `http://127.0.0.1:55321`. Para a prova local, sirva o `dist/` com um
   header CSP que tambem libere o banco, ou use um tunel https. Em producao a
   CSP fica como esta (o Supabase real e `https://*.supabase.co`).
2. Sirva o build por um servidor estatico simples com fallback SPA para
   `index.html` (o `vite preview` trava em porta/lock quando ha outro worktree
   rodando).

Com o app no ar, rode so o projeto `login-real`:

```bash
npx playwright test --project=login-real
```

## O que cada caso prova

1. Admin entra com senha + segundo fator e abre a tela de papeis.
2. Usuario comum entra e chega ao painel das telas do seu papel.
3. Admin chega a visualizacao ao vivo.
4. Usuario comum e barrado da tela de papeis, com aviso explicito.
5. Usuario comum e barrado da visualizacao ao vivo.
6. Visitante sem sessao vai para o login ao pedir a tela de papeis.
7. Senha errada nao entra e avisa.
8. Codigo de segundo fator errado nao libera o app.
9. Envio vazio e barrado antes de qualquer chamada.
10. Cinco digitos nao habilitam a verificacao; seis habilitam.
11. Sair e entrar de novo pede o segundo fator outra vez.
12. Admin e usuario comum em sessoes separadas nao trocam de papel.

## No CI

O job `e2e` (`.github/workflows/ci.yml`) roda `--project=chromium`; o spec
`login-real` fica fora do `chromium` (`testIgnore`) porque depende de um
Supabase de verdade. Quando o preparo do CI subir o descartavel e gravar os
dois arquivos, basta rodar `npx playwright test --project=login-real`.

Projeto `login-real` sem trace, video e screenshot de proposito: esses
artefatos guardariam a tela de login preenchida e o campo do codigo 2FA.
