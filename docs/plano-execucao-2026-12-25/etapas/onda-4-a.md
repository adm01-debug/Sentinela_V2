# Onda 4: Coleta, políticas e proteção de dados que agem (parte 1 de 2)

A regra marcada na tela muda o que o agente coleta, avisa ou bloqueia. Etapas E092 a E107. Só começa com a onda 3 fechada; etapa ⛔ por decisão não segura as outras.

Leia antes as regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

```mermaid
flowchart LR
  E029 --> E093
  E092 --> E093
  E014 --> E094
  E085 --> E094
  E077 --> E095
  E080 --> E096
  E079 --> E097
  E096 --> E098
  E097 --> E098
  E079 --> E099
  E016 --> E101
  E080 --> E101
  E083 --> E103
  E102 --> E103
  E092 --> E104
  E013 --> E105
  E080 --> E105
  E092 --> E105
  E104 --> E105
  E093 --> E107
  E094 --> E107
  E095 --> E107
  E098 --> E107
  E099 --> E107
  E101 --> E107
  E103 --> E107
  E105 --> E107
  livres["Sem dependência entre si: E100, E106"] --> E107
```

### E092 — Classificar o tempo de cada aplicativo no servidor como produtivo, neutro ou improdutivo

- **Rastreio:** LB-0743, EA-0441, FC-0156, LB-0375
- **Onda / ordem:** Onda 4 · depois de E091 · paralelizável com E094, E095, E096, E097
- **Objetivo de negócio:** O principal indicador do produto deixa de marcar 0% de produtividade para todos.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O agente envia só nome, título e duração (`appTracker.ts:69-80`) e `agent-collector/index.ts:435-455` joga tudo em `neutral_time_seconds`. `app_categories` (por empresa, 0 linhas) só muda cartões da tela; `application_rules` (~20 linhas, com category) só é lida em Configurações. Painel, ranking e relatórios somam produtivo = 0 (`useDashboard.ts:185-200`).
- **Escopo, fazer:**
  1. Em agent-collector, no caso application, buscar o app em `app_categories` da empresa; sem linha, em `application_rules`.
  2. Regra: productive, ou productivity e development = produtivo; unproductive, ou entertainment = improdutivo; o resto = neutro. Comparar sem maiúsculas e sem .exe.
  3. Gravar category em `apps_used` e guardar as regras em memória por 5 minutos.
  4. No painel, mostrar a parcela 'sem classificação' com atalho para AppCategoryManager.
- **Escopo, NÃO fazer:** Não classificar no agente; não criar tabela; não reprocessar dado antigo (`productivity_logs` tem 0 linhas).
- **Arquivos/objetos:** `supabase/functions/agent-collector/index.ts`, `supabase/functions/_shared/appClassification.ts` (novo), `supabase/functions/_shared/appClassification_test.ts` (novo), `supabase/functions/agent-collector/behavior_test.ts`, `src/hooks/useDashboard.ts`, `src/components/ProductivityCard.tsx`
- **Checklist de conclusão:**
  - [ ] `deno test --allow-env --node-modules-dir=none supabase/functions/_shared/appClassification_test.ts` → produtivo, improdutivo e desconhecido corretos
  - [ ] `deno test --no-check --allow-env --allow-read=supabase/functions --node-modules-dir=none --import-map=supabase/functions/agent-collector/test_stubs/import_map.json supabase/functions/agent-collector/behavior_test.ts` → app produtivo de 60 s grava `productive_time_seconds` 60; sem regra grava `neutral_time_seconds` 60
  - [ ] `rg -n 'app_categories' supabase/functions/agent-collector supabase/functions/_shared/appClassification.ts` → 1 linha ou mais
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: no piloto, uma hora em um aplicativo marcado como produtivo aparece como produtividade acima de 0% no Dashboard
  - [ ] Inventário atualizado: LB-0743, EA-0441, FC-0156 → resolvido (E092)
  - [ ] Inventário atualizado: LB-0375 → parcial, fecha em E093
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; o tempo volta a entrar como neutro.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E093 — Criar violação quando um aplicativo proibido é usado

