# Particionamento mensal — medição no banco e recomendação

Complementa `2026-12-18-particionamento-inerte.md`, que descreveu a estrutura e as duas saídas
possíveis (terminar ou encerrar) sem escolher. Esta medição foi feita **direto no banco de produção**
em 21/12/2026, para dar ao dono o número que faltava.

## O que existe hoje, medido

| Objeto                                 | Quantidade             | Estado                                          |
| -------------------------------------- | ---------------------- | ----------------------------------------------- |
| Tabelas pai particionadas              | 4                      | `RANGE (recorded_at)`, RLS ligada               |
| Partições mensais                      | **76** (19 por tabela) | `2025-12` até `2027-07`, **todas com 0 linhas** |
| Views de união `all_*`                 | 4                      | vivas, com 96 grants, **sem leitor no código**  |
| `create_monthly_partition(text, date)` | 1                      | sem chamador e sem job no agendador             |
| Policies de RLS sobre as particionadas | **98**                 | nenhuma delas protege linha que exista          |

## Escritas: zero, comprovado pela estatística do banco

`pg_stat_user_tables` nas 4 tabelas pai e nas 76 partições: `n_tup_ins = 0`, `n_tup_upd = 0`,
`n_live_tup = 0`. Nenhuma linha foi inserida nenhuma vez.

## Por que o ganho é zero hoje, não só "futuro"

O documento de 18/12 dizia que o ganho seria futuro. A medição de hoje mostra que **não há volume para
particionar**:

| Tabela                                                                      | Linhas |
| --------------------------------------------------------------------------- | ------ |
| `employees`                                                                 | **0**  |
| `activities`                                                                | **0**  |
| `screen_captures`                                                           | **0**  |
| `click_logs`, `keystroke_logs`, `mobile_activity_logs`, `productivity_logs` | **0**  |

O banco tem dado real apenas nos espelhos importados de outros sistemas (`empresas_espelho` 58.286,
`contatos_empresa_espelho` 21.521, `produtos_espelho` 8.570, `produto_tecnicas_espelho` 3.824) e em
tabelas operacionais do Sentinela (`job_run_details` 16.266, `edge_function_logs` 7.078,
`rate_limit_logs` 0).

Ou seja: particionar por mês uma tabela que não recebe um único evento de coleta não economiza leitura
nem expurgo. O desenho de particionamento foi construído antes de a coleta existir em volume.

## Riscos de cada caminho

**Terminar** (apontar a escrita para as particionadas, leitores para as views, restaurar a automação):
exige tocar no `agent-collector`, no `mobile-collector` e nas telas; qualquer insert fora do intervalo
cai em `no partition of relation ... found for row`. Com a coleta em zero, o teste ponta a ponta
depende do agente desktop instalado em máquina real.

**Encerrar** (dropar os 4 pais, as 76 partições, as 4 views e a função): remove 85 objetos mortos,
98 policies que o `lints.md` já acusa como não otimizadas e 96 grants sem consumidor. Perde-se zero
dado — a medição acima prova que não há linha em nenhuma partição. O desenho continua inteiro no
histórico (`git log -- supabase/migrations | grep partitioned`), pronto para ser refeito **quando houver
volume que justifique**, com a automação de criação de partição no mesmo PR.

## Recomendação

**Encerrar agora.** O particionamento resolve um problema de volume que não existe; mantê-lo custa 85
objetos mortos, 98 policies e o risco de alguém religar pela metade (o caso que já aconteceu quando a
edge `create-monthly-partitions` foi apagada na #305 e a estrutura ficou órfã). Refazer quando a coleta
tiver dado real é mais barato do que manter uma estrutura que ninguém usa.

Isto é DDL em produção: fica registrado para a decisão do dono, não executado por agente.
