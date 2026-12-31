import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Auditoria de acessibilidade das telas publicas.
 *
 * O plano de implementacao listava axe-core como pendencia: os utilitarios de
 * a11y existiam (SkipLinks montado, focus trap, prefers-reduced-motion) mas
 * nada verificava se a tela real passava. Isto fecha o ciclo — quebra o CI
 * quando uma tela publica volta a ter contraste baixo, botao sem nome
 * acessivel ou campo sem label.
 *
 * Só as telas publicas: as autenticadas precisam de usuario de teste no
 * Supabase de producao, que nao existe para CI.
 */

test.describe.configure({ mode: "serial" });

const TELAS = [
  { nome: "login", path: "/auth" },
  { nome: "recuperar senha", path: "/forgot-password" },
  { nome: "redefinir senha", path: "/reset-password" },
  { nome: "verificar relatorio", path: "/verify-report" },
  { nome: "politicas de monitoramento", path: "/monitoring-policies" },
  { nome: "pagina nao encontrada", path: "/rota-que-nao-existe" },
];

for (const tela of TELAS) {
  test(`acessibilidade: ${tela.nome}`, async ({ page }) => {
    // As paginas usam framer-motion com fade de 500ms. O axe mede a cor
    // computada no instante da analise: durante o fade a opacidade esta em 0.3
    // e o contraste "real" cai para ~2:1, acusando falha que nao existe na tela
    // em repouso. Esperar a animacao terminar e o que mede a tela de verdade.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(tela.path);
    await page.locator("h1, h2, h3").first().waitFor({ state: "visible" });
    await page.waitForTimeout(700);

    const resultado = await new AxeBuilder({ page })
      // Contraste e o que mais quebra na pratica e o que o usuario mais sente.
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    if (resultado.violations.length > 0) {
      const detalhe = resultado.violations
        .map(
          (v) =>
            `[${v.impact}] ${v.id}: ${v.description}\n    ${v.nodes
              .map((n) => n.target.join(" "))
              .slice(0, 3)
              .join("\n    ")}`
        )
        .join("\n");
      expect(resultado.violations, `violacoes em ${tela.path}:\n${detalhe}`).toHaveLength(0);
    }
  });
}
