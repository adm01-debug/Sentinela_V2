# Q1 2026 — Breakdown de User Stories

Detalhamento dos épicos do Q1 2026 (Foundation P0). Cada user story segue formato INVEST com critérios de aceitação.

---

## Épico DLP F2 — OCR Local + Redação Automática

### US-F2-01 — Integração Tesseract.js no agente

**Como** agente desktop, **quero** extrair texto de screenshots localmente, **para** detectar dados sensíveis sem enviar imagem ao servidor.

- [x] Worker pool de 2 instâncias `tesseract.js` (por/eng) (`ocrTesseract.ts`, `POOL_SIZE = 2`)
- [x] API `ocrService.extract(buffer): {text, words: [{bbox, confidence}]}`
- [ ] Latência P95 <800ms para 1920×1080 _(medida no card de telemetria; falta o número em hardware real)_
- [x] Telemetria de latência reportada ao backend (`ocr_ms` em `screen_captures`)

### US-F2-02 — Pipeline OCR → DLP Engine

**Como** sistema, **quero** rodar `dlpEngine.scan()` no texto extraído, **para** identificar matches antes do upload.

- [x] Integração com `ScreenshotService` existente
- [x] Retorno de matches com bounding boxes
- [x] Logs estruturados para debug

### US-F2-03 — Redação automática (blur)

**Como** sistema, **quero** aplicar blur nos retângulos sensíveis via `sharp`, **para** evidência subir já redatada.

- [x] Módulo de redação em `screenshot.ts` (`applyPrivacy` + `redactImage`, blur por bbox em `screenshotRedactor.ts`)
- [x] Hash da imagem original mantido em metadata (`screen_captures.original_hash`, SHA-256 do buffer cru)
- [x] Imagem redatada substitui original na fila de upload

### US-F2-04 — Configuração e fail-open

**Como** admin, **quero** configurar `OCR_MAX_IMAGE_MP` e modo fail-open, **para** controlar performance.

- [x] `CONFIG.OCR_ENABLED`, `CONFIG.OCR_MAX_IMAGE_MP`
- [x] Flag `dlp_unverified=true` em screenshots quando OCR falha (`screen_captures.dlp_unverified`)
- [x] Documentação em `docs/DESKTOP_AGENT.md`

---

## Épico DLP F3 — Fingerprinting + Cloud OCR Fallback

### US-F3-01 — Upload de documento sigiloso

**Como** admin, **quero** enviar PDF/DOCX confidencial, **para** o sistema gerar hashes SHA-256 chunked.

- [x] Página `/admin/dlp/fingerprints` com upload
- [ ] Edge function `dlp-fingerprint-upload` extrai texto e gera chunks de 256B _(nao necessaria enquanto o hashing roda no navegador: o texto do documento nao sai do cliente)_
- [x] Hashes gravados em `dlp_fingerprints` (grava pelo cliente, sem edge function)

### US-F3-02 — Matcher de fingerprints no agente

**Como** agente, **quero** comparar conteúdo de clipboard/OCR contra fingerprints, **para** detectar vazamento de docs registrados.

- [x] Módulo `fingerprintMatcher.ts` com rolling hash
- [x] Cache local de fingerprints sincronizado via `policySync`
- [x] Match → incidente severity=critical

### US-F3-03 — Cloud OCR fallback (Gemini Vision)

**Como** sistema, **quero** acionar `ocr-screenshot` (Gemini) quando local falha, **para** garantir cobertura.

- [x] Acionado se `confidence < 60` ou imagem >2MP (`OCR_CLOUD_MIN_CONFIDENCE = 60`)
- [x] Reuso da edge function existente `ocr-screenshot`
- [x] Métrica de % de fallbacks reportada (card de telemetria OCR: em nuvem + motivos)

---

## Épico DLP F4 — Dashboard Analytics + Incidentes

### US-F4-01 — Widget DLP no dashboard

**Como** admin, **quero** ver KPIs DLP no dashboard principal, **para** monitorar saúde do programa.

