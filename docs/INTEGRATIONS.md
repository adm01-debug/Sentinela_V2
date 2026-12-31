# Integrations Guide

## O que existe de fato (conferido em 21/12/2026)

Sao **webhooks de saida genericos**, nao conectores dedicados:

- `supabase/functions/send-webhook` — entrega webhook de saida com assinatura e fila.
- `supabase/functions/send-slack-notification` — notificacao em canal Slack
  (`slackRules.ts` monta a mensagem; `_shared/slackReplay.ts` cobre reenvio).
- `src/integrations/supabase/client.ts` — cliente Supabase.
- `src/integrations/lovable/index.ts` — ponte do Lovable.

## O que este documento dizia antes (errado)

A versao anterior listava Google Calendar, Microsoft Teams, Jira, Notion, Zapier e GitHub como
"integracoes disponiveis" e mandava olhar `src/integrations/`. Conferido no codigo: nenhuma dessas
existe no repositorio (0 ocorrencias em `src/` e `supabase/functions/`).

## Como ligar um servico novo

Use `send-webhook` a partir de uma regra/automacao em vez de criar conector dedicado. Se o destino
exigir payload proprio (ex.: Jira), a traducao vive no call site, nao numa pasta `src/integrations/`.
