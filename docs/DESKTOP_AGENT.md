# Sentinela Desktop Agent

Documentation for the Electron desktop agent.

## Architecture

- Electron
- React renderer
- Node.js main process

## Getting Started

See `desktop-agent/README.md`
## DLP — configuração e fail-open (US-F2-04)

O agente roda o DLP **antes do upload**: extrai o texto da captura localmente,
marca as regiões sensíveis, pinta a imagem e só então envia. A imagem original
nunca sai da máquina — o hash dela fica só nos metadados.

Todas as flags são variáveis de ambiente lidas em `desktop-agent/src/config.ts`.

| Variável | Padrão | O que faz |
| --- | --- | --- |
| `SENTINELA_OCR_ENABLED` | `true` | Ligar/desligar o OCR local. Só `"false"` desliga. |
| `SENTINELA_OCR_MAX_IMAGE_MP` | `4` | Teto de megapixels. Acima dele a imagem é **recusada** em vez de travar a máquina do usuário. |
| `SENTINELA_OCR_CLOUD_FALLBACK` | `true` | OCR em nuvem (`ocr-screenshot`) quando o local falha ou lê com confiança baixa. Só `"false"` desliga. |
| `SENTINELA_OCR_CLOUD_MIN_CONF` | `60` | Abaixo disso a leitura local é considerada ruim e a nuvem entra. |
| `SENTINELA_OCR_CLOUD_MIN_MP` | `2` | A partir desse tamanho a imagem vai direto para a nuvem. |
| `SENTINELA_OCR_CLOUD_TIMEOUT_MS` | `20000` | Tempo máximo esperando a nuvem; estourou, segue só com o local. |

### Fail-open e `dlp_unverified`

Quando o OCR não consegue ler a captura — motor local ausente, imagem acima do
teto, nuvem indisponível ou recusada — o agente **não descarta** a captura: ela
sobe marcada com `dlp_unverified = true`. Isso significa "esta imagem não passou
pelo DLP" e aparece no painel de monitoramento como risco, não como sucesso.

O caminho normal de uma captura:

1. `extractText` — OCR local (Tesseract.js)
2. `findSensitiveScreenMatches` — DLP no título da janela e na URL
3. `sensitiveRegions` — DLP por linha do OCR, com bounding boxes
4. `redactImage` — pinta as regiões sensíveis (nenhuma região = não marca `redacted`)
5. fallback para a nuvem, se configurado e necessário
6. `watermarkImage` — marca d'água com o identificador do dispositivo
7. envio para `agent-collector`

### Telemetria

O agente envia `ocr_ms`, `ocr_cloud_ms`, `ocr_cloud_reason` e `dlp_unverified`
em `screenshot_data`. O `agent-collector` grava os quatro em `screen_captures`,
e a tela de monitoramento mostra o P95 do OCR contra a meta de 800 ms (US-F2-01),
a latência média, quantas capturas ficaram sem verificação e os motivos do
fallback para a nuvem.

### Se o DLP não estiver funcionando

- Capturas pretas no macOS: falta a permissão de Gravação de Tela. O agente abre
  a janela de onboarding sozinho; o caminho exato está em `services/onboarding.ts`.
- Muitas capturas sem verificação: confira `SENTINELA_OCR_MAX_IMAGE_MP` e se o
  `tesseract.js` foi instalado com os modelos de idioma.
