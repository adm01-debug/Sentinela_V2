# Onda 3: Agente instalado numa máquina piloto (parte 3 de 3)

### E083 — Guardar em disco os eventos que o agente não conseguiu enviar

- **Rastreio:** PW-0377, EA-0422
- **Onda / ordem:** Onda 3 · depois de E066 · paralelizável com E080, E081, E082, E084
- **Objetivo de negócio:** Queda de internet ou reinício deixa de abrir buraco na jornada e de perder incidente.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `dataSender.ts:14` guarda a fila só na memória e descarta o item depois de 3 reenvios em ciclos de 30 s. `LOCAL_CACHE_MAX_AGE_MS` (`config.ts:59`) não tem leitor. `clipboardDLP.ts:99-107` envia o incidente com um fetch único, sem fila e sem olhar o status da resposta.
- **Escopo, fazer:**
  1. Gravar a fila em arquivo na pasta de dados do usuário e recarregar ao iniciar.
  2. Erro de rede, 429 e 5xx não gastam tentativa; 400 e 422 descartam com log.
  3. Aplicar `LOCAL_CACHE_MAX_ITEMS` e `LOCAL_CACHE_MAX_AGE_MS` à fila em disco.
  4. Usar a mesma fila para o incidente da área de transferência, mantendo o destino dlp-incident-report.
  5. Testar: 10 min sem rede, reinício no meio, e 2 falhas seguidas de 1 sucesso.
- **Escopo, NÃO fazer:** Não guardar imagem de tela além do limite de itens; não mudar o formato aceito pelas edges.
- **Arquivos/objetos:** `desktop-agent/src/services/dataSender.ts`, `desktop-agent/src/services/dlp/clipboardDLP.ts`, `desktop-agent/src/config.ts`, `desktop-agent/src/services/dataSender.test.ts` (novo)
- **Checklist de conclusão:**
  - [ ] `cd desktop-agent && npx vitest run src/services/dataSender.test.ts` → offline por 10 min: 0 itens perdidos; reinício: a fila volta
  - [ ] No mesmo teste, incidente com 2 falhas e 1 sucesso → 1 entrega
  - [ ] `rg -n 'LOCAL_CACHE_MAX_AGE_MS' desktop-agent/src/services` → 1 linha ou mais
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: no piloto, desligar a rede por 5 minutos e religar faz os eventos do período aparecerem com o horário original
  - [ ] Inventário atualizado: PW-0377, EA-0422 → resolvido (E083)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; a fila volta a ser só em memória.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E084 — Registrar tela bloqueada e notebook fechado como ausência com a duração real

- **Rastreio:** PW-0375
- **Onda / ordem:** Onda 3 · depois de E066 · paralelizável com E081, E082, E083, E086
- **Objetivo de negócio:** Notebook fechado passa a contar como ausência na jornada.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Na suspensão, `idleDetector.ts:46-49` envia ociosidade de 0 segundo; na volta, só escreve no log. lock-screen e unlock-screen não são ouvidos em nenhum arquivo de desktop-agent/src.
- **Escopo, fazer:**
  1. Guardar o horário em suspend e em lock-screen, valendo o primeiro que chegar.
  2. Em resume ou unlock-screen, enviar idle com a duração real e zerar a marca, sem contar duas vezes com a ociosidade comum.
  3. Tirar o envio com `duration_seconds` 0 e remover os ouvintes em stop().
- **Escopo, NÃO fazer:** Não mudar o limite de 5 minutos de ociosidade.
- **Arquivos/objetos:** `desktop-agent/src/services/idleDetector.ts`, `desktop-agent/src/services/idleDetector.test.ts` (novo)
- **Checklist de conclusão:**
  - [ ] `cd desktop-agent && npx vitest run src/services/idleDetector.test.ts` → suspend, 30 min, resume = 1 evento idle com 1800
  - [ ] `rg -n 'lock-screen' desktop-agent/src/services/idleDetector.ts` → 1 linha ou mais
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: no piloto, bloquear a tela por 10 minutos gera uma linha em `keystroke_logs` com cerca de 600 segundos ociosos
  - [ ] Inventário atualizado: PW-0375 → resolvido (E084)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E085 — Ligar a chave do agente ao cadastro do funcionário, e não ao nome digitado

