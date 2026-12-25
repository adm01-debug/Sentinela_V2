# CONTEXTO PARA AGENTES DE IA — ÍNDICE ÚNICO

> Gerado automaticamente por indice.py · 2026-12-24 07:50 UTC · HEAD `13fc58aafb` · Não edite à mão.

**Defasagem conhecida:** este índice foi gerado no commit `13fc58aafb`. A `main` avançou depois disso, então trate rotas/hooks/tabelas aqui listados como **ponto de partida, não como estado atual**. Confira na fonte dona antes de assumir: código no repositório, schema no banco real. Para regenerar, rode o gerador do AI Context Sync no commit atual.

Um sistema, três fontes de verdade, três produtores independentes. **Leia este arquivo e vá direto à fonte certa.** Cada fato tem um dono: se duas fontes discordarem, vale o dono.

## Onde está cada coisa

| Preciso de… | Fonte (dona do fato) | Onde ler | Estado |
|---|---|---|---|
| Regras que não podem ser quebradas: RLS por operação, estados e transições, validações, fórmulas, prazos, erros de negócio, testes como especificação, inconsistências código×schema (NÃO VERIFICADO) e regras humanas (`manual/`) | **regras de negócio** | `docs/contexto/regras/07-REGRAS-DE-NEGOCIO.md` | ok · 0 min atrás |
| Tabelas, colunas, RLS/políticas, funções, triggers, cron, storage, lints — **como está em produção agora** | **banco real** | `docs/contexto/supabase/README.md` | desatualizado · 107 min atrás · ⚠️ desatualizado há 1h47 |
| Rotas, telas, módulos, hooks, edge functions, grafo de dependências, testes, scripts, convenções | **código** | `docs/contexto/codigo/INDEX.md` | desatualizado · 377h atrás · ⚠️ desatualizado há 377h36; gerado no commit `2205b0d`, HEAD é `13fc58a` |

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
- `docs/contexto/supabase/edge-functions/acknowledge-violation/README.md`
- `docs/contexto/supabase/edge-functions/admin-invite-user/README.md`
- `docs/contexto/supabase/edge-functions/admin-remove-user/README.md`
- `docs/contexto/supabase/edge-functions/agent-collector/README.md`
- `docs/contexto/supabase/edge-functions/analyze-activity/README.md`
- `docs/contexto/supabase/edge-functions/award-gamification-points/README.md`
- `docs/contexto/supabase/edge-functions/behavior-pattern/README.md`
- `docs/contexto/supabase/edge-functions/behavioral-baseline-builder/README.md`
- `docs/contexto/supabase/edge-functions/check-geofence/README.md`
- `docs/contexto/supabase/edge-functions/data-retention-enforcer/README.md`
- `docs/contexto/supabase/edge-functions/delete-user-data/README.md`
- `docs/contexto/supabase/edge-functions/dlp-incident-report/README.md`
- `docs/contexto/supabase/edge-functions/dlp-policy-sync/README.md`
- `docs/contexto/supabase/edge-functions/escalate-dispute-sla/README.md`
- `docs/contexto/supabase/edge-functions/expire-recordings/README.md`
- `docs/contexto/supabase/edge-functions/export-data/README.md`
- `docs/contexto/supabase/edge-functions/generate-insights/README.md`
- `docs/contexto/supabase/edge-functions/generate-report/README.md`
- `docs/contexto/supabase/edge-functions/get-mapbox-token/README.md`
- `docs/contexto/supabase/edge-functions/health-check/README.md`
- `docs/contexto/supabase/edge-functions/ingest-file-transfer/README.md`
- `docs/contexto/supabase/edge-functions/live-view-agent/README.md`
- `docs/contexto/supabase/edge-functions/live-view-authorize/README.md`
- `docs/contexto/supabase/edge-functions/mcp-query/README.md`
- `docs/contexto/supabase/edge-functions/mobile-collector/README.md`
- `docs/contexto/supabase/edge-functions/natural-language-query/README.md`
- `docs/contexto/supabase/edge-functions/notify-dispute-decision/README.md`
- `docs/contexto/supabase/edge-functions/notify-new-device/README.md`
- `docs/contexto/supabase/edge-functions/ocr-screenshot/README.md`
- `docs/contexto/supabase/edge-functions/pending-employee-violations/README.md`
- `docs/contexto/supabase/edge-functions/predict-anomaly/README.md`
- `docs/contexto/supabase/edge-functions/process-violation-alert/README.md`
- `docs/contexto/supabase/edge-functions/rate-limit-logs/README.md`
- `docs/contexto/supabase/edge-functions/risk-score-calculator/README.md`
- `docs/contexto/supabase/edge-functions/scim-v2/README.md`
- `docs/contexto/supabase/edge-functions/send-email-notification/README.md`
- `docs/contexto/supabase/edge-functions/send-password-reset/README.md`
- `docs/contexto/supabase/edge-functions/send-push-notification/README.md`
- `docs/contexto/supabase/edge-functions/send-scheduled-report/README.md`
- `docs/contexto/supabase/edge-functions/send-slack-notification/README.md`
- `docs/contexto/supabase/edge-functions/send-webhook/README.md`
- `docs/contexto/supabase/edge-functions/send-whatsapp/README.md`
- `docs/contexto/supabase/edge-functions/siem-forwarder/README.md`
- `docs/contexto/supabase/edge-functions/slack-dlq-bulk-replay/README.md`
- `docs/contexto/supabase/edge-functions/slack-dlq-replay/README.md`
- `docs/contexto/supabase/edge-functions/slack-fallback-test/README.md`
- `docs/contexto/supabase/edge-functions/slack-mttr-monitor/README.md`
- `docs/contexto/supabase/edge-functions/slack-notify/README.md`
- `docs/contexto/supabase/edge-functions/slack-weekly-digest/README.md`
- `docs/contexto/supabase/edge-functions/smart-recommendations/README.md`
- `docs/contexto/supabase/edge-functions/sso-provision/README.md`
- `docs/contexto/supabase/edge-functions/summarize-activity/README.md`
- `docs/contexto/supabase/edge-functions/sync-fonte-externa/README.md`
- `docs/contexto/supabase/edge-functions/sync-whatsapp-templates/README.md`
- `docs/contexto/supabase/edge-functions/trend-forecasting/README.md`
- `docs/contexto/supabase/edge-functions/upload-recording-chunk/README.md`
- `docs/contexto/supabase/edge-functions/validate-agent-key/README.md`
- `docs/contexto/supabase/edge-functions/verify-report/README.md`
- `docs/contexto/supabase/edge-functions/webrtc-ice-config/README.md`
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
- … +168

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
