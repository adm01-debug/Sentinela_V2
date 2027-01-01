import { test, expect, type Page } from "@playwright/test";

/**
 * E147 — a auditoria de design mediu 22 telas que passavam da largura e
 * nenhum dos 5 testes de navegador olhava para isso. Aqui a propria tela
 * responde: o conteudo dela cabe na janela e a lista mostra as linhas que
 * o contrato pede.
 *
 * A sessao e falsa e mora no localStorage: o navegador acredita no token e o
 * servidor do Supabase e respondido por page.route, sem tocar no banco real
 * (o CI nao tem usuario de teste na producao). Isso permite abrir as telas
 * internas de verdade, e nao uma maquete delas.
 */

const PROJETO = "placeholder";
const CHAVE_SESSAO = `sb-${PROJETO}-auth-token`;

/**
 * Token JWT com o formato que o navegador confere (assinatura nao e lida
 * no cliente) e validade de 1 hora. Trocar por algo real seria pedir a
 * senha de alguem; aqui so interessa a tela montar.
 */
function base64Url(obj: unknown): string {
  return Buffer.from(JSON.stringify(obj))
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function sessaoFalsa() {
  const agora = Math.floor(Date.now() / 1000);
  const usuario = {
    id: "00000000-0000-4000-8000-000000000001",
    aud: "authenticated",
    role: "authenticated",
    email: "teste@exemplo.com",
    email_confirmed_at: new Date(agora * 1000).toISOString(),
    created_at: new Date(agora * 1000).toISOString(),
    app_metadata: { provider: "email", providers: ["email"] },
    user_metadata: { full_name: "Pessoa de Teste" },
  };
  return {
    access_token: `${base64Url({ alg: "HS256", typ: "JWT" })}.${base64Url({ sub: usuario.id, exp: agora + 3600, role: "authenticated" })}.${"a".repeat(43)}`,
    token_type: "bearer",
    expires_in: 3600,
    expires_at: agora + 3600,
    refresh_token: "teste",
    user: usuario,
  };
}

interface RegistroFalso {
  id: string;
  created_at: string;
  updated_at: string;
  [campo: string]: unknown;
}

/**
 * 20 registros com nome longo. A forma muda por tabela: uma folha de ponto
 * sem horario ou um registro de presenca sem funcionario faz a tela cair no
 * aviso de erro, e a medicao viraria uma medicao do aviso.
 */
function registros(tabela: string, n = 20): RegistroFalso[] {
  const agora = new Date();
  const hoje = agora.toISOString().slice(0, 10);
  const nome = (i: number) => `Pessoa de Teste com nome comprido ${i + 1}`;

  return Array.from({ length: n }, (_, i) => {
    const base: RegistroFalso = {
      id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
      created_at: agora.toISOString(),
      updated_at: agora.toISOString(),
      nome: nome(i),
      name: nome(i),
      full_name: nome(i),
      email: `pessoa.teste.${i + 1}@exemplo.com.br`,
      cargo: "Analista de Atendimento Sênior",
      role: "Analista de Atendimento Sênior",
      status: i % 3 === 0 ? "ativo" : "pendente",
      ativo: true,
    };

    if (tabela === "attendance_records") {
      const dia = new Date(agora.getTime() - i * 86_400_000).toISOString().slice(0, 10);
      return {
        ...base,
        date: dia,
        clock_in: `${dia}T11:05:00.000Z`,
        clock_out: `${dia}T20:05:00.000Z`,
        status: i % 4 === 0 ? "late" : "present",
        late_minutes: i % 4 === 0 ? 12 : 0,
        overtime_minutes: 0,
        total_hours: 9,
        employees: { name: nome(i), department: "Atendimento", position: "Analista" },
      };
    }
    if (tabela === "time_entries") {
      return {
        ...base,
        employee_id: base.id,
        clock_in: new Date(agora.getTime() - i * 3_600_000).toISOString(),
        clock_out: new Date(agora.getTime() - i * 3_600_000 + 28_800_000).toISOString(),
        duration_minutes: 480,
        employees: { name: nome(i), department: "Atendimento" },
      };
    }
    if (tabela === "timesheets") {
      return {
        ...base,
        period_start: hoje,
        period_end: hoje,
        period_type: i % 2 === 0 ? "weekly" : "monthly",
        regular_hours: 40,
        overtime_hours: i % 5 === 0 ? 2 : 0,
        total_hours: 40,
        employees: { name: nome(i), department: "Atendimento" },
      };
    }
    return { ...base, date: hoje, total_hours: 9, total_minutes: 540 };
  });
}

/**
 * Responde o Supabase falso: sessao, papel de administrador e qualquer
 * tabela com 20 registros. Lista vazia deixaria a tela no estado "sem dados"
 * e a medicao das linhas nao diria nada.
 */
async function simularSupabase(page: Page) {
  await page.route("**/placeholder.supabase.co/**", async (rota) => {
    const url = rota.request().url();
    if (url.includes("/auth/v1/user")) {
      return rota.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(sessaoFalsa().user),
      });
    }
    if (url.includes("/auth/v1/token")) {
      return rota.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(sessaoFalsa()),
      });
    }
    if (url.includes("/rest/v1/rpc/my_policy_acknowledgment_status")) {
      // O portao de politicas abre com este status. Devolver a lista de
      // registros aqui deixava a tela em "Acesso Bloqueado" e a medicao
      // virava uma medicao do portao, nao da tela.
      return rota.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([{ has_acknowledged_today: true, is_exempt: false }]),
      });
    }
    if (url.includes("/rest/v1/user_roles")) {
      return rota.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([{ role: "Admin" }]),
      });
    }
    // Qualquer outra rota (rest, storage, functions) devolve 20 registros:
    // deixar pendurada faria o teste estourar por tempo, e [] deixaria a
    // tela no estado "sem dados", que nao mede linha nenhuma.
    const tabela = url.split("/rest/v1/")[1]?.split("?")[0] ?? "";
    return rota.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(registros(tabela)),
    });
  });
}