- **Rastreio:** EA-0402d
- **Onda / ordem:** Onda 3 · depois de E066 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Jornada e produtividade param de poder cair no colega de mesmo nome.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** agent-collector acha o funcionário por employees.name com limit(1) (`index.ts`, bloco '2. Resolve Employee'). `agent_keys` só tem `employee_name`, texto livre digitado em `AgentOnboardingPage.tsx:89` e `useAgentKeysPage.ts:82`. Nome repetido ou alterado desvia ou perde o dado. Há 5 chaves hoje.
- **Escopo, fazer:**
  1. Migration: `agent_keys.employee_id` com chave estrangeira para employees (on delete set null) e preenchimento onde o nome é único na empresa.
  2. Trocar o campo de texto por seleção de funcionário nas duas telas, gravando id e nome.
  3. Em agent-collector e validate-agent-key, usar o id da chave; nome só como reserva quando o id estiver vazio.
  4. Regenerar o trecho de `types.ts` e deixar a PR aberta até o sim do dono.
- **Escopo, NÃO fazer:** Não apagar `employee_name`; não alterar linhas de coleta já gravadas.
- **Arquivos/objetos:** `supabase/migrations/<carimbo>_agent_keys_employee_id.sql` (novo), `supabase/functions/agent-collector/index.ts`, `supabase/functions/agent-collector/behavior_test.ts`, `supabase/functions/validate-agent-key/index.ts`, `src/hooks/useAgentKeysPage.ts`, `src/pages/AgentOnboardingPage.tsx`, `src/integrations/supabase/types.ts`
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `deno test --no-check --allow-env --allow-read=supabase/functions --node-modules-dir=none --import-map=supabase/functions/agent-collector/test_stubs/import_map.json supabase/functions/agent-collector/behavior_test.ts` → caso com 2 homônimos grava no `employee_id` da chave
  - [ ] `select count(*) from agent_keys where is_active and employee_name is not null and employee_id is null` → 0
  - [ ] `npm run type-check` → 0 erros
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: Criar uma chave no painel exige escolher o funcionário em uma lista
  - [ ] Inventário atualizado: EA-0402d → resolvido (E085)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Migration de volta: drop da coluna `employee_id`; reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E086 — Aplicar a regra da empresa ao item Sair da bandeja e corrigir o FAQ

- **Rastreio:** FQ-0036
- **Onda / ordem:** Onda 3 · depois de E031 · paralelizável com E083, E084, E087, E088
- **Objetivo de negócio:** O comportamento de encerrar o agente passa a ser o que a empresa escolheu e o que o FAQ diz.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D37 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O menu da bandeja tem o item Sair, que encerra o agente (`main.ts:211-216`). `docs/faq.md:34-36` diz que o agente roda como serviço e só o administrador para. No Windows ele é um programa com início automático. A senha local usada hoje pelo modo oculto (`main.ts:660-695`) sai com a retirada desse modo (LB-2427c).
- **Escopo, fazer:**
  1. Aplicar a decisão: com senha do gestor cadastrada, Sair pede a senha e limita a 5 tentativas; guardar só o resumo da senha.
  2. Enviar no logout o motivo `user_quit` e mostrar em Dispositivos 'encerrado pelo usuário' com a hora.
  3. Sem senha cadastrada na estação, Sair continua funcionando e só registra o encerramento.
  4. Reescrever a resposta de `docs/faq.md` com o comportamento real, em português.
