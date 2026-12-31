# SSO Setup Guide

> **Estado atual (E044):** o login federado (SAML) está **desligado** neste projeto do Supabase
> (`saml_enabled` = false). O botão "Entrar com SSO empresarial" só aparece quando `GET
> /auth/v1/settings` devolve `saml_enabled: true`; o painel `/admin/sso` cadastra o provedor mas
> avisa que o login está desligado. Só o **SAML 2.0** é aceito (o Supabase Auth recusa OIDC; ele
> não está mais no formulário). URL de retorno (ACS): `<SUPABASE_URL>/auth/v1/sso/saml/acs`.
> Provisionamento automático de contas e de grupos só existe pelo **SCIM** (`scim-v2`); papel
> padrão e mapeamento de grupos não valem para login federado sem SCIM.
## Supported Providers
- Okta
- Azure AD
- Google Workspace
- OneLogin
## SAML Configuration
1. Get metadata URL from your IdP
2. Settings > Security > SSO > Add Provider
3. Enter Entity ID and ACS URL
4. Upload IdP certificate
## Attribute Mapping
```
email -> user.email
firstName -> user.given_name
lastName -> user.family_name
department -> user.department
```
## Testing
Use SAML Tracer browser extension to debug.
