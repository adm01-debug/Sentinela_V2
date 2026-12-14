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

### O teto efetivo

Ate 14/12/2026 a tela e o servidor usavam tabelas diferentes: a tela gravava em
`rate_limit_settings` e `resolve_rate_limit` so consultava `company_rate_limit_overrides` e
`plan_rate_limits` (position 0 do texto da funcao). Criar um limite na tela **nao mudava** nada.

A `20261214180000_rate_limit_settings_no_teto_efetivo.sql` incluiu a tabela na funcao. Precedencia
vigente, do mais forte para o mais fraco:

1. `company_rate_limit_overrides` (empresa + endpoint)
2. `rate_limit_settings` da empresa (`is_active`)
3. `rate_limit_settings` global (`company_id IS NULL`, `is_active`)
4. `plan_rate_limits` do plano no endpoint
5. `plan_rate_limits` do plano em `default`
6. 60 requisicoes / 60 s

Cadeia confirmada em producao em 14/12/2026: `consume_rate_limit` chama `resolve_rate_limit`
(position 749, sem ler `plan_rate_limits` direto). Com um setting global de 1 req/60 s, a primeira
`consume_rate_limit` devolveu `allowed=t, remaining=1` e a segunda `allowed=f, retry_after=60` -
ou seja, o valor da tela chegou na execucao (transacao revertida, nada ficou gravado).

A tela `Rate Limiting` (`src/pages/admin/RateLimitDashboardPage.tsx`) grava nos dois primeiros
niveis configuraveis: o limite global (`company_id` nulo) e o limite de uma empresa. O override por
empresa (`company_rate_limit_overrides`) ainda nao tem tela - a tabela existe e o servidor a le, mas
so da para criar por SQL.

## Limitador de front

`src/lib/rateLimiter.ts` e um token bucket **em memoria do navegador** (30 tokens, recarga de 2/s):
protege a propria aba contra rajada acidental. Nao e controle de acesso e nao substitui o servidor.

`src/hooks/useRateLimit.ts` e a ponte do front com o servidor: chama `consume_rate_limit` com a chave
`user:<id>` e a empresa do usuario (via `get_user_company_id`), entao o teto devolvido e o mesmo que o
servidor aplica — plano, empresa ou setting global, na ordem de precedencia acima. Fail-open: se o banco
de limite nao responder, libera e loga, para nao travar a tela por instabilidade do controle.
O primeiro consumidor e o OCR de captura (`ScreenCapturesCard.runOcr`, endpoint `ocr-screenshot`), que
antes chamava a edge sem consultar nada.
`useRateLimitByIP.ts` foi removido: chamava `check_rate_limit`/`is_ip_blocked`, revogadas de `anon` e
`authenticated` (sempre 42501, caia no `catch` liberando tudo), e descobria o identificador em
`api.ipify.org`, mandando o IP do usuario para um terceiro.

## Pendencias conhecidas

- `company_rate_limit_overrides` e `rate_limit_logs` estao vazias e sem leitor no codigo.
- 59 de 60 edge functions sem limite de chamada.

## Related Documentation

- [SECURITY_PRACTICES.md](./SECURITY_PRACTICES.md)
- [MONITORING.md](./MONITORING.md)