- **Escopo, NÃO fazer:** Não esconder o agente nem impedir o encerramento pelo sistema operacional.
- **Arquivos/objetos:** `desktop-agent/src/main.ts`, `desktop-agent/src/renderer/index.html`, `desktop-agent/src/services/quitPolicy.ts` (novo), `desktop-agent/src/services/quitPolicy.test.ts` (novo), `src/pages/DevicesPage.tsx`, `docs/faq.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D37, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `cd desktop-agent && npx vitest run src/services/quitPolicy.test.ts` → com senha cadastrada: Sair sem senha não encerra; sem senha: encerra e registra
  - [ ] `rg -n 'runs as a service' docs/faq.md` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: no piloto com senha cadastrada, clicar em Sair pede a senha e o agente segue ativo sem ela
  - [ ] Inventário atualizado: FQ-0036 → resolvido (E086)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E087 — Publicar o instalador Windows em um endereço único, por versão

- **Rastreio:** LB-0811, LB-2313, EA-0534, R1-0120, DK-0014, TS-0165, LB-2236
- **Onda / ordem:** Onda 3 · depois de E015, E077, E080 · paralelizável com E074, E076, E084, E086
- **Objetivo de negócio:** O administrador baixa o agente pelo painel, sem depender de artefato temporário do CI.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D07 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `desktop-build.yml:82-117` compila com `--publish` never. `config.ts:55` e `package.json:62-65` apontam para releases.sentinela.app, onde nenhum fluxo publica. `troubleshooting.md:163-166` manda olhar `release.yml`, que só publica o site. O endereço da tela já é uma constante (etapa E015).
- **Escopo, fazer:**
  1. Criar workflow manual que recebe a versão, gera o .exe NSIS e publica com `latest.yml` no local decidido.
  2. Trocar publish em `package.json` e `UPDATE_URL` em `config.ts` pelo mesmo endereço; preencher a constante da tela só para Windows.
  3. Deixar o passo de assinatura pronto: assina quando o segredo do certificado existir e avisa quando não existir.
  4. Corrigir `troubleshooting.md:163-166` e a linha 'Canal de update' de `desktop-agent.md`.
- **Escopo, NÃO fazer:** Não ligar a atualização automática aqui; não publicar macOS nem Linux.
- **Arquivos/objetos:** `.github/workflows/desktop-release.yml` (novo), `desktop-agent/package.json`, `desktop-agent/src/config.ts`, `src/lib/agentDownloads.ts` (novo na etapa E015), `docs/troubleshooting.md`, `docs/agentes/desktop-agent.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D07, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `curl -sIL <endereço do .exe>` → 200 e content-length > 50000000
  - [ ] `curl -sL <endereço>/latest.yml` → version igual à publicada
  - [ ] `rg -n 'releases.sentinela.app' desktop-agent/src desktop-agent/package.json src docs/troubleshooting.md` → 0 linhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: no painel, o botão Windows 10/11 baixa o instalador da versão publicada
  - [ ] Inventário atualizado: TS-0165 → resolvido (E087)
  - [ ] Inventário atualizado: LB-0811 → parcial, fecha em E088; LB-2313 → parcial, fecha em E088; EA-0534 → parcial, fecha em E088; R1-0120 → parcial, fecha em E088; DK-0014 → parcial, fecha em E088; LB-2236 → parcial, fecha em E089
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Apagar a versão publicada e esvaziar a constante; a tela volta a dizer 'ainda não publicado'.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E088 — Assinar o instalador e ligar a atualização automática com prova entre 2 versões

