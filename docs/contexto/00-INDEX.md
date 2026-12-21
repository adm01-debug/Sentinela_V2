# CONTEXTO PARA AGENTES DE IA — ÍNDICE ÚNICO

> Gerado automaticamente por indice.py · 2026-12-21 17:03 UTC · HEAD `bdaa01eb5b` · Não edite à mão.

Um sistema, três fontes de verdade, três produtores independentes. **Leia este arquivo e vá direto à fonte certa.** Cada fato tem um dono: se duas fontes discordarem, vale o dono.

## Onde está cada coisa

| Preciso de… | Fonte (dona do fato) | Onde ler | Estado |
|---|---|---|---|
| Regras que não podem ser quebradas: RLS por operação, estados e transições, validações, fórmulas, prazos, erros de negócio, testes como especificação, inconsistências código×schema (NÃO VERIFICADO) e regras humanas (`manual/`) | **regras de negócio** | `docs/contexto/regras/07-REGRAS-DE-NEGOCIO.md` | ok · 0 min atrás |
| Tabelas, colunas, RLS/políticas, funções, triggers, cron, storage, lints — **como está em produção agora** | **banco real** | `docs/contexto/supabase/README.md` | parcial · 103 min atrás · ⚠️ 42 erro(s) de coleta no manifest (erros); seções reaproveitadas da coleta anterior; 42 seção(ões) com erro em errors.md; desatualizado há 1h43 |
| Rotas, telas, módulos, hooks, edge functions, grafo de dependências, testes, scripts, convenções | **código** | `docs/contexto/codigo/INDEX.md` | desatualizado · 314h atrás · ⚠️ desatualizado há 314h49; gerado no commit `2205b0d`, HEAD é `bdaa01e` |

## Ordem de leitura antes de qualquer tarefa ou planejamento

1. **regras de negócio** — Qualquer mudança de comportamento · Antes de criar status/valor/validação · Antes de planejar.
2. **banco real** — Vou tocar tabela/coluna/política/função SQL · Quero saber se algo existe de verdade no banco.
3. **código** — Vou mexer em tela/rota/hook/edge · Preciso saber onde uma coisa vive e quem a usa.

## Regras do protocolo

- Tabela/coluna/política existe? → **banco real**. Migrations do repo são histórico, não estado.
- Onde fica, quem chama, o que importa o quê? → **código**.
- Pode fazer isso? Qual estado vem depois? Qual o limite? → **regras de negócio** (inclui `manual/`, escrito por humanos, prioridade máxima).
- Item listado como **NÃO VERIFICADO** ou **inconsistência** em qualquer fonte: confirme na fonte dona antes de assumir.
- Nada aqui é editado à mão. Para registrar uma regra que só o negócio sabe, escreva em `manual/` da fonte de regras.

<details><summary>Arquivos de <b>banco real</b> (`docs/contexto/supabase/`)</summary>

