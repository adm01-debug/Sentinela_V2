# Onda 4: Coleta, políticas e proteção de dados que agem (parte 2 de 2)

### E099 — Registrar na tela de redações o borrão feito nas capturas

- **Rastreio:** RM-0033
- **Onda / ordem:** Onda 4 · depois de E079 · paralelizável com E097, E100, E101, E102
- **Objetivo de negócio:** A prova de que o dado foi mascarado passa a existir para as telas capturadas.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `dlp_redaction_log` só é gravada por dlp-incident-report (`index.ts:103-111`), que cuida da área de transferência e sempre põe `bbox_count` 0. O borrão da captura entra pelo caso `dlp_incident` de agent-collector (`index.ts:377-396`), que grava só `dlp_incidents`. /admin/dlp/redactions fica sem ele.
- **Escopo, fazer:**
  1. No agente, incluir em metadata do incidente o número de regiões borradas e o `content_hash` da imagem.
  2. No caso `dlp_incident` com `action_taken` redact, gravar `dlp_redaction_log` com `incident_id`, classificador, `bbox_count` e `evidence_hash`.
  3. Falha ao gravar a trilha aparece no log da edge e não derruba o incidente.
- **Escopo, NÃO fazer:** Não gravar o texto encontrado; não mudar o fluxo da área de transferência.
- **Arquivos/objetos:** `supabase/functions/agent-collector/index.ts`, `supabase/functions/agent-collector/behavior_test.ts`, `desktop-agent/src/services/screenshot.ts`, `src/test/dlp-redaction-log.test.tsx`
- **Checklist de conclusão:**
  - [ ] `deno test --no-check --allow-env --allow-read=supabase/functions --node-modules-dir=none --import-map=supabase/functions/agent-collector/test_stubs/import_map.json supabase/functions/agent-collector/behavior_test.ts` → incidente screenshot com redact e 3 regiões = 1 linha em `dlp_redaction_log` com `bbox_count` 3
  - [ ] `npx vitest run src/test/dlp-redaction-log.test.tsx` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: em /admin/dlp/redactions aparece a captura borrada do piloto com o número de regiões
  - [ ] Inventário atualizado: RM-0033 → resolvido (E099)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E100 — Permitir que a política de dado sensível valha para arquivo

- **Rastreio:** EA-0425b
- **Onda / ordem:** Onda 4 · depois de E091 · paralelizável com E098, E099, E101, E102
- **Objetivo de negócio:** A cópia de um arquivo com nome ou pasta sensível passa a gerar incidente.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** ingest-file-transfer só aplica política com escopo de arquivo (`dlpTransferRules.ts:16-22` e 86-88), mas a tela de políticas oferece só Clipboard e Captura de tela (`DLPPoliciesPage.tsx:175-178` e 313-325). Há 3 políticas no banco com escopo não conferido. A comparação olha nome, caminho e destino.
- **Escopo, fazer:**
  1. Adicionar o interruptor 'Arquivo' no formulário, gravando file em scope.
  2. Mostrar o escopo de cada política na lista e permitir editar o escopo das existentes.
  3. Escrever ao lado do interruptor que a regra olha o nome e o caminho, não o conteúdo.
  4. Teste da tela e um caso em `dlpTransferRules_test.ts` com escopo file.
