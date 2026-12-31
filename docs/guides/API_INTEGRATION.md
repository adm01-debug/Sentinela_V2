# API Integration Guide

> **Estado real:** nao ha API publica `api.sentinela.com/v1/*`, os SDKs `@sentinela/sdk` (npm) e
> `sentinela-sdk` (pip) **nao existem**, e nenhum rate limit de 100/1000 req/min por chave esta
> implementado. Este guia mostra como integrar pelos caminhos que funcionam hoje.

## 1. Integracao de leitura e escrita: PostgREST com RLS

Use a URL do projeto Supabase, a publishable key no header `apikey` e o JWT do usuario em
`Authorization`. O Postgres aplica as policies, entao o mesmo request devolve recortes diferentes
para usuarios diferentes - o filtro de empresa e papel nao depende do cliente.

```javascript
const res = await fetch(`${SUPABASE_URL}/rest/v1/employees?select=*&order=name`, {
  headers: { apikey: PUBLISHABLE_KEY, Authorization: `Bearer ${userJwt}` },
});
const employees = await res.json();
```

## 2. Operacoes que exigem servidor: edge functions

```javascript
const { data, error } = await supabase.functions.invoke("generate-report", {
  body: { type: "daily", company_id: companyId },
});
```

Funcoes uteis para integracao: `generate-report`, `export-data`, `health-check`, `send-webhook`.

## 3. Eventos para o seu sistema: webhooks de saida

Cadastre o endpoint na area de integracoes. O payload e assinado - valide a assinatura antes de
confiar no conteudo e responda 2xx rapido.

## 4. Rate limiting

Nao ha limite por chave de API hoje. As edges que expõem risco (`send-webhook`, `send-whatsapp`,
`award-gamification-points`, entre outras) usam `checkRateLimit` por IP com janela propria - o valor
esta no codigo de cada funcao, nao em uma tabela publica de planos.