- **Rastreio:** LB-0811, LB-2236, EA-0534, R1-0120, DK-0014, LB-2313
- **Onda / ordem:** Onda 3 · depois de E087 · paralelizável com E074, E076, E084, E086
- **Objetivo de negócio:** Correções chegam às estações sozinhas e o Windows não alerta ao instalar.
- **Tipo:** agente · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D07 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `autoUpdater.ts:10-14` baixa e instala sozinho, e está desligado por padrão (etapa E077). O pacote Windows não tem assinatura configurada (`package.json`, bloco win). Só ligar com certificado: sem ele, encerrar esta etapa como adiada e atualizar à mão.
- **Escopo, fazer:**
  1. Com o certificado comprado pelo dono, cadastrar os segredos e gerar o .exe assinado pelo workflow de publicação.
  2. Configurar publisherName no bloco win, para o atualizador recusar pacote de outro emissor.
  3. Ligar `AUTO_UPDATE_ENABLED` por padrão e publicar 1.0.1 assinada.
  4. No piloto com 1.0.0, esperar a troca e registrar o log em `desktop-agent.md`.
- **Escopo, NÃO fazer:** Não ligar a atualização com pacote sem assinatura; não gravar certificado nem senha no repositório.
- **Arquivos/objetos:** `desktop-agent/package.json`, `desktop-agent/src/config.ts`, `.github/workflows/desktop-release.yml` (novo na etapa E087), `docs/agentes/desktop-agent.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D07, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `signtool verify /pa <instalador>.exe` → Successfully verified
  - [ ] Log do piloto em 1.0.0 com 1.0.1 publicada → linha 'Update downloaded: 1.0.1'
  - [ ] `select agent_version from devices` da estação do piloto, depois de reiniciar → 1.0.1
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: a estação do piloto passa da versão 1.0.0 para a 1.0.1 sem ninguém reinstalar
  - [ ] Inventário atualizado: LB-0811, EA-0534, R1-0120, DK-0014, LB-2313 → resolvido (E088)
  - [ ] Inventário atualizado: LB-2236 → parcial, fecha em E089
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Publicar versão seguinte com `AUTO_UPDATE_ENABLED` falso; retirar a versão com defeito.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E089 — Gerar instalador só para os sistemas que a empresa usa

- **Rastreio:** LB-1262, DK-0050, RM-0037, R1-0097, LB-2236, R1-0108
- **Onda / ordem:** Onda 3 · depois de E066 · paralelizável com E079, E083, E084, E086
- **Objetivo de negócio:** Documentos e CI param de prometer pacote para Fedora e Mac que não existe ou não abre.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D07 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O .rpm falha sempre no CI e só avisa (`desktop-build.yml:131`, || echo). O macOS sai sem notarização, que exige conta Apple paga, e em uma arquitetura só. `ROADMAP_2026.md:36-37` dá os dois como entregues e `AGENTE_MACOS_LINUX.md:65` diz que o .rpm não é gerado.
- **Escopo, fazer:**
  1. Tirar o alvo rpm de `package.json` e os passos 'Dependencia do alvo rpm' e do rpm no workflow.
  2. Se não há Mac na empresa: tirar macos-latest da matriz de instalador e registrar o adiamento da notarização.
  3. Manter .deb e AppImage como não testados, ou tirá-los se o dono disser que não há Linux.
  4. Alinhar `ROADMAP_2026.md`, `ROADMAP_Q1_2026.md`, `AGENTE_MACOS_LINUX.md` e `desktop-agent.md:50-54` à lista real.
- **Escopo, NÃO fazer:** Não apagar o código do agente para macOS e Linux; não criar repositório APT ou YUM.
- **Arquivos/objetos:** `desktop-agent/package.json`, `.github/workflows/desktop-build.yml`, `docs/ROADMAP_2026.md`, `docs/ROADMAP_Q1_2026.md`, `docs/AGENTE_MACOS_LINUX.md`, `docs/agentes/desktop-agent.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D07, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `rg -n 'rpm' .github/workflows/desktop-build.yml desktop-agent/package.json` → 0 linhas
  - [ ] `gh run download <id do Desktop Build>` → extensões dos arquivos iguais à lista de `AGENTE_MACOS_LINUX.md`
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: LB-1262, DK-0050, RM-0037, R1-0097, LB-2236 → resolvido (E089)
  - [ ] Inventário atualizado: R1-0108 → parcial, fecha em E096
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E090 — Passar o liga e desliga da gravação de tela para a política da empresa

