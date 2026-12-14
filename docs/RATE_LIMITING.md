# Rate Limiting Guide

> **Existe um so limitador de servidor.** O que este documento descrevia (1000 req/min por tipo de
> endpoint, headers `X-RateLimit-*`, resposta `429` com `RATE_LIMIT_EXCEEDED`, multipliers 1x/5x/20x)
> nao existe no codigo. O que existe esta abaixo, com o arquivo que prova cada item.

## Como funciona

1. `_shared/rateLimitTiered.ts:134` chama a RPC `consume_rate_limit`, que incrementa de forma atomica
   o contador da janela em `public.rate_limit_buckets`.
2. O limite vem de `public.plan_rate_limits` (colunas `plan`, `endpoint`, `max_requests`,
   `window_seconds`) — **40 linhas** em producao, 15/12/2026.
3. Ao estourar, `log_rate_limit_violation` (`:153`) grava a violacao e a chamada e recusada.
4. Se a RPC falhar, o helper **libera** a chamada (`:143`) — rate limit nunca derruba o servico.

## Limites reais por plano

Para os endpoints `default` e `agent-collector`, medidos em `plan_rate_limits`:

| Plano | Requisicoes | Janela |
|---|---|---|
| free | 60 | 60 s |
| starter | 120 | 60 s |
| professional | 240 | 60 s |
| enterprise | 600 | 60 s |

(`mobile-collector` tem o dobro do `default` nos planos free/starter.)

## Cobertura atual

Uma unica edge function consome o limitador: `supabase/functions/upload-recording-chunk/index.ts`.
As outras 59 edge functions nao passam por `consume_rate_limit`.

## Onde ver

Tela `RateLimitDashboardPage` (`src/routes/AppRoutes.tsx:610`): buckets, violacoes e limites por plano,
lidos das tabelas `rate_limit_buckets`, `rate_limit_violations` e `plan_rate_limits`.

## Limitador de front

`src/lib/rateLimiter.ts` e um token bucket **em memoria do navegador** (30 tokens, recarga de 2/s):
protege a propria aba contra rajada acidental. Nao e controle de acesso e nao substitui o servidor.
`src/hooks/useRateLimitByIP.ts` existe mas esta sem import em `src/` (varredura em 15/12/2026).

## Pendencias conhecidas

- `public.rate_limit_settings`, `company_rate_limit_overrides`, `rate_limit_alerts` e
  `rate_limit_logs` existem e estao vazias: nenhum codigo le ou escreve nelas.
- 59 de 60 edge functions sem limite de chamada.

## Related Documentation

- [SECURITY_PRACTICES.md](./SECURITY_PRACTICES.md)
- [MONITORING.md](./MONITORING.md)
