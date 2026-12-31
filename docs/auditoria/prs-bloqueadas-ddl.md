# PRs bloqueadas por DDL — parecer tecnico (24/12/2026)

Auditoria das 9 PRs abertas que contem migration de producao (Regra 8: DDL so vai a
producao com liberacao explicita do dono). Nenhuma foi mergeada ou alterada por
agente; o objetivo aqui e registrar o que cada uma entrega, o risco do DDL e o que
depende de que, para o dono decidir com informacao completa.

## Estado medido

Todas as 9 tem os required checks verdes (22 a 25 contextos). O `BEHIND` vem de
`strict: true` na branch protection, nao de falha. A unica checagem vermelha e o
`Supabase Preview`, que **nao e required** e aponta para projetos alheios
(`twderbasdeufalkrbcod`, `fvidjwyrrwsnmmxxbrhl`, `cqlopypwzrdrpkllezvf`) — ruido
conhecido, sem relacao com o conteudo das PRs.

## Migrations duplicadas entre PRs: nenhum conflito

Tres migrations aparecem repetidas em branches diferentes. Os arquivos sao **byte a
byte identicos** (SHA-256 conferido), entao a ordem de merge nao importa e o segundo
aplicar nao faz efeito:

| Migration                                     | Aparece em       | SHA-256 (prefixo) |
| --------------------------------------------- | ---------------- | ----------------- |
| `20261223140000_integration_mining.sql`       | #861, #864, #865 | `cbe25d25...`     |
| `20261223180000_sentimento_colaboracao.sql`   | #864, #865       | `83775c82...`     |
| `20261222220000_risco_de_saida_snapshots.sql` | #857, #859       | `dea1f46b...`     |

Todas usam `IF NOT EXISTS` / `drop policy if exists`, portanto idempotentes.

## Risco por PR

### Baixo risco — so adiciona

**#849 (LGPD, gravacao de tela)** — `alter table public.recording_sessions add
column if not exists` de duas colunas anulaveis (`consent_accepted_at`,
`consent_signer_name`) mais um indice parcial. Nao reescreve tabela, nao remove
nada, retrocompativel com o codigo atual.

O fix de comportamento ja funciona sem a migration: `desktop-agent/src/main.ts`
passou a exigir o aceite assinado na estacao (`isConsentValid`) antes de iniciar o
`ScreenRecorder`, e sem aceite registra aviso e bloqueia a captura. A migration
existe para **preservar a prova** (quando e quem assinou); sem ela o banco volta a
guardar apenas o booleano `consent_acknowledged`, sem rastro de quem consentiu.

### Risco medio — cria tabelas novas

- **#860 casos forenses** — 3 tabelas (`forensic_cases`, `forensic_case_events`,
  `forensic_case_activity`), 6 indices, RLS ligada, 9 policies por operacao, trigger
  de `updated_at` e trigger de trilha imutavel. GRANT + RLS + policy na mesma
  migration. A interface ja esta integrada: a aba e montada em
  `ForensicsPage.tsx:344`, a rota esta registrada em `AppRoutes.tsx:464`, o botao de
  criar caso tem handler e o hook `useForensicCases` cobre ler, criar, atualizar e
  registrar evento. Falta apenas o banco.
- **#861 integration mining** — 3 tabelas, 5 policies, 6 grants.
- **#863 coaching nudges** — 1 tabela, 2 policies, 2 grants.
- **#866 STIX/TAXII** — 1 tabela, 3 policies, 4 grants.
- **#857 risco de saida** — 1 tabela, 1 policy, 2 grants.
- **#868 EDR** — 1 tabela mais edge function `edr-sync` (com `edrRules` e testes
  proprios), hook, pagina, rota, entrada no sidebar e registro em
  `edge-functions.ts`. Feature completa esperando o DDL.

### Risco alto — remove objetos

**#852 (infra)** — altera `.github/workflows/deploy.yml` para que o deploy deixe de
aplicar migrations de branches nao mergeadas. Nao e DDL, mas mexe em CI e por isso
entra na Regra 8. Corrige um problema real: hoje uma branch em PR pode ter a
migration aplicada em producao antes do merge.

## Tabelas sem risco imediato, mas com divida LGPD

Ao auditar as branches abertas encontrei uma **regressao LGPD latente** que precisa
de atencao antes de qualquer merge:

A branch `resgate/20261223/copilot/feat-ligar-violacoes-colaborador-221222-2300-b96c286`
(4 commits, sem PR) altera `supabase/functions/_shared/lgpdPurge.ts` removendo
`keystroke_logs_partitioned`, `click_logs_partitioned`,
`mobile_activity_logs_partitioned` e `productivity_logs_partitioned` da lista de
tabelas expurgadas quando o titular pede exclusao de dados.

Essa remocao so faz sentido **depois** que a migration
`20261222210000_encerrar_particionamento_inertes.sql` da mesma branch rodar, porque
e ela que apaga essas tabelas com `DROP TABLE ... CASCADE`. A documentacao de
medicao (`docs/pendencias/2026-12-21-particionamento-medicao.md`) mostra `n_tup_ins =
0` nas 76 particoes e conclui que nada contem dado, **mas essa medicao e de
21/12/2026 e nao foi reconferida desde entao**.

Se o codigo entrar antes do DDL, e as tabelas continuarem existindo em producao,
o expurgo de um titular deixa de limpar o que estiver nelas — ou seja, uma resposta
de "dados excluidos" que nao excluiu tudo. Na pratica o risco de dado existir agora
e baixo (a medicao era zero), mas o desenho atual da branch acopla codigo e DDL de
forma que **nao pode ser separado**: ou entra inteiro na mesma publicacao, ou nao
entra.

**Recomendacao:** antes de liberar essa branch, reconferir em producao que as 4
tabelas pai e as 76 particoes estao vazias (`pg_stat_user_tables.n_tup_ins`), e
publicar codigo e migration juntos. Nao publicar o codigo sozinho.

## O que fica para o dono

1. Liberar #849 (aditivo, preserva prova LGPD).
2. Liberar as de criacao de tabela em sequencia: #857, #861, #863, #860, #866, #868.
   Nenhuma tem conflito com as outras.
3. Decidir sobre #852 (CI do deploy).
4. Decidir sobre a branch de resgate de particionamento: reconferir a medicao e
   publicar codigo + DDL juntos, ou arquivar a branch inteira.
