# Preparação

Leia antes as regras globais em [PLANO_200_ETAPAS.md](../PLANO_200_ETAPAS.md).

```mermaid
flowchart LR
  E001 --> E002
  E002 --> E003
  E002 --> E004
  E001 --> E005
```

### E001 — Reconferir a main antes de começar e marcar o que já mudou

- **Rastreio:** LB-0003, GI-0054
- **Onda / ordem:** Preparação · depois de nenhuma · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Ninguém refaz trabalho que outra pessoa entregou depois deste plano.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Este plano foi conferido na main fba8b955, de 31/12/2026. Outras sessões trabalham no mesmo repositório. Estavam abertas as PRs #957, #958, #1052 e #1058.
- **Escopo, fazer:**
  1. Rodar `git log --stat fba8b955..origin/main` e listar os arquivos tocados.
  2. Cruzar a lista com "Arquivos/objetos" de cada etapa e escrever 🔄 na coluna status das afetadas, no CSV.
  3. Listar as PRs abertas e anotar quais etapas cada uma bloqueia.
- **Escopo, NÃO fazer:** Não reauditar o sistema inteiro nem mudar o conteúdo das etapas.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/plano_200_etapas.csv`
- **Checklist de conclusão:**
  - [ ] `git log --oneline fba8b955..origin/main | wc -l` → número registrado na PR
  - [ ] Etapas que citam arquivo mudado e estão sem 🔄 no CSV → 0
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
  - [ ] Inventário atualizado: nota de LB-0003, GI-0054 na matriz
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E002 — Confirmar os acessos e as ferramentas que as etapas exigem

- **Rastreio:** DI-0065, LB-1155b, LB-0786
- **Onda / ordem:** Preparação · depois de E001 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Descobrir agora, e não no meio do trabalho, qual acesso falta.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Ao planejar, o conector do banco do Sentinela (projeto jgnmwvzephsozsqmcpzb) recusou a credencial, e o site não abria da sessão. GitHub e Vercel responderam. Faltavam chaves de e-mail, Slack, push, mapa, vídeo e WhatsApp.
- **Escopo, fazer:**
  1. Testar leitura no banco com `select 1` e listar as edges publicadas.
  2. Testar escrita no GitHub criando e apagando uma branch própria.
  3. Listar só os nomes dos segredos das edges e do GitHub.
  4. Conferir Node, npm, bun, Deno, psql e Docker locais, e se há um Windows disponível para o piloto.
- **Escopo, NÃO fazer:** Não criar, trocar nem imprimir valor de segredo.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/REGISTRO_PREPARACAO.md` (novo)
- **Checklist de conclusão:**
  - [ ] Tabela com banco, edges, GitHub, Vercel, Node, bun, Deno, psql, Docker e Windows → 10 linhas com "ok" ou "falta"
  - [ ] Cada "falta" traz a lista de etapas bloqueadas → 0 sem lista
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
  - [ ] Inventário atualizado: nota de DI-0065, LB-1155b, LB-0786 na matriz
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Não há o que desfazer.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E003 — Medir no banco os fatos que o plano marcou com ⚠

- **Rastreio:** LB-1996, PI-0183, EA-0402b
- **Onda / ordem:** Preparação · depois de E002 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** As etapas partem do dado real, e não do retrato de 31/12.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O plano usou o retrato do banco de 31/12, 03:18 UTC: 202 migrations, 64 edges, 11 rotinas, 2 usuários, 8 funcionários e tabelas de monitoramento vazias. Nada foi consultado ao vivo.
- **Escopo, fazer:**
  1. Com SELECT, contar linhas das tabelas citadas em "Arquivos/objetos" e "Contexto mínimo".
  2. Listar rotinas ativas (cron.job) e o resultado das últimas 24 h (`cron.job_run_details`).
  3. Para cada ⚠ de banco nas etapas, escrever "confirmado" ou o valor real.
- **Escopo, NÃO fazer:** Só leitura: nenhuma escrita, nenhuma chamada de função que altera dado.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/REGISTRO_PREPARACAO.md` (novo)
- **Checklist de conclusão:**
  - [ ] `select count(*) from supabase_migrations.schema_migrations` → número registrado
  - [ ] `select count(*) from cron.job where active` → número registrado
  - [ ] Etapas com ⚠ de banco sem resposta no registro → 0
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
  - [ ] Inventário atualizado: nota de LB-1996, PI-0183, EA-0402b na matriz
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Não há o que desfazer.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E004 — Registrar o que está publicado no site, nas funções e no instalador

- **Rastreio:** LB-1828, EA-0534
- **Onda / ordem:** Preparação · depois de E002 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** Todo mundo sabe qual versão o usuário vê antes de mudar algo.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** Em 31/12, a última versão no ar era ffdd2b6f (#955), de 27/12, e as seguintes estavam bloqueadas na Vercel. As funções são publicadas pelo `deploy.yml`. O instalador sai de `desktop-build.yml` como arquivo temporário.
- **Escopo, fazer:**
  1. Ler na Vercel o commit do deploy de produção READY mais recente.
  2. Comparar as funções publicadas com supabase/functions do mesmo commit.
  3. Ler a última run de `desktop-build.yml` e a lista de arquivos gerados.
- **Escopo, NÃO fazer:** Não publicar, não promover e não disparar workflow.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/REGISTRO_PREPARACAO.md` (novo)
- **Checklist de conclusão:**
  - [ ] Commit em produção, commit da main e diferença em número de commits → 3 valores registrados
  - [ ] Funções no repositório que não estão no ar, e o contrário → 2 listas registradas
  - [ ] Resultado registrado no plano, com a decisão de fluxo (seguir para a etapa citada ou fechar o item); PR do registro mergeada
  - [ ] Inventário atualizado: nota de LB-1828, EA-0534 na matriz
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Não há o que desfazer.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.

### E005 — Levar as decisões ao dono de uma vez e registrar as respostas

- **Rastreio:** CX-0027, EA-0877, GA-0058, GA-0063, GA-0097, LB-0783, LB-2078
- **Onda / ordem:** Preparação · depois de E001 · paralelizável com nenhuma (sequencial)
- **Objetivo de negócio:** O dono responde uma lista só, e o que não depende dele não espera.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** O plano abre 43 decisões, cada uma com recomendação e caminho seguro. 7 itens dependem só da resposta e não têm etapa de execução.
- **Escopo, fazer:**
  1. Enviar a lista na ordem de `decisoes.md`, com a recomendação de cada uma.
  2. Escrever em `decisoes.md` a resposta, quem respondeu e quando.
  3. Marcar ⛔ no CSV as etapas cuja decisão ficou sem resposta e não têm caminho seguro que as execute.
- **Escopo, NÃO fazer:** Não responder no lugar do dono nem esperar todas as respostas para começar as etapas livres.
- **Arquivos/objetos:** `docs/plano-execucao-2026-12-25/decisoes.md`, `docs/plano-execucao-2026-12-25/plano_200_etapas.csv`
- **Checklist de conclusão:**
  - [ ] Decisões com "Resposta:" preenchida ou "sem resposta, data" → 43 de 43
  - [ ] Etapas de decisão aprovada ainda com ⛔ no CSV → 0
  - [ ] PR mergeada na `main` com os 17 checks obrigatórios verdes
  - [ ] Inventário atualizado: nota de CX-0027, EA-0877, GA-0058, GA-0063, GA-0097, LB-0783, LB-2078 na matriz
- **Evidência a anexar:** link da PR e saídas do checklist.
- **Rollback:** Reverter a PR.
- **Se travar:** marcar ⛔ com o motivo; não pular nem ampliar o escopo.
