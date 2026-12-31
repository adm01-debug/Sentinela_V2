# Installation Guide

## Prerequisites

- Node.js 20+
- npm or yarn
- PostgreSQL 15+
- Redis 7+

## Web Application

### Development

```bash
git clone https://github.com/adm01-debug/Sentinela_V2.git
cd sentinela
npm install
cp .env.example .env
npm run dev
```

### Production

```bash
npm run build
npm run preview
```

## Desktop Agent

1. Download from releases
2. Install on employee machines
3. Configure API endpoint
4. Login with credentials

## Mobile App

1. Install from App Store / Play Store
2. Login with admin credentials
3. Monitor employees on-the-go

## Docker Deployment

O front de producao roda na Vercel sobre Supabase gerenciado. Docker e a opcao de self-host:

```bash
docker build \
  --build-arg VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co \
  --build-arg VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_... \
  -t sentinela:latest .
docker run -p 3000:80 sentinela:latest
```

Guia completo: [DOCKER.md](./DOCKER.md).

## Kubernetes Deployment

```bash
kubectl apply -f k8s/
```
