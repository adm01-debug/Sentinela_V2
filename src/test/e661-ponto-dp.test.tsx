import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { PontoNoDp, getDpPontoUrl, DP_PONTO_URL_PADRAO } from "@/components/ponto/PontoNoDp";
import TimeClockPage from "@/pages/TimeClockPage";
import TimesheetsPage from "@/pages/TimesheetsPage";
import AttendancePage from "@/pages/AttendancePage";
import HoursTrackingPage from "@/pages/HoursTrackingPage";
import CalendarPage from "@/pages/CalendarPage";
import { getRouteName } from "@/constants/route-names";

const { tabelas } = vi.hoisted(() => ({ tabelas: {} as Record<string, unknown> }));

function chain(result: unknown) {
  const obj: Record<string, unknown> = {};
  for (const metodo of [
    "select",
    "eq",
    "neq",
    "is",
    "gte",
    "lte",
    "order",
    "limit",
    "match",
    "in",
  ]) {
    obj[metodo] = vi.fn(() => obj);
  }
  obj.maybeSingle = vi.fn(() => Promise.resolve(result));
  obj.then = (resolve: (v: unknown) => unknown, reject: (e: unknown) => unknown) =>
    Promise.resolve(result).then(resolve, reject);
  return obj;
}

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (tabela: string) => chain(tabelas[tabela] ?? { data: [], error: null }),
    channel: () => {
      const canal = { on: () => canal, subscribe: () => canal };
      return canal;
    },
    removeChannel: vi.fn(),
  },
}));

