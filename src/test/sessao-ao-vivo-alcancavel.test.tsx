import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ApiKeysPage from "@/pages/ApiKeysPage";
import {
  AGENTE_ONLINE_MS,
  agenteOnline,
  caminhoAoVivo,
  motivoIndisponivel,
} from "@/utils/agenteAoVivo";

/**
 * A tela `/agents/:agentId/live` existia com hook, edge (`live-view-authorize`),
 * consentimento do colaborador, trilha (`live_view_audit`) e relatorio proprio
 * (`/admin/live-view-report`, esse no menu) — e NENHUMA tela linkava para ela.
 * Funcionalidade pronta e inalcancavel pela interface.
 */

const raiz = path.resolve(__dirname, "../..");
const EDGE = "supabase/functions/live-view-authorize/index.ts";

const agora = new Date("2026-12-02T12:00:00.000Z").getTime();
const vistoAgora = new Date(agora - 5_000).toISOString();
const vistoAntigo = new Date(agora - 10 * 60_000).toISOString();

let papel = "admin";
const chaves = [
  {
    id: "aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa",
    key_name: "Estacao da Maria",
    agent_key: "chave-1",
    employee_name: "Maria Souza",
    device_name: "PC-MARIA",
    is_active: true,
    created_at: vistoAgora,
    last_seen_at: vistoAgora,
    company_id: "company-1",
  },
  {
    id: "bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb",
    key_name: "Estacao do Joao",
    agent_key: "chave-2",
    employee_name: "Joao Lima",
    device_name: "PC-JOAO",
    is_active: true,
    created_at: vistoAntigo,
    last_seen_at: vistoAntigo,
    company_id: "company-1",
  },
  {
    id: "cccccccc-3333-4333-8333-cccccccccccc",
    key_name: "Estacao revogada",
    agent_key: "chave-3",
    employee_name: null,
    device_name: null,
    is_active: false,
    created_at: vistoAgora,
    last_seen_at: vistoAgora,
    company_id: "company-1",
  },
];

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: "u1", role: papel }, isLoading: false, isRoleLoading: false }),
}));

vi.mock("@/hooks/useAgentKeysPage", () => ({
  useAgentKeysPage: () => ({
    keys: chaves,
    stats: { total: chaves.length, active: 2, recentlyUsed: 1 },
    search: "",
    setSearch: vi.fn(),
    statusFilter: "all",
    setStatusFilter: vi.fn(),
    isLoading: false,
    isCreateDialogOpen: false,
    setIsCreateDialogOpen: vi.fn(),
    selectedKey: null,
    isDetailsOpen: false,
    setIsDetailsOpen: vi.fn(),
    handleViewDetails: vi.fn(),
    createKey: vi.fn(),
    revokeKey: vi.fn(),
    reactivateKey: vi.fn(),
    deleteKey: vi.fn(),
    isCreating: false,
    isRevoking: false,
    isDeleting: false,
  }),
}));

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return (
    <QueryClientProvider client={client}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
};

beforeEach(() => {
  papel = "admin";
  vi.useFakeTimers({ now: agora, toFake: ["Date"] });
});

describe("a sessão ao vivo deixou de ser inalcançável", () => {
  it("o agente online ganha link para /agents/<id>/live", () => {
    render(<ApiKeysPage />, { wrapper });
    const links = screen
      .getAllByRole("link")
      .filter((a) => a.getAttribute("href")?.includes("/live"));
    expect(links.map((a) => a.getAttribute("href"))).toContain(`/agents/${chaves[0].id}/live`);
  });

  it("agente offline e chave revogada aparecem desabilitados, com o motivo", () => {
    render(<ApiKeysPage />, { wrapper });
    const botoes = screen.getAllByRole("button", { name: /ao vivo/i });
    expect(botoes.length).toBe(2); // o online é link, não button
    for (const b of botoes) {
      expect(b).toBeDisabled();
      expect(b.getAttribute("title")).toBeTruthy();
    }
    // e nenhum deles aponta para a rota
    expect(
      screen.getAllByRole("link").filter((a) => a.getAttribute("href")?.includes("/live")).length
    ).toBe(1);
  });

  it("quem não é admin não vê o botão: a rota é protegida por AdminGuard", () => {
    papel = "user";
    render(<ApiKeysPage />, { wrapper });
    expect(screen.queryAllByText(/ao vivo/i)).toHaveLength(0);
  });
});

