# Onda 3: Agente instalado numa máquina piloto (parte 2 de 3)

### E075 — Iniciar só a gravação ao aceitar o termo, sem repetir os outros serviços

- **Rastreio:** LB-1089d, LB-2427a, R1-0161d
- **Onda / ordem:** Onda 3 · depois de E066 · paralelizável com E071, E072, E073, E079
- **Objetivo de negócio:** Quem aceita o termo deixa de gerar capturas e eventos em dobro, que distorcem produtividade e ponto.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** recording-consent:accept chama initializeServices inteiro (`main.ts:645-655`) com captura, aplicativos, área de transferência, arquivos e fila já rodando, e nada é parado antes. set-agent-key faz igual (`main.ts:631-634`). stopServices só roda ao sair (`main.ts:556`).
- **Escopo, fazer:**
  1. Extrair o bloco do ScreenRecorder (`main.ts:508-528`) para startRecording().
  2. No aceite, chamar só startRecording() quando os serviços já estão ativos.
  3. Fazer initializeServices() parar o que existe antes de recriar, incluindo dataSender.stop() e autoUpdaterService.stop().
  4. Mover a orquestração para um módulo testável e contar start e stop com serviços falsos.
- **Escopo, NÃO fazer:** Não mudar a ordem de início dos serviços nem a regra de só gravar com aceite.
- **Arquivos/objetos:** `desktop-agent/src/main.ts`, `desktop-agent/src/services/lifecycle.ts` (novo), `desktop-agent/src/services/lifecycle.test.ts` (novo)
- **Checklist de conclusão:**
  - [ ] `cd desktop-agent && npx vitest run src/services/lifecycle.test.ts` → aceite após iniciar: cada serviço com 1 start; trocar a chave 2 vezes: stop antes do segundo start
  - [ ] `cd desktop-agent && npm run typecheck` → 0 erros
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: no log do agente, depois do aceite, 'Screenshot service started' aparece uma única vez
  - [ ] Inventário atualizado: LB-1089d, LB-2427a, R1-0161d → resolvido (E075)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E076 — Cobrir com teste os 6 módulos do agente que nenhuma outra etapa testa

- **Rastreio:** PW-0387
- **Onda / ordem:** Onda 3 · depois de E075 · paralelizável com E073, E074, E077, E079
- **Objetivo de negócio:** Defeito na autenticação, no vídeo ou no aviso ao funcionário passa a derrubar o CI.
- **Tipo:** teste · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** 12 serviços de desktop-agent/src/services não têm teste que os importe. dataSender, idleDetector, usbBlocker, autoUpdater, keystroke e screenshot ganham teste nas etapas próprias. Restam auth, appTracker, screenRecorder, liveView, violationNotifier e printScreenBlocker. npm test já roda no `desktop-build.yml`.
- **Escopo, fazer:**
  1. auth: 401, 403, sem rede e resposta válida viram o AuthResult certo.
  2. appTracker: troca de programa e 5 minutos contínuos geram 1 evento cada; menos de 5 s não gera.
  3. screenRecorder: 404 e 409 descartam a sessão e a próxima parte abre outra; sem aceite não inicia.
  4. liveView e violationNotifier: recusa de sessão inválida e uma janela por violação.
  5. printScreenBlocker: desligado não registra atalho nem limpa a área de transferência.
- **Escopo, NÃO fazer:** Não mudar comportamento de produção para facilitar o teste; não perseguir percentual de cobertura.
- **Arquivos/objetos:** `desktop-agent/src/services/auth.test.ts` (novo), `desktop-agent/src/services/appTracker.test.ts` (novo), `desktop-agent/src/services/screenRecorder.test.ts` (novo), `desktop-agent/src/services/liveView.test.ts` (novo), `desktop-agent/src/services/violationNotifier.test.ts` (novo), `desktop-agent/src/services/printScreenBlocker.test.ts` (novo)
- **Checklist de conclusão:**
  - [ ] `ls desktop-agent/src/services/{auth,appTracker,screenRecorder,liveView,violationNotifier,printScreenBlocker}.test.ts | wc -l` → 6
  - [ ] `cd desktop-agent && npm test` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: `/auth` e o painel abrem → 0 erro novo no console
  - [ ] Inventário atualizado: PW-0387 → resolvido (E076)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E077 — Deixar USB, print e atualização desligados até haver política e canal

