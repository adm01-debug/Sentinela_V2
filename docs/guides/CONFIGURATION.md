# Configuration Guide

Complete configuration options for Sentinela.

> Fonte da verdade: `src/integrations/supabase/client.ts`, `src/constants/api.ts`,
> `src/lib/errorTracker.ts` e `src/hooks/usePWAPushNotifications.ts`. Qualquer
> `VITE_*` que não apareça lá não é lida pelo front — declarar no `.env` não faz nada.
> Variável com prefixo `VITE_` entra no bundle e é pública: nunca ponha segredo.

## Front (navegador)

### Obrigatórias

```env
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<sua-chave-publica>
```

O client lê `VITE_SUPABASE_PUBLISHABLE_KEY`. Com o nome antigo
`VITE_SUPABASE_ANON_KEY` o app sobe apontando para `placeholder.supabase.co` e o
login falha com erro genérico.

### Opcionais

```env
VITE_API_URL=/api                 # client.ts já usa /api no mesmo host
VITE_SENTRY_DSN=                  # vazio desliga o envio para o Sentry
VITE_VAPID_PUBLIC_KEY=            # push no navegador; vazio mostra aviso na tela
```

**Não existem feature flags no front.** Se um recurso precisa ser ligado e
desligado, a chave fica no banco (ex.: `feature_flags`), não no `.env` — variável
de ambiente só muda com um novo deploy.

## Backend (edge functions e scripts)

```env
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=<chave publica>
SUPABASE_SERVICE_KEY=<service_role — SEGREDO, nunca no front>
```

Credenciais de fonte externa (sincronização): `SINGU_*`, `DP_*` e
`PROMO_GIFTS_*`. Ver `docs/guides/SINCRONIZACAO_FONTES_EXTERNAS.md`.

## Monitoring Settings

```javascript
// config/monitoring.ts
export const monitoringConfig = {
  screenshotInterval: 300, // seconds
  activityInterval: 60,
  idleTimeout: 180,
};
```

## Security Settings

```javascript
// config/security.ts
export const securityConfig = {
  sessionTimeout: 3600,
  maxLoginAttempts: 5,
  passwordMinLength: 8,
  require2FA: false,
};
```

## Customization

- Themes: `src/themes/`
- Locales: `src/i18n/locales/`
- Branding: `public/`
