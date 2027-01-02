# Agente desktop (Electron) — referência para agentes

Ler quando mexer em `desktop-agent/`, no workflow `desktop-build.yml` ou na coleta feita na máquina
do funcionário.

| O que                   | Valor                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pacote                  | `sentinela-agent` 1.0.0, `private: true`, com `package.json`, `package-lock.json`, `tsconfig.json`, `electron.vite.config.ts` e `vitest.config.ts` próprios em `desktop-agent/`. O root **não declara `workspaces`**, então nada do root governa o agente                                                                                                                                          |
| Stack                   | Electron 28 + `electron-vite` 2 + `electron-builder` 24, TypeScript 5.3, Vitest 2                                                                                                                                                                                                                                                                                                                  |
| Build local             | `npm run build` = `electron-vite build && electron-builder --win`; `build:mac`, `build:linux` e `build:dir` para os outros alvos                                                                                                                                                                                                                                                                   |
| Build no CI             | `desktop-build.yml`: matriz `ubuntu-latest, windows-latest, macos-latest`, Node **20** fixado, `npm ci --ignore-scripts` + `npm run typecheck`, depois `electron-builder --<os> --<arch> --config.<os>.target=<alvo> --publish never`                                                                                                                                                              |
| Instaladores            | Windows: NSIS (`requestedExecutionLevel: requireAdministrator`); macOS: `dmg` + `pkg` (`hardenedRuntime`, `resources/entitlements.mac.plist`); Linux: `AppImage` + `deb` (`scripts/postinst.sh` como `afterInstall`) + `rpm`                                                                                                                                                                       |
| Nome exibido            | `productName: "Sentinela-Agent"` — **sem espaço** desde a PR #591, condição para o alvo `rpm`                                                                                                                                                                                                                                                                                                      |
| Canal de update         | `publish: { provider: generic, url: https://releases.sentinela.app/agent }` gera o `app-update.yml` que o `AutoUpdaterService` consulta, mas **nenhum workflow publica nessa URL**: o CI usa `--publish never` e só sobe artefato de 30 dias. Na prática o auto-update nunca encontra versão nova                                                                                                  |
| Backend que ele chama   | `https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1`, com `SENTINELA_API_URL` como override (`src/config.ts:2-5`) — **é o projeto de produção**, o mesmo do front, do CLI e dos workflows (`docs/agentes/banco.md:11`)                                                                                                                                                                          |
| Coleta                  | `desktop-agent/src/services/`: `screenshot`, `ocrService`/`ocrTesseract`/`ocrCloud`, `screenRecorder`, `keystroke`, `appTracker`, `idleDetector`, `usbBlocker`, `printScreenBlocker`, `fileTransferWatcher`, `displayServer`/`portalScreenshot` (Wayland), `dlp/` (`dlpEngine`, `clipboardDLP`), `privacy/`, `violationNotifier`, `dataSender`, `auth`, `onboarding`, `permissions`, `autoUpdater` |
| Intervalo de screenshot | `SCREENSHOT_INTERVAL_MS: 5 * 60 * 1000` (5 min), qualidade 80 (`src/config.ts`)                                                                                                                                                                                                                                                                                                                    |

## Gravacao continua de tela

Decisao de negocio aprovada: a tela do colaborador e **gravada continuamente** durante a sessao de
monitoramento. O prazo de retencao fica registrado em `data_retention_policies` (`data_type = recordings`),
mas o **descarte automatico esta pausado** por decisao da empresa: o cron `expire-recordings` saiu da
agenda (`20261221120000_limpezas_automaticas_fora_da_agenda.sql`), entao a gravacao nao e apagada sozinha.

- `src/services/screenRecorder.ts` - dono do ciclo: abre a janela oculta, calcula SHA-256, mantem fila
  com retry e faz upload em `upload-recording-chunk` (chave de agente em `x-agent-key`). Limite local de
  60 trechos e `MAX_RETRIES` tentativas por trecho.
