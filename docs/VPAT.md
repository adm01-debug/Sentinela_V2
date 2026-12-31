# Voluntary Product Accessibility Template (VPAT)

Declaracao de acessibilidade do Sentinela, revalidada contra o codigo do repositorio em
**14/12/2026**, versao **17.0.0** (`package.json`).

> Este documento descreve **o que o repositorio prova hoje**, nao o que se pretende fazer. Cada linha
> traz o arquivo que sustenta a afirmacao. O que nao foi medido esta listado em "Nao verificado" e nao
> recebe nota de conformidade.

## Informacoes do produto

- **Nome**: Sentinela
- **Versao**: 17.0.0
- **Data desta revisao**: 14/12/2026
- **Escopo**: aplicacao web (`src/`) e agente desktop (`desktop-agent/`)

## Conformidade WCAG 2.1

| Nivel | Situacao               | O que sustenta                                                                                  |
| ----- | ---------------------- | ----------------------------------------------------------------------------------------------- |
| A     | Parcialmente suportado | `e2e/a11y.spec.ts` roda axe-core com `wcag2a`+`wcag21a` em 6 telas publicas, no job `e2e` do CI |
| AA    | Parcialmente suportado | o mesmo spec inclui `wcag2aa`+`wcag21aa`; telas autenticadas **nao** sao cobertas (ver lacunas) |

O nivel declarado e **parcialmente suportado** porque a cobertura automatizada existe e passa, mas nao
alcanca as telas que exigem sessao autenticada, e nao houve auditoria manual com leitor de tela.

## Evidencia por criterio

| Area                  | Situacao | Arquivo que prova                                                                                               |
| --------------------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| Idioma da pagina      | Suporta  | `index.html:2` - `<html lang="pt-BR">`                                                                          |
| Pular para o conteudo | Suporta  | `src/components/ui/SkipLinks.tsx` montado em `src/layouts/MainLayout.tsx:37`; alvo em `:73` (`<main>`)          |
| Foco visivel          | Suporta  | `src/index.css:118-130` - `:focus-visible` e `:focus:not(:focus-visible)`                                       |
| Armadilha de foco     | Suporta  | `src/hooks/useFocusTrap.ts`, `src/hooks/useA11y.ts`; testes em `src/components/ui/__tests__/SkipLinks.test.tsx` |
| Movimento reduzido    | Suporta  | `src/components/StatCard.tsx:17`, `src/components/dashboard/PresentationMode.tsx:17`                            |
| Nome acessivel em UI  | Suporta  | 148 arquivos `.tsx` com `aria-*`/`role=`; `src/components/ui/a11y-button.tsx`, `a11y-input.tsx`                 |
| Anuncio de estado     | Suporta  | 17 arquivos com `aria-live`; teste `src/components/ui/__tests__/toast-a11y.test.tsx`                            |
| Contraste e rotulos   | Suporta  | `e2e/a11y.spec.ts` falha o CI quando ha violacao de contraste, botao sem nome ou campo sem label nessas 6 telas |

Telas cobertas pelo teste automatizado: `/auth`, `/forgot-password`, `/reset-password`, `/verify-report`,
`/monitoring-policies` e uma rota inexistente (404).

## Nao verificado

Os itens abaixo **nao** tem prova no repositorio e por isso nao recebem nota:

1. **Telas autenticadas** (painel, violacoes, relatorios, administracao) nao passam pelo axe no CI - o
   comentario em `e2e/a11y.spec.ts:9-14` explica que faltaria um usuario de teste no Supabase de producao.
2. **Leitor de tela real** (NVDA, JAWS, VoiceOver, TalkBack) - nenhuma execucao registrada.
3. **Navegacao apenas por teclado ponta a ponta** em fluxos completos - so os componentes isolados tem teste.
4. **Zoom 200% e reflow** (WCAG 1.4.10) - nao medido.
5. **Agente desktop** - a janela do Electron nao tem teste de acessibilidade.
6. **Teste com usuarios com deficiencia** - nao realizado.

## Recomendacoes

1. Criar usuario de teste no Supabase de producao (somente leitura) para estender `e2e/a11y.spec.ts` as
   telas autenticadas - e o maior ganho de cobertura por esforco.
2. Rodar uma auditoria manual de teclado + leitor de tela e anexar o resultado a este documento.
3. Medir zoom 200% e reflow nas 6 telas publicas.

## Correcao de registro

A versao anterior deste arquivo declarava "Level A: Supports" e "Level AA: Partially Supports" para a
versao **14.0.0, janeiro/2026**, sem citar arquivo ou execucao. Aquelas notas nao tinham evidencia e
foram substituidas pelas linhas acima.