- **Rastreio:** EA-0426, GA-0017b, LB-0811, R1-0120
- **Onda / ordem:** Onda 3 · depois de E066 · paralelizável com E072, E073, E076, E079
- **Objetivo de negócio:** A primeira máquina com o agente segue trabalhando: pendrive funciona e imagem copiada não some.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D04 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `main.ts:456-462` liga sempre os bloqueios de USB e de print: o USB muda o registro do Windows (`usbBlocker.ts:39`) e o print limpa qualquer imagem copiada (`printScreenBlocker.ts:55-80`). `main.ts:531-533` procura atualização a cada 4 h em um endereço onde nenhum fluxo publica. Nada disso tem chave.
- **Escopo, fazer:**
  1. Criar em `config.ts` `USB_BLOCK_ENABLED`, `PRINT_BLOCK_ENABLED` e `AUTO_UPDATE_ENABLED`, os três falsos por padrão.
  2. Em `main.ts`, criar os três serviços só com a chave ligada; sem serviço criado, stopServices não toca o registro do Windows.
  3. Sem atualização ligada, tirar 'Verificar Atualizações' do menu da bandeja.
  4. Testar os padrões e a ausência de chamada a reg add com tudo desligado.
- **Escopo, NÃO fazer:** Não apagar os serviços; a ligação por política da empresa é a etapa E095.
- **Arquivos/objetos:** `desktop-agent/src/config.ts`, `desktop-agent/src/main.ts`, `desktop-agent/src/services/usbBlocker.ts`, `desktop-agent/src/services/autoUpdater.ts`, `desktop-agent/src/services/servicosPadrao.test.ts` (novo)
- **Checklist de conclusão:**
  - [ ] Resposta de D04, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `cd desktop-agent && npx vitest run src/services/servicosPadrao.test.ts` → 3 padrões falsos e 0 chamadas a reg add
  - [ ] `rg -n 'USB_BLOCK_ENABLED|PRINT_BLOCK_ENABLED|AUTO_UPDATE_ENABLED' desktop-agent/src/main.ts` → 3 linhas ou mais
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: Com o agente instalado, copiar uma imagem e colar em outro programa mantém a imagem
  - [ ] Inventário atualizado: EA-0426 → parcial, fecha em E095; GA-0017b → parcial, fecha em E095; LB-0811 → parcial, fecha em E088; R1-0120 → parcial, fecha em E088
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR ou definir as variáveis de ambiente como true na estação.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E078 — Fechar sessão de gravação parada com uma rotina que não apaga nada

- **Rastreio:** LB-1089c, LB-2454c, EA-0405, DK-0030
- **Onda / ordem:** Onda 3 · depois de E066 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O painel para de mostrar gravação em curso em máquina desligada.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Quem fechava sessão sem trecho há 15 min era o passo 1 de expire-recordings (`index.ts:47-69`), que saiu da agenda em 21/12 junto com o expurgo. O agente espera 404/409 do servidor para abrir sessão nova (`screenRecorder.ts:316`). `desktop-agent.md:30` ainda conta com o cron. `recording_sessions` tem 0 linhas hoje.
- **Escopo, fazer:**
  1. Criar a função SQL `close_stale_recordings()`: status recording sem atualização há 15 min vira failed, com `ended_at` e `error_summary`; sem nenhum delete; execução só para `service_role`.
  2. Agendar no `pg_cron` a cada 15 min, job close-stale-recordings, na mesma migration, com o rollback em comentário.
  3. Tirar o passo 1 de `expire-recordings/index.ts`.
  4. Teste SQL em scripts/sql-tests e correção de `desktop-agent.md:30`. Deixar a PR aberta até o sim do dono.
- **Escopo, NÃO fazer:** Não reagendar expire-recordings e não apagar trecho, sessão ou arquivo de vídeo.
- **Arquivos/objetos:** `supabase/migrations/<carimbo>_fecha_gravacao_parada.sql` (novo), `supabase/functions/expire-recordings/index.ts`, `scripts/sql-tests/fecha-gravacao-parada.sql` (novo), `docs/agentes/desktop-agent.md`, `scripts/sql-tests/run.sh`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `select count(*) from cron.job where active and jobname='close-stale-recordings'` → 1
  - [ ] `select count(*) from recording_sessions where status='recording' and updated_at < now()-interval '45 minutes'` → 0
  - [ ] `bash scripts/sql-tests/run.sh` com o bloco novo → saída 0: sessão parada vira failed e `recording_chunks` mantém as linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Em produção: Sessão de teste sem trecho novo aparece como interrompida em /admin/session-recordings em até 30 minutos
  - [ ] Inventário atualizado: LB-1089c, LB-2454c, EA-0405, DK-0030 → resolvido (E078)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** cron.unschedule('close-stale-recordings') e drop da função; devolver o passo 1 à edge.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E079 — Pedir ao leitor de texto as palavras com posição, para o borrão funcionar