- **Rastreio:** LB-0375, EA-0415
- **Onda / ordem:** Onda 4 · depois de E029, E092 · paralelizável com E094, E095, E096, E097
- **Objetivo de negócio:** Marcar um aplicativo como proibido passa a ter efeito: o gestor recebe o registro do uso.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D04 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `application_rules.status` aceita allowed, blocked e monitored, mas nada compara o aplicativo em uso com a regra. A classificação do servidor já lê a tabela (etapa E092). process-violation-alert grava a violação e avisa os canais ligados.
- **Escopo, fazer:**
  1. No caso application de agent-collector, se a regra for blocked, chamar process-violation-alert com `company_id`, funcionário, estação e nome do app.
  2. Limitar a 1 violação por funcionário, aplicativo e dia.
  3. Se o motor de regras de LB-0378 já existir, registrar por ele em vez de criar caminho paralelo.
  4. Trocar o aviso da aba de aplicativos por 'proibido: gera alerta, não fecha o programa'.
- **Escopo, NÃO fazer:** Não fechar o aplicativo na máquina do funcionário.
- **Arquivos/objetos:** `supabase/functions/agent-collector/index.ts`, `supabase/functions/agent-collector/behavior_test.ts`, `src/pages/Settings.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D04, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `deno test --no-check --allow-env --allow-read=supabase/functions --node-modules-dir=none --import-map=supabase/functions/agent-collector/test_stubs/import_map.json supabase/functions/agent-collector/behavior_test.ts` → app blocked enviado 3 vezes no dia gera 1 chamada; app allowed gera 0
  - [ ] `rg -n 'gera alerta' src/pages/Settings.tsx` → 1 linha ou mais
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] Vercel: deploy de produção READY no commit do merge → id registrado
  - [ ] Em produção: no piloto, abrir um aplicativo proibido cria 1 linha em /violations no mesmo dia
  - [ ] Inventário atualizado: LB-0375, EA-0415 → resolvido (E093)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR e voltar o aviso de regra não aplicada.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E094 — Coletar só dentro do horário de trabalho quando a empresa ligar essa opção

- **Rastreio:** EA-0402e, LB-1079a, LB-0410
- **Onda / ordem:** Onda 4 · depois de E014, E085 · paralelizável com E092, E093, E097, E098
- **Objetivo de negócio:** A opção 'só no horário de trabalho' passa a valer na estação, com menos coleta fora do expediente.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** G · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** A tela gravava `work_hours_only` sem leitor. O agente relê dlp-policy-sync a cada 15 min (`policySync.ts:10`), e o expediente já existe em `work_schedules` (`work_days`, `start_time`, `end_time`, `grace_period_minutes`) ligado por `employee_schedules`. Só `screen_capture` e `keystroke_monitoring` chegam ao agente hoje.
- **Escopo, fazer:**
  1. Criar a chave `work_hours` em `monitoring_settings`, {enabled:false} por padrão, com interruptor em /admin/screen-capture-privacy.
  2. Em dlp-policy-sync, com a opção ligada, devolver dias, início, fim e tolerância do funcionário da chave.
  3. No agente, suspender captura, teclas, aplicativos, arquivos e gravação fora da janela, pelo relógio local, e retomar no início.
  4. Sem expediente cadastrado, manter a coleta como hoje e mostrar o aviso na tela.
- **Escopo, NÃO fazer:** Não devolver à tela os outros controles sem leitor; não usar o horário para bloquear a máquina.
- **Arquivos/objetos:** `supabase/functions/dlp-policy-sync/index.ts`, `supabase/functions/dlp-policy-sync/policySyncRules.ts`, `supabase/functions/dlp-policy-sync/policySyncRules_test.ts`, `desktop-agent/src/services/dlp/policySync.ts`, `desktop-agent/src/services/workHours.ts` (novo), `desktop-agent/src/services/workHours.test.ts` (novo), `desktop-agent/src/main.ts`, `src/pages/admin/ScreenCapturePrivacyPage.tsx`, `src/hooks/useScreenCapturePrivacy.ts`
- **Checklist de conclusão:**
  - [ ] `deno test --allow-env --node-modules-dir=none supabase/functions/dlp-policy-sync/policySyncRules_test.ts` → opção ligada devolve a janela; desligada devolve nulo
  - [ ] `cd desktop-agent && npx vitest run src/services/workHours.test.ts` → 20h de terça com expediente 8h às 18h: 0 capturas; 9h: captura normal
  - [ ] `npx vitest run src/test/monitoring-policies-page.test.tsx` → 0 falhas
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: no piloto, com a opção ligada, `screen_captures` não recebe linha depois do fim do expediente mais a tolerância
  - [ ] Inventário atualizado: EA-0402e, LB-1079a, LB-0410 → resolvido (E094)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Desligar `work_hours` no painel; se preciso, reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E095 — Ligar o bloqueio de USB e de print por política da empresa, com 1 aviso por pendrive

- **Rastreio:** EA-0426, GA-0017b
- **Onda / ordem:** Onda 4 · depois de E077 · paralelizável com E092, E093, E097, E098
- **Objetivo de negócio:** A empresa escolhe se bloqueia pendrive e print, sem enxurrada de violações repetidas.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D04 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** Depois de E077 os dois bloqueios nascem desligados. `usbBlocker.ts:20` varre a cada 10 s e cria uma violação por varredura (:65-92), que ainda soma 60 s ativos em `keystroke_logs`. A varredura usa wmic (:69), retirado das versões novas do Windows 11. Fora do Windows só há detecção.
- **Escopo, fazer:**
  1. Criar `usb_blocking` e `print_screen_blocking` em `monitoring_settings`, falsos por padrão, com dois interruptores em /admin/screen-capture-privacy.
  2. Entregar as duas chaves em dlp-policy-sync e ligar ou desligar os serviços sem reiniciar o agente.
  3. Separar detectar de bloquear: pendrive sempre gera 1 evento por conexão; o bloqueio só com a chave.
  4. Trocar wmic por Get-CimInstance `Win32_LogicalDisk` e restaurar Start=3 ao desligar.
  5. Escrever na tela que macOS e Linux só detectam.
- **Escopo, NÃO fazer:** Não bloquear teclado, mouse ou outros aparelhos USB; não apagar imagem copiada com a chave desligada.
- **Arquivos/objetos:** `desktop-agent/src/services/usbBlocker.ts`, `desktop-agent/src/services/usbBlocker.test.ts` (novo), `desktop-agent/src/services/printScreenBlocker.ts`, `desktop-agent/src/services/dlp/policySync.ts`, `desktop-agent/src/main.ts`, `supabase/functions/dlp-policy-sync/policySyncRules.ts`, `supabase/functions/dlp-policy-sync/index.ts`, `src/pages/admin/ScreenCapturePrivacyPage.tsx`
- **Checklist de conclusão:**
  - [ ] Resposta de D04, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `cd desktop-agent && npx vitest run src/services/usbBlocker.test.ts` → pendrive ligado por 60 s = 1 evento; chave desligada = 0 chamadas a reg add
  - [ ] `rg -n 'wmic' desktop-agent/src` → 0 linhas
  - [ ] `deno test --allow-env --node-modules-dir=none supabase/functions/dlp-policy-sync/policySyncRules_test.ts` → sem linha no banco, as duas chaves saem false
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: no piloto, ligar o bloqueio no painel impede o pendrive de abrir em até 15 minutos e gera 1 violação
  - [ ] Inventário atualizado: EA-0426, GA-0017b → resolvido (E095)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Desligar as duas chaves no painel; se preciso, reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E096 — Procurar dado sensível em toda captura, mesmo com o desfoque desligado

- **Rastreio:** LB-1213, RM-0041, LB-2240, R1-0108
- **Onda / ordem:** Onda 4 · depois de E080 · paralelizável com E092, E093, E097, E100
- **Objetivo de negócio:** A empresa não fica cega para CPF e cartão na tela só porque o desfoque está desligado.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D11 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `screenshot.ts:300`, 315 e 342 só leem o texto quando privacyMode é blur, e `blur_sensitive` nasce desligado (`policySyncRules.ts:67`). `DESKTOP_AGENT.md:16` diz que o DLP sempre roda antes do envio. O tempo de cada leitura já vai em `ocr_ms`, e o cartão de OCR em /monitoring mostra o P95; falta o número real.
- **Escopo, fazer:**
  1. Medir no piloto, com o desfoque ligado, o P95 de `ocr_ms` com 50 capturas ou mais e registrar em `ROADMAP_Q1_2026.md`.
  2. P95 até 800 ms → seguir. Acima → parar aqui, registrar e manter a leitura só com desfoque.
  3. Separar em applyPrivacy a leitura (sempre) da pintura (só com desfoque) e enviar o incidente com `action_taken` alert quando não pintou.
  4. Dizer em ScreenCapturePrivacyPage e em `DESKTOP_AGENT.md` o que cada modo analisa.
- **Escopo, NÃO fazer:** Não ligar o desfoque por padrão; não enviar imagem para fora da empresa.
- **Arquivos/objetos:** `desktop-agent/src/services/screenshot.ts`, `desktop-agent/src/services/screenshot.test.ts` (novo), `src/pages/admin/ScreenCapturePrivacyPage.tsx`, `docs/DESKTOP_AGENT.md`, `docs/ROADMAP_Q1_2026.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D11, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `select percentile_cont(0.95) within group (order by ocr_ms), count(ocr_ms) from screen_captures` → P95 registrado com n ≥ 50
  - [ ] `cd desktop-agent && npx vitest run src/services/screenshot.test.ts` → desfoque desligado + CPF fictício: 1 incidente e imagem sem borrão
  - [ ] `rg -n 'dlp_unverified' docs/DESKTOP_AGENT.md` → texto cita os dois modos
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: Com o desfoque desligado, uma tela com CPF fictício no piloto cria 1 incidente em /admin/dlp/incidents
  - [ ] Inventário atualizado: LB-1213, RM-0041, LB-2240, R1-0108 → resolvido (E096)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR ou definir `SENTINELA_OCR_ENABLED`=false na estação.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E097 — Desligar a leitura de captura em nuvem no agente e no botão Extrair Texto

