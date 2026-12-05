import { test, expect } from "@playwright/test";

// Rota inexistente cai no catch-all. Nao depende de sessao nem de dados:
// a pagina 404 e estatica (src/routes/AppRoutes.tsx -> NotFoundPage).
test("rota inexistente mostra a pagina 404", async ({ page }) => {
  await page.goto("/rota-que-nao-existe-xyz");
  await expect(page.getByText(/^404$/).first()).toBeVisible({ timeout: 30_000 });
});

test("404 oferece caminho de volta para o dashboard", async ({ page }) => {
  await page.goto("/rota-que-nao-existe-xyz");
  await expect(page.getByText(/^404$/).first()).toBeVisible({ timeout: 30_000 });
  // Sem sessao, /dashboard e barrado pelo AuthGuard e volta para /auth.
  // O que importa aqui e que o link aponta para dentro do app, nao para fora.
  await expect(page.locator('a[href="/dashboard"]')).toBeVisible();
});