- **Rastreio:** R1-0014
- **Onda / ordem:** Onda 3 · depois de E066 · paralelizável com E075, E076, E077, E083
- **Objetivo de negócio:** Captura com CPF ou cartão sobe borrada no lugar certo, em vez de subir sem borrão.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `ocrTesseract.ts:89-92` chama recognize(buffer) e lê data.words. O `package-lock.json` traz `tesseract.js` 6.0.1, em que só o texto vem por padrão. Sem palavras não há retângulo para borrar e a confiança cai a zero (`screenshot.ts`, confiancaOcr). O teste atual usa motor falso. ⚠ confirmar com o motor real.
- **Escopo, fazer:**
  1. Chamar recognize(buffer, {}, { blocks: true }) e extrair as palavras de blocks, paragraphs e lines.
  2. Manter data.words como reserva, se vier preenchido.
  3. Criar teste com o `tesseract.js` real sobre uma imagem de amostra com CPF fictício e registrar o tempo gasto.
- **Escopo, NÃO fazer:** Não trocar de versão nem de motor; não usar CPF real na imagem de teste.
- **Arquivos/objetos:** `desktop-agent/src/services/ocrTesseract.ts`, `desktop-agent/src/services/ocrTesseract.test.ts`, `desktop-agent/src/services/__fixtures__/cpf-ficticio.png` (novo)
- **Checklist de conclusão:**
  - [ ] `cd desktop-agent && npx vitest run src/services/ocrTesseract.test.ts` → imagem real: words.length > 0 e ao menos 1 região sensível
  - [ ] `rg -n 'blocks: true' desktop-agent/src/services/ocrTesseract.ts` → 1 linha
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: Com o borrão ligado, captura de uma tela com CPF chega com `redaction_regions` > 0 em `screen_captures`
  - [ ] Inventário atualizado: R1-0014 → resolvido (E079)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E080 — Instalar o agente em 1 computador Windows e provar cada coleta no banco

- **Rastreio:** LB-2341, LB-0786, EA-0402b, R1-0108, DK-0036, PI-0224b, FC-0108
- **Onda / ordem:** Onda 3 · depois de E012, E067, E068, E070, E071, E072, E075, E077, E079 · paralelizável com E074, E076, E083, E084
- **Objetivo de negócio:** A empresa descobre se o produto funciona de ponta a ponta antes de investir em mais recursos.
- **Tipo:** verificação · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D10 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** Há 5 chaves cadastradas e 0 linhas em `screen_captures`, `keystroke_logs`, `productivity_logs` e `recording_sessions` (`stats.md` de 31/12). `desktop-agent.md` registra 'Prova em maquina real: NAO VERIFICADO'. O instalador .exe sai como artefato do Desktop Build e dura 30 dias. Depende de uma pessoa com a máquina em mãos.
- **Escopo, fazer:**
  1. Baixar o .exe do último Desktop Build da main, instalar no computador escolhido, colar uma chave nova e aceitar o termo.
  2. Usar por 1 dia com borrão e gravação ligados: trocar de programa, digitar, copiar um CPF fictício, baixar um arquivo e gravar em pendrive.
  3. Conferir no banco cada tabela e no log do agente as linhas de início dos serviços e do iohook.
  4. Registrar em `desktop-agent.md` uma tabela por coleta: funcionou, não funcionou, motivo e versão do Windows.
  5. Contador de teclas falhou → etapa E081. Outra falha → abrir item próprio com o trecho do log.