- [x] Top 5 classifiers acionados (7d)
- [x] Total bloqueios vs. alertas
- [x] Trend de incidentes (sparkline)

### US-F4-02 — Integração com `alert-engine`

**Como** sistema, **quero** que incidentes DLP gerem alertas via canais existentes (email, push, WhatsApp).

- [x] Trigger em `dlp_incidents` invoca `process-violation-alert`
- [x] Templates específicos pt-BR/en-US/es para DLP
- [x] Severity → canal (critical → todos, low → só dashboard)

---

## Épico macOS Agent

### US-MAC-01 — Build Electron universal

- [x] Targets `darwin-x64` + `darwin-arm64` no `electron-builder`
- [ ] Notarization via Apple Developer ID _(exige conta Apple Developer e certificado — pendência do dono)_
- [x] DMG + .pkg distributables

### US-MAC-02 — Permissões macOS

- [x] Solicitar Screen Recording (TCC)
- [x] Solicitar Accessibility (clicks/keystrokes)
- [x] UI guiada de onboarding com instruções por permissão (`renderer/permission-onboarding.html`)

### US-MAC-03 — QA em hardware real

- [ ] Testes em ≥1 Intel Mac e ≥1 Apple Silicon (não verificado: sem hardware Apple)
- [ ] Validação de captura, clipboard, idle detection
- [x] Documentação de troubleshooting _(docs/troubleshooting.md, seção macOS/Linux)_

---

## Épico Linux Agent

### US-LIN-01 — Pacotes .deb / .rpm / AppImage

- [x] `electron-builder` config para Ubuntu/Debian, RHEL/Fedora
- [x] AppImage portátil para distros não suportadas
- [ ] Repositório APT/YUM (opcional Q1, obrigatório Q2) — depende de hospedagem e assinatura do `publish.url`

### US-LIN-02 — Suporte Wayland + X11

- [x] Detecção automática de display server (`services/displayServer.ts`)
- [x] Captura via `xdg-desktop-portal` (Wayland) ou `screenshot-desktop` (X11) — `services/portalScreenshot.ts` chama o portal via D-Bus (portal real não verificado em hardware)
- [x] Fallback documentado (`docs/AGENTE_MACOS_LINUX.md`)

### US-LIN-03 — Auto-start systemd

- [x] Unit file `sentinela-agent.service`
- [x] Instalação automática no postinst do .deb/.rpm (`scripts/postinst.sh`, `scripts/install-systemd.sh`)
- [x] Logs em `journalctl`

---

## Cronograma Q1

| Semana | Foco                                     |
| ------ | ---------------------------------------- |
| 1-2    | DLP F2 (OCR + redação)                   |
| 3-4    | DLP F3 (fingerprinting + cloud fallback) |
| 5-6    | DLP F4 (dashboard + alertas)             |
| 7-9    | macOS Agent                              |
| 10-12  | Linux Agent + QA cruzado                 |
| 13     | Demo Q1 + retrospectiva                  |

---

### Situação real (2026-12-06)

O código do escopo F2, F3 e do agente macOS/Linux está entregue. O que resta **não é desenvolvimento** — depende de conta, hardware ou custo do dono:

| Item                                      | Bloqueio                                                                                           |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------- |
| US-F2-01 — P95 do OCR < 800 ms            | falta medir em máquina real (o card de telemetria já mostra o número quando houver capturas)       |
| US-MAC-01 — notarização                   | conta Apple Developer + certificado Developer ID                                                   |
| US-MAC-03 — QA em hardware                | um Mac Intel e um Apple Silicon                                                                    |
| US-LIN-01 — repositório APT/YUM           | hospedagem e assinatura de pacote                                                                  |
| US-LIN-02 — portal do Wayland em produção | validar numa sessão Wayland real (o código já cai para `screenshot-desktop` quando o portal falha) |

Nada disso impede o uso do sistema: o agente funciona sem notarização (usuário confirma o app na primeira abertura) e sem repositório de pacotes (instalação por `.deb`/`.rpm`/AppImage baixado).