vi.mock("react-router-dom", () => ({
  useLocation: () => ({ pathname: "/time-clock", search: "", hash: "", state: null, key: "e" }),
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, ...props }: React.HTMLAttributes<HTMLAnchorElement>) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

function renderPage(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe("E661 - ponto somente no Departamento Pessoal", () => {
  beforeEach(() => {
    for (const chave of Object.keys(tabelas)) delete tabelas[chave];
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe("aviso PontoNoDp", () => {
    it("sem VITE_DP_PONTO_URL usa o endereco padrao do ponto do DP", () => {
      expect(getDpPontoUrl()).toBe(DP_PONTO_URL_PADRAO);
      expect(DP_PONTO_URL_PADRAO).toBe("https://dp.gift.app.br/ponto");
    });

    it("com VITE_DP_PONTO_URL configurada usa a configurada", () => {
      vi.stubEnv("VITE_DP_PONTO_URL", " https://dp.teste.local/ponto ");
      expect(getDpPontoUrl()).toBe("https://dp.teste.local/ponto");
    });

    it("mostra a orientacao do DP e o link seguro em nova aba", () => {
      render(<PontoNoDp />);
      expect(screen.getByTestId("ponto-no-dp")).toHaveTextContent("Departamento Pessoal");
      expect(screen.getByTestId("ponto-no-dp")).toHaveTextContent("somente leitura");
      const link = screen.getByRole("link", { name: /Abrir o ponto no DP/i });
      expect(link).toHaveAttribute("href", "https://dp.gift.app.br/ponto");
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
      expect(link.getAttribute("rel")).toContain("noreferrer");
    });

    it("respeita VITE_DP_PONTO_URL no link", () => {
      vi.stubEnv("VITE_DP_PONTO_URL", "https://outro.dp/ponto");
      render(<PontoNoDp />);
      expect(screen.getByRole("link", { name: /Abrir o ponto no DP/i })).toHaveAttribute(
        "href",
        "https://outro.dp/ponto"
      );
    });
  });

  describe("TimeClockPage vira historico somente leitura", () => {
    beforeEach(() => {
      tabelas.employee_status = {
        data: [
          {
            id: "s1",
            employee_id: "e1",
            status: "online",
            clock_in_at: "2026-12-01T09:00:00Z",
            total_today_minutes: 120,
            employees: { id: "e1", name: "Ana Souza", department: "Financeiro", position: null },
          },
        ],
        error: null,
      };
      tabelas.employees = {
        data: [{ id: "e1", name: "Ana Souza", department: "Financeiro", position: null }],
        error: null,
      };
      tabelas.time_entries = {
        data: [
          {
            id: "t1",
            employee_id: "e1",
            clock_in: "2026-12-01T09:00:00Z",
            status: "active",
          },
        ],
        error: null,
      };
    });

    it("nao oferece botao de entrada nem de saida", async () => {
      renderPage(<TimeClockPage />);
      await waitFor(() => expect(screen.getByText("Ana Souza")).toBeInTheDocument());
      expect(screen.queryByRole("button", { name: /Registrar entrada/i })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /Registrar saída/i })).not.toBeInTheDocument();
      expect(screen.queryByText(/^Entrada$/)).not.toBeInTheDocument();
      expect(screen.queryByText(/^Saída$/)).not.toBeInTheDocument();
    });

    it("mostra o aviso do DP, o link e o quadro de status com o historico", async () => {
      renderPage(<TimeClockPage />);
      expect(
        await screen.findByRole("heading", { name: "Quadro de ponto (histórico)" })
      ).toBeInTheDocument();
      await waitFor(() => expect(screen.getByText("Ana Souza")).toBeInTheDocument());
      expect(screen.getByTestId("ponto-no-dp")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Abrir o ponto no DP/i })).toBeInTheDocument();
      expect(screen.getByText(/Quadro de Status/)).toBeInTheDocument();
      expect(
        screen.getByText(
          "Histórico, somente leitura. O registro de ponto agora é feito no Departamento Pessoal."
        )
      ).toBeInTheDocument();
    });
  });

  describe("TimesheetsPage vira historico somente leitura", () => {
    beforeEach(() => {
      tabelas.timesheets = {
        data: [
          {
            id: "f1",
            employee_id: "e1",
            period_type: "weekly",
            period_start: "2026-12-01",
            period_end: "2026-12-07",
            total_hours: 44,
            regular_hours: 44,
            overtime_hours: 0,
            status: "pending",
            employees: { name: "Ana Souza", department: "Financeiro" },
          },
        ],
        error: null,
      };
    });

    it("nao oferece gerar folha nem aprovar folha", async () => {
      renderPage(<TimesheetsPage />);
      await waitFor(() => expect(screen.getByText("Ana Souza")).toBeInTheDocument());
      expect(screen.queryByRole("button", { name: /Gerar Semanal/i })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /Gerar Mensal/i })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /Aprovar/i })).not.toBeInTheDocument();
      expect(screen.queryByText("Ações")).not.toBeInTheDocument();
    });

    it("mostra o aviso do DP e o historico da folha", async () => {
      renderPage(<TimesheetsPage />);
      await waitFor(() => expect(screen.getByText("Ana Souza")).toBeInTheDocument());
      expect(screen.getByTestId("ponto-no-dp")).toBeInTheDocument();
      expect(
        screen.getByText(
          /Histórico, somente leitura. O registro de ponto agora é feito no Departamento Pessoal./
        )
      ).toBeInTheDocument();
      expect(screen.getByText("Pendente")).toBeInTheDocument();
      expect(screen.getByText("Semanal")).toBeInTheDocument();
    });

    it("mantem o estado vazio sem folhas", async () => {
      tabelas.timesheets = { data: [], error: null };
      renderPage(<TimesheetsPage />);
      await waitFor(() =>
        expect(screen.getByText("Nenhuma folha de ponto encontrada")).toBeInTheDocument()
      );
      expect(screen.queryByRole("button", { name: /Aprovar/i })).not.toBeInTheDocument();
    });
  });

  it("o menu e o titulo de /time-clock nao prometem registrar ponto", () => {
    expect(getRouteName("/time-clock", (k) => k)).toBe("Quadro de ponto (histórico)");
  });

  it.each([
    ["/attendance", AttendancePage],
    ["/hours-tracking", HoursTrackingPage],
    ["/calendar", CalendarPage],
  ])("%s avisa que o ponto e no DP, com link e sem botao de registrar", async (_rota, Pagina) => {
    renderPage(<Pagina />);

    const link = await screen.findByRole("link", { name: "Abrir o ponto no DP" });
    expect(link).toHaveAttribute("href", DP_PONTO_URL_PADRAO);
    expect(screen.getByTestId("ponto-no-dp")).toHaveTextContent("somente leitura");
    expect(
      screen.queryByRole("button", { name: /registrar|bater|entrada|sa[ií]da/i })
    ).not.toBeInTheDocument();
  });
});
