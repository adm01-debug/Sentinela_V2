/**
 * "Não há dado" e "a consulta falhou" são coisas diferentes na tela.
 *
 * No Log de Auditoria o `error` das duas consultas era descartado no
 * destructuring, então falta de permissão na RLS aparecia como "Nenhum evento
 * encontrado" — num log de auditoria, confundir "não houve evento" com "você
 * não pode ver os eventos" é risco de conformidade.
 *
 * Na tela de Screenshots o campo prometia "Buscar por aplicação" e o valor era
 * lido apenas no próprio `value=`: digitar não filtrava nada.
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import type { ReactNode } from "react";
import AuditLogPage from "@/pages/AuditLogPage";
import ScreenshotsPage from "@/pages/ScreenshotsPage";
import { dayBounds, isAbsoluteUrl } from "@/hooks/useScreenshots";
import { supabase } from "@/integrations/supabase/client";

type Resposta = { data: unknown; error: unknown };
let respostas: Record<string, Resposta> = {};

function builder(table: string) {
  const b: Record<string, unknown> = {};
  for (const m of ["select", "eq", "order", "limit", "gte", "lte", "in", "is", "not"]) {
    b[m] = vi.fn(() => b);
  }
  b.then = (ok: (v: unknown) => unknown, err?: (e: unknown) => unknown) =>
    Promise.resolve(respostas[table] ?? { data: [], error: null }).then(ok, err);
  return b;
}

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return (
    <QueryClientProvider client={client}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
};

beforeEach(() => {
  respostas = {};
  vi.spyOn(supabase, "from").mockImplementation(((t: string) => builder(t)) as never);
});

describe("Log de Auditoria", () => {
  it("falha de permissão não vira 'nenhum evento encontrado'", async () => {
    respostas = {
      login_security_events: {
        data: null,
        error: { message: "permission denied for table login_security_events" },
      },
    };

    render(<AuditLogPage />, { wrapper });

    expect(
      await screen.findByText("Não foi possível carregar a trilha de auditoria.")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/permission denied for table login_security_events/)
    ).toBeInTheDocument();
    expect(screen.queryByText("Nenhum evento encontrado.")).not.toBeInTheDocument();
  });

  it("falha na segunda consulta também é reportada", async () => {
    respostas = {
      login_security_events: { data: [], error: null },
      settings_audit_log: { data: null, error: { message: "timeout" } },
    };

    render(<AuditLogPage />, { wrapper });

    expect(
      await screen.findByText("Não foi possível carregar a trilha de auditoria.")
    ).toBeInTheDocument();
  });

  it("sem evento e sem erro continua dizendo que não há evento", async () => {
    respostas = {
      login_security_events: { data: [], error: null },
      settings_audit_log: { data: [], error: null },
    };

    render(<AuditLogPage />, { wrapper });

    expect(await screen.findByText("Nenhum evento encontrado.")).toBeInTheDocument();
    expect(
      screen.queryByText("Não foi possível carregar a trilha de auditoria.")
    ).not.toBeInTheDocument();
  });
});

describe("Screenshots", () => {
  const captura = (over: Record<string, unknown> = {}) => ({
    id: `c-${Math.abs(Math.random() * 1e9).toFixed(0)}`,
    capture_url: "https://exemplo/x.jpg",
    app_name: "Chrome",
    employee_name: "Fulano",
    captured_at: "2026-12-02T14:00:00.000Z",
    window_title: null,
    ...over,
  });

  // O hook era um stub (`queryFn: async () => []`): a tela nunca mostrou uma
  // captura, mesmo com `screen_captures` recebendo linha do agente.
  it("lista as capturas sem exigir filtro nenhum", async () => {
    respostas = {
      screen_captures: {
        data: [captura({ app_name: "Chrome" }), captura({ app_name: "VSCode" })],
        error: null,
      },
      employees: { data: [], error: null },
    };

    render(<ScreenshotsPage />, { wrapper });

    expect(await screen.findByText("2 capturas")).toBeInTheDocument();
    expect(screen.queryByText("Nenhum screenshot encontrado.")).not.toBeInTheDocument();
  });

  it("o campo de busca filtra por aplicação, sem diferenciar caixa", async () => {
    respostas = {
      screen_captures: {
        data: [
          captura({ app_name: "Chrome" }),
          captura({ app_name: "VSCode" }),
          captura({ app_name: "Slack" }),
        ],
        error: null,
      },
      employees: { data: [], error: null },
    };

    render(<ScreenshotsPage />, { wrapper });
    expect(await screen.findByText("3 capturas")).toBeInTheDocument();

    await userEvent.type(screen.getByPlaceholderText("Buscar por aplicação..."), "vscode");

    expect(await screen.findByText('1 captura para "vscode"')).toBeInTheDocument();
  });

  it("busca sem resultado diz que o filtro não casou, não que não há captura", async () => {
    respostas = {
      screen_captures: { data: [captura({ app_name: "Chrome" })], error: null },
      employees: { data: [], error: null },
    };

    render(<ScreenshotsPage />, { wrapper });
    await screen.findByText("1 captura");

    await userEvent.type(screen.getByPlaceholderText("Buscar por aplicação..."), "nao-existe");

    expect(await screen.findByText("Nenhuma captura corresponde aos filtros.")).toBeInTheDocument();
  });

  it("falha de consulta é distinguida de ausência de captura", async () => {
    respostas = {
      screen_captures: { data: null, error: { message: "permission denied" } },
      employees: { data: [], error: null },
    };

    render(<ScreenshotsPage />, { wrapper });

    expect(await screen.findByText("Não foi possível carregar as capturas.")).toBeInTheDocument();
    expect(screen.queryByText("Nenhum screenshot encontrado.")).not.toBeInTheDocument();
  });
});

// `capture_url` guarda URL completa (linha antiga) ou CAMINHO no bucket (linha
// do agent-collector). Usar o valor direto num `<img src>` funciona so no
// primeiro caso.
describe("resolucao de URL da captura", () => {
  it("reconhece URL absoluta e caminho de bucket", () => {
    expect(isAbsoluteUrl("https://x/y.jpg")).toBe(true);
    expect(isAbsoluteUrl("http://x/y.jpg")).toBe(true);
    expect(isAbsoluteUrl("  HTTPS://x/y.jpg ")).toBe(true);
    expect(isAbsoluteUrl("emp/chave/123.jpg")).toBe(false);
    expect(isAbsoluteUrl("")).toBe(false);
  });

  // `captured_at` e timestamptz: filtrar pela data UTC jogaria a noite de
  // Brasilia no dia seguinte.
  it("dayBounds cobre o dia civil local inteiro", () => {
    const { from, to } = dayBounds("2026-12-02T18:00:00.000Z");
    const inicio = new Date(from);
    const fim = new Date(to);
    expect(inicio.getHours()).toBe(0);
    expect(inicio.getMinutes()).toBe(0);
    expect(fim.getTime() - inicio.getTime()).toBe(24 * 60 * 60 * 1000);
    expect(new Date("2026-12-02T18:00:00.000Z") >= inicio).toBe(true);
    expect(new Date("2026-12-02T18:00:00.000Z") < fim).toBe(true);
  });
});
