# Fechamento

Leia antes as regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

```mermaid
flowchart LR
  E190 --> E191
  E191 --> E192
  E192 --> E193
  E193 --> E194
  E194 --> E195
  E195 --> E196
  E194 --> E197
  E197 --> E198
  E198 --> E199
  E196 --> E200
  E199 --> E200
```

### E191 — Atualizar o estado atual e o quadro de lacunas com o resultado das ondas

- **Rastreio:** EA-0008, GA-0106, LB-0291
- **Onda / ordem:** Fechamento · depois de E190 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O documento que todos leem primeiro descreve o sistema depois do plano.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** As ondas 1 e 8 corrigem os documentos falsos na data em que rodam. As etapas seguintes mudam o que eles descrevem.
- **Escopo, fazer:**
  1. Em `ESTADO_ATUAL.md`, atualizar "o que funciona" e "o que falta" pelo CSV, com data.
  2. Em `GAP_ANALYSIS_ENTERPRISE.md`, mudar a marca só das linhas com prova em produção.
  3. Conferir que `SECURITY_AUDIT.md` descreve o segundo fator como ele ficou.
- **Escopo, NÃO fazer:** Não marcar como pronto o que está ⛔ ou sem prova.
- **Arquivos/objetos:** `ESTADO_ATUAL.md`, `docs/GAP_ANALYSIS_ENTERPRISE.md`, `docs/SECURITY_AUDIT.md`
- **Checklist de conclusão:**
  - [ ] `wc -c < ESTADO_ATUAL.md` → menor que 15000
  - [ ] Linhas mudadas sem número de etapa ou de PR → 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: nota de EA-0008, GA-0106, LB-0291 na matriz
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E192 — Reconciliar o inventário dos itens LB (linha de base)

- **Rastreio:** 127 itens de sigla LB (matriz)
- **Onda / ordem:** Fechamento · depois de E191 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Cada pendência termina com um destino escrito.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** São 127 itens. A `matriz_rastreabilidade.md` diz qual etapa responde por cada um e qual documento e linha deram origem.
- **Escopo, fazer:**
  1. Para cada ID, ler o status das etapas ligadas a ele na matriz.
  2. Escrever na coluna "Etapas ou destino": resolvido (Exxx e PR), bloqueado (Dnn ou motivo) ou descartado (motivo).
- **Escopo, NÃO fazer:** Não apagar linha nem mudar texto histórico.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/matriz_rastreabilidade.md`
- **Checklist de conclusão:**
  - [ ] Itens deste grupo sem destino final na matriz → 0 de 127
  - [ ] Itens "resolvido" sem número de PR → 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: itens do rastreio com destino escrito
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E193 — Reconciliar o inventário do estado atual, das pendências e das auditorias internas

- **Rastreio:** 149 itens das siglas EA, PR, PI, PM, PD, OS, OD, BX, AR, GI, QA, AE e AD (matriz)
- **Onda / ordem:** Fechamento · depois de E192 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Cada pendência termina com um destino escrito.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** São 149 itens. A `matriz_rastreabilidade.md` diz qual etapa responde por cada um e qual documento e linha deram origem.
- **Escopo, fazer:**
  1. Para cada ID, ler o status das etapas ligadas a ele na matriz.
  2. Escrever na coluna "Etapas ou destino": resolvido (Exxx e PR), bloqueado (Dnn ou motivo) ou descartado (motivo).
- **Escopo, NÃO fazer:** Não apagar linha nem mudar texto histórico.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/matriz_rastreabilidade.md`
- **Checklist de conclusão:**
  - [ ] Itens deste grupo sem destino final na matriz → 0 de 149
  - [ ] Itens "resolvido" sem número de PR → 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: itens do rastreio com destino escrito
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E194 — Reconciliar o inventário dos roteiros, guias e planos