- **Escopo, NÃO fazer:** Não alterar por conta própria o escopo das 3 políticas atuais.
- **Arquivos/objetos:** `src/pages/admin/DLPPoliciesPage.tsx`, `src/test/dlp-policies-scope.test.tsx` (novo), `supabase/functions/ingest-file-transfer/dlpTransferRules_test.ts`
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/test/dlp-policies-scope.test.tsx` → salvar com Arquivo grava scope com 'file'
  - [ ] `deno test --allow-env --node-modules-dir=none supabase/functions/ingest-file-transfer/dlpTransferRules_test.ts` → política file com palavra no nome casa
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: em /admin/dlp/policies, criar política com 'Arquivo' ligado mostra esse escopo na lista
  - [ ] Inventário atualizado: EA-0425b → resolvido (E100)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E101 — Detectar cópia para pasta de rede e ligar a transferência à gravação

- **Rastreio:** EA-0425, LP-0013
- **Onda / ordem:** Onda 4 · depois de E016, E080 · paralelizável com E098, E099, E100, E102
- **Objetivo de negócio:** A empresa passa a ver arquivo salvo em servidor ou pasta compartilhada.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** `fileTransferWatcher.ts` emite 4 canais. No Windows, toda unidade de D: a Z: conta como USB (removableMounts), inclusive unidade de rede mapeada. `network_share` existe no schema da edge sem produtor. `recording_session_id` é aceito em `ingest-file-transfer/index.ts:67` e nunca enviado, então o atalho para o vídeo não aparece.
- **Escopo, fazer:**
  1. No Windows, ler o tipo de cada unidade por Get-CimInstance `Win32_LogicalDisk`: DriveType 2 é usb, 4 é `network_share`.
  2. Vigiar as unidades de rede e as pastas de /Volumes e /mnt montadas por rede como `network_share`.
  3. Enviar `recording_session_id` quando houver gravação ativa, lendo a sessão do ScreenRecorder.
  4. Incluir 'Compartilhamento de rede' na lista de canais com detector da tela.
- **Escopo, NÃO fazer:** Não cobrir envio pelo navegador nem anexo de e-mail: exigem extensão ou proxy e seguem marcados como não detectados.
- **Arquivos/objetos:** `desktop-agent/src/services/fileTransferWatcher.ts`, `desktop-agent/src/services/fileTransferWatcher.rede.test.ts` (novo), `desktop-agent/src/services/screenRecorder.ts`, `src/hooks/useFileTransfers.ts`
- **Checklist de conclusão:**
  - [ ] `cd desktop-agent && npx vitest run src/services/fileTransferWatcher.rede.test.ts` → DriveType 4 vira `network_share`; 2 vira usb; 3 é ignorado
  - [ ] No mesmo teste, com gravação ativa → evento leva `recording_session_id`
  - [ ] `select count(*) from file_transfers where channel='network_share'` depois da cópia no piloto → 1 ou mais
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: Salvar um arquivo em uma unidade de rede no piloto cria a linha 'Compartilhamento de rede' em /admin/file-transfers
  - [ ] Inventário atualizado: EA-0425, LP-0013 → resolvido (E101)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; a unidade de rede volta a contar como USB.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E102 — Aceitar PDF e DOCX no cadastro de documento protegido

- **Rastreio:** PI-0229
- **Onda / ordem:** Onda 4 · depois de E091 · paralelizável com E099, E100, E101, E104
- **Objetivo de negócio:** Contratos em PDF e Word entram na proteção sem ninguém exportar o texto à mão.
- **Tipo:** código-front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** /admin/dlp/fingerprints só lê arquivo de texto: `useDlpFingerprintsPage.ts:427-434` recusa os demais e pede para exportar antes; o campo aceita `.txt`, `.csv`, `.md` e parecidos (`DlpFingerprintsPage.tsx:373`). A impressão digital é o SHA-256 de blocos de 256 caracteres do texto normalizado.
- **Escopo, fazer:**
  1. Extrair o texto no navegador com pdfjs-dist e mammoth, carregados só quando o arquivo exigir.
  2. PDF só de imagem: mostrar 'este PDF não tem texto' e não cadastrar.
  3. Passar o texto pela mesma normalização e divisão em blocos já existente.
  4. Incluir .pdf e .docx no accept e no texto de formatos aceitos.
- **Escopo, NÃO fazer:** Não enviar o arquivo ao servidor; não mudar o tamanho do bloco nem o hash, que o agente repete.
- **Arquivos/objetos:** `src/hooks/useDlpFingerprintsPage.ts`, `src/pages/admin/DlpFingerprintsPage.tsx`, `src/lib/extractDocumentText.ts` (novo), `src/test/dlp-fingerprints.test.tsx`, `package.json`
- **Checklist de conclusão:**
  - [ ] `npx vitest run src/test/dlp-fingerprints.test.tsx` → amostras PDF e DOCX dão texto não vazio; PDF de imagem dá o aviso
  - [ ] `rg -n '\.docx' src/pages/admin/DlpFingerprintsPage.tsx` → 1 linha ou mais
  - [ ] `npm run type-check` → 0 erros
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: em /admin/dlp/fingerprints, subir um contrato em PDF preenche o nome e gera a impressão digital
  - [ ] Inventário atualizado: PI-0229 → resolvido (E102)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E103 — Comparar o arquivo copiado com os documentos protegidos

- **Rastreio:** GA-0016
- **Onda / ordem:** Onda 4 · depois de E083, E102 · paralelizável com E099, E100, E104, E105
- **Objetivo de negócio:** Copiar um contrato cadastrado para um pendrive gera incidente, mesmo com outro nome.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** G · **Aprovação humana:** não
- **Decisão pendente:** D11 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** A política de arquivo olha nome, caminho e destino (textoAvaliado em `dlpTransferRules.ts:78-84`); captureEvent envia só hash e metadados. `fingerprintMatcher.ts` já compara texto com os documentos cadastrados, mas só recebe texto da área de transferência e da tela. `dlp_fingerprints` tem 0 linhas.
- **Escopo, fazer:**
  1. No agente, extrair texto de `.txt`, `.csv`, .docx e .pdf de até 10 MB, com limite de 5 s por arquivo, fora do processo principal.
  2. Passar o texto por scanForFingerprints e, se casar, enviar `dlp_incident` com `source_type` file, nome do documento e nenhum trecho do conteúdo.
  3. Arquivo grande, protegido ou lento: enviar o evento normal com metadata `content_checked` false.
  4. Só depois de 1 semana sem travar o piloto, aplicar também os classificadores de CPF e cartão.
- **Escopo, NÃO fazer:** Não enviar o conteúdo do arquivo ao servidor; não ligar os classificadores nesta PR.
- **Arquivos/objetos:** `desktop-agent/src/services/fileTransferWatcher.ts`, `desktop-agent/src/services/fileText.ts` (novo), `desktop-agent/src/services/fileText.test.ts` (novo), `desktop-agent/src/services/dlp/fingerprintMatcher.ts`, `desktop-agent/package.json`
- **Checklist de conclusão:**
  - [ ] Resposta de D11, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `cd desktop-agent && npx vitest run src/services/fileText.test.ts` → documento cadastrado renomeado: 1 incidente; outro documento: 0
  - [ ] No mesmo teste, arquivo de 11 MB → `content_checked` false em menos de 1 s
  - [ ] `select count(*) from dlp_incidents where source_type='file'` depois da cópia no piloto → 1 ou mais
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: Copiar para o pendrive do piloto um documento cadastrado cria incidente em /admin/dlp/incidents
  - [ ] Inventário atualizado: GA-0016 → resolvido (E103)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; a política volta a olhar só nome e caminho.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E104 — Tirar cliques e sites das telas e dos cálculos, e contar aplicativos pela fonte real

- **Rastreio:** EA-0408b, FC-0093
- **Onda / ordem:** Onda 4 · depois de E092 · paralelizável com E100, E101, E102, E103
- **Objetivo de negócio:** Risco e jornada deixam de depender de um dado que nenhum agente envia.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D16 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** Nenhum serviço do agente envia url ou clique; `click_logs` tem 0 linhas. Mesmo assim é lida em `useMonitoringPage.ts:88`, `useDailyJourney.ts:99`, behavioral-baseline-builder:149, risk-score-calculator:127 e analyze-activity:182. `daily_clicks` e `daily_apps_used` ficam sempre vazias. A documentação anuncia posição do clique (`FUNCIONALIDADES_COMPLETAS.md:93`).
- **Escopo, fazer:**
  1. Em `behavioralFeatures.ts`, tirar `daily_clicks` e calcular `daily_apps_used` por `apps_used` de `productivity_logs`.
  2. Trocar `click_logs` por `productivity_logs` nas três edges que o leem para contar aplicativos.
  3. Tirar 'Cliques hoje' de MonitoringPage e a lista de cliques de EmployeeDetailPage e da linha do tempo.
  4. Corrigir `FUNCIONALIDADES_COMPLETAS.md:67` e 91-93 e `AUDITORIA_FUNCIONALIDADES.md:86-89`.
- **Escopo, NÃO fazer:** Não coletar endereço nem clique; não apagar `click_logs` nem tirá-la da exclusão LGPD e da exportação.
- **Arquivos/objetos:** `supabase/functions/_shared/behavioralFeatures.ts`, `supabase/functions/_shared/behavioralFeatures_test.ts`, `supabase/functions/behavioral-baseline-builder/index.ts`, `supabase/functions/risk-score-calculator/index.ts`, `supabase/functions/analyze-activity/index.ts`, `src/hooks/useMonitoringPage.ts`, `src/hooks/useDailyJourney.ts`, `src/pages/MonitoringPage.tsx`, `src/pages/EmployeeDetailPage.tsx`, `src/components/timeline/DailyJourneyTimeline.tsx`, `docs/FUNCIONALIDADES_COMPLETAS.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D16, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `rg -l 'click_logs' supabase/functions/behavioral-baseline-builder supabase/functions/risk-score-calculator/index.ts src/hooks/useMonitoringPage.ts src/hooks/useDailyJourney.ts` → 0 arquivos
  - [ ] `deno test --allow-env --node-modules-dir=none supabase/functions/_shared/behavioralFeatures_test.ts` → `daily_apps_used` [2,1] a partir de `productivity_logs`
  - [ ] `npx vitest run src/pages/__tests__/Monitoring.test.tsx` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: em /monitoring, o painel do funcionário não mostra mais 'Cliques hoje: 0'
  - [ ] Inventário atualizado: EA-0408b, FC-0093 → resolvido (E104)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E105 — Conferir foco, risco, comparativo e perícia com 7 dias de dado do piloto

