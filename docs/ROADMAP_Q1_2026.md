# Q1 2026 — Breakdown de User Stories

Detalhamento dos épicos do Q1 2026 (Foundation P0). Cada user story segue formato INVEST com critérios de aceitação.

---

## Épico DLP F2 — OCR Local + Redação Automática

### US-F2-01 — Integração Tesseract.js no agente

**Como** agente desktop, **quero** extrair texto de screenshots localmente, **para** detectar dados sensíveis sem enviar imagem ao servidor.

- [ ] Worker pool de 2 instâncias `tesseract.js` (por/eng)
- [ ] API `ocrService.extract(buffer): {text, words: [{bbox, confidence}]}`
- [ ] Latência P95 <800ms para 1920×1080
- [ ] Telemetria de latência reportada ao backend

### US-F2-02 — Pipeline OCR → DLP Engine

**Como** sistema, **quero** rodar `dlpEngine.scan()` no texto extraído, **para** identificar matches antes do upload.

- [ ] Integração com `ScreenshotService` existente
- [ ] Retorno de matches com bounding boxes
- [ ] Logs estruturados para debug

### US-F2-03 — Redação automática (blur)

**Como** sistema, **quero** aplicar blur nos retângulos sensíveis via `sharp`, **para** evidência subir já redatada.

- [ ] Módulo `screenshotRedactor.ts` usa `sharp.blur(20)` nas bbox
- [ ] Hash da imagem original mantido em metadata (não enviado)
- [ ] Imagem redatada substitui original na fila de upload

### US-F2-04 — Configuração e fail-open

**Como** admin, **quero** configurar `OCR_MAX_IMAGE_MP` e modo fail-open, **para** controlar performance.

- [ ] `CONFIG.DLP_ENABLED`, `CONFIG.OCR_MAX_IMAGE_MP`
- [ ] Flag `dlp_unverified=true` em screenshots quando OCR falha
- [ ] Documentação em `docs/DESKTOP_AGENT.md`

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

- [ ] Acionado se `confidence < 60` ou imagem >2MP
- [ ] Reuso da edge function existente `ocr-screenshot`
- [ ] Métrica de % de fallbacks reportada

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
- [ ] Notarization via Apple Developer ID (precisa da conta Apple Developer e do certificado — pendencia do dono)
- [x] DMG + .pkg distributables

### US-MAC-02 — Permissões macOS

- [x] Solicitar Screen Recording (TCC)
- [x] Solicitar Accessibility (clicks/keystrokes)
- [ ] UI guiada de onboarding com instruções por permissão

### US-MAC-03 — QA em hardware real

- [ ] Testes em ≥1 Intel Mac e ≥1 Apple Silicon (nao verificado: sem hardware Apple)
- [ ] Validação de captura, clipboard, idle detection
- [ ] Documentação de troubleshooting

---

## Épico Linux Agent

### US-LIN-01 — Pacotes .deb / .rpm / AppImage

- [x] `electron-builder` config para Ubuntu/Debian, RHEL/Fedora
- [x] AppImage portátil para distros não suportadas
- [ ] Repositório APT/YUM (opcional Q1, obrigatório Q2) — depende de hospedagem do `publish.url`

### US-LIN-02 — Suporte Wayland + X11

- [x] Detecção automática de display server
- [ ] Captura via `xdg-desktop-portal` (Wayland) ou `xrandr` (X11) — deteccao e diagnostico prontos; a captura em Wayland exige portal real, nao verificado
- [x] Fallback documentado (`docs/AGENTE_MACOS_LINUX.md`)

### US-LIN-03 — Auto-start systemd

- [x] Unit file `sentinela-agent.service`
- [x] Instala??o autom?tica no postinst do .deb/.rpm (unit pronta; ativa??o por usuario via install-systemd.sh)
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

## Definition of Done (por US)

- ✅ Código revisado (PR aprovado)
- ✅ Testes unitários ≥80% cobertura
- ✅ Testes E2E para fluxos críticos
- ✅ Documentação atualizada
- ✅ i18n completa (pt-BR, en-US, es)
- ✅ Acessibilidade WCAG AA validada
- ✅ Logs estruturados + telemetria
