# Onda 3: Agente instalado numa máquina piloto (parte 1 de 3)

O agente abre, conecta, envia dado e se atualiza em um computador de verdade. Etapas E067 a E091. Só começa com a onda 2 fechada; etapa ⛔ por decisão não segura as outras.

Leia antes as regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

```mermaid
flowchart LR
  E067 --> E068
  E012 --> E069
  E068 --> E069
  E067 --> E071
  E070 --> E071
  E072 --> E073
  E073 --> E074
  E075 --> E076
  E012 --> E080
  E067 --> E080
  E068 --> E080
  E070 --> E080
  E071 --> E080
  E072 --> E080
  E075 --> E080
  E077 --> E080
  E079 --> E080
  E080 --> E081
  E080 --> E082
  E031 --> E086
  E015 --> E087
  E077 --> E087
  E080 --> E087
  E087 --> E088
  E012 --> E090
  E031 --> E090
  E069 --> E091
  E074 --> E091
  E076 --> E091
  E081 --> E091
  E082 --> E091
  E086 --> E091
  E088 --> E091
  E090 --> E091
  livres["Sem dependência entre si: E078, E083, E084, E085, E089"] --> E091
```

### E067 — Corrigir o caminho do preload nas 6 janelas do agente

- **Rastreio:** LB-1339a, LB-2323a, R1-0161b, PF-0445
- **Onda / ordem:** Onda 3 · depois de E066 · paralelizável com E072, E073, E076, E079
- **Objetivo de negócio:** O funcionário consegue digitar a chave e aceitar o termo no agente instalado.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O build grava `dist/preload/preload.js` (`electron.vite.config.ts:33-41`), mas as janelas pedem `dist/main/preload.js` (`main.ts:116` e 144) ou `dist/preload.js` (`liveView.ts:138` e 404, `screenRecorder.ts:111`, `violationNotifier.ts:128`). Sem esse arquivo window.sentinelaAPI não existe. Leitura do código; nunca executado em máquina.
- **Escopo, fazer:**
  1. Criar um helper único que devolve path.join(`__dirname`, '`../preload/preload.js`') e usá-lo nos 6 pontos.
  2. Em `rendererAssets.test.ts`, ler `electron.vite.config.ts` e falhar se algum preload citado em src/ não for o arquivo de saída.
  3. Rodar electron-vite build e conferir que o arquivo pedido existe em dist/.
- **Escopo, NÃO fazer:** Não mudar o outDir do build nem os nomes expostos no preload.
- **Arquivos/objetos:** `desktop-agent/src/services/preloadPath.ts` (novo), `desktop-agent/src/main.ts`, `desktop-agent/src/services/liveView.ts`, `desktop-agent/src/services/screenRecorder.ts`, `desktop-agent/src/services/violationNotifier.ts`, `desktop-agent/src/services/rendererAssets.test.ts`
- **Checklist de conclusão:**
  - [ ] `cd desktop-agent && npx electron-vite build && test -f dist/preload/preload.js` → saída 0
  - [ ] `rg -n 'preload\.js' desktop-agent/src --glob '!*.test.ts'` → 1 linha, a do helper
  - [ ] `cd desktop-agent && npx vitest run src/services/rendererAssets.test.ts` → 0 falhas; voltar um caminho antigo faz falhar
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: no agente instalado, a janela de configuração aceita a chave (typeof window.sentinelaAPI = 'object' no DevTools)
  - [ ] Inventário atualizado: LB-1339a, LB-2323a, R1-0161b, PF-0445 → resolvido (E067)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E068 — Fazer a janela do termo e a de permissões usarem a ponte que o preload expõe

- **Rastreio:** LB-2323c
- **Onda / ordem:** Onda 3 · depois de E067 · paralelizável com E070, E071, E072, E073
- **Objetivo de negócio:** O funcionário lê o termo de gravação e consegue aceitar, o que hoje a janela não permite.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `index.html:313-332` chama window.sentinelaConsent, mas o preload expõe window.sentinelaAPI.sentinelaConsent (`preload.ts:3` e 59). O script para na linha 313: o termo não carrega e os botões Conectar e Aceitar ficam sem ação. `permission-onboarding.html:143` tem o mesmo erro com sentinelaOnboarding.
- **Escopo, fazer:**
  1. Em `index.html`, ler const { sentinelaConsent } = window.sentinelaAPI antes do primeiro uso.
  2. Em `permission-onboarding.html`, ler sentinelaOnboarding de window.sentinelaAPI; conferir os outros HTML de renderer/.
  3. Criar teste que extrai os nomes usados em `window.*` nos HTML e os compara com o que `preload.ts` expõe.
