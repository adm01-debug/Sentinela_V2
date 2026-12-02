# scripts/sql-tests

Testes de comportamento de SQL contra um **Postgres descartável**, nunca contra
produção (`AGENTS.md`, seção Banco: "Diagnóstico = produção só leitura; teste =
Postgres descartável").

Existem porque algumas garantias do sistema são do banco, não do código: um
teste de TypeScript não prova que um `DELETE` é recusado por trigger. Afirmar
isso sem rodar seria exatamente o "testado" sem ter rodado que o `AGENTS.md`
proíbe.

## Por que não estão no CI

O CI não tem serviço de Postgres, e acrescentar um é mudança de workflow (regra
8). Enquanto isso, estes arquivos são o caminho reproduzível: qualquer agente ou
dev roda em um minuto e compara a saída com a registrada na PR que criou o
teste.

## Como rodar

O container de sessão da Claude já tem PostgreSQL 16 (`/usr/lib/postgresql/16/bin`).
O servidor não roda como root, então use o usuário `postgres`:

```bash
bash scripts/sql-tests/run.sh
```

O script sobe um cluster temporário, aplica o esqueleto mínimo das tabelas
envolvidas, aplica a migration de verdade (o arquivo que vai para produção) e
executa as asserções. Saída esperada: `TODOS OS CASOS PASSARAM`.

## Arquivos

| Arquivo            | O que prova                                                                                                                                                                                         |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `run.sh`           | sobe o cluster temporário e executa os casos                                                                                                                                                        |
| `audit-chain.sql`  | `audit_logs` append-only + cadeia de hash: selo no INSERT, encadeamento, recusa de DELETE/UPDATE, redação de PII sem quebrar a cadeia, e **detecção de adulteração feita com o trigger desativado** |
| `retention-fk.sql` | o expurgo por retenção: prova que o `DELETE` de violação **falhava** pela FK de `whatsapp_message_logs` sem `ON DELETE`, e que depois da migration passa preservando o log da mensagem              |
