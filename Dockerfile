# SPA Vite servida por nginx. As URLs do Supabase entram no bundle em tempo de
# BUILD (prefixo VITE_), por isso sao ARG: passe com `docker build --build-arg`
# ou `build.args` no compose. Sem elas o bundle sobe sem backend.
FROM node:20-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package*.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
ARG VITE_SUPABASE_URL
# A publishable key e publica por design (vai no bundle do navegador); o Docker
# avisa por heuristica de nome. Nunca passe aqui service_role/sb_secret_*.
ARG VITE_SUPABASE_PUBLISHABLE_KEY
ARG VITE_API_URL=/api
ARG VITE_SENTRY_DSN=
ARG VITE_VAPID_PUBLIC_KEY=
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL \
    VITE_SUPABASE_PUBLISHABLE_KEY=$VITE_SUPABASE_PUBLISHABLE_KEY \
    VITE_API_URL=$VITE_API_URL \
    VITE_SENTRY_DSN=$VITE_SENTRY_DSN \
    VITE_VAPID_PUBLIC_KEY=$VITE_VAPID_PUBLIC_KEY
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# `npm run build` tambem gera o PDF de auditoria (scripts/generate-audit-pdf.js)
# e exige `bun`; a imagem nao serve esse PDF, entao aqui roda so o vite build.
RUN npx vite build

FROM nginx:1.27-alpine AS runner
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
    CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