- **Rastreio:** LB-2459, PI-0637
- **Onda / ordem:** Onda 3 · depois de E012, E031 · paralelizável com E076, E079, E081, E084
- **Objetivo de negócio:** O dono decide no painel quem é gravado, em vez de a gravação vir ligada de fábrica.
- **Tipo:** agente · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D05 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `RECORDING_ENABLED` vem ligado por padrão e só muda por variável de ambiente na estação (`desktop-agent/src/config.ts:14`). validate-agent-key já entrega intervalo de captura e teclas lidos de `monitoring_settings` (`agentKeyRules.ts:105-131`), mas não a gravação. As demais coletas começam antes do aceite (`main.ts:466-501`).
- **Escopo, fazer:**
  1. Em configuracaoDoAgente, devolver screenRecording lido de `monitoring_settings`: desligado se não houver linha, com lista de funcionários e motivo.
  2. Agente só inicia ScreenRecorder com a política ligada para aquele funcionário e o aceite válido.
  3. Interruptor, lista e motivo em MonitoringPoliciesPage.
  4. Registrar em `DATA_PRIVACY.md` a base legal de cada coleta (tela, teclas, área de transferência, arquivos), conforme o dono definir.
- **Escopo, NÃO fazer:** Não ligar a gravação para ninguém e não alterar as outras coletas; só registrar a base legal delas.
- **Arquivos/objetos:** `supabase/functions/validate-agent-key/agentKeyRules.ts`, `supabase/functions/validate-agent-key/agentKeyRules_test.ts`, `desktop-agent/src/config.ts`, `desktop-agent/src/main.ts`, `src/pages/admin/MonitoringPoliciesPage.tsx`, `docs/DATA_PRIVACY.md`, `docs/agentes/desktop-agent.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D05, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `deno test` de `agentKeyRules_test.ts`: sem linha → screenRecording.enabled=false
  - [ ] `rg -n 'RECORDING_ENABLED' desktop-agent/src` → 0 linhas
  - [ ] Teste: política ligada só para o funcionário A → B não inicia gravação
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: Com a política desligada, a máquina piloto fica 10 min conectada e `recording_sessions` segue sem linha nova
  - [ ] Inventário atualizado: LB-2459, PI-0637 → resolvido (E090)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Deixar a política desligada; republicar edge e instalador anteriores.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E091 — Verificar a onda 3 no computador piloto

- **Rastreio:** IDs das etapas E067 a E090 (55 itens, ver a matriz)
- **Onda / ordem:** Onda 3 · depois de E067 a E090 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O agente abre, conecta, envia dado e se atualiza em um computador de verdade.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Fecha a onda 3. O item "Em produção" de cada etapa tem de ser visto funcionando junto, na mesma versão.
- **Escopo, fazer:**
  1. Confirmar que o site, as funções e o banco no ar contêm o merge de todas as etapas concluídas da onda.
  2. Repetir o item "Em produção" de: E067, E068, E069, E070, E072, E073, E074, E075, E077, E078, E079, E080, E081, E082, E083, E084, E085, E086, E087, E088, E090.
  3. Falhou: reabrir a etapa de origem com a evidência. Sem decisão do dono: ⛔ com o número da decisão.
- **Escopo, NÃO fazer:** Não corrigir nada aqui e não gravar dado de teste além do que cada etapa autoriza.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/plano_200_etapas.csv`
- **Checklist de conclusão:**
  - [ ] Tabela com 21 linhas, uma por etapa da lista → cada uma com "ok" e evidência, ou ⛔ e motivo
  - [ ] 17 checks obrigatórios no HEAD da `main` → todos success
  - [ ] Etapas da onda sem status no CSV → 0
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Não há o que desfazer: só leitura.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
