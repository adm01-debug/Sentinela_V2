# Auditoria de branches remotas — 31/12/2026

Retrato de 31/12/2026 às 12:42 UTC (09:42 em Brasília), contra a `main` em
`d8123a0248fb8e46d86940248e1a52ad4811fa2d` (árvore `13dc3d0d9e2d1af66b68b82122b54f04d1eec0fe`).
Substitui a primeira versão deste arquivo, medida às 11:44 UTC (PR #1071). Outras sessões seguem trabalhando no
repositório, então branches criadas depois desse horário não aparecem aqui.

**Resultado: a auditoria não excluiu nenhuma branch de outro agente.** Todas as que existem além da `main`
receberam commit nas últimas 24h e têm conteúdo que a `main` não tem. Pela regra da auditoria, são ATIVAS e não
foram tocadas.

## Veredito

Uma branch só estaria incorporada com `git rev-list --count origin/main..B` igual a 0, ou com
`git merge-tree --write-tree origin/main B` devolvendo a mesma árvore da `main`.

### `contexto` — ATIVA

- Ponta: `cf97373eb3697018a2e41ee7129469f19ecd571d`, 31/12 12:32 UTC, `github-actions[bot]`.
- Commits à frente / atrás: 5 / 15794. PR: nenhuma.
- `merge-tree`: saída 128, `refusing to merge unrelated histories` (sem ancestral comum).
- Resíduo: 162 arquivos, sendo 148 PENDENTES, 12 INCORPORADOS e 2 OBSOLETOS. Lista completa no anexo.
- É gerada a cada 30 minutos por `.github/workflows/contexto.yml:39`, e a linha 6 do mesmo arquivo proíbe
  mergeá-la na `main`. Deve continuar existindo mesmo depois de 24h sem commit.

### `copilot/fix-e045-camadas-overlay-31011-1035` — ATIVA

- Ponta: `26b69d7fc8eea79a92120b4adf230f9b4048f9bc`, 31/12 12:40 UTC, `adm01-debug`.
- Commits à frente / atrás: 1 / 1. PR: #1075, aberta por outra sessão.
- `merge-tree`: saída 0, árvore `2c6675ec5d73cee4cb3c94c3de089c34482ce662`, diferente da `main`.
- PENDENTE: 14 arquivos em `src/`, nenhum igual na `main`. Ordena as camadas de menu, janela, dica e aviso.

### `copilot/fix-e047-reserva-fonte-31011-1030` — ATIVA

- Ponta: `8dbf6906956100e4c54000c63a844ca82b7ac29b`, 31/12 12:31 UTC, `adm01-debug`.
- Commits à frente / atrás: 1 / 1. PR: #1074, aberta por outra sessão.
- `merge-tree`: saída 0, árvore `1fd8575bbc4c41796c700521dad7f57a7f8dcf5e`, diferente da `main`.
- PENDENTE: 2 linhas em `src/index.css`, que dão fontes de reserva ao Geist.

### `copilot/fix-e062-margem-icone-botao-010100` — ATIVA

- Ponta: `17ab045fe4154c56c7ef46f7a42ab169827157dc`, 31/12 12:01 UTC, `adm01-debug`.
- Commits à frente / atrás: 1 / 1. PR: #1072, aberta por outra sessão.
- `merge-tree`: saída 0, árvore `19a162cb3356394d8c6106604034f90931358d68`, diferente da `main`.
- PENDENTE: 109 arquivos, todos em `src/`, e nenhum está igual na `main`. Ajusta o espaço entre ícone e texto
  dos botões, a partir de `src/components/ui/button.tsx`.

### `copilot/chore-plano150-e150-fechada-010100` — EXCLUÍDA no merge, por outra sessão

- Última ponta: `feb469766df07dcd20b96fa86d194cf9e27e81fd`. PR: #1070, mergeada às 12:41 UTC fora desta auditoria.
- Nada se perdeu: a única linha pendente está na `main`, em `docs/auditoria-design/PLANO-150.md:229` (`[x] E150`),
  pelo commit `d8123a024`.

### Branches desta auditoria

- `claude/chore-auditoria-branches-261231-0845`, ponta `6a36a628ce05958432a8827c8b0b20f13aee10ed`: EXCLUÍDA no
  merge da PR #1071; o conteúdo entrou na `main` em `adfafb152`.
- `claude/chore-auditoria-branches-final-261231-0923`: traz esta versão (PR #1073) e é apagada no próprio merge.

## Limite da prova: banco de produção

A consulta direta ao banco está **NÃO VERIFICADA**. O conector do Sentinela e a API do Supabase responderam 401
(`Invalid access token`), e o conector geral respondeu sem permissão. A prova usada foi o deploy de produção de
31/12 (run 52959553378, projeto `jgnmwvzephsozsqmcpzb`):

- job `migrate`: `Remote database is up to date.`, ou seja, as migrations da `main` constam como aplicadas;
- job `deploy-functions`: publicou `coaching-nudge`, `edr-sync`, `indicadores-360`, `ingest-collaboration-event` e
  `stix-taxii`, as 5 edge functions descritas só na `contexto`.

Nenhuma exclusão dependeu dessa consulta.

## Achados fora do escopo

- O site de produção (`https://sentinela-v2.vercel.app`) responde 503 com `DEPLOYMENT_PAUSED`. Por isso os
  workflows `Deploy` e `Performance` terminam vermelhos na `main`.
- `.github/workflows/deploy.yml` roda em todo push na `main`, sem filtro de caminho: uma mudança só de
  documentação republica as edge functions em produção.

## Anexo: resíduo da `contexto`, arquivo por arquivo

Para refazer, com os hashes de cada arquivo:

```bash
git diff --raw --no-renames --diff-filter=AM d8123a024 cf97373eb
```

### INCORPORADO (12)

Mesmo SQL em `supabase/migrations/` da `main`, comparado sem comentários, espaços e ponto e vírgula. Em
`docs/contexto/supabase/migrations/`:

- `20261222220000_risco_de_saida_snapshots.sql`
- `20261223120000_casos_forenses.sql`
- `20261223140000_integration_mining.sql`
- `20261223160000_coaching_nudges.sql`
- `20261223180000_sentimento_colaboracao.sql`
- `20261223190000_stix_taxii_compartilhamento.sql`
- `20261223193000_edr_xdr_console_de_endpoint.sql`
- `20261226210000_pausa_rotinas_de_expurgo.sql`
- `20261230010000_porta_indicadores_360_sentinela.sql`
- `20261230100000_porta_indicadores_360_chave_do_promo_360.sql`
- `20261230120000_vigia_indicadores_360.sql`
- `20270101010000_recusa_chave_360_devolvida.sql`

### OBSOLETO (2)

Versões antigas da própria `main`, que a branch guarda até o robô publicar de novo:

- `docs/garimpo/INVENTARIO.md`, substituído em `a8f31f5f6`.
- `docs/auditoria-design/PLANO-150.md`, substituído em `d8123a024`.

### PENDENTE, ausente na `main` (40)

README em `docs/contexto/supabase/edge-functions/<nome>/` (5):

- `coaching-nudge`, `edr-sync`, `indicadores-360`, `ingest-collaboration-event`, `stix-taxii`

Funções em `docs/contexto/supabase/functions/public/` (21):

- `coaching_nudges_touch__12ae32cb1ec02d01.sql`
- `collaboration_event_score__600e609c81744229.sql`
- `collaboration_network__bf0a48cc58e84eed.sql`
- `collaboration_people__bf0a48cc58e84eed.sql`
- `collaboration_purge__1e3a0e24ae48d77c.sql`
- `collaboration_sentiment__bf0a48cc58e84eed.sql`
- `collaboration_sentiment_daily__bf0a48cc58e84eed.sql`
- `collaboration_settings_for__34ef17a40e0f6220.sql`
- `collaboration_touch__12ae32cb1ec02d01.sql`
- `edr_expurgar_antigas__90794832e0851baa.sql`
- `edr_resumo__27a94f2e120d02b9.sql`
- `edr_violacoes_correlacionaveis__43f62c627f285222.sql`
- `forensic_cases_registrar_activity__12ae32cb1ec02d01.sql`
- `forensic_cases_touch_updated_at__12ae32cb1ec02d01.sql`
- `indicadores_360_registrar_recusa__12ae32cb1ec02d01.sql`
- `indicadores_360_sentinela__db8efbf7a6f9506d.sql`
- `indicadores_360_vigia__12ae32cb1ec02d01.sql`
- `ip_vira_indicador__7f3848ed05be5a11.sql`
- `registrar_vigia_indicadores_360__12ae32cb1ec02d01.sql`
- `threat_intel_resumo__43f62c627f285222.sql`
- `threat_intel_violacoes__43f62c627f285222.sql`

Tabelas em `docs/contexto/supabase/tables/public/` (14):

- `attrition_risk_snapshots.md`, `coaching_nudges.md`, `collaboration_connectors.md`
- `collaboration_events.md`, `collaboration_settings.md`, `edr_acoes.md`, `edr_consoles.md`
- `edr_deteccoes.md`, `forensic_case_activity.md`, `forensic_case_events.md`, `forensic_cases.md`
- `indicadores_360_chaves.md`, `indicadores_360_leituras.md`, `threat_intel_settings.md`

### PENDENTE, versão mais nova que a da `main` (108)

A versão da branch nunca esteve no histórico da `main`.

Em `docs/contexto/` (1):

- `00-INDEX.md`

Em `docs/contexto/codigo/` (16):

- `INDEX.md`, `banco.json`, `baseline.json`, `componentes.json`, `convencoes.json`, `edge-functions.json`
- `ferramentas.json`, `grafo-arestas.json`, `grafo.json`, `hooks.json`, `logica.json`, `manifest.json`
- `modulos.json`, `rotas.json`, `scripts.json`, `testes.json`

Em `docs/contexto/regras/` (6):

- `.state.json`, `07-REGRAS-DE-NEGOCIO.md`, `10-ACESSO-E-SEGURANCA.md`, `11-GLOSSARIO-E-LACUNAS.md`
- `context.json`, `manifest.json`

Em `docs/contexto/supabase/` (23):

- `CHANGELOG.md`, `README.md`, `cron-runs.md`, `cron.md`, `edge-functions.md`, `extensions.md`
- `functions.md`, `grants.md`, `indexes.md`, `lints.md`, `manifest.json`, `migrations.md`, `policies.md`
- `project-config.md`, `relationships.md`, `sequences.md`, `snapshot.json`, `stats.json`, `stats.md`
- `tables.md`, `triggers.md`, `types-enums.md`, `views.md`

Em `docs/contexto/supabase/tables/public/` (3):

- `companies.md`, `employees.md`, `settings_audit_log.md`

README em `docs/contexto/supabase/edge-functions/<nome>/` (59):

- `acknowledge-violation`, `admin-invite-user`, `admin-remove-user`, `agent-collector`
- `analyze-activity`, `award-gamification-points`, `behavior-pattern`, `behavioral-baseline-builder`
- `check-geofence`, `data-retention-enforcer`, `delete-user-data`, `dlp-incident-report`
- `dlp-policy-sync`, `escalate-dispute-sla`, `expire-recordings`, `export-data`, `generate-insights`
- `generate-report`, `get-mapbox-token`, `health-check`, `ingest-file-transfer`, `live-view-agent`
- `live-view-authorize`, `mcp-query`, `mobile-collector`, `natural-language-query`
- `notify-dispute-decision`, `notify-new-device`, `ocr-screenshot`, `pending-employee-violations`
- `predict-anomaly`, `process-violation-alert`, `rate-limit-logs`, `risk-score-calculator`, `scim-v2`
- `send-email-notification`, `send-password-reset`, `send-push-notification`, `send-scheduled-report`
- `send-slack-notification`, `send-webhook`, `send-whatsapp`, `siem-forwarder`, `slack-dlq-bulk-replay`
- `slack-dlq-replay`, `slack-fallback-test`, `slack-mttr-monitor`, `slack-notify`, `slack-weekly-digest`
- `smart-recommendations`, `sso-provision`, `summarize-activity`, `sync-fonte-externa`
- `sync-whatsapp-templates`, `trend-forecasting`, `upload-recording-chunk`, `validate-agent-key`
- `verify-report`, `webrtc-ice-config`