async function entrarComSessaoFalsa(page: Page) {
  await page.addInitScript(
    ([chave, valor]) => {
      window.localStorage.setItem(chave as string, valor as string);
    },
    [CHAVE_SESSAO, JSON.stringify(sessaoFalsa())] as const
  );
  // O WebSocket de tempo real nao existe no servidor falso: recusar na hora
  // evita o navegador ficar tentando reconectar durante o teste.
  await page.routeWebSocket(/placeholder\.supabase\.co/, (webSocket) => webSocket.close());
  await simularSupabase(page);
}

interface Medida {
  conteudo: number;
  visivel: number;
}

/** A area de conteudo do MainLayout, que e quem ganha a barra horizontal. */
async function medirLargura(page: Page): Promise<Medida> {
  return page.evaluate(() => {
    const alvo = (document.getElementById("main-content") as HTMLElement | null) ?? document.body;
    return { conteudo: alvo.scrollWidth, visivel: alvo.clientWidth };
  });
}

async function esperarTela(page: Page, path: string) {
  // O rodape e o titulo do login ficam escondidos de proposito em algumas
  // telas: o sinal de "montou" e qualquer coisa visivel com titulo, campo
  // ou tabela. Durante a animacao de entrada a largura ainda muda.
  await page.emulateMedia({ reducedMotion: "reduce" });

  // Com 5 paginas por vez o servidor de desenvolvimento as vezes leva mais de
  // 30 s para servir o app. Duas tentativas e um prazo maior evitam reprovar
  // por lentidao do servidor, e nao por layout.
  await page.goto(path, { timeout: 60_000 });
  try {
    await page
      .locator("h1:visible, h2:visible, h3:visible, input:visible, table:visible")
      .first()
      .waitFor({ state: "visible", timeout: 20_000 });
  } catch {
    await page.reload({ timeout: 60_000 });
    await page
      .locator("h1:visible, h2:visible, h3:visible, input:visible, table:visible")
      .first()
      .waitFor({ state: "visible", timeout: 30_000 });
  }

  // Rede parada: enquanto uma consulta responde, a altura da pagina muda e a
  // largura medida nao e a definitiva.
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await page.waitForTimeout(500);
}

