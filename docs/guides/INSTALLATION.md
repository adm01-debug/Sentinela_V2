# Detailed Installation Guide

## Production Setup

The production front end is served by Vercel over managed Supabase. Docker is the self-host option.

### Docker

```bash
docker build --build-arg VITE_SUPABASE_URL=... --build-arg VITE_SUPABASE_PUBLISHABLE_KEY=... -t sentinela:latest .
docker run -p 3000:80 sentinela:latest
```

See [DOCKER.md](../DOCKER.md) for the full guide.

## Local Development

1. Clone the repository
2. Install dependencies: `bun install`
3. Setup Supabase:
   - Run migrations in `supabase/migrations`
   - Deploy edge functions: `supabase functions deploy`
4. Start development server: `bun dev`
