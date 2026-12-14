# API Reference

> **Estado real:** nao existe API REST publica. Nao ha `/api/auth/login`, `/api/employees`,
> `/api/activities`, `/api/alerts`, `/api/violations` nem `/api/reports`. O que existe e a API REST do
> Supabase (PostgREST, com RLS) e as edge functions. Este documento descreve as operacoes pelos
> caminhos que funcionam hoje e mantem, na secao final, o contrato que a v1 planejava.

## Autenticacao

Nao ha endpoint de login. A sessao e criada pelo Supabase Auth no cliente:

```javascript
const { data, error } = await supabase.auth.signInWithPassword({
  email: "admin@example.com",
  password: "********",
});
```

O token vem em `data.session.access_token` e e enviado automaticamente pelo `supabase-js` em toda
chamada. Logout e `supabase.auth.signOut()`.

## Funcionarios

```javascript
// listar - a RLS decide quais linhas voltam
const { data: employees } = await supabase.from("employees").select("*");

// um funcionario
const { data: employee } = await supabase.from("employees").select("*").eq("id", id).single();

// criar
const { error } = await supabase
  .from("employees")
  .insert({ name: "John Doe", email: "john@example.com", department: "Engineering" });

// atualizar / remover
await supabase.from("employees").update({ department: "Ops" }).eq("id", id);
await supabase.from("employees").delete().eq("id", id);
```

## Atividades

```javascript
const { data } = await supabase
  .from("activity_logs")
  .select("*")
  .eq("employee_id", employeeId)
  .gte("recorded_at", "2026-01-01")
  .lte("recorded_at", "2026-01-31");
```

O envio em lote feito pelo agente desktop nao passa pelo cliente: ele chama a edge `agent-collector`
com a chave do dispositivo (`agent_keys`), que valida a chave e grava.

## Alertas e violacoes

```javascript
const { data } = await supabase.from("violations").select("*").eq("status", "open");
await supabase.from("violations").update({ acknowledged: true }).eq("id", id);
```

## Relatorios

```javascript
// gerar
const { data, error } = await supabase.functions.invoke("generate-report", {
  body: { type: "daily", company_id: companyId },
});

// baixar um arquivo de bucket privado
const { data: signed } = await supabase.storage
  .from("violation-screenshots")
  .createSignedUrl(path, 60);
```

## Contrato que a v1 planejava (nao publicado)

Mantido para nao perder a especificacao. Estes caminhos **nao respondem** hoje; a coluna da direita
e o equivalente funcional.

| Metodo e caminho da v1                         | Equivalente hoje                                   |
| ---------------------------------------------- | -------------------------------------------------- |
| `POST /api/auth/login`                         | `supabase.auth.signInWithPassword`                 |
| `POST /api/auth/logout`                        | `supabase.auth.signOut`                            |
| `GET /api/employees`, `GET /api/employees/:id` | `from('employees').select`                         |
| `POST /api/employees`                          | `from('employees').insert`                         |
| `GET /api/activities?...`                      | `from('activity_logs').select` com filtros de data |
| `POST /api/activities/batch`                   | edge `agent-collector`                             |
| `GET /api/alerts?...`                          | `from('violations').select`                        |
| `POST /api/alerts/:id/acknowledge`             | `from('violations').update`                        |
| `GET /api/violations`, `/api/reports`          | `from('violations')` / edge `generate-report`      |
