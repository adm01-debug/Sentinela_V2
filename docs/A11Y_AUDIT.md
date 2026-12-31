# Relatorio de auditoria de acessibilidade

Revalidado em **14/12/2026** contra o codigo do repositorio. Versao do produto: **17.0.0**.

## Metodo

A auditoria automatizada roda dentro do CI, no job `e2e`, pelo spec `e2e/a11y.spec.ts`:

- `@axe-core/playwright` (`package.json:93`) com as tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`.
- 6 telas publicas: `/auth`, `/forgot-password`, `/reset-password`, `/verify-report`,
  `/monitoring-policies` e uma rota inexistente.
- Antes da analise o teste forca `reducedMotion: "reduce"` e espera 700ms - durante o fade do
  framer-motion a opacidade fica em ~0.3 e o axe acusaria contraste de ~2:1 que nao existe na tela em
  repouso (`e2e/a11y.spec.ts:28-32`).
- Qualquer violacao **quebra o build** (`expect(...).toHaveLength(0)`), entao o resultado abaixo e
  verificado a cada execucao do CI, nao uma foto de um dia.

## Resultado

| Categoria                | Situacao   | O que sustenta                                                                           |
| ------------------------ | ---------- | ---------------------------------------------------------------------------------------- |
| Contraste de cor         | Passa      | coberto por `wcag2aa`/`wcag21aa` no axe; quebra o CI se voltar a falhar                  |
| Nome acessivel / rotulos | Passa      | coberto pelas mesmas tags; `src/components/ui/a11y-button.tsx` e `a11y-input.tsx`        |
| Navegacao por teclado    | Parcial    | `:focus-visible` em `src/index.css:118`; `useFocusTrap.ts`; teste de `SkipLinks`         |
| Leitor de tela           | Nao medido | nenhuma execucao com NVDA/JAWS/VoiceOver registrada                                      |
| Gerenciamento de foco    | Passa      | `src/hooks/useFocusTrap.ts` + `src/hooks/useA11y.ts`; `SkipLinks` em `MainLayout.tsx:37` |
| Movimento reduzido       | Passa      | `StatCard.tsx:17`, `PresentationMode.tsx:17`, e o proprio `a11y.spec.ts` emula o modo    |

## Lacunas

1. **Telas autenticadas fora da varredura.** Painel, violacoes, relatorios e administracao nao passam
   pelo axe - exige usuario de teste no Supabase de producao, que o CI nao tem (`e2e/a11y.spec.ts:9-14`).
2. **Nenhuma auditoria manual.** Sem execucao com leitor de tela e sem sessao de teclado ponta a ponta
   em fluxo completo.
3. **Sem medicao de zoom/reflow** (WCAG 1.4.10).
4. **Agente desktop** (janela Electron) sem teste de acessibilidade.
5. **Sem teste com usuarios com deficiencia.**

## Recomendacoes

1. Usuario de teste somente-leitura no Supabase de producao para estender o spec as telas autenticadas.
2. Auditoria manual de teclado e leitor de tela, com o resultado anexado aqui.
3. Medir zoom 200% e reflow nas 6 telas publicas.

## Correcao de registro

A versao anterior deste arquivo (janeiro/2026, versao 14.0.0) declarava "Keyboard: Pass", "Screen Reader:
Pass", "Color Contrast: Pass" e "Focus Management: Pass" com zero falhas e certificava conformidade
WCAG 2.1 AA completa. Nenhuma dessas notas citava execucao, ferramenta ou arquivo - inclusive o "Screen
Reader: Pass", que nunca foi testado. As notas foram substituidas pelo resultado acima, que aponta a
ferramenta, as telas e o que continua sem medicao.