- **Escopo, NÃO fazer:** Não alterar o texto do termo nem a versão dele: isso é da área de acesso e LGPD (LB-1089a).
- **Arquivos/objetos:** `desktop-agent/src/renderer/index.html`, `desktop-agent/renderer/permission-onboarding.html`, `desktop-agent/src/preload.ts`, `desktop-agent/src/services/preloadContrato.test.ts` (novo)
- **Checklist de conclusão:**
  - [ ] `rg -n 'window\.sentinelaConsent|sentinelaOnboarding \} = window;' desktop-agent/src desktop-agent/renderer` → 0 linhas
  - [ ] `cd desktop-agent && npx vitest run src/services/preloadContrato.test.ts` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: no agente instalado, a janela do termo mostra o texto completo e o botão Aceitar conclui
  - [ ] Inventário atualizado: LB-2323c → resolvido (E068)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E069 — Guardar no servidor qual termo foi aceito e só gravar com aceite registrado

- **Rastreio:** LB-2427b
- **Onda / ordem:** Onda 3 · depois de E012, E068 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** A empresa prova o texto exato que cada pessoa aceitou antes da gravação.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D05 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O agente envia data e nome do aceite (`desktop-agent/src/services/screenRecorder.ts:294-296`), mas não a versão nem o hash do termo, que ficam só na estação (`recordingConsent.ts:37-41`). upload-recording-chunk trata `consent_acknowledged` como opcional (`index.ts:25` e 232). `recording_sessions` tem 0 linhas.
- **Escopo, fazer:**
  1. Migration: `consent_terms_version` e `consent_terms_hash` em `recording_sessions`.
  2. Agente envia os dois campos; a edge exige aceite, versão e hash para abrir sessão nova (403 `CONSENT_REQUIRED`).
  3. Botão 'Retirar aceite' na janela do agente: para a gravação e registra a data.
  4. Mostrar versão e data do aceite em RecordingSessionList; teste de regra em `uploadRules_test.ts`.