- **Rastreio:** LB-0151c, LB-1214, LB-1955, EA-0423, R1-0066, BD-0184
- **Onda / ordem:** Onda 4 · depois de E079 · paralelizável com E094, E095, E096, E099
- **Objetivo de negócio:** Nenhuma tela de funcionário vai para um provedor externo sem decisão, e some um botão que sempre falha.
- **Tipo:** agente · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D21 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** `OCR_CLOUD_FALLBACK` vem ligado (`config.ts:24`) e toda tela Full HD (2,07 MP) passa do limite de 2 MP que aciona a nuvem (`ocrCloud.ts:80-86`). A edge ocr-screenshot não aceita a chave da estação (`index.ts:50-52`) e responde 503 sem `LOVABLE_API_KEY`. O botão 'Extrair Texto (OCR)' (`ScreenCapturesCard.tsx:575`) recebe o mesmo erro.
- **Escopo, fazer:**
  1. Deixar `OCR_CLOUD_FALLBACK` falso por padrão e tirar a regra de 2 MP: a nuvem só entraria após falha ou baixa confiança do leitor local.
  2. Esconder 'Extrair Texto' e a linha 'OCR em nuvem' do cartão de telemetria enquanto não houver provedor.
  3. Registrar em `DATA_PRIVACY.md` que o texto da tela é lido só na máquina do funcionário.
  4. Se o dono escolher um provedor: abrir etapa própria para chave da estação, troca do provedor e aviso no termo.