const TAMANHOS = [
  { nome: "celular 375", width: 375, height: 812 },
  { nome: "notebook 1366", width: 1366, height: 768 },
];

const ROTAS = [
  "/dashboard",
  "/employees",
  "/activities",
  "/monitoring",
  "/violations",
  "/alerts",
  "/time-clock",
  "/timesheets",
  "/attendance",
  "/screenshots",
  "/devices",
  "/reports",
];

/**
 * Telas que mostram os registros numa tabela. /violations fica de fora: ela
 * e uma lista de cartoes, e ai "8 linhas" nao quer dizer nada.
 */
const ROTAS_COM_LISTA = ["/employees", "/activities", "/timesheets", "/attendance", "/reports"];

/** Telas sem login, que tambem precisam caber. */
const ROTAS_PUBLICAS = [
  "/auth",
  "/forgot-password",
  "/reset-password",
  "/verify-report",
  "/monitoring-policies",
  "/rota-que-nao-existe",
];

for (const tamanho of TAMANHOS) {
  for (const rota of ROTAS) {
    test(`cabe na largura: ${rota} em ${tamanho.nome}`, async ({ page }) => {
      await page.setViewportSize({ width: tamanho.width, height: tamanho.height });
      await entrarComSessaoFalsa(page);
      await esperarTela(page, rota);

      expect(
        new URL(page.url()).pathname,
        `${rota} mandou para ${new URL(page.url()).pathname}: a sessao falsa nao foi aceita`
      ).toBe(rota);

      const { conteudo, visivel } = await medirLargura(page);
      // 1 px de tolerancia: borda e arredondamento subpixel do navegador.
      expect(
        conteudo,
        `${rota} pede ${conteudo}px de largura numa area de ${visivel}px — algo passa da tela`
      ).toBeLessThanOrEqual(visivel + 1);
    });
  }

  for (const rota of ROTAS_PUBLICAS) {
    test(`cabe na largura: ${rota} em ${tamanho.nome}`, async ({ page }) => {
      await page.setViewportSize({ width: tamanho.width, height: tamanho.height });
      await simularSupabase(page);
      await esperarTela(page, rota);

      const { conteudo, visivel } = await medirLargura(page);
      expect(
        conteudo,
        `${rota} pede ${conteudo}px de largura numa area de ${visivel}px — algo passa da tela`
      ).toBeLessThanOrEqual(visivel + 1);
    });
  }
}

for (const rota of ROTAS_COM_LISTA) {
  test(`mostra 8 linhas: ${rota} em notebook 1366x768`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await entrarComSessaoFalsa(page);
    await esperarTela(page, rota);

    await expect(page.locator("tbody tr").first()).toBeVisible({ timeout: 30_000 });

    // Em viewport de 768 px a pagina rola dentro de #main-content: a lista
    // começa abaixo de tudo. Medir enquanto a rolagem ou a hidratacao ainda se
    // acomoda devolve menos linhas do que existem, por isso so mede quando o
    // numero de linhas parar de mudar entre dois quadros.
    const visiveis = await page.evaluate(async () => {
      const contar = () => {
        const alvo =
          (document.getElementById("main-content") as HTMLElement | null) ?? document.body;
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
      };
      const quadro = () => new Promise((r) => requestAnimationFrame(() => r(undefined)));
      let anterior = -1;
      let atual = contar();
      let estavel = 0;
      for (let i = 0; i < 60 && estavel < 3; i += 1) {
        await quadro();
        anterior = atual;
        atual = contar();
        estavel = atual === anterior ? estavel + 1 : 0;
      }
      return atual;
    });

    expect(
      visiveis,
      `só ${visiveis} linhas inteiras aparecem sem rolar — cabecalho ou espacamento comeram a lista`
    ).toBeGreaterThanOrEqual(8);
  });
}
