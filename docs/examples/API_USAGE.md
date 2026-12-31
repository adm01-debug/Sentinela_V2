# Example: API Usage

> A API publica `/api/v1/*` **nao esta publicada**. Ver `src/pages/ApiDocsPage.tsx` e
> `public/openapi.yaml`: a especificacao existe, o servico nao. A integracao real e feita pela
> API REST do Supabase (PostgREST) e pelas edge functions.

## Ler dados: PostgREST com RLS

A _publishable key_ vai no header `apikey`; o token do usuario logado vai em `Authorization`. O
Postgres aplica as policies de RLS, entao a resposta so traz as linhas que aquele usuario pode ver -
o filtro nao depende do cliente.

```javascript
const { data: employees, error } = await supabase
  .from("employees")
  .select("id, name, email, department")
  .eq("company_id", companyId);

if (error) throw error;
```

## Escrever dados

```javascript
const { error } = await supabase
  .from("employees")
  .insert({ name: "John", email: "john@example.com", company_id: companyId });
```

## Chamar uma edge function

```javascript
const { data, error } = await supabase.functions.invoke("generate-report", {
  body: { type: "daily", company_id: companyId },
});
```

## Receber eventos (webhooks de saida)

O Sentinela envia eventos para uma URL sua via `send-webhook`. O cadastro do endpoint fica na area
de integracoes; o payload e assinado, entao valide a assinatura antes de confiar no conteudo.
