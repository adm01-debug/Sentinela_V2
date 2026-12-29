import { test, expect, type Page } from "@playwright/test";

/**
 * E147 — o plano de design mediu 22 telas que passavam da largura em 375 px e
 * nenhum teste olhava para isso. Aqui a propria tela diz se cabe: nenhuma
 * precisa de barra de rolagem horizontal e a lista mostra as linhas que o
 * contrato pede.
 *
 * As telas internas que exigem login nao entram: o CI nao tem usuario de
 * teste no Supabase de producao. O que mede o layout interno e a vitrine
 * /dev/layout-table, que roda dentro do MainLayout real (menu, cabecalho e
 * area de conteudo com o mesmo padding e o mesmo limite de altura). Se a
 * largura da area de conteudo voltar a estourar, a vitrine estoura junto.
 *
 * Toda medicao espera o titulo aparecer e a animacao de entrada terminar:
 * durante o fade a opacidade ainda esta mudando e a caixa pode nao estar
 * no tamanho final.
 */

const LARGURAS = [
  { nome: "celular 375", width: 375, height: 812 },
  { nome: "notebook 1366", width: 1366, height: 768 },
];

const TELAS_PUBLICAS = [
  { nome: "login", path: "/auth" },
  { nome: "recuperar senha", path: "/forgot-password" },
  { nome: "redefinir senha", path: "/reset-password" },
  { nome: "verificar relatorio", path: "/verify-report" },
  { nome: "politicas de monitoramento", path: "/monitoring-policies" },
  { nome: "pagina nao encontrada", path: "/rota-que-nao-existe" },
];

const TELAS_INTERNAS = [
  { nome: "referencia visual", path: "/dev/design-system" },
  { nome: "lista de funcionarios", path: "/dev/layout-table" },
  { nome: "lista com nome de 80 caracteres", path: "/dev/layout-table?extremo=1" },
];

async function medirEstouro(page: Page): Promise<{ largura: number; visivel: number }> {
  return page.evaluate(() => {
    const alvo = (document.getElementById("main-content") as HTMLElement | null) ?? document.body;
    return {
      largura: alvo.scrollWidth,
      visivel: alvo.clientWidth,
    };
  });
}

async function esperarTela(page: Page, path: string) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path);
  await page.locator("h1, h2, h3").first().waitFor({ state: "visible", timeout: 30_000 });
  await page.waitForTimeout(400);
}

for (const largura of LARGURAS) {
  for (const tela of [...TELAS_PUBLICAS, ...TELAS_INTERNAS]) {
    test(`cabe na largura: ${tela.nome} em ${largura.nome}`, async ({ page }) => {
      await page.setViewportSize({ width: largura.width, height: largura.height });
      await esperarTela(page, tela.path);

      const { largura: conteudo, visivel } = await medirEstouro(page);
      // 1 px de tolerancia: borda e arredondamento subpixel do navegador.
      expect(
        conteudo,
        `${tela.path} pede ${conteudo}px de largura numa area de ${visivel}px — algo passa da tela`
      ).toBeLessThanOrEqual(visivel + 1);
    });
  }
}

test.describe("lista com 20 registros", () => {
  for (const largura of [
    { nome: "notebook 1366x768", width: 1366, height: 768 },
    { nome: "notebook 1920x1080", width: 1920, height: 1080 },
  ]) {
    test(`mostra ao menos 8 linhas em ${largura.nome}`, async ({ page }) => {
      await page.setViewportSize({ width: largura.width, height: largura.height });
      await esperarTela(page, "/dev/layout-table");

      const linhas = page.locator("tbody tr");
      await expect(linhas).toHaveCount(20);

      const visiveis = await page.evaluate(() => {
        const alvo = (document.getElementById("main-content") as HTMLElement | null) ?? document.body;
        const limite = alvo.getBoundingClientRect();
        let contados = 0;
        for (const linha of Array.from(alvo.querySelectorAll("tbody tr"))) {
          const caixa = linha.getBoundingClientRect();
          if (caixa.height < 8) continue;
          if (caixa.top < limite.top) continue;
          if (caixa.top + caixa.height > limite.bottom + 1) continue;
          contados += 1;
        }
        return contados;
      });

      expect(
        visiveis,
        `só ${visiveis} linhas inteiras aparecem sem rolar — cabeçalho ou espaçamento comeram a lista`
      ).toBeGreaterThanOrEqual(8);
    });
  }

  test("nome de 80 caracteres nao empurra a tabela para fora da tela", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await esperarTela(page, "/dev/layout-table?extremo=1");

    const { largura: conteudo, visivel } = await medirEstouro(page);
    expect(conteudo).toBeLessThanOrEqual(visivel + 1);
  });
});