describe("a regra de online é a mesma do backend", () => {
  it("a janela do front é a janela que a edge usa", () => {
    // A janela e o recuso vivem no modulo de regras que a edge chama.
    const regras = readFileSync(
      path.join(raiz, "supabase/functions/live-view-authorize/liveViewAuth.ts"),
      "utf8"
    );
    expect(regras).toContain("JANELA_ONLINE_MS = 60_000");
    expect(AGENTE_ONLINE_MS).toBe(60_000);
    expect(regras).toContain("agent_offline");
  });

  it("agenteOnline respeita a borda do minuto", () => {
    expect(agenteOnline(new Date(agora - 59_999).toISOString(), agora)).toBe(true);
    expect(agenteOnline(new Date(agora - 60_000).toISOString(), agora)).toBe(false);
    expect(agenteOnline(new Date(agora - 60_001).toISOString(), agora)).toBe(false);
  });

  it("sem last_seen_at, ou com data inválida, não é online", () => {
    expect(agenteOnline(null, agora)).toBe(false);
    expect(agenteOnline(undefined, agora)).toBe(false);
    expect(agenteOnline("", agora)).toBe(false);
    expect(agenteOnline("nunca", agora)).toBe(false);
  });

  it("motivoIndisponivel distingue revogada, offline e nunca conectou", () => {
    expect(motivoIndisponivel({ is_active: true, last_seen_at: vistoAgora })).toBeNull();
    expect(motivoIndisponivel({ is_active: false, last_seen_at: vistoAgora })).toMatch(/revogada/i);
    expect(motivoIndisponivel({ is_active: true, last_seen_at: vistoAntigo })).toMatch(/offline/i);
    expect(motivoIndisponivel({ is_active: true, last_seen_at: null })).toMatch(/nunca/i);
  });

  it("caminhoAoVivo usa o id da chave do agente, que é o que a edge busca", () => {
    expect(caminhoAoVivo("abc")).toBe("/agents/abc/live");
    const edge = readFileSync(path.join(raiz, EDGE), "utf8");
    expect(edge).toMatch(/\.from\(['"]agent_keys['"]\)/);
    expect(edge).toMatch(/\.eq\('id', body\.agent_id\)|\.eq\("id", body\.agent_id\)/);
  });
});

/**
 * Guarda contra a classe inteira do defeito: tela com rota e sem entrada na UI.
 *
 * Varre `AppRoutes.tsx` (inclusive as rotas declaradas por `ROUTES.X`, que o
 * retrato gerado em `docs/contexto/codigo/rotas.json` NAO enxerga — ele so pega
 * caminho literal) e exige que cada caminho apareca como destino em algum
 * arquivo de UI. Excecao precisa de motivo escrito aqui.
 */
const SEM_LINK_COM_MOTIVO: Record<string, string> = {
  "/": "raiz: redireciona",
  "*": "404",
  "/verify-report": "aberta por URL impressa no laudo (edge issue-forensic-report), nao pelo app",
  "/dev/chart-simulation": "simulador de desenvolvimento",
  "/dev/live-view-simulator": "simulador de desenvolvimento",
  "/dev/verify-simulator": "simulador de desenvolvimento",
  "/dev/design-system": "pagina de referencia visual (E148), uso de quem cria tela, nao do app",
  "/dev/layout-table":
    "vitrine de lista com 20 registros (E147), medida pelo teste de layout, nao pelo app",
  "/register": "redirect de compatibilidade para /auth (AppRoutes.tsx)",
  "/reset-password": "aberto por link de e-mail do Supabase, nao pelo app",
  "/alerts/rules": "redirect de compatibilidade para /admin/violation-rules",
  "/alerts/rules/new": "redirect de compatibilidade para /admin/violation-rules",
  "/internet-access":
    "D04 (E029): tela saiu do menu e da paleta porque nenhum site e bloqueado hoje; rota direta segue abrindo a tela honesta que so registra regras",
  "/admin/keystrokes":
    "E030/D16: tela de detalhe de digitacao retirada (o agente so envia contagem); link antigo redireciona para /activities",
};

const IGNORADOS_COMO_FONTE = [
  "src/constants/routes.ts",
  "src/routes/AppRoutes.tsx",
  "src/components/layout/Breadcrumbs.tsx",
  "src/hooks/useDocumentTitle.ts",
];

function arquivosDeUi(): string[] {
  const out: string[] = [];
  const ande = (dir: string) => {
    for (const nome of readdirSync(path.join(raiz, dir))) {
      const rel = `${dir}/${nome}`;
      const st = statSync(path.join(raiz, rel));
      if (st.isDirectory()) {
        if (rel !== "src/test") ande(rel);
      } else if (/\.(ts|tsx)$/.test(nome) && !IGNORADOS_COMO_FONTE.includes(rel)) {
        out.push(rel);
      }
    }
  };
  ande("src");
  return out;
}

describe("nenhuma tela fica sem entrada na interface", () => {
  it("toda rota de AppRoutes.tsx é alcançável, ou tem motivo escrito", () => {
    const appRoutes = readFileSync(path.join(raiz, "src/routes/AppRoutes.tsx"), "utf8");
    const constantes = readFileSync(path.join(raiz, "src/constants/routes.ts"), "utf8");

    const porNome = new Map<string, string>();
    for (const m of constantes.matchAll(/([A-Z_]+):\s*["']([^"']+)["']/g)) porNome.set(m[1], m[2]);

    const rotas = new Set<string>();
    for (const m of appRoutes.matchAll(/path=\{ROUTES\.([A-Z_]+)\}/g)) {
      const v = porNome.get(m[1]);
      if (v) rotas.add(v);
    }
    for (const m of appRoutes.matchAll(/path="([^"]+)"/g)) rotas.add(m[1]);
    // o parser tem de ver as duas formas, senão o guard não guarda nada
    expect(rotas.has("/agents/:agentId/live")).toBe(true);
    expect(rotas.has("/settings/billing")).toBe(true);
    expect(rotas.size).toBeGreaterThan(60);

    const destinos = new Set<string>();
    for (const arquivo of arquivosDeUi()) {
      const t = readFileSync(path.join(raiz, arquivo), "utf8");
      for (const m of t.matchAll(
        /(?:to|href|path|url)\s*[=:]\s*\{?\s*["'`](\/[A-Za-z0-9/_-]*)["'`]/g
      ))
        destinos.add(m[1]);
      for (const m of t.matchAll(/navigate\(\s*["'`](\/[A-Za-z0-9/_-]*)["'`]/g)) destinos.add(m[1]);
      for (const m of t.matchAll(/(?:to|href|path|url)\s*[=:]\s*\{?\s*ROUTES\.([A-Z_]+)/g)) {
        const v = porNome.get(m[1]);
        if (v) destinos.add(v);
      }
      for (const m of t.matchAll(/navigate\(\s*ROUTES\.([A-Z_]+)/g)) {
        const v = porNome.get(m[1]);
        if (v) destinos.add(v);
      }
      for (const m of t.matchAll(/caminhoAoVivo\(/g)) {
        void m;
        destinos.add("/agents/:agentId/live");
      }
    }

    const orfas = [...rotas]
      .filter((r) => !(r in SEM_LINK_COM_MOTIVO))
      .filter((r) => !destinos.has(r) && !destinos.has(r.split("/:")[0]));

    expect(orfas, `rota(s) sem entrada na UI: ${orfas.join(", ")}`).toEqual([]);
  });

  it("as sete telas que estavam órfãs agora têm entrada", () => {
    const sidebar = readFileSync(path.join(raiz, "src/components/AppSidebar.tsx"), "utf8");
    for (const c of [
      "ANALYTICS_PRODUCTIVITY",
      "ANALYTICS_APPLICATIONS",
      "ANALYTICS_TRENDS",
      "SETTINGS_SECURITY",
      "SETTINGS_INTEGRATIONS",
      "SETTINGS_BILLING",
    ]) {
      expect(sidebar, `${c} fora do menu`).toContain(`ROUTES.${c}`);
    }
    const chaves = readFileSync(path.join(raiz, "src/pages/ApiKeysPage.tsx"), "utf8");
    expect(chaves).toContain("caminhoAoVivo");
  });

  it("toda exceção da lista traz motivo escrito", () => {
    for (const [rota, motivo] of Object.entries(SEM_LINK_COM_MOTIVO)) {
      expect(motivo.length, rota).toBeGreaterThanOrEqual(3);
    }
  });
});
