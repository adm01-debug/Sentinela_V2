import { test, expect, type Page } from "@playwright/test";

// /verify-report e PUBLICO de proposito (src/routes/AppRoutes.tsx): o auditor
// externo valida o hash de um relatorio sem ter conta. A verificacao em si chama
// a edge `verify-report`, entao aqui cobrimos a validacao local do formulario,
// que roda antes de qualquer rede.
const reportIdField = (page: Page) => page.locator("#reportId");
const signatureField = (page: Page) => page.locator("#signature");
const verifyButton = (page: Page) => page.getByRole("button", { name: /^verificar/i });

test("exibe o formulario de verificacao sem exigir login", async ({ page }) => {
  await page.goto("/verify-report");
  await expect(page).toHaveURL(/\/verify-report/);
  await expect(reportIdField(page)).toBeVisible({ timeout: 30_000 });
  await expect(signatureField(page)).toBeVisible();
});

test("botao de verificar so habilita com ID preenchido", async ({ page }) => {
  await page.goto("/verify-report");
  await expect(reportIdField(page)).toBeVisible({ timeout: 30_000 });
  await expect(verifyButton(page)).toBeDisabled();
  await reportIdField(page).fill("SNL-20260122140530-A1B2C3");
  await expect(verifyButton(page)).toBeEnabled();
});

test("ID so com espacos mantem o botao desabilitado", async ({ page }) => {
  await page.goto("/verify-report");
  await expect(reportIdField(page)).toBeVisible({ timeout: 30_000 });
  await reportIdField(page).fill("SNL-20260122140530-A1B2C3");
  await expect(verifyButton(page)).toBeEnabled();
  await reportIdField(page).fill("   ");
  await expect(verifyButton(page)).toBeDisabled();
});

test("a assinatura SHA-256 e opcional", async ({ page }) => {
  await page.goto("/verify-report");
  await expect(signatureField(page)).toBeVisible({ timeout: 30_000 });
  await expect(signatureField(page)).toHaveValue("");
  await expect(page.getByText(/opcional/i).first()).toBeVisible();
});