- **Rastreio:** LB-0786, LB-2341
- **Onda / ordem:** Onda 4 · depois de E013, E080, E092, E104 · paralelizável com E100, E101, E102, E103
- **Objetivo de negócio:** O dono sabe quais módulos funcionam com dado real e quais precisam de correção ou saída do menu.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D10 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** Foco, comparativo, mineração de processo, UEBA e perícia têm tela e função, mas `behavioral_baselines` e as tabelas de coleta têm 0 linhas (`stats.md` de 31/12). behavioral-baseline-builder roda todo dia às 04:12 (job 36 do `cron.md`). O piloto dá a primeira semana de dado real.
- **Escopo, fazer:**
  1. Depois de 7 dias de uso, contar linhas por tabela e por dia da estação do piloto.
  2. Abrir cada módulo com o funcionário do piloto e anotar: mostra dado certo, dado errado ou vazio.
  3. Dado certo → fechar. Vazio com tabela cheia → item próprio de correção. Tabela vazia → apontar o serviço que não enviou.
  4. Registrar a tabela de módulos em `desktop-agent.md`, com data e versão do agente.
- **Escopo, NÃO fazer:** Não corrigir módulo nesta etapa; não preencher tabela com dado inventado.
- **Arquivos/objetos:** `docs/agentes/desktop-agent.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D10, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `select count(distinct recorded_date) from productivity_logs` → 5 ou mais
  - [ ] `select count(*) from behavioral_baselines` → > 0
  - [ ] `rg -n 'Prova em maquina real: \*\*NAO VERIFICADO' docs/agentes/desktop-agent.md` → 0 linhas
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
  - [ ] Em produção: a página do funcionário do piloto mostra produtividade, aplicativos e capturas dos últimos 7 dias
  - [ ] Inventário atualizado: LB-0786, LB-2341 → resolvido (E105)
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter o documento.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E106 — Guardar a hora de início do uso de aplicativo e mostrar o dia por hora

- **Rastreio:** LB-0752
- **Onda / ordem:** Onda 4 · depois de E091 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O gestor vê o ritmo do dia, hora a hora, em vez de só totais diários.
- **Tipo:** banco · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D41 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `productivity_logs` só tem `recorded_date`; por isso a aba "Dia" do painel mostra 7 dias no gráfico (`DashboardCharts.tsx:33-38`). O agente já envia `start_time` (`appTracker.ts:53,76`) e o agent-collector o aceita (`index.ts:109`), mas não grava (`index.ts:436-456`). A tabela está quase sem dado, então a coluna nova não exige recálculo.
- **Escopo, fazer:**
  1. Migration: `started_at` timestamptz nulo em `productivity_logs`, com rollback em comentário; atualizar `types.ts`.
  2. No agent-collector, gravar `appData.start_time` em `started_at`.
  3. Na aba Dia, agrupar por hora em `America/Sao_Paulo` quando houver `started_at`; sem ele, manter os 7 dias e o título atual.
  4. Testar evento das 23h30 e da meia-noite no fuso de São Paulo.
- **Escopo, NÃO fazer:** Não preencher hora nos registros antigos nem inventar ponto no gráfico. Não mergear sem o sim: o deploy aplica a migration.
- **Arquivos/objetos:** `supabase/migrations/20270105120000_productivity_logs_started_at.sql` (novo), `supabase/functions/agent-collector/index.ts`, `src/integrations/supabase/types.ts`, `src/hooks/useDashboard.ts`, `src/pages/dashboard/DashboardCharts.tsx`, `src/test/dashboard-fuso-horario.test.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D41, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] Estado anterior registrado (definição atual e contagem de linhas) antes de mergear
  - [ ] `npx vitest run src/test/dashboard-fuso-horario.test.tsx` → passa com o caso 23h30
  - [ ] `select count(*) from information_schema.columns where table_name='productivity_logs' and column_name='started_at'` → 1
  - [ ] Evento application com `start_time` em agent-collector → linha com `started_at` igual ao enviado
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `migrate` e job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: no banco, os registros novos do agente trazem `started_at`; no painel, a aba Dia mostra horas no eixo
  - [ ] Inventário atualizado: LB-0752 → resolvido (E106)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** `alter table productivity_logs drop column started_at` e reverter o commit.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E107 — Verificar a onda 4 no computador piloto e em produção

