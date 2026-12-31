# Sentinela Mobile App

> **Este aplicativo nao existe.** O documento anterior descrevia "React Native + Expo" e mandava
> ler `mobile-app/README.md`; o diretorio `mobile-app/` nao existe no repositorio e o
> `package.json` nao tem nenhuma dependencia `expo` ou `react-native`. Nada de mobile e construido,
> testado ou publicado por nenhum workflow.

## O que existe de fato para uso fora do navegador

- `desktop-agent/` — agente Electron para Windows/macOS/Linux, com build proprio
  (`.github/workflows/desktop-build.yml`) e documentacao em `docs/DESKTOP_AGENT.md`.
- A SPA responde em viewport movel (Tailwind), mas nao ha app instalavel, push nativo nem
  empacotamento para loja.

## Se um app mobile for retomado

1. Decidir o escopo antes de criar codigo: o desktop-agent ja cobre captura de tela e
   `session_recordings`; um app mobile duplicaria a mesma funcao.
2. Registrar a decisao em `docs/pendencias/_linha-de-base.md` para o documento nao voltar a
   descrever algo inexistente.
