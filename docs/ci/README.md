# Workflows de CI — o que cada um faz

> **Gerado por `scripts/ci/render-workflow-docs.mjs`.** Não edite à mão: o CI roda
> `--check` e falha se este arquivo divergir do bloco `# docs:` de cada workflow.
> Para mudar o que está aqui, mude o bloco no YAML.

**14 workflows.**

| Workflow                             | Arquivo                                                                                  | Gatilho                                                                | O que prova                                                                                                                    | Quando falha                                                         | Quem é avisado                                                           | Custo/sem (min) | Falha (7 d) |
| ------------------------------------ | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------- | ----------- |
| CI                                   | [`ci.yml`](../../.github/workflows/ci.yml)                                               | push na main, todo pull request e disparo manual (workflow_dispatch)   | que o repo compila, que os guards de scripts/ci passam e que os testes de snapshot/regras nao regrediram                       | PR nao pode ser mergeada; a main fica vermelha para o proximo push   | autor do push, pela aba Actions e pelo check da PR                       | —               | —           |
| Contexto para agentes de IA (30 min) | [`contexto.yml`](../../.github/workflows/contexto.yml)                                   | push em main (código/banco/gerador), a cada 30 min e workflow_dispatch | o gerador de contexto roda contra o HEAD de main e publica o retrato na branch `contexto`                                      | se a suíte do gerador reprovar ou a geração sair com erro            | nada — a publicação é silenciosa (commit com [skip ci] na branch gerada) | —               | —           |
| Deploy                               | [`deploy.yml`](../../.github/workflows/deploy.yml)                                       | push na main                                                           | que existe deployment de producao na Vercel para o commit exato; nao publica nada                                              | o commit esta na main sem estar no ar; alguem precisa olhar a Vercel | autor do push, pela aba Actions                                          | —               | —           |
| Desktop Build                        | [`desktop-build.yml`](../../.github/workflows/desktop-build.yml)                         | push e PR que tocam desktop-agent/                                     | que o agente desktop compila para as plataformas alvo                                                                          | o instalador gerado nao existe ou esta quebrado                      | autor do push, pelo check da PR                                          | —               | —           |
| Estado do agendador                  | [`estado-cron.yml`](../../.github/workflows/estado-cron.yml)                             | agenda do proprio GitHub                                               | que todo job do agendador aponta para edge existente, e que edge sem chamador no repo nao esta sendo chamada por job invisivel | ha job apontando para funcao que saiu do repo, ou edge orfa em uso   | issue automatica no repo                                                 | —               | —           |
| Inventário do estado real (semanal)  | [`inventario-estado-semanal.yml`](../../.github/workflows/inventario-estado-semanal.yml) | segunda 10:31 UTC (07:31 BRT) e workflow_dispatch                      | regenera inventario/estado/ a partir do código e abre PR se o conteúdo mudou de verdade                                        | se o gerador sair com erro                                           | abre PR em automation/inventario-estado (nunca empurra em main)          | —               | —           |
| Lint                                 | [`lint.yml`](../../.github/workflows/lint.yml)                                           | push na main/develop e todo pull request                               | que ESLint e os ratchets de lint/format/typecheck nao regrediram                                                               | PR nao pode ser mergeada                                             | autor do push, pelo check da PR                                          | —               | —           |
| Performance                          | [`performance.yml`](../../.github/workflows/performance.yml)                             | push na main                                                           | o score de Lighthouse da pagina publicada                                                                                      | nao bloqueia merge — e medicao, nao portao                           | autor do push, pela aba Actions                                          | —               | —           |
| Preview                              | [`preview.yml`](../../.github/workflows/preview.yml)                                     | PR aberta ou atualizada                                                | que a build de preview sobe                                                                                                    | a PR nao tem preview navegavel para revisao visual                   | autor da PR, pelo check                                                  | —               | —           |
| Prune edge functions                 | [`prune-edge-functions.yml`](../../.github/workflows/prune-edge-functions.yml)           | apenas disparo manual (workflow_dispatch)                              | nada automatico — apaga de proposito as edges listadas na entrada                                                              | a lista de entrada ficou vazia ou tem nome que ainda existe no repo  | quem disparou, pela aba Actions                                          | —               | —           |
| Release                              | [`release.yml`](../../.github/workflows/release.yml)                                     | push de tag v*                                                         | que o pacote de release e publicado a partir da tag                                                                            | a tag existe sem release correspondente                              | autor da tag, pela aba Actions                                           | —               | —           |
| Security Scan                        | [`security-scan.yml`](../../.github/workflows/security-scan.yml)                         | push na main e diariamente                                             | achados de dependencia e de codigo no repositorio                                                                              | nao bloqueia merge; achado critico entra na aba Security             | aba Security do repo                                                     | —               | —           |
| Security Scan                        | [`security.yml`](../../.github/workflows/security.yml)                                   | push na main e semanalmente                                            | achados de seguranca pelo ciclo semanal completo                                                                               | nao bloqueia merge; achado critico entra na aba Security             | aba Security do repo                                                     | —               | —           |
| Update Dependencies                  | [`update-deps.yml`](../../.github/workflows/update-deps.yml)                             | semanalmente e disparo manual                                          | que existe PR de atualizacao de dependencia quando ha versao nova                                                              | dependencia fica parada sem PR — nao bloqueia nada                   | PR automatica aberta no repo                                             | —               | —           |

