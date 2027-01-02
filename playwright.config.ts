import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: "http://localhost:8081",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    // O `url` do webServer so prova que a porta responde. Logo depois do
    // build a primeira carga ainda compila e servia o HTML sem os arquivos
    // de apoio, e a primeira rodada a frio reprovava (E147).
    actionTimeout: 20_000,
    navigationTimeout: 60_000,
  },
  projects: [
    {
      // O `login-real` fala com um Supabase de verdade; a suite de tela nao
      // pode trope?ar num teste que depende de conta e banco.
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: /login-real\.spec\.ts/,
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
    {
      // E175: login de verdade (sem page.route). Roda como projeto proprio e
      // fora do `chromium` porque depende de um Supabase local com conta de
      // teste; sem as contas o teste se declara pulado. Sem trace, video e
      // screenshot: esses artefatos guardam a tela de login preenchida e o
      // campo do codigo 2FA. Um teste por vez: um login real por conta.
      name: "login-real",
      testMatch: /login-real\.spec\.ts/,
      fullyParallel: false,
      workers: 1,
      use: {
        ...devices["Desktop Chrome"],
        trace: "off",
        video: "off",
        screenshot: "off",
      },
    },
  ],
  // O servidor de desenvolvimento compila cada tela na primeira visita e
  // nao aguenta a suite inteira: com 41 paginas ele para de responder e o
  // teste reprova por lentidao, nao por layout (E147). Compilar uma vez e
  // servir o build de producao resolve o problema e ainda mede a tela que a
  // pessoa realmente recebe, e nao a versao de desenvolvimento.
  webServer: {
    command: "npm run build:dev && npm run preview -- --port 8081 --strictPort",
    url: "http://localhost:8081",
    // A primeira tela servida precisa abrir inteira, nao so a porta.
    stdout: "ignore",
    stderr: "pipe",
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
});
