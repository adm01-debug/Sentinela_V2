import { test, expect, type Page } from "@playwright/test";

// /forgot-password mostra o formulario de recuperacao. A tela tem dois botoes
// ("Enviar instrucoes" e o link "Solicitar redefinicao com aprovacao"), entao o
// seletor precisa ser exato para nao casar com os dois.
const emailField = (page: Page) => page.locator("#email");
const submitButton = (page: Page) => page.getByRole("button", { name: /^enviar instru/i });

test("exibe o formulario de recuperacao de senha", async ({ page }) => {
  await page.goto("/forgot-password");
  await expect(page).toHaveURL(/\/forgot-password/);
  await expect(emailField(page)).toBeVisible({ timeout: 30_000 });
  await expect(submitButton(page)).toBeVisible();
  await expect(submitButton(page)).toHaveAttribute("type", "submit");
});

test("barra o envio com email vazio", async ({ page }) => {
  await page.goto("/forgot-password");
  await expect(emailField(page)).toBeVisible({ timeout: 30_000 });
  await submitButton(page).click();
  // A validacao do zod roda antes da chamada ao Supabase: segue na mesma tela.
  await expect(page).toHaveURL(/\/forgot-password/);
});

test("rejeita email com formato invalido", async ({ page }) => {
  await page.goto("/forgot-password");
  await expect(emailField(page)).toBeVisible({ timeout: 30_000 });
  await emailField(page).fill("nao-e-email");
  await submitButton(page).click();
  await expect(page).toHaveURL(/\/forgot-password/);
});

// E052: links antigos do e-mail (`/auth?mode=...`) levam ao fluxo unico.
test("redireciona /auth?mode=forgot para /forgot-password", async ({ page }) => {
  await page.goto("/auth?mode=forgot");
  await expect(page).toHaveURL(/\/forgot-password$/);
  await expect(emailField(page)).toBeVisible({ timeout: 30_000 });
});

test("redireciona /auth?mode=reset preservando o fragmento do token", async ({ page }) => {
  await page.goto("/auth?mode=reset#access_token=abc&type=recovery");
  await expect(page).toHaveURL(/\/reset-password#access_token=abc&type=recovery$/);
});
