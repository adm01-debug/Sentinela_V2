# Live View — Contrato do Agente Desktop

## Visão geral

Transmissão ao vivo da tela do PC monitorado usando WebRTC ponto-a-ponto.
Sinalização via canal Supabase Realtime `live-view:{agent_id}`.

## Fluxo

1. Admin chama `POST /functions/v1/live-view-authorize` com `{ agent_id }`.
2. Backend valida permissão, cria linha em `live_view_sessions` (status `pending`) e devolve:
   ```json
   {
     "session_id": "uuid",
     "channel": "live-view:{agent_id}",
     "ice_servers": [{ "urls": "stun:stun.l.google.com:19302" }],
     "expires_at": "ISO"
   }
   ```
3. Admin abre `RTCPeerConnection`, entra no canal Realtime e envia `broadcast` `offer`:
   ```json
   { "type": "broadcast", "event": "offer",
     "payload": { "session_id": "...", "sdp": <RTCSessionDescriptionInit> } }
   ```
4. Agente (deve estar subscrito ao canal do próprio `agent_id`):
   - Exibe overlay **não fechável** de consentimento ao colaborador com botões "Permitir" / "Negar".
   - Se negado: envia `broadcast` `declined` com `{ reason: "user_denied" }` e atualiza a sessão para `status='denied'`.
   - Se permitido: captura tela via `getDisplayMedia({ video: true, audio: false })`, cria `answer`, envia:
     ```json
     { "type": "broadcast", "event": "answer",
       "payload": { "session_id": "...", "sdp": <RTCSessionDescriptionInit> } }
     ```
   - Atualiza `live_view_sessions.status='active'` e `started_at=now()`.
5. Ambos os lados trocam ICE via `broadcast` `ice` com `{ from: 'agent'|'viewer', candidate }`.
6. Encerramento: qualquer lado envia `bye`, ou o admin marca `status='ended'`; agente para tracks e libera stream.

## Heartbeat de métricas

A cada 5 s o agente envia:

```json
{
  "type": "broadcast",
  "event": "metrics",
  "payload": { "fps": 24, "bitrateKbps": 1200, "cpu": 8, "monitorIndex": 0 }
}
```

O admin exibe no HUD e o backend persiste em `live_view_audit`.

## Regras obrigatórias (LGPD)

- Overlay de consentimento **visível durante toda a sessão** com selo "AO VIVO".
- Duração máxima: **30 min** por sessão. Após esse tempo o agente encerra sozinho.
- Sem captura de áudio, teclado ou controle remoto nesta fase.
- Se o colaborador clicar em "Parar compartilhamento" do SO, encerrar imediatamente e reportar `end_reason='os_stopped'`.

## Segurança

- Agente faz o `handshake` em `live-view-agent` com a sua **Agent Key** (`x-agent-key`); a chave que
  abre o canal Realtime e a **publicavel/anon** que o proprio handshake devolve
  (`realtime.publishable_key`) - a Agent Key nunca vai para o canal.
- Verifica `session_id` recebido consultando `live_view_sessions` (permissão via service token da instalação).
- Ignora `offer` sem `session_id` válido, expirado (>5 min de `created_at`) ou de outra `company_id`.
- Rate-limit: recusar se já houver sessão ativa para o mesmo `agent_id`.

## Implementação do lado-agente

Até esta versão o contrato acima não tinha implementação no PC monitorado: o painel abria a sessão
(`live-view-authorize`), entrava no canal e esperava para sempre um agente que nunca respondia.
Agora existe:

- **Edge `live-view-agent`** (`supabase/functions/live-view-agent/index.ts`, `verify_jwt = false`),
  autenticada por `x-agent-key`, com as ações `handshake`, `validate`, `consent`, `active`, `ended` e
  `metrics`. O `handshake` devolve `agent_id`, `company_id`, canal, URL/chave do Realtime, `ice_servers`
  e os tetos de tempo — o agente não precisa de JWT nem de chave de serviço na máquina do colaborador.
  As regras puras de sessão vivem em `supabase/functions/_shared/liveViewSessions.ts`.
- **Serviço `desktop-agent/src/services/liveView.ts`**: processo principal autoriza e persiste; a
  janela oculta `renderer/live-view-signal.html` mantém o canal Realtime e a transmissão WebRTC.
- **Consentimento**: overlay `renderer/live-view-consent.html` com "Permitir"/"Negar" e contagem de
  45 s. Concedido, a mesma janela vira o selo **AO VIVO** (canto inferior direito) com o botão
  "Encerrar transmissão" e o tempo decorrido; negado ou expirado, ela fecha e o painel recebe
  `consent`/`declined`.
- **Transparência**: enquanto a sessão está ativa o menu do tray mostra `AO VIVO — Encerrar transmissão`
  e o tooltip muda para `Sentinela - AO VIVO`, então o colaborador para a transmissão sem depender do
  painel.
- **Encerramento**: `bye` do painel (`viewer_stopped`), botão/tray (`user_stopped`), fim do
  compartilhamento no SO (`os_stopped`), teto de 30 min (`max_duration`, decidido pelo backend — o
  agente envia métricas a cada 5 s e obedece `{ stop: true }`), desligamento do agente
  (`agent_shutdown`) e falha de captura/conexão (`error`).
- **Recusas**: `offer` sem `session_id`/SDP, sessão de outro agente ou de outra empresa, sessão já
  encerrada/negada e `created_at` com mais de 5 min são recusados antes de qualquer captura.
