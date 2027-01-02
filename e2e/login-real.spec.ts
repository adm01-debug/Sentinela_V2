import crypto from "node:crypto";
import fs from "node:fs";
import { test, expect, type Browser, type Page } from "@playwright/test";

/**
 * E175 ? login de verdade, sem `page.route`.
 *
 * As outras provas de sessao (auth.spec, guards.spec, layout.spec) trocam as
 * respostas do GoTrue por page.route: elas provam o comportamento da tela,
 * nunca que a pessoa consegue entrar. Aqui o navegador conversa com um
 * Supabase real (o descartavel que sobe no runner, com GoTrue e PostgREST) e
 * a conta de teste entrega senha e segredo TOTP pelos arquivos que o trabalho
 * de preparo do CI grava, apontados por E175_ARQUIVO_CREDENCIAIS e
 * E175_ARQUIVO_TOTP. Nada e inventado aqui: sem esses arquivos o teste se
 * declara pulado, e nao "passa" sem ter entrado.
 *
 * O segredo TOTP nunca e impresso nem anexado: o projeto `login-real` roda
 * sem trace, video e screenshot, e a mensagem de erro de verificacao nao
 * carrega o codigo.
 */

interface Credenciais {
  admin: { email: string; senha: string };
  comum: { email: string; senha: string };
  senhaErrada: string;
}

function lerJson<T>(caminho: string | undefined): T | null {
  if (!caminho || !fs.existsSync(caminho)) return null;
  try {
    return JSON.parse(fs.readFileSync(caminho, "utf8")) as T;
  } catch {
    return null;
  }
}

const credenciais = lerJson<Credenciais>(process.env.E175_ARQUIVO_CREDENCIAIS);
const totp = lerJson<{ secret: string }>(process.env.E175_ARQUIVO_TOTP);
// E175_TOTP_ERRADO="1" desliga o caso do codigo invalido: no projeto real,
// cada tentativa errada consome tentativa da conta de verdade.
const testarCodigoErrado = process.env.E175_TOTP_ERRADO !== "0";

const submit = (page: Page) => page.getByRole("button", { name: /^entrar$/i });
const campoCodigo = (page: Page) => page.locator("#mfa-code");
const verificar = (page: Page) => page.getByRole("button", { name: /^verificar$/i });
const avisoSemAcesso = (page: Page) => page.getByText(/tem acesso a esta tela/i).first();

