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

| Plano        | Requisicoes | Janela |
| ------------ | ----------- | ------ |
| free         | 60          | 60 s   |
| starter      | 120         | 60 s   |
| professional | 240         | 60 s   |
| enterprise   | 600         | 60 s   |

(`mobile-collector` tem o dobro do `default` nos planos free/starter.)

## Cobertura atual

Uma unica edge function consome o limitador: `supabase/functions/upload-recording-chunk/index.ts`.
As outras 59 edge functions nao passam por `consume_rate_limit`.

## Onde ver

Tela `RateLimitDashboardPage` (`src/routes/AppRoutes.tsx:610`) — buckets, violacoes, alertas e limites
por plano, com criar/editar/excluir limite em `src/hooks/useRateLimitDashboardPage.ts:84-141`:

| Aba da tela        | Tabela lida             | Linhas em 15/12/2026 |
| ------------------ | ----------------------- | -------------------- |
| Buckets            | `rate_limit_buckets`    | 1                    |
| Violacoes          | `rate_limit_violations` | 0                    |
| Limites            | `rate_limit_settings`   | 0                    |
| Plano (referencia) | `plan_rate_limits`      | 40                   |

### O buraco que ainda existe

A tela grava em `rate_limit_settings`, mas o servidor le `plan_rate_limits`
(`_shared/rateLimitTiered.ts:134` → `consume_rate_limit`). Criar um limite na tela **nao muda** o
limite aplicado por `upload-recording-chunk`. `company_rate_limit_overrides` tem 0 linhas e tambem
nao e lida pelo servidor.

## Limitador de front

`src/lib/rateLimiter.ts` e um token bucket **em memoria do navegador** (30 tokens, recarga de 2/s):
protege a propria aba contra rajada acidental. Nao e controle de acesso e nao substitui o servidor.
`src/hooks/useRateLimitByIP.ts` existe mas esta sem import em `src/` (varredura em 15/12/2026).

## Pendencias conhecidas

- `rate_limit_settings` (editada na tela) e `plan_rate_limits` (lida pelo servidor) sao tabelas
  diferentes: o que o admin configura na tela nao chega na execucao.
- `company_rate_limit_overrides` e `rate_limit_logs` estao vazias e sem leitor no codigo.
- 59 de 60 edge functions sem limite de chamada.

## Related Documentation

- [SECURITY_PRACTICES.md](./SECURITY_PRACTICES.md)
- [MONITORING.md](./MONITORING.md)