- **Escopo, NÃO fazer:** Não cadastrar `LOVABLE_API_KEY`; não apagar a edge ocr-screenshot.
- **Arquivos/objetos:** `desktop-agent/src/config.ts`, `desktop-agent/src/services/ocrCloud.ts`, `desktop-agent/src/services/ocrCloud.test.ts`, `src/components/ScreenCapturesCard.tsx`, `src/components/OcrTelemetriaCard.tsx`, `docs/DATA_PRIVACY.md`
- **Checklist de conclusão:**
  - [ ] Resposta de D21, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] `cd desktop-agent && npx vitest run src/services/ocrCloud.test.ts` → 2,07 MP com confiança 90: usar=false; padrão sem variável: nuvem desligada
  - [ ] `rg -n 'Extrair Texto' src/components/ScreenCapturesCard.tsx` → 0 linhas ou só atrás da condição de provedor
  - [ ] `select count(*) from screen_captures where ocr_cloud_reason is not null and captured_at > <data da versão>` → 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: em /monitoring, a captura aberta não oferece mais o botão que devolvia erro 503
  - [ ] Inventário atualizado: LB-0151c, LB-1214, LB-1955, EA-0423, R1-0066, BD-0184 → resolvido (E097)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR; a edge continua recusando sem chave.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E098 — Guardar o texto lido da captura já mascarado e avisar palavra sensível

