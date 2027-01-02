# Sentinela Desktop Agent

Agente nativo de monitoramento para Windows, macOS e Linux, construído com Electron.

## Funcionalidades

- 📸 **Captura de tela** - Screenshots periódicos do desktop (intervalo configurável)
- ⌨️ **Registro de teclas** - Contagem de keystrokes por aplicativo
- 📱 **Rastreamento de apps** - Monitoramento de aplicativos usados e tempo em cada um
- 🔒 **Bloqueio de USB** - Bloqueia dispositivos de armazenamento USB via registro do Windows
- 🚫 **Bloqueio de Print Screen** - Intercepta atalhos de captura e limpa clipboard
- 💤 **Detecção de idle** - Detecta quando o usuário está inativo
- 🔄 **Auto-update** - Atualização automática via electron-updater
- **Gravacao continua de tela** - Trechos de 60 s com retencao de 7 dias no servidor; exige o
  aceite do termo de ciencia na janela de setup
- **Visao ao vivo** - O administrador acompanha a tela em tempo real (`/agents/:agentId/live`), com
  consentimento do colaborador na tela
- **Arquivos** - Observa copia/colagem e transferencia de arquivos para aplicar a politica de DLP
- **Ícone sempre visível** - O agente mostra o ícone na bandeja enquanto está aberto; não existe modo oculto

## Requisitos

- Windows 10/11, macOS 12+ ou Linux x86_64 (deb, AppImage)
- Node.js 20+
- Privilégios de administrador (para bloqueio USB e registro)

## Desenvolvimento

```bash
cd desktop-agent
npm install
npm run dev
```

## Build para distribuição

```bash
npm run build
```

Gera instalador `.exe` em `release/`.

## Instalação silenciosa (Enterprise)

```bash
sentinela-agent-setup.exe /S
```

O `/S` instala sem janela. **O instalador nao le a chave por argumento**: a opcao de chave que
circulou em versoes antigas deste manual nao e lida por nenhum script do NSIS, e o agente subia sem
chave (sem autenticar). Depois de instalar, abra o agente e cole a Agent Key gerada em `/agents/onboarding`
(Onboarding do Agente) no campo de chave - ou use a janela de setup, que pede a chave e o aceite da
gravacao.

## Arquitetura

```
src/
├── main.ts              # Processo principal Electron
├── preload.ts           # Bridge segura entre main e renderer
├── config.ts            # Configurações do agente
├── renderer/
│   └── index.html       # Interface de setup/status
└── services/
    ├── auth.ts           # Autenticação via Agent Key
    ├── dataSender.ts     # Fila de envio com retry
    ├── screenshot.ts     # Captura de tela
    ├── keystroke.ts      # Registro de keystrokes
    ├── appTracker.ts     # Rastreamento de aplicativos
    ├── usbBlocker.ts     # Bloqueio de USB storage
    ├── printScreenBlocker.ts # Bloqueio de print screen
    ├── idleDetector.ts   # Detecção de inatividade
    ├── autoUpdater.ts    # Auto-atualização
    └── dlp/
        └── dlpEngine.ts  # Motor de prevenção de perda de dados (DLP)
```

## Comunicação com Backend

O agente se comunica com o backend via duas Edge Functions:
- `validate-agent-key` - Validação inicial da chave
- `agent-collector` - Envio de dados coletados (autenticado via header `x-agent-key`)

## Modo Stealth

Atalho secreto: `Ctrl+Shift+Alt+S`
- Oculta ícone da bandeja do sistema
- Remove do gerenciador de tarefas
- Protegido por senha para desativar