/** RFC 6238 (SHA1, 30 s, 6 digitos) ? o mesmo codigo do app autenticador. */
function codigoTotp(secretBase32: string): string {
  const alfabeto = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const limpo = secretBase32.replace(/=+$/, "").replace(/\s/g, "").toUpperCase();
  let bits = "";
  for (const c of limpo) bits += alfabeto.indexOf(c).toString(2).padStart(5, "0");
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  const contador = Buffer.alloc(8);
  contador.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
  const mac = crypto.createHmac("sha1", Buffer.from(bytes)).update(contador).digest();
  const deslocamento = mac[mac.length - 1] & 0x0f;
  return String((mac.readUInt32BE(deslocamento) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

async function preencherLogin(page: Page, email: string, senha: string) {
  await page.goto("/auth");
  await expect(submit(page)).toBeVisible({ timeout: 30_000 });
  await page.fill("#email", email);
  await page.fill("#password", senha);
  await submit(page).click();
}

/** Entra com a conta e devolve o codigo de 6 digitos que o app pede. */
async function informarSegundoFator(page: Page) {
  await expect(campoCodigo(page)).toBeVisible({ timeout: 30_000 });
  const antes = codigoTotp(totp!.secret);
  await page.fill("#mfa-code", antes);
  await expect(verificar(page)).toBeEnabled({ timeout: 10_000 });
  await verificar(page).click();
}

/** Login completo de uma conta sem segundo fator. */
async function entrarSimples(page: Page, email: string, senha: string) {
  await preencherLogin(page, email, senha);
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 40_000 });
}

/** Nova aba do mesmo navegador: sessao de navegador separada da primeira. */
async function novaPagina(
  browser: Browser
): Promise<{ contexto: Awaited<ReturnType<Browser["newContext"]>>; pagina: Page }> {
  const contexto = await browser.newContext();
  return { contexto, pagina: await contexto.newPage() };
}

test.describe("login real", () => {
  test.skip(
    !credenciais || !totp,
    "sem conta de teste: defina E175_ARQUIVO_CREDENCIAIS e E175_ARQUIVO_TOTP (ver docs/e2e-login-real.md)"
  );

  test("1. admin entra com senha e segundo fator e abre a tela de papeis", async ({ page }) => {
    await preencherLogin(page, credenciais!.admin.email, credenciais!.admin.senha);
    await informarSegundoFator(page);
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 40_000 });

    await page.goto("/admin/roles");
    await expect(page).toHaveURL(/\/admin\/roles/, { timeout: 30_000 });
    await expect(avisoSemAcesso(page)).toHaveCount(0);
  });

  test("2. usuario comum entra e chega ao painel das telas do papel", async ({ page }) => {
    await entrarSimples(page, credenciais!.comum.email, credenciais!.comum.senha);
    await expect(page.getByRole("heading").first()).toBeVisible({ timeout: 30_000 });
    // Nenhuma tela de admin apareceu para uma conta comum.
    await expect(page).not.toHaveURL(/\/admin\//);
  });

  test("3. admin chega a visualizacao ao vivo", async ({ page }) => {
    await preencherLogin(page, credenciais!.admin.email, credenciais!.admin.senha);
    await informarSegundoFator(page);
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 40_000 });

    const agente = "00000000-0000-4000-8000-000000000099";
    await page.goto(`/agents/${agente}/live`);
    // O que importa e o guard nao barrar: continua na rota e sem o aviso.
    await expect(avisoSemAcesso(page)).toHaveCount(0, { timeout: 20_000 });
    await expect(page).not.toHaveURL(/\/auth/, { timeout: 10_000 });
  });

  test("4. usuario comum barrado da tela de papeis, com aviso explicito", async ({ page }) => {
    await entrarSimples(page, credenciais!.comum.email, credenciais!.comum.senha);
    await page.goto("/admin/roles");
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 30_000 });
    await expect(avisoSemAcesso(page)).toBeVisible({ timeout: 20_000 });
  });

  test("5. usuario comum barrado da visualizacao ao vivo", async ({ page }) => {
    await entrarSimples(page, credenciais!.comum.email, credenciais!.comum.senha);
    await page.goto("/agents/00000000-0000-4000-8000-000000000099/live");
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 30_000 });
    await expect(avisoSemAcesso(page)).toBeVisible({ timeout: 20_000 });
  });

  test("6. visitante sem sessao vai para o login ao pedir a tela de papeis", async ({ page }) => {
    await page.goto("/admin/roles");
    await expect(page).toHaveURL(/\/auth/, { timeout: 40_000 });
  });

  test("7. senha errada nao entra e avisa", async ({ page }) => {
    await preencherLogin(page, credenciais!.admin.email, credenciais!.senhaErrada);
    await expect(page.getByText(/incorret|autentica/i).first()).toBeVisible({ timeout: 30_000 });
    await expect(page).toHaveURL(/\/auth/);
  });

  test("8. codigo de segundo fator errado nao libera o app", async ({ page }) => {
    test.skip(!testarCodigoErrado, "codigo errado desligado nesta execucao (conta real)");
    await preencherLogin(page, credenciais!.admin.email, credenciais!.admin.senha);
    await expect(campoCodigo(page)).toBeVisible({ timeout: 30_000 });
    // 6 digitos que nao valem: o app confere no servidor e recusa.
    const errado = (Number(codigoTotp(totp!.secret)) + 111111) % 1000000;
    await page.fill("#mfa-code", String(errado).padStart(6, "0"));
    await expect(verificar(page)).toBeEnabled();
    await verificar(page).click();
    // O MFAGuard segura a rota "/" e mostra o aviso de codigo recusado.
    await expect(page.getByRole("alert")).toBeVisible({ timeout: 20_000 });
    await expect(page).not.toHaveURL(/\/dashboard/);
    // O app nao abriu: o pedido de codigo continua na tela.
    await expect(campoCodigo(page)).toBeVisible();
  });

  test("9. envio vazio e barrado antes de qualquer chamada", async ({ page }) => {
    await page.goto("/auth");
    await expect(submit(page)).toBeVisible({ timeout: 30_000 });
    await submit(page).click();
    await expect(page).toHaveURL(/\/auth/);
    await expect(submit(page)).toBeVisible();
  });

  test("10. cinco digitos nao habilitam a verificacao; seis habilitam", async ({ page }) => {
    await preencherLogin(page, credenciais!.admin.email, credenciais!.admin.senha);
    await expect(campoCodigo(page)).toBeVisible({ timeout: 30_000 });
    await page.fill("#mfa-code", "12345");
    await expect(verificar(page)).toBeDisabled();
    await page.fill("#mfa-code", "123456");
    await expect(verificar(page)).toBeEnabled();
  });

  test("11. sair e entrar de novo pede o segundo fator outra vez", async ({ page }) => {
    await preencherLogin(page, credenciais!.admin.email, credenciais!.admin.senha);
    await informarSegundoFator(page);
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 40_000 });

    // O botao de sair fica no menu da conta no topo (avatar). O texto do item
    // vem da traducao: "Sair" em pt, "Log out" em en.
    await page.getByRole("button", { name: /menu do usu/i }).click();
    await page.getByRole("menuitem", { name: /^(sair|log out)$/i }).click();
    await expect(page).toHaveURL(/\/auth/, { timeout: 30_000 });

    await page.fill("#email", credenciais!.admin.email);
    await page.fill("#password", credenciais!.admin.senha);
    await submit(page).click();
    await expect(campoCodigo(page)).toBeVisible({ timeout: 30_000 });
  });

  test("12. admin e usuario comum em sessoes separadas nao trocam de papel", async ({
    browser,
  }) => {
    const { contexto: contextoAdmin, pagina: paginaAdmin } = await novaPagina(browser);
    const { contexto: contextoComum, pagina: paginaComum } = await novaPagina(browser);
    try {
      await preencherLogin(paginaAdmin, credenciais!.admin.email, credenciais!.admin.senha);
      await informarSegundoFator(paginaAdmin);
      await expect(paginaAdmin).toHaveURL(/\/dashboard/, { timeout: 40_000 });
      await entrarSimples(paginaComum, credenciais!.comum.email, credenciais!.comum.senha);

      await paginaAdmin.goto("/admin/roles");
      await expect(paginaAdmin).toHaveURL(/\/admin\/roles/, { timeout: 30_000 });

      await paginaComum.goto("/admin/roles");
      await expect(paginaComum).toHaveURL(/\/dashboard/, { timeout: 30_000 });
      await expect(avisoSemAcesso(paginaComum)).toBeVisible({ timeout: 20_000 });
    } finally {
      await contextoAdmin.close();
      await contextoComum.close();
    }
  });
});