- **Rastreio:** GA-0045, GA-0019
- **Onda / ordem:** Onda 4 · depois de E096, E097 · paralelizável com E094, E095, E100, E101
- **Objetivo de negócio:** A busca encontra a captura pelo conteúdo e as palavras cadastradas passam a gerar aviso.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim, antes de aplicar ou mergear
- **Decisão pendente:** D11 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O agente lê o texto e não o envia (`screenshot.ts:208-223`); agent-collector não grava `extracted_text`. O aviso de palavra sensível só existe em ocr-screenshot (`index.ts:304-318`), que manda em `company_id` o texto do filtro de empresa em vez do identificador, e o destino recusa com 400. A tela não envia o funcionário.
- **Escopo, fazer:**
  1. No agente, enviar `extracted_text` com cada trecho achado pelo dlpEngine trocado por pontos, limitado a 20 mil caracteres.
  2. Aceitar o campo em ScreenshotDataSchema e gravar `extracted_text` e `ocr_processed_at`.
  3. Em agent-collector, comparar o texto com `sensitive_keywords` por detectarPalavras e chamar process-violation-alert com `company_id` e funcionário reais.
  4. Em ocr-screenshot, usar callerCompanyId no campo `company_id` e tratar o erro da chamada.
- **Escopo, NÃO fazer:** Não gravar texto sem máscara; não ligar sem o sim do dono, porque aumenta o dado pessoal guardado.
- **Arquivos/objetos:** `desktop-agent/src/services/screenshot.ts`, `desktop-agent/src/services/dlp/dlpEngine.ts`, `supabase/functions/agent-collector/index.ts`, `supabase/functions/agent-collector/behavior_test.ts`, `supabase/functions/ocr-screenshot/index.ts`, `supabase/functions/ocr-screenshot/ocrRules.ts`
- **Checklist de conclusão:**
  - [ ] Resposta de D11, ou o caminho seguro, registrada em `decisoes.md`
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar ou mergear
  - [ ] `deno test --no-check --allow-env --allow-read=supabase/functions --node-modules-dir=none --import-map=supabase/functions/agent-collector/test_stubs/import_map.json supabase/functions/agent-collector/behavior_test.ts` → captura com palavra cadastrada: 1 chamada com `company_id` em formato uuid
  - [ ] `select count(*) from screen_captures where extracted_text is not null` no dia do piloto → > 0
  - [ ] `select count(*) from screen_captures where extracted_text ~ '\d{3}\.\d{3}\.\d{3}-\d{2}'` → 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes; Deploy do merge: job `deploy-functions` → success
  - [ ] `desktop-build.yml` do merge → success e instalador gerado, run registrada
  - [ ] Em produção: Buscar em /monitoring uma palavra vista na tela do piloto encontra a captura
  - [ ] Inventário atualizado: GA-0045, GA-0019 → resolvido (E098)
- **Evidência a anexar:** link da PR e saídas do checklist, id do deploy ou da run.
- **Rollback:** Reverter a PR e limpar `extracted_text` das capturas do período, com o sim do dono.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
