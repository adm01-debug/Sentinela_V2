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

test("/auth sem modo continua abrindo o login", async ({ page }) => {
  await page.goto("/auth");
  await expect(page).toHaveURL(/\/auth$/, { timeout: 30_000 });
  await expect(page.getByRole("button", { name: /entrar/i }).first()).toBeVisible({ timeout: 30_000 });
});

// O fluxo mora so em /forgot-password e /reset-password desde a E052. Links
// antigos /auth?mode=forgot e /auth?mode=reset (com o fragmento do e-mail)
// continuam chegando ao fluxo novo.
test("redireciona /auth?mode=forgot para /forgot-password", async ({ page }) => {
  await page.goto("/auth?mode=forgot");
  await expect(page).toHaveURL(/\/forgot-password$/, { timeout: 30_000 });
  await expect(emailField(page)).toBeVisible({ timeout: 30_000 });
});

// O hash nao pode ser exigido na URL final: o supabase-js apaga o fragmento
// ao abrir a sessao de recovery (replaceState), entao o link do e-mail termina
// em /reset-password sem o hash. O que importa e chegar na tela de redefinicao.
test("redireciona /auth?mode=reset para /reset-password", async ({ page }) => {
  await page.goto("/auth?mode=reset#access_token=token-de-teste&type=recovery");
  await expect(page).toHaveURL(/\/reset-password$/, { timeout: 30_000 });
});

test("em /auth, Esqueceu a senha leva para /forgot-password", async ({ page }) => {
  await page.goto("/auth");
  const link = page.getByRole("link", { name: /esqueceu a senha/i });
  await expect(link).toBeVisible({ timeout: 30_000 });
  await expect(link).toHaveAttribute("href", "/forgot-password");
  await link.click();
  await expect(page).toHaveURL(/\/forgot-password$/, { timeout: 30_000 });
});
