# Agente desktop (Electron) — referência para agentes

Ler quando mexer em `desktop-agent/`, no workflow `desktop-build.yml` ou na coleta feita na máquina
do funcionário.

| O que | Valor |
|---|---|
| Pacote | `sentinela-agent` 1.0.0 (`desktop-agent/package.json`) — **não é workspace do root**, tem `package.json` e `tsconfig.json` próprios |
| Stack | Electron 28 + `electron-vite` 2 + `electron-builder` 24, TypeScript 5.3 |
| Build | `electron-vite build && electron-builder --win` — **Windows-only** |
| Instalador | NSIS com `requestedExecutionLevel: requireAdministrator` |
| Canal de update | `publish: { provider: generic, url: https://releases.sentinela.app/agent }` — **nenhum pipeline publica aí** |
| Backend que ele chama | `https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1` (`desktop-agent/src/config.ts`, com `SENTINELA_API_URL` como override) — **o mesmo projeto do front e do CLI** desde a #154 (`docs/agentes/banco.md`) |
| Coleta | 20 arquivos TS em `desktop-agent/src/`: `screenRecorder`, `keystroke`, `appTracker`, `idleDetector`, `usbBlocker`, `printScreenBlocker`, `dlp/dlpEngine`, `dlp/clipboardDLP`, `dataSender`, `autoUpdater` |
| Intervalo de screenshot | `SCREENSHOT_INTERVAL_MS: 5 * 60 * 1000` (5 min), qualidade 80 (`src/config.ts`) |

## Estado do build (conferido no `main`)

- `desktop-agent/package-lock.json` existe e o workflow roda `npm ci --ignore-scripts`, com
  `node-version: "20"` — igual ao `.nvmrc`. O comentário antigo que dizia "não pode passar" descrevia
  o estado anterior ao lockfile e não vale mais.
- A matriz (`ubuntu-latest`, `windows-latest`, `macos-latest`) roda `electron-vite build` (typecheck do
  bundle) e depois `electron-builder --dir` **no sistema do runner** — três empacotamentos reais, um por
  OS. A entrega de instalador `.exe/.dmg/.AppImage/.deb` sobe como artefato do mesmo job (PR #533).
- `scripts/update-desktop-deps.sh` é chamado manualmente pelo fluxo de `docs/DEPENDENCY_UPDATES.md`;
  não é órfão.

## Regras

1. O agente roda na máquina do funcionário, como administrador, e captura tela/teclas. **Mudança no
   que é coletado é decisão de negócio** — chame o dono.
2. O endpoint do agente aponta para `jgnmwvzephsozsqmcpzb`, o mesmo projeto do front, desde a #154, e
   `SENTINELA_API_URL` permite override. Trocar o default redireciona telemetria de todas as instalações
   ativas — é decisão de negócio.
3. Build e publicação do instalador são manuais hoje. Não prometa release do agente por merge.
4. O front tem telas de live view (`supabase/functions/live-view-authorize`, `webrtc-ice-config`,
   `docs/agent/live-view.md`) que dependem do agente estar instalado e pareado — não é testável só
   pelo front.
