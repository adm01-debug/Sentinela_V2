import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactNode } from "react";
import { useRateLimitDashboardPage } from "@/hooks/useRateLimitDashboardPage";

const empresaA = "11111111-1111-1111-1111-111111111111";

const settings = [
  {
    id: "s1",
    company_id: null,
    endpoint: "send-whatsapp",
    max_requests: 30,
    window_seconds: 60,
    block_duration_seconds: 300,
    is_active: true,
  },
  {
    id: "s2",
    company_id: empresaA,
    endpoint: "send-whatsapp",
    max_requests: 5,
    window_seconds: 60,
    block_duration_seconds: 300,
    is_active: true,
  },
];

const empresas = [{ id: empresaA, name: "Empresa A" }];

const orderMock = vi.fn();
const selectMock = vi.fn();
const insertMock = vi.fn();
const invokeMock = vi.fn();
const fromMock = vi.fn((_: string) => ({ select: selectMock, insert: insertMock }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (t: string) => fromMock(t),
    functions: { invoke: (...args: unknown[]) => invokeMock(...args) },
  },
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("rate limit - escopo por empresa", () => {
  beforeEach(() => {
    fromMock.mockClear();
    selectMock.mockClear();
    insertMock.mockClear();
    invokeMock.mockResolvedValue({ data: { logs: [], stats: null }, error: null });
    insertMock.mockResolvedValue({ error: null });
    orderMock.mockImplementation((column: string) => {
      if (column === "name") return Promise.resolve({ data: empresas, error: null });
      return Promise.resolve({ data: settings, error: null });
    });
    selectMock.mockReturnValue({ order: orderMock });
  });

  it("carrega as empresas para o seletor de escopo", async () => {
    const { result } = renderHook(() => useRateLimitDashboardPage(), { wrapper });

    await waitFor(() => expect(result.current.companies).toHaveLength(1));
    expect(fromMock).toHaveBeenCalledWith("companies");
    expect(result.current.companies[0]).toEqual({ id: empresaA, name: "Empresa A" });
  });

  it("mantem o limite global e o da empresa como linhas distintas", async () => {
    const { result } = renderHook(() => useRateLimitDashboardPage(), { wrapper });

    await waitFor(() => expect(result.current.settings).toHaveLength(2));
    const escopos = result.current.settings.map((item) => item.company_id);
    expect(escopos).toEqual([null, empresaA]);
  });

  it("cria limite de empresa com o company_id escolhido", async () => {
    const { result } = renderHook(() => useRateLimitDashboardPage(), { wrapper });
    await waitFor(() => expect(result.current.companies).toHaveLength(1));

    act(() => {
      result.current.handleCreateSettings({
        endpoint: "send-email",
        max_requests: 10,
        window_seconds: 60,
        block_duration_seconds: 0,
        is_active: true,
        company_id: empresaA,
      });
    });

    await waitFor(() => expect(insertMock).toHaveBeenCalled());
    expect(fromMock).toHaveBeenCalledWith("rate_limit_settings");
    expect(insertMock.mock.calls[0][0]).toMatchObject({
      endpoint: "send-email",
      max_requests: 10,
      company_id: empresaA,
    });
  });
});
