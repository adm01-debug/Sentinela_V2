import { test, expect, type Page } from "@playwright/test";

// O guest so ve o formulario depois que o AuthProvider resolve a sessao
// inicial (sem sessao -> isLoading/isRoleLoading viram false). Cada teste
// espera o botao de submit aparecer antes de interagir.
const submit = (page: Page) => page.getByRole("button", { name: /^entrar$/i });

test("deve exibir o formulario de login", async ({ page }) => {
  await page.goto("/auth");
  await expect(page).toHaveURL(/\/auth/);
  await expect(submit(page)).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("#email")).toBeVisible();
  await expect(page.locator("#password")).toBeVisible();
});

test("deve barrar o envio com campos vazios", async ({ page }) => {
  await page.goto("/auth");
  await expect(submit(page)).toBeVisible({ timeout: 30_000 });
  await submit(page).click();
  // validateInputs roda antes de qualquer chamada de rede: segue no login.
  await expect(page).toHaveURL(/\/auth/);
  await expect(submit(page)).toBeVisible();
});

test("deve rejeitar email com formato invalido", async ({ page }) => {
  await page.goto("/auth");
  await expect(submit(page)).toBeVisible({ timeout: 30_000 });
  await page.fill("#email", "nao-e-email");
  await page.fill("#password", "SenhaForte1!");
  await submit(page).click();
  await expect(page).toHaveURL(/\/auth/);
});

test("deve alternar a visibilidade da senha", async ({ page }) => {
  await page.goto("/auth");
  await expect(submit(page)).toBeVisible({ timeout: 30_000 });
  const password = page.locator("#password");
  await expect(password).toHaveAttribute("type", "password");
  await page
    .locator("div.relative")
    .filter({ has: page.locator("#password") })
    .getByRole("button")
    .click();
  await expect(password).toHaveAttribute("type", "text");
});
