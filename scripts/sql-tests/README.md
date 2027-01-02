# scripts/sql-tests

Testes de comportamento de SQL contra um **Postgres descartável**, nunca contra
produção (`AGENTS.md`, seção Banco: "Diagnóstico = produção só leitura; teste =
Postgres descartável").

Existem porque algumas garantias do sistema são do banco, não do código: um
teste de TypeScript não prova que um `DELETE` é recusado por trigger. Afirmar
isso sem rodar seria exatamente o "testado" sem ter rodado que o `AGENTS.md`
proíbe.

## Onde rodam

No CI, pelo job `sql-behavior-tests` do `.github/workflows/ci.yml` (desde
02/12/2026): o runner do GitHub já traz PostgreSQL, e o job falha
explicitamente se não achar o binário, em vez de passar sem testar nada.
Também rodam localmente, pelo comando abaixo.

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

| Arquivo                       | O que prova                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `run.sh`                      | sobe o cluster temporário e executa os casos                                                                                                                                                                                                                                                                                                                                                                                                       |
| `audit-chain.sql`             | `audit_logs` append-only + cadeia de hash: selo no INSERT, encadeamento, recusa de DELETE/UPDATE, redação de PII sem quebrar a cadeia, e **detecção de adulteração feita com o trigger desativado**                                                                                                                                                                                                                                                |
| `retention-fk.sql`            | o expurgo por retenção: prova que o `DELETE` de violação **falhava** pela FK de `whatsapp_message_logs` sem `ON DELETE`, e que depois da migration passa preservando o log da mensagem                                                                                                                                                                                                                                                             |
| `dsar-requests.sql`           | o fluxo de pedido de titular (LGPD): estados, prazo e escopo por empresa                                                                                                                                                                                                                                                                                                                                                                           |
| `siem-fila.sql`               | a fila de eventos SIEM: janela tomada por conector desabilitado, reserva atômica (duas execuções não entregam o mesmo evento) e devolução por expiração da reserva                                                                                                                                                                                                                                                                                 |
| `recusa-chave-360.sql`        | a recusa de chave da porta `indicadores-360`: a porta **devolve** `credencial_ok:false` e a recusa entra em `indicadores_360_leituras` (o defeito medido em producao em 30/12 foi a recusa nao ser gravada); chave valida continua lendo e gravando `ok=true`, sem dblink e sem receita                                                                                                                                                            |
| `porta-360-itens.sql`         | os itens da porta `indicadores-360` que o Promo 360 aceita: `referencia_abrir` https de tela existente, sem `recorte.setor`, violações abertas e do mês como total                                                                                                                                                                                                                                                                                 |
| `alert-settings-empresa.sql`  | `alert_notification_settings` por empresa: reproduz o defeito (admin de uma empresa reescrevia os destinatários de alerta de outra) e prova depois a unicidade `(company_id, setting_type)`, o `ON CONFLICT` que o PostgREST usa, o trigger que preenche a empresa de quem escreve e a RLS que fecha leitura/escrita cruzadas                                                                                                                      |
| `escopo-logs-volume.sql`      | as 4 tabelas de coleta: reproduz o admin de uma empresa lendo e **apagando** captura de tela de outra, e prova depois o backfill, o trigger que preenche a empresa, os índices e a RLS por empresa                                                                                                                                                                                                                                                 |
| `ocr-placeholder.sql`         | a limpeza das capturas envenenadas: o texto de erro sai e a captura volta para a fila de OCR, sem tocar texto extraído de verdade, `[NO TEXT DETECTED]`, nem texto real que apenas **menciona** a variável                                                                                                                                                                                                                                         |
| `filtro-padrao-unico.sql`     | a regra de um filtro padrão por entidade em `saved_filters`: prova que anexar `ensure_single_default_filter` como ela está em produção derruba todo `INSERT` (`column "module" does not exist`) e que, sem gatilho, dois padrões da mesma entidade coexistem; depois prova a unicidade por `(user_id, entity_type)` no INSERT e no UPDATE, o isolamento entre entidades e entre usuários, e a normalização de duplicata legada na primeira escrita |
| `limpezas-fora-da-agenda.sql` | as rotinas de limpeza automática do Sentinela saem da agenda: prova que a migration tira só `expire-recordings-hourly` e `data-retention-enforcer-daily` (pelo endpoint que o comando chama, não pelo nome do job), preserva os outros 10 jobs, não toca em job de nome parecido apontando para outra função e é idempotente ao reaplicar                                                                                                          |
| `e661-ponto-somente-dp.sql`   | o ponto passa a ser do DP e o Sentinela vira histórico: prova que authenticated (mesmo admin) e anon não fazem INSERT/UPDATE/DELETE nas 4 tabelas (`time_entries`, `employee_status`, `timesheets`, `attendance_records`), que tentativa repetida e com GRANT/policy forçados é recusada com a mensagem do DP, que service_role continua gravando a jornada do agente e que contagem e datas do histórico ficam iguais mais volta e reaplicação    |