- **Rastreio:** IDs das etapas E092 a E106 (33 itens, ver a matriz)
- **Onda / ordem:** Onda 4 · depois de E092 a E106 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** A regra marcada na tela muda o que o agente coleta, avisa ou bloqueia.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Fecha a onda 4. O item "Em produção" de cada etapa tem de ser visto funcionando junto, na mesma versão.
- **Escopo, fazer:**
  1. Confirmar que o site, as funções e o banco no ar contêm o merge de todas as etapas concluídas da onda.
  2. Repetir o item "Em produção" de: E092, E093, E094, E095, E096, E097, E098, E099, E100, E101, E102, E103, E104, E105, D41.
  3. Falhou: reabrir a etapa de origem com a evidência. Sem decisão do dono: ⛔ com o número da decisão.
- **Escopo, NÃO fazer:** Não corrigir nada aqui e não gravar dado de teste além do que cada etapa autoriza.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/plano_200_etapas.csv`
- **Checklist de conclusão:**
  - [ ] Tabela com 15 linhas, uma por etapa da lista → cada uma com "ok" e evidência, ou ⛔ e motivo
  - [ ] 17 checks obrigatórios no HEAD da `main` → todos success
  - [ ] Etapas da onda sem status no CSV → 0
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Não há o que desfazer: só leitura.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
