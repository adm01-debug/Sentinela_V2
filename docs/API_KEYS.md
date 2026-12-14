# API Keys

> **Correcao:** este arquivo ensinava `apiKeyService.create('My App', ['read:employees', ...])`. Esse
> servico **nao existe** (`src/services/apiKeyService.ts` nao esta no repositorio) e os escopos
> `read:employees`, `write:employees`, `read:screenshots`, `read:analytics` e `admin` nao existem em
> codigo nenhum. A "Sentinela API" tambem nao existe. Nao siga o exemplo antigo.

## O que existe hoje

### 1. Chave do agente desktop (`agent_keys`)

Cada dispositivo monitorado recebe uma chave com escopo proprio, gerenciada em
`src/hooks/useAgentKeysPage.ts` e validada pela edge `validate-agent-key`. E essa chave que autoriza o
envio de atividade (`agent-collector`). Ela nao da acesso a API de dados: o agente nao le a base, so
escreve o que coletou.

### 2. Chave publica do Supabase (publishable key)

Vai no bundle do front por design (`VITE_SUPABASE_PUBLISHABLE_KEY`) e identifica o projeto, nao o
usuario. Autorizacao real vem do JWT da sessao e das policies de RLS. Serve para integrar um sistema
seu via PostgREST:

```javascript
const res = await fetch(`${SUPABASE_URL}/rest/v1/employees?select=*`, {
  headers: { apikey: PUBLISHABLE_KEY, Authorization: `Bearer ${userJwt}` },
});
```

### 3. Segredos de servidor

`service_role` e as chaves de cron ficam em `public.cron_secrets` / variaveis de ambiente das edge
functions. **Nunca** vao para o navegador nem para o repositorio.

## Boas praticas

1. Uma chave de agente por dispositivo; revogar ao desligar o equipamento.
2. A publishable key nao e segredo - o que protege o dado e a RLS.
3. `service_role` nunca no cliente.
4. Nada de chave em codigo ou commit.