- `renderer/recording-capture.html` - captura de fato (`getUserMedia` + `MediaRecorder`, WebM VP8, 800
  kbps, 8 fps, 1280x720). Precisa ser renderer porque essas APIs nao existem no processo principal.
- Trecho padrao de 60 s (`RECORDING_SEGMENT_SECONDS`): uma queda do agente perde no maximo um trecho.
- Sessao morta no servidor (404/409 - o cron `expire-recordings` fecha `recording` parada ha 15 min, e continua agendado mesmo com o resto fora da agenda) faz
  o agente descartar o id e abrir sessao nova, em vez de ficar preso.
- O colaborador e avisado por notificacao do sistema na primeira gravacao e o tooltip do tray passa a
  mostrar "(tela gravada)" enquanto durar.
- `SENTINELA_RECORDING_ENABLED=false` desliga. **Desligar e decisao de negocio** (a UI
  `/admin/session-recordings` fica vazia).
- Prova em maquina real: **NAO VERIFICADO**. Typecheck, testes e build empacotado cobrem a fiacao, mas
  `getUserMedia` de tela e o upload real so se confirmam com o instalador rodando.

## O que esta pendente

- **Live View existe no lado-agente, mas nunca foi testado com instalador real.** O contrato em
  `docs/agent/live-view.md` (canal Realtime `live-view:{agent_id}`, mensagens
  `offer`/`answer`/`ice`/`consent`/`declined`/`metrics`/`bye`, overlay de consentimento não-fechável,
  teto de 30 min) é atendido por `supabase/functions/live-view-agent`,
  `desktop-agent/src/services/liveView.ts` (+ `liveViewProtocol.ts`) e os overlays
  `renderer/live-view-consent.html` / `renderer/live-view-signal.html`. O que falta é a **prova em máquina
  real**: parear um agente, abrir a sessão pelo `src/pages/LiveViewPage.tsx` (`src/routes/AppRoutes.tsx:684`,
  `src/hooks/useLiveViewSession.ts`) e confirmar que o vídeo sobe com `turn:`/STUN de produção. Typecheck e
  testes unitários do protocolo não cobrem `desktopCapturer`, permissão de mídia nem ICE real.
- **`.rpm` falha por incompatibilidade upstream.** `fpm` 1.9.3 (binário fixo que o electron-builder
  baixa) × `rpm` 6 do `ubuntu-latest` devolve "File not found" para cada entrada do `%files`. O passo
  é soft-fail (`|| echo "::warning::"`), então `deb` e `AppImage` saem normalmente e o Desktop Build
  não fica vermelho. Já descartados como causa: path com espaço (resolvido na PR #591) e o
  `%undefine __check_files` comentado no spec gerado.
- **Auto-update sem feed** — ver a tabela: o serviço sobe, procura, loga erro e segue rodando.

## Regras

1. O agente roda na máquina do funcionário, como administrador, e captura tela/teclas. **Mudança no
   que é coletado é decisão de negócio** — chame o dono.
2. O endpoint aponta para o projeto de produção, com `SENTINELA_API_URL` como override. Mexer nesse
   valor redireciona a telemetria de todas as instalações ativas — decisão do dono.
3. O CI valida typecheck e empacotamento nos três sistemas, e **não publica release**. Release do
   agente continua manual: não prometa release por merge.
4. Antes de afirmar que o agente contempla uma função do front, abra o código do agente: `docs/agent/*`
   descreve contratos, não o que já está implementado.
5. Os HTML fora do bundle (`renderer/violation-overlay.html`, `permission-onboarding.html`,
   `live-view-*.html`) moram em `desktop-agent/renderer/` e só chegam ao pacote porque
   `electron.vite.config.ts` os copia via `publicDir` para `dist/renderer/`. Carregue sempre por
   `path.join(__dirname, "../renderer/<arquivo>.html")` — `../../renderer` sai do pacote e a janela
   abre em branco. `src/services/rendererAssets.test.ts` guarda essa regra.