- **Escopo, NÃO fazer:** Não exigir o campo em trecho de sessão já aberta e não gravar o texto inteiro do termo no banco.
- **Arquivos/objetos:** `supabase/migrations/AAAAMMDDHHMMSS_gravacao_versao_do_termo.sql` (novo), `supabase/functions/upload-recording-chunk/index.ts`, `supabase/functions/upload-recording-chunk/uploadRules.ts`, `supabase/functions/upload-recording-chunk/uploadRules_test.ts`, `desktop-agent/src/services/screenRecorder.ts`, `desktop-agent/src/services/recordingConsent.ts`, `desktop-agent/src/renderer/index.html`, `src/components/recordings/RecordingSessionList.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D05, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `deno test` de `uploadRules_test.ts`: sessão nova sem aceite → 403; com aceite e hash → aceita
  - [ ] `select count(*) from recording_sessions where consent_acknowledged and consent_terms_hash is null` → 0
  - [ ] Teste do agente: retirar aceite → gravação para e isConsentValid devolve false
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: Gravação da máquina piloto aparece em /admin/session-recordings com a versão do termo aceito
  - [ ] Inventário atualizado: LB-2427b → resolvido (E069)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Republicar a edge anterior; as duas colunas aceitam nulo e podem ficar.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E070 — Incluir o ícone da bandeja no pacote e impedir que a falta dele pare o agente

- **Rastreio:** LB-1339b, LB-2323b, R1-0161c, PF-0442
- **Onda / ordem:** Onda 3 · depois de E066 · paralelizável com E068, E072, E073, E076
- **Objetivo de negócio:** O agente instalado inicia a coleta mesmo se o ícone falhar, e o funcionário vê que está sendo monitorado.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** createTray abre ../resources/tray-icon.png (`main.ts:170`), que não existe no repositório nem em dist/. new Tray com arquivo ausente deve lançar erro, e setupIPC e initializeServices vêm depois (`main.ts:753-763`). desktop-agent/resources tem só `icon.*` e `icons/*`. ⚠ confirmar rodando.
- **Escopo, fazer:**
  1. Criar desktop-agent/renderer/tray-icon.png a partir de resources/icons/32x32.png; o publicDir do build copia para dist/renderer.
  2. Apontar `main.ts:170` para ../renderer/tray-icon.png.
  3. Envolver createTray em try/catch com log de erro, para a falta do ícone nunca impedir o início dos serviços.
  4. Em `rendererAssets.test.ts`, exigir que toda imagem citada em src/ exista em renderer/.
- **Escopo, NÃO fazer:** Não mudar o menu da bandeja nem o modo oculto.
- **Arquivos/objetos:** `desktop-agent/renderer/tray-icon.png` (novo), `desktop-agent/src/main.ts`, `desktop-agent/src/services/rendererAssets.test.ts`
- **Checklist de conclusão:**
  - [ ] `cd desktop-agent && npx electron-vite build && test -f dist/renderer/tray-icon.png` → saída 0
  - [ ] `cd desktop-agent && npx vitest run src/services/rendererAssets.test.ts` → 0 falhas; apagar o ícone faz falhar
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: no agente instalado, o ícone aparece na bandeja e o log traz 'No agent key configured' na primeira abertura
  - [ ] Inventário atualizado: LB-1339b, LB-2323b, R1-0161c, PF-0442 → resolvido (E070)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E071 — Levar os módulos nativos ao instalador e abrir o pacote no CI

- **Rastreio:** EA-0404b, LB-2341
- **Onda / ordem:** Onda 3 · depois de E067, E070 · paralelizável com E068, E072, E073, E074
- **Objetivo de negócio:** O instalador sai com contador de teclas e leitor de janela ativa dentro, e o CI prova que o agente abre.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `desktop-build.yml` roda npm ci `--ignore-scripts`, que não baixa nem compila módulo nativo. active-win 8.2.1 e iohook 0.9.3 têm script de instalação no `package-lock.json`; sem eles não há aplicativo ativo nem teclas, e o agente só avisa no log (`keystroke.ts:33-38`). O CI nunca abriu o pacote.
- **Escopo, fazer:**
  1. No job, depois do npm ci, instalar os nativos para o Electron 28 (npm rebuild de active-win e iohook com runtime electron ou electron-builder install-app-deps).
  2. Conferir que há arquivo .node de active-win dentro de `release/*`-unpacked e falhar se faltar.
  3. No Ubuntu, abrir release/linux-unpacked com xvfb-run por 20 s e exigir 'No agent key configured' no log.
  4. Se o iohook não compilar, registrar o resultado na PR e seguir para E081, sem travar o job.
- **Escopo, NÃO fazer:** Não assinar nem publicar nada; manter `--publish` never.
- **Arquivos/objetos:** `.github/workflows/desktop-build.yml`, `desktop-agent/package.json`, `desktop-agent/scripts/smoke-linux.sh` (novo)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `gh run view <id do Desktop Build>` → passo de fumaça com conclusion success
  - [ ] Log do job Windows: `find release/win-unpacked -name '*.node' -path '*active-win*'` → 1 arquivo ou mais
  - [ ] Trocar o ícone por um caminho inexistente em branch de teste → passo de fumaça falha
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: EA-0404b → parcial, fecha em E081; LB-2341 → parcial, fecha em E105
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; o workflow volta a só empacotar.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E072 — Alinhar o portão das funções validate-agent-key e agent-collector ao que o agente envia

- **Rastreio:** EA-0402, R1-0161a
- **Onda / ordem:** Onda 3 · depois de E066 · paralelizável com E068, E070, E071, E075
- **Objetivo de negócio:** As estações passam a autenticar e a enviar dados; sem isso o produto não coleta nada.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `config.toml:12-13` e 135-136 deixam `verify_jwt`=true nas duas, mas o agente manda só a chave da estação (`auth.ts:27-31`, `dataSender.ts:52-57`). O gateway deve responder 401 antes do código. As demais funções do agente (dlp-policy-sync, live-view-agent, upload-recording-chunk) já usam false com a chave validada no código.
- **Escopo, fazer:**
  1. Provar: POST em validate-agent-key com chave inválida e sem Authorization; guardar o corpo da resposta.
  2. Trocar para `verify_jwt`=false nas duas em `supabase/config.toml`, com comentário de que o controle é a chave da estação.
  3. Criar `src/test/agent-gateway-contract.test.ts`: cruza as funções chamadas em desktop-agent/src com `verify_jwt` e o cabeçalho enviado.
  4. Rodar edge-gate-guard e registrar exceção só se ele pedir; depois do deploy, repetir o POST.
- **Escopo, NÃO fazer:** Não tocar em ocr-screenshot (etapa E097); não embutir chave de usuário no agente.
- **Arquivos/objetos:** `supabase/config.toml`, `scripts/ci/edge-gate-baseline.json`, `src/test/agent-gateway-contract.test.ts` (novo)
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `curl -s -X POST https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1/validate-agent-key -H 'Content-Type: application/json' -d '{"agentKey":"invalida"}'` → corpo com code `agent_key_invalid`
  - [ ] `npx vitest run src/test/agent-gateway-contract.test.ts` → 0 falhas; voltar `verify_jwt`=true faz falhar
  - [ ] `node scripts/ci/edge-gate-guard.mjs` → saída 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Em produção: POST sem Authorization em agent-collector com chave inválida responde 403 `AUTH_FAILED`, vindo do código da função
  - [ ] Inventário atualizado: EA-0402, R1-0161a → resolvido (E072)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Voltar `verify_jwt`=true nas duas linhas do `config.toml` e publicar de novo.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E073 — Criar a estação na lista de dispositivos quando o agente se conecta

- **Rastreio:** EA-0402c
- **Onda / ordem:** Onda 3 · depois de E072 · paralelizável com E070, E071, E075, E076
- **Objetivo de negócio:** A lista de dispositivos passa a refletir as máquinas que têm o agente.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Nenhum código insere em devices: validate-agent-key só grava `agent_keys.device_name`, e `useDevicesPage.ts:97-133` só altera e apaga. A tela mostra 6 linhas antigas e, vazia, pede para 'registrar dispositivos' (`DevicesPage.tsx:413`) sem haver como. devices não tem chave única por nome.
- **Escopo, fazer:**
  1. Em validate-agent-key, com chave válida e hostname, procurar em devices por empresa e nome; atualizar se existir, inserir se não.
  2. Gravar `os_name`, `first_seen`, `last_seen` e `employee_id` quando a chave tiver funcionário.
  3. Em agent-collector, atualizar `devices.last_seen` e `agent_version` junto com `agent_keys.last_seen_at`.
  4. Trocar o texto de vazio para 'A estação aparece aqui quando o agente é instalado e conectado'.
- **Escopo, NÃO fazer:** Não apagar as 6 linhas antigas; não criar restrição única no banco nesta PR.
- **Arquivos/objetos:** `supabase/functions/validate-agent-key/index.ts`, `supabase/functions/validate-agent-key/behavior_test.ts`, `supabase/functions/agent-collector/index.ts`, `src/pages/DevicesPage.tsx`, `src/pages/__tests__/Devices.test.tsx`
- **Checklist de conclusão:**
  - [ ] `deno test --no-check --allow-env --allow-read=supabase/functions --node-modules-dir=none --import-map=supabase/functions/validate-agent-key/test_stubs/import_map.json supabase/functions/validate-agent-key/behavior_test.ts` → 2 chamadas com o mesmo hostname deixam 1 linha em devices
  - [ ] `npx vitest run src/pages/__tests__/Devices.test.tsx` → 0 falhas com o texto novo
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Depois de conectar uma estação, /devices mostra o nome dela com 'visto agora'
  - [ ] Inventário atualizado: EA-0402c → resolvido (E073)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; apagar a linha criada, se for de teste.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E074 — Mostrar no painel quando o agente quebra ou não consegue contar teclas

- **Rastreio:** PW-0373, PI-0224b, FC-0108
- **Onda / ordem:** Onda 3 · depois de E073 · paralelizável com E068, E071, E076, E079
- **Objetivo de negócio:** A equipe sabe qual estação parou e por quê, sem abrir o log da máquina.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Não há uncaughtException, unhandledRejection nem render-process-gone em desktop-agent/src. Quando o módulo de teclado não carrega, `keystroke.ts:33-38` só avisa no log local. agent-collector aceita `system_info`, que nenhum serviço envia hoje (`index.ts`, caso `system_info`).
- **Escopo, fazer:**
  1. Registrar em `main.ts` os três tratadores globais, gravando no electron-log.
  2. Enviar `system_info` com versão, sistema, estado do contador de teclas e última falha (mensagem curta, sem conteúdo de tela), ao iniciar e em cada falha.
  3. Em agent-collector, aceitar esses campos e guardar a última falha da estação (⚠ sem coluna livre em devices: usar `edge_function_logs.payload_summary`).
  4. Em Dispositivos, mostrar 'última falha' e 'teclado indisponível' por estação.
- **Escopo, NÃO fazer:** Não enviar título de janela, texto digitado nem imagem no aviso de falha; não criar coluna.
- **Arquivos/objetos:** `desktop-agent/src/main.ts`, `desktop-agent/src/services/keystroke.ts`, `desktop-agent/src/services/health.ts` (novo), `desktop-agent/src/services/health.test.ts` (novo), `supabase/functions/agent-collector/index.ts`, `supabase/functions/agent-collector/behavior_test.ts`, `src/pages/DevicesPage.tsx`, `src/hooks/useDevicesPage.ts`
- **Checklist de conclusão:**
  - [ ] `cd desktop-agent && npx vitest run src/services/health.test.ts` → erro forçado = 1 log e 1 envio `system_info`
  - [ ] `deno test --no-check --allow-env --allow-read=supabase/functions --node-modules-dir=none --import-map=supabase/functions/agent-collector/test_stubs/import_map.json supabase/functions/agent-collector/behavior_test.ts` → caso novo: `system_info` com falha responde 200 e grava o resumo
  - [ ] `rg -n 'uncaughtException' desktop-agent/src/main.ts` → 1 linha
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: em /devices, a estação do piloto mostra a versão do agente e o estado do contador de teclas
  - [ ] Inventário atualizado: PW-0373 → resolvido (E074)
  - [ ] Inventário atualizado: PI-0224b → parcial, fecha em E081; FC-0108 → parcial, fecha em E081
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