## Detalhe

### CI (`ci.yml`)

- **Gatilho:** push na main, todo pull request e disparo manual (workflow_dispatch)
- **O que prova:** que o repo compila, que os guards de scripts/ci passam e que os testes de snapshot/regras nao regrediram
- **Quando falha:** PR nao pode ser mergeada; a main fica vermelha para o proximo push
- **Quem é avisado:** autor do push, pela aba Actions e pelo check da PR

### Contexto para agentes de IA (30 min) (`contexto.yml`)

- **Gatilho:** push em main (código/banco/gerador), a cada 30 min e workflow_dispatch
- **O que prova:** o gerador de contexto roda contra o HEAD de main e publica o retrato na branch `contexto`
- **Quando falha:** se a suíte do gerador reprovar ou a geração sair com erro
- **Quem é avisado:** nada — a publicação é silenciosa (commit com [skip ci] na branch gerada)

### Deploy (`deploy.yml`)

- **Gatilho:** push na main
- **O que prova:** que existe deployment de producao na Vercel para o commit exato; nao publica nada
- **Quando falha:** o commit esta na main sem estar no ar; alguem precisa olhar a Vercel
- **Quem é avisado:** autor do push, pela aba Actions

### Desktop Build (`desktop-build.yml`)

- **Gatilho:** push e PR que tocam desktop-agent/
- **O que prova:** que o agente desktop compila para as plataformas alvo
- **Quando falha:** o instalador gerado nao existe ou esta quebrado
- **Quem é avisado:** autor do push, pelo check da PR

### Estado do agendador (`estado-cron.yml`)

- **Gatilho:** agenda do proprio GitHub
- **O que prova:** que todo job do agendador aponta para edge existente, e que edge sem chamador no repo nao esta sendo chamada por job invisivel
- **Quando falha:** ha job apontando para funcao que saiu do repo, ou edge orfa em uso
- **Quem é avisado:** issue automatica no repo

### Inventário do estado real (semanal) (`inventario-estado-semanal.yml`)

- **Gatilho:** segunda 10:31 UTC (07:31 BRT) e workflow_dispatch
- **O que prova:** regenera inventario/estado/ a partir do código e abre PR se o conteúdo mudou de verdade
- **Quando falha:** se o gerador sair com erro
- **Quem é avisado:** abre PR em automation/inventario-estado (nunca empurra em main)

### Lint (`lint.yml`)

- **Gatilho:** push na main/develop e todo pull request
- **O que prova:** que ESLint e os ratchets de lint/format/typecheck nao regrediram
- **Quando falha:** PR nao pode ser mergeada
- **Quem é avisado:** autor do push, pelo check da PR

### Performance (`performance.yml`)

- **Gatilho:** push na main
- **O que prova:** o score de Lighthouse da pagina publicada
- **Quando falha:** nao bloqueia merge — e medicao, nao portao
- **Quem é avisado:** autor do push, pela aba Actions

### Preview (`preview.yml`)

- **Gatilho:** PR aberta ou atualizada
- **O que prova:** que a build de preview sobe
- **Quando falha:** a PR nao tem preview navegavel para revisao visual
- **Quem é avisado:** autor da PR, pelo check

### Prune edge functions (`prune-edge-functions.yml`)

- **Gatilho:** apenas disparo manual (workflow_dispatch)
- **O que prova:** nada automatico — apaga de proposito as edges listadas na entrada
- **Quando falha:** a lista de entrada ficou vazia ou tem nome que ainda existe no repo
- **Quem é avisado:** quem disparou, pela aba Actions

### Release (`release.yml`)

- **Gatilho:** push de tag v*
- **O que prova:** que o pacote de release e publicado a partir da tag
- **Quando falha:** a tag existe sem release correspondente
- **Quem é avisado:** autor da tag, pela aba Actions

### Security Scan (`security-scan.yml`)

- **Gatilho:** push na main e diariamente
- **O que prova:** achados de dependencia e de codigo no repositorio
- **Quando falha:** nao bloqueia merge; achado critico entra na aba Security
- **Quem é avisado:** aba Security do repo

### Security Scan (`security.yml`)

- **Gatilho:** push na main e semanalmente
- **O que prova:** achados de seguranca pelo ciclo semanal completo
- **Quando falha:** nao bloqueia merge; achado critico entra na aba Security
- **Quem é avisado:** aba Security do repo

### Update Dependencies (`update-deps.yml`)

- **Gatilho:** semanalmente e disparo manual
- **O que prova:** que existe PR de atualizacao de dependencia quando ha versao nova
- **Quando falha:** dependencia fica parada sem PR — nao bloqueia nada
- **Quem é avisado:** PR automatica aberta no repo
