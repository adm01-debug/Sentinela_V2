# Auditoria do que foi descartado: 31/12/2026

Pergunta: algum trabalho de agente, mesmo parcial, foi perdido em PR fechada, branch apagada,
force-push, merge ou exclusão de arquivo? Medido contra a `main` em `d8123a024`.

## Resultado

- **Correção (segunda passada, mesmo dia):** uma entrega de banco foi perdida. A #614 entrou só
  com o texto em `docs/`; um force-push tirou o código antes do merge. Recuperada na PR 1095.
- Fora a #614, nenhuma branch ou PR descartada guarda função que a `main` não tenha tido.
- **Três perdas reais aconteceram depois do merge**, quando uma PR posterior desfez a anterior.
  Duas quebravam função em produção e nenhum teste acusava.
- **Uma função foi removida e não tem substituta:** emitir laudo com QR code (decisão D30).
- **Uma função está pela metade e fora de qualquer plano:** o caso forense só abre.

## O que foi conferido

| Fonte                                              | Quantidade                       | Como                                                                  | Resultado                                                     |
| -------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------- |
| PRs mergeadas                                      | 929                              | refaz o merge do head e compara a árvore com o squash                 | 929 inteiras, 0 commit de fora                                |
| PRs fechadas sem merge                             | 140 (62 de agentes, 78 de robôs) | linhas, símbolos, rotas, tabelas e edges ausentes na `main`           | 0 função perdida; as substitutas citadas estão mergeadas      |
| Branches apagadas, force-pushes e tags `arquivo/*` | 1.089, 361 e 184                 | busca do commit pelo SHA; 378 pontas fora de PR                       | 378 recuperadas, 1 perda (#614)                               |
| Merges da `main` desde 01/11                       | 752                              | detecta linha de uma PR removida e versão antiga recolocada por outra | 3 regressões vivas, abaixo                                    |
| Arquivos apagados desde 01/11                      | 695                              | procura tela atual que já importou o arquivo                          | 34 tiveram uso; 33 com substituto ou retirada decidida, 1 sem |

Limites: PRs de robô (dependência) não foram portadas. A comparação de linhas ignora acento e
formatação, então mudança só de texto ou espaçamento foi lida à mão, por amostra, nos ramos
antigos de uma PR já mergeada. O banco ao vivo não foi consultado: o conector recusou a credencial.

## Segunda passada: o que a primeira não viu

A primeira comparação olhou o head final de cada PR. A versão anterior a um force-push ficou fora
dessa conta, e a busca das pontas sem PR não separou "linha que nunca chegou" de "linha apagada
depois". A segunda passada cobrou que toda linha acrescentada por uma ponta descartada tivesse
existido na `main` (1.213 pontas) e releu os heads dos force-pushes de 201 PRs.

| PR             | O que ficou de fora                                       | Situação                                                              |
| -------------- | --------------------------------------------------------- | --------------------------------------------------------------------- |
| #614           | 8 tabelas, partições, policies e ajustes de replay        | **Perda real**: 38 de 203 migrations falhavam num banco novo. PR 1095 |
| #806           | repetição automática do teste que cai por causa do CDN    | fechada de propósito (autor provou que não funciona)                  |
| #807, #2, #534 | trechos de `ci.yml`, `package.json` e `desktop-build.yml` | versão anterior da própria entrega, substituída                       |

## Regressões encontradas

| O que se perdeu                                         | Quem desfez | Efeito                                            | Correção                                                                  |
| ------------------------------------------------------- | ----------- | ------------------------------------------------- | ------------------------------------------------------------------------- |
| Valor exato no cartão de indicador (#991, #1009)        | #1057       | `7,4h` aparecia `74h`; `85,5%` ia a `855%`        | PR 1079                                                                   |
| Aba "Evolução diária" e acentos do Sentimento (#981)    | #987        | aba abria vazia; críticos sem o vermelho          | PR 1080                                                                   |
| Alturas, busca e espaço de ícones (#1008, #1012, #1014) | #1022       | três entregas revertidas em cerca de 120 arquivos | #1032 e #1033 (mergeadas), PRs 1072, 1077 e 1078 (outra sessão) e PR 1081 |

Causa comum: squash de uma branch feita sobre cópia antiga da `main`, resolvendo conflito com o
arquivo inteiro. A trava `strict` não pega, porque a branch está "em dia" e o texto antigo vem no diff.

## Trabalho parcial

| Item                                  | Situação                                                                                                                                                                                  | Próximo passo                                                          |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Laudo com QR (`violationsPdf.ts`)     | apagado na #1039 para passar no `orphan-guard`, embora a PR dissesse que ficava. O portal `/verify-report` segue no ar sem emissor                                                        | etapa E146 do plano de 200 etapas, decisão D30                         |
| Caso forense (#860)                   | `useForensicCase`, `useUpdateForensicCase` e `useAddCaseEvent` existem em `src/hooks/useForensicCases.ts` e nenhuma tela chama: o caso não é encerrado nem recebe evento depois de aberto | detalhe do caso em `ForensicCasesTab.tsx`, arquivo que está na PR 1072 |
| Rótulo de `CustomMetricsPage.tsx:145` | `htmlFor="período"` não aponta para o campo `periodo`                                                                                                                                     | corrigir depois da PR 1072                                             |
| Demais funções prontas sem tela       | 60 em `src/hooks` e `src/services`; as conferidas têm equivalente em uso                                                                                                                  | plano de 200 etapas (#1061)                                            |

## Correção ao inventário anterior

- `docs/garimpo/INVENTARIO.md` cobriu 400 PRs; esta auditoria cobriu as 1.075 que existiam.
- Ele diz que `collaboration_events` não existe em produção. O retrato automático do banco
  (`docs/contexto/supabase/tables/public/collaboration_events.md`, branch `contexto`) mostra a tabela
  com RLS ligada.
- G019 classifica `violationsPdf.ts` como "morto provado". Era o único emissor de laudo verificável.