- `docs/contexto/supabase/CHANGELOG.md`
- `docs/contexto/supabase/README.md`
- `docs/contexto/supabase/auth.md`
- `docs/contexto/supabase/cron-runs.md`
- `docs/contexto/supabase/cron.md`
- `docs/contexto/supabase/edge-functions.md`
- `docs/contexto/supabase/errors.md`
- `docs/contexto/supabase/extensions.md`
- `docs/contexto/supabase/foreign-servers.md`
- `docs/contexto/supabase/functions.md`
- `docs/contexto/supabase/grants.md`
- `docs/contexto/supabase/indexes.md`
- `docs/contexto/supabase/lints.md`
- `docs/contexto/supabase/manifest.json`
- `docs/contexto/supabase/migrations.md`
- `docs/contexto/supabase/policies.md`
- `docs/contexto/supabase/project-config.md`
- `docs/contexto/supabase/queues.md`
- `docs/contexto/supabase/realtime.md`
- `docs/contexto/supabase/relationships.md`
- `docs/contexto/supabase/roles.md`
- `docs/contexto/supabase/schemas.md`
- `docs/contexto/supabase/sequences.md`
- `docs/contexto/supabase/snapshot.json`
- `docs/contexto/supabase/stats.json`
- `docs/contexto/supabase/stats.md`
- `docs/contexto/supabase/storage.md`
- `docs/contexto/supabase/tables.md`
- `docs/contexto/supabase/tables/_supabase_internal_triggers.md`
- `docs/contexto/supabase/tables/public/achievements.md`
- `docs/contexto/supabase/tables/public/activity_logs.md`
- `docs/contexto/supabase/tables/public/agent_keys.md`
- `docs/contexto/supabase/tables/public/ai_analysis_reports.md`
- `docs/contexto/supabase/tables/public/alert_notification_settings.md`
- `docs/contexto/supabase/tables/public/app_categories.md`
- `docs/contexto/supabase/tables/public/app_config.md`
- `docs/contexto/supabase/tables/public/application_rules.md`
- `docs/contexto/supabase/tables/public/arquivo_gamification_leaderboard.md`
- `docs/contexto/supabase/tables/public/arquivo_productivity_metrics.md`
- `docs/contexto/supabase/tables/public/attendance_records.md`
- `docs/contexto/supabase/tables/public/audit_logs.md`
- `docs/contexto/supabase/tables/public/backup_probes.md`
- `docs/contexto/supabase/tables/public/badges.md`
- `docs/contexto/supabase/tables/public/behavioral_baselines.md`
- `docs/contexto/supabase/tables/public/benchmark_settings.md`
- `docs/contexto/supabase/tables/public/blocked_ips.md`
- `docs/contexto/supabase/tables/public/click_logs.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2025_12.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2026_01.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2026_02.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2026_03.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2026_04.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2026_05.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2026_06.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2026_07.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2026_08.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2026_09.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2026_10.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2026_11.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2026_12.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2027_01.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2027_02.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2027_03.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2027_04.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2027_05.md`
- `docs/contexto/supabase/tables/public/click_logs_partitioned_2027_06.md`
- `docs/contexto/supabase/tables/public/colaboradores_espelho.md`
- `docs/contexto/supabase/tables/public/companies.md`
- `docs/contexto/supabase/tables/public/company_rate_limit_overrides.md`
- `docs/contexto/supabase/tables/public/company_region_history.md`
- `docs/contexto/supabase/tables/public/company_regions.md`
- `docs/contexto/supabase/tables/public/compliance_controls.md`
- `docs/contexto/supabase/tables/public/compliance_evidence.md`
- `docs/contexto/supabase/tables/public/compliance_frameworks.md`
- `docs/contexto/supabase/tables/public/contatos_empresa_espelho.md`
- `docs/contexto/supabase/tables/public/cost_rates.md`
- `docs/contexto/supabase/tables/public/cron_secrets.md`
- `docs/contexto/supabase/tables/public/dashboard_layouts.md`
- `docs/contexto/supabase/tables/public/data_regions.md`
- … +189

</details>

<details><summary>Arquivos de <b>código</b> (`docs/contexto/codigo/`)</summary>

- `docs/contexto/codigo/INDEX.md`
- `docs/contexto/codigo/banco.json`
- `docs/contexto/codigo/baseline.json`
- `docs/contexto/codigo/componentes.json`
- `docs/contexto/codigo/convencoes.json`
- `docs/contexto/codigo/edge-functions.json`
- `docs/contexto/codigo/ferramentas.json`
- `docs/contexto/codigo/grafo-arestas.json`
- `docs/contexto/codigo/grafo-graphify.json`
- `docs/contexto/codigo/grafo.json`
- `docs/contexto/codigo/hooks.json`
- `docs/contexto/codigo/logica.json`
- `docs/contexto/codigo/manifest.json`
- `docs/contexto/codigo/modulos.json`
- `docs/contexto/codigo/rotas.json`
- `docs/contexto/codigo/scripts.json`
- `docs/contexto/codigo/testes.json`

</details>

<details><summary>Arquivos de <b>regras de negócio</b> (`docs/contexto/regras/`)</summary>

- `docs/contexto/regras/07-REGRAS-DE-NEGOCIO.md`
- `docs/contexto/regras/10-ACESSO-E-SEGURANCA.md`
- `docs/contexto/regras/11-GLOSSARIO-E-LACUNAS.md`
- `docs/contexto/regras/context.json`
- `docs/contexto/regras/manifest.json`
- `docs/contexto/regras/manual/README.md`
- `docs/contexto/regras/manual/TEMPLATE-regras-de-negocio.md`

</details>