- **Rastreio:** 205 itens das demais siglas (matriz)
- **Onda / ordem:** Fechamento · depois de E193 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Cada pendência termina com um destino escrito.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** São 205 itens. A `matriz_rastreabilidade.md` diz qual etapa responde por cada um e qual documento e linha deram origem.
- **Escopo, fazer:**
  1. Para cada ID, ler o status das etapas ligadas a ele na matriz.
  2. Escrever na coluna "Etapas ou destino": resolvido (Exxx e PR), bloqueado (Dnn ou motivo) ou descartado (motivo).
- **Escopo, NÃO fazer:** Não apagar linha nem mudar texto histórico.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/matriz_rastreabilidade.md`
- **Checklist de conclusão:**
  - [ ] Itens deste grupo sem destino final na matriz → 0 de 205
  - [ ] Itens "resolvido" sem número de PR → 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: itens do rastreio com destino escrito
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E195 — Marcar nos documentos de origem ainda vivos o destino de cada item

- **Rastreio:** PI-0007, RM-0019, GI-0111, LP-0005
- **Onda / ordem:** Fechamento · depois de E194 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Quem abre um roteiro ou uma pendência antiga vê o que aconteceu com ela e não refaz o trabalho.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Os itens vieram de documentos sem marcação de destino, e isso já causou retrabalho. Os que foram para docs/historico/ ficam como estão.
- **Escopo, fazer:**
  1. Listar os documentos de origem ainda vivos pela tabela de siglas da matriz.
  2. Em cada linha de origem, acrescentar "resolvido em `<PR>`", "decisão Dnn" ou "descartado: motivo".
  3. Onde o documento inteiro ficou resolvido, pôr aviso datado no topo.
- **Escopo, NÃO fazer:** Não reescrever o documento nem tocar em docs/historico/.
- **Arquivos/objetos:** `docs/pendencias/`, `docs/ROADMAP_2026.md`, `docs/ROADMAP_Q1_2026.md`, `docs/GAP_ANALYSIS_ENTERPRISE.md`
- **Checklist de conclusão:**
  - [ ] Documentos de origem vivos sem nenhuma marcação → 0
  - [ ] `npx prettier --check docs` → sem arquivo novo fora do formato
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: nota de PI-0007, RM-0019, GI-0111, LP-0005 na matriz
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E196 — Registrar as decisões respondidas, as adiadas e o caminho seguro aplicado

- **Rastreio:** CX-0027, EA-0877, GA-0058, GA-0063, GA-0097, LB-0783, LB-2078
- **Onda / ordem:** Fechamento · depois de E195 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O dono vê numa lista o que decidiu, o que adiou e o que isso deixou parado.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O plano abriu 43 decisões. Sem resposta, vale o caminho seguro escrito em cada uma.
- **Escopo, fazer:**
  1. Em `decisoes.md`, completar resposta e data, ou "adiada".
  2. Para as adiadas, confirmar que o caminho seguro foi aplicado e citar a etapa.
  3. Para as aprovadas sem etapa, abrir uma issue com o pedido do dono.
- **Escopo, NÃO fazer:** Não responder no lugar do dono.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/decisoes.md`
- **Checklist de conclusão:**
  - [ ] Decisões com situação final → 43 de 43
  - [ ] Decisões adiadas sem caminho seguro citado → 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: nota de CX-0027, EA-0877, GA-0058, GA-0063, GA-0097, LB-0783, LB-2078 na matriz
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E197 — Refazer a auditoria só dos itens tocados, lendo o código

- **Rastreio:** LB-2488, GC-0085, EA-0967
- **Onda / ordem:** Fechamento · depois de E194 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O que foi marcado como resolvido está mesmo no código.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Vale só para os itens marcados como resolvidos. A prova é arquivo e linha, não título de PR.
- **Escopo, fazer:**
  1. Listar os IDs "resolvido (Exxx)" da matriz.
  2. Um agente que não executou a etapa repete os comandos do checklist na main atual.
  3. Rodar type-check, lint, testes e build na main e guardar as saídas.
  4. Item que falhar volta para aberto, com a evidência.
