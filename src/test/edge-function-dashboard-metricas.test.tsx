import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import EdgeFunctionDashboard from "@/pages/admin/EdgeFunctionDashboard";
import { supabase } from "@/integrations/supabase/client";

let rows: Array<{ status: number; duration_ms: number; created_at: string }> = [];

function builder() {
  const b: Record<string, unknown> = {};
  for (const m of ["select", "order", "limit"]) {
    b[m] = vi.fn(() => b);
  }
  b.then = (ok: (v: unknown) => unknown, err?: (e: unknown) => unknown) =>
    Promise.resolve({ data: rows, error: null }).then(ok, err);
  return b;
}

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;

beforeEach(() => {
  vi.spyOn(supabase, "from").mockImplementation((() => builder()) as never);
});

describe("EdgeFunctionDashboard", () => {
  it("deriva a taxa de sucesso dos logs em vez do literal 99.9%", async () => {
    rows = [
      { status: 200, duration_ms: 100, created_at: "2026-12-01T10:00:00Z" },
      { status: 200, duration_ms: 200, created_at: "2026-12-01T10:01:00Z" },
      { status: 500, duration_ms: 300, created_at: "2026-12-01T10:02:00Z" },
      { status: 200, duration_ms: 400, created_at: "2026-12-01T10:03:00Z" },
    ];

    render(<EdgeFunctionDashboard />, { wrapper });

    await waitFor(() => expect(screen.getByText("Taxa de Sucesso")).toBeInTheDocument());
    // 1 erro em 4 = 25% de erro, 75% de sucesso.
    expect(screen.getByText("25.0%")).toBeInTheDocument();
    expect(screen.getByText("75.0%")).toBeInTheDocument();
    expect(screen.getByText("250ms")).toBeInTheDocument();
    expect(screen.queryByText("99.9%")).not.toBeInTheDocument();
    expect(screen.queryByText("Uptime Estimado")).not.toBeInTheDocument();
  });

  it("mostra tracos em vez de NaN quando nao ha nenhum log", async () => {
    rows = [];

    render(<EdgeFunctionDashboard />, { wrapper });

    await waitFor(() => expect(screen.getByText("Taxa de Sucesso")).toBeInTheDocument());
    // Dividir por logs.length sem checar vazio dava "NaN%" e "NaNms" na tela.
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
    expect(screen.getAllByText("—").length).toBeGreaterThanOrEqual(3);
  });
});
