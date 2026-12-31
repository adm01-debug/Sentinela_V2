# SSO Setup Guide

## Estado neste ambiente

O login federado esta **desligado**: o botao "Entrar com SSO empresarial" so aparece na tela de
login quando o SAML do projeto estiver ligado no Supabase Auth (`GET /auth/v1/settings` com
`saml_enabled: true`). Enquanto estiver desligado, a tela `/auth` mostra o aviso de que o SSO esta
desligado e que o acesso e por e-mail e senha ou convite do administrador.

## Supported Providers

Qualquer IdP que exponha metadata SAML 2.0:

- Okta
- Microsoft Entra ID (Azure AD)
- Google Workspace (SAML app)
- OneLogin

Provedor que **so** oferece OIDC nao loga: o Supabase Auth deste projeto aceita apenas SAML, e o
painel nao oferece mais o cadastro OIDC (o registro ficava salvo e nunca virava login).

## SAML Configuration

1. No IdP, crie o aplicativo SAML e informe o ACS URL que o painel mostra pronta (campo somente
   leitura da tela de SSO): `https://<projeto>.supabase.co/auth/v1/sso/saml/acs`. Quem responde esse
   endereco e o Supabase Auth, nao a aplicacao.
2. Baixe a metadata do IdP (XML ou URL de metadata).
3. Em Settings > Security > SSO, escolha a empresa, clique em "Novo provedor" e informe nome,
   dominios de e-mail, a metadata e o certificado do IdP.
4. Salve: a edge `sso-provision` publica o provedor no Supabase Auth. Se o Auth recusar, o painel
   avisa e o cadastro continua guardado no produto.

## Papel padrao e grupos

O papel padrao e o mapeamento de grupos do painel so valem para contas criadas pelo **SCIM 2.0**
(Users/Groups). Sem SCIM, a pessoa que entra pelo SSO recebe o papel que ja tem no Sentinela.

## Attribute Mapping

```text
email -> user.email
firstName -> user.given_name
lastName -> user.family_name
department -> user.department
```

## Testing

Use a extensao SAML Tracer do navegador para depurar. O retorno do IdP traz o codigo para
`/auth/v1/sso/saml/acs`, e o Supabase Auth devolve a sessao para a aplicacao.
