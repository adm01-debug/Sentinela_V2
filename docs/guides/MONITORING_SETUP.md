# Monitoring Setup Guide
## Desktop Agent Installation
1. Abra **Onboarding do Agente** (`/agents/onboarding`, menu Admin > Onboarding do Agente) e gere a
   Agent Key no passo 1: a chave vincula o agente a um funcionario ou dispositivo da sua empresa.
2. Baixe o instalador no passo 2 (Windows `.exe`, macOS `.dmg`, Linux `.deb`/`.AppImage`) e instale na
   estacao do colaborador.
3. No passo 3, abra o agente e cole a Agent Key; a janela de setup mostra o **termo de ciencia da
   gravacao continua de tela** (LGPD) - o agente so grava depois do aceite.
4. O passo 4 mostra a conexao chegando (`/agents/onboarding` consulta o status a cada 5 s). Sem o
   aceite, o agente autentica mas nao grava.
## Screenshot Configuration
- Interval: 5 minutes default
- Quality: 80% JPEG
- Blur sensitive: Enable in Rules
## Activity Tracking
Tracks: Apps, URLs, Idle time, Keystrokes (optional)
## Alerts Setup
Configure alerts in Settings > Alerts for:
- Idle time exceeded
- Blocked site visited
- Working outside hours