- **Escopo, NÃO fazer:** Não corrigir código nesta etapa e não instalar em outra máquina antes do resultado.
- **Arquivos/objetos:** `docs/agentes/desktop-agent.md`, `docs/ROADMAP_Q1_2026.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D10, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `select count(*) from screen_captures where captured_at > now()-interval '1 day'` → > 0
  - [ ] `select count(*) from productivity_logs where recorded_date = current_date` → > 0
  - [ ] `select count(*) from recording_sessions where chunk_count > 0` → 1 ou mais
  - [ ] `select last_seen_at from agent_keys` da chave do piloto → menos de 10 minutos com a máquina em uso
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
  - [ ] Em produção: em /monitoring, o funcionário do piloto aparece online com última atividade de hoje
  - [ ] Inventário atualizado: EA-0402b → resolvido (E080)
  - [ ] Inventário atualizado: LB-2341 → parcial, fecha em E105; LB-0786 → parcial, fecha em E105; R1-0108 → parcial, fecha em E096; DK-0036 → parcial, fecha em E082; PI-0224b → parcial, fecha em E081; FC-0108 → parcial, fecha em E081
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Desinstalar o agente pelo Windows e desativar a chave do piloto no painel.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E081 — Trocar o iohook por um contador mantido, se a prova mostrar que ele não carrega

- **Rastreio:** PI-0224b, FC-0108, EA-0404b, DK-0036
- **Onda / ordem:** Onda 3 · depois de E080 · paralelizável com E076, E082, E083, E084
- **Objetivo de negócio:** Foco, risco e linha de base deixam de nascer zerados por falta do módulo de teclado.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** A contagem usa iohook ^0.9.3 com Electron 28.3.3 (`package.json:26` e 35); se o módulo não carrega, `keystroke.ts:33-38` só grava aviso no log local. Se o piloto mostrou 'iohook keyboard hook registered' e `keystroke_logs` com teclas > 0, fechar esta etapa sem mudar código.
- **Escopo, fazer:**
  1. Se a prova passou: anexar a linha do log e a contagem e encerrar.
  2. Se falhou: trocar iohook por uiohook-napi (⚠ confirmar binário para o Electron 28) em `keystroke.ts`, mantendo só a contagem.
  3. Atualizar external em `electron.vite.config.ts`, `package.json` e a lista de nativos do `desktop-build.yml`.
  4. Testar com hook falso: 10 teclas em 1 minuto geram 1 evento com `total_keystrokes` 10 e nenhum código de tecla.
- **Escopo, NÃO fazer:** Não registrar qual tecla foi apertada; não atualizar a versão do Electron nesta PR.
- **Arquivos/objetos:** `desktop-agent/src/services/keystroke.ts`, `desktop-agent/src/services/keystroke.test.ts` (novo), `desktop-agent/package.json`, `desktop-agent/package-lock.json`, `desktop-agent/electron.vite.config.ts`
- **Checklist de conclusão:**
  - [ ] `cd desktop-agent && npx vitest run src/services/keystroke.test.ts` → 0 falhas (se houve troca)
  - [ ] `select count(*) from keystroke_logs where keystrokes_count > 0` depois de 10 min no piloto → > 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: no piloto, 10 minutos de digitação geram linhas com `keystrokes_count` maior que zero
  - [ ] Inventário atualizado: PI-0224b, FC-0108, EA-0404b → resolvido (E081)
  - [ ] Inventário atualizado: DK-0036 → parcial, fecha em E082
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR e reinstalar o pacote anterior no piloto.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E082 — Provar a visão ao vivo na rede interna e em outra rede

- **Rastreio:** LB-1341, LV-0073, EA-0406, LB-0151e, DK-0036
- **Onda / ordem:** Onda 3 · depois de E080 · paralelizável com E081, E083, E084, E086
- **Objetivo de negócio:** O gestor sabe se consegue ver a tela de quem está no escritório e de quem está fora.
- **Tipo:** verificação · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D24 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O agente já responde ao convite (`liveView.ts` e edge live-view-agent), mas `live_view_sessions` tem 0 linhas e nenhum vídeo foi transmitido. Só há um servidor STUN público (`_shared/iceServers.ts:16`); o segredo `TURN_CREDENTIALS` não existe, e em rede restrita a conexão pode não fechar.
- **Escopo, fazer:**
  1. Com o piloto na mesma rede do painel, abrir /agents/`<id>`/live, permitir na estação e manter 2 minutos de vídeo.
  2. Repetir com o piloto em outra rede (celular como roteador) e abrir /admin/ice-diagnostics nas duas.
  3. Funcionou nas duas → registrar e fechar. Falhou só na outra rede → aplicar a decisão D24.
  4. Se o servidor for aprovado: o dono cadastra `TURN_CREDENTIALS` no formato de `iceServers.ts` e o teste é repetido.
  5. Registrar sistema, rede, duração e candidatos em `docs/agent/live-view.md`.
- **Escopo, NÃO fazer:** Não contratar nem cadastrar serviço sem o sim do dono; não alterar o consentimento da sessão.
- **Arquivos/objetos:** `docs/agent/live-view.md`, `docs/agentes/desktop-agent.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D24, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `select status, started_at, ended_at from live_view_sessions order by created_at desc limit 2` → 1 sessão ended na rede interna, com 2 minutos
  - [ ] /admin/ice-diagnostics → lista os candidatos; relay presente só se o servidor foi aprovado
  - [ ] `docs/agent/live-view.md` → tabela com 2 redes, resultado e data
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
  - [ ] Em produção: Sessão em /agents/`<id>`/live mostra a tela do piloto por 2 minutos na rede interna
  - [ ] Inventário atualizado: LB-1341, LV-0073, EA-0406, LB-0151e, DK-0036 → resolvido (E082)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Remover o segredo `TURN_CREDENTIALS`, se tiver sido criado.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