- **Escopo, NÃO fazer:** Não corrigir código nesta etapa.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/MINI_AUDITORIA.md` (novo)
- **Checklist de conclusão:**
  - [ ] Tabela ID, comando, saída, veredito → uma linha para cada ID resolvido
  - [ ] `npm run type-check && npx vitest run && npm run build` na main → exit 0
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
  - [ ] Inventário atualizado: nota de LB-2488, GC-0085, EA-0967 na matriz
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter a PR do relatório.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E198 — Refazer a conferência dos itens tocados no site, no banco e nas funções

- **Rastreio:** LB-0486, LB-2118, DI-0159
- **Onda / ordem:** Fechamento · depois de E197 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O que está resolvido no código também vale no ar.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Merge publica site, banco e funções, mas cada um pode falhar em separado, como na parada da Vercel de 27/12.
- **Escopo, fazer:**
  1. Comparar o commit do deploy de produção com a main.
  2. Comparar as funções publicadas com o repositório.
  3. Com SELECT, conferir tabelas, políticas e rotinas criadas pelas etapas de banco.
  4. Contar falhas das rotinas nas últimas 24 h.
- **Escopo, NÃO fazer:** Só leitura: não aplicar, não publicar, não acionar rotina.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/MINI_AUDITORIA.md` (novo)
- **Checklist de conclusão:**
  - [ ] Commit em produção igual ao da main, ou diferença só em documento → registrado
  - [ ] `select count(*) from cron.job_run_details where status='failed' and start_time > now() - interval '24 hours'` → 0
  - [ ] Funções fora de versão → 0
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
  - [ ] Inventário atualizado: nota de LB-0486, LB-2118, DI-0159 na matriz
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Não há o que desfazer.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E199 — Refazer a conferência do agente no computador piloto com o instalador final

- **Rastreio:** R1-0108, DK-0036, PW-0373
- **Onda / ordem:** Fechamento · depois de E198 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O agente que vai para as outras máquinas é o mesmo que foi provado.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D10 (sem resposta: caminho seguro da decisão)
- **Contexto mínimo:** O agente mudou nas ondas 3 e 4. A prova do piloto vale para o instalador daquela data, não para o último.
- **Escopo, fazer:**
  1. Instalar a versão final no piloto e registrar o número da versão.
  2. Repetir a tabela de coletas da etapa E080.
  3. Desligar a rede por 10 minutos e conferir que os eventos chegam depois.
- **Escopo, NÃO fazer:** Não instalar em outra máquina nem usar dado de funcionário sem aceite.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/MINI_AUDITORIA.md` (novo)
- **Checklist de conclusão:**
  - [ ] Coletas da tabela do piloto com linha nova no banco → todas, ou ⛔ com motivo
  - [ ] Eventos do período sem rede no banco → maior que 0
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
  - [ ] Inventário atualizado: nota de R1-0108, DK-0036, PW-0373 na matriz
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Desinstalar a versão final e voltar à anterior.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E200 — Entregar o relatório final de cobertura ao dono

- **Rastreio:** EA-0878, GA-0115, LB-0003
- **Onda / ordem:** Fechamento · depois de E196, E199 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O dono recebe em uma página o que ficou pronto, o que depende dele e o que foi descartado.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Fecha o plano. Usa o CSV, a matriz, as decisões e as três conferências finais.
- **Escopo, fazer:**
  1. Escrever `RELATORIO_FINAL.md` com até 1 página: resolvidos, bloqueados por decisão, descartados e o ganho de cada onda.
  2. Listar os achados fora de escopo, sem descrever falha de segurança aberta.
- **Escopo, NÃO fazer:** Não prometer data nem declarar pronto o que está ⛔.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/RELATORIO_FINAL.md` (novo)
- **Checklist de conclusão:**
  - [ ] Resolvidos + bloqueados + descartados = 481 → soma confere
  - [ ] Etapas do CSV sem status final → 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: nota de EA-0878, GA-0115, LB-0003 na matriz
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
