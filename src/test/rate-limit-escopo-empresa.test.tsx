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

const overrides = [
  {
    company_id: empresaA,
    endpoint: "send-email",
    max_requests: 7,
    window_seconds: null,
    note: null,
  },
];

const orderMock = vi.fn();
const selectMock = vi.fn();
const insertMock = vi.fn();
const invokeMock = vi.fn();
const upsertMock = vi.fn();
// Encadear dois .eq so termina a consulta no segundo: o mock devolve a si mesmo
// na primeira chamada e a promessa resolvida na segunda.
const overrideEqMock = vi.fn((_: string, __: unknown) => {
  if (overrideEqMock.mock.calls.length % 2 === 1) return { eq: overrideEqMock };
  return Promise.resolve({ error: null });
});
const overrideDeleteMock = vi.fn(() => ({ eq: overrideEqMock }));
// A consulta de overrides encadeia dois .order e depois e aguardada como promessa.
const overrideSelectMock = vi.fn(() => {
  const payload = Promise.resolve({ data: overrides, error: null });
  const chain: Record<string, unknown> = {};
  chain.order = () => chain;
  chain.then = payload.then.bind(payload);
  chain.catch = payload.catch.bind(payload);
  return chain;
});
const fromMock = vi.fn((table: string) => {
  if (table === "company_rate_limit_overrides") {
    return { select: overrideSelectMock, upsert: upsertMock, delete: overrideDeleteMock };
  }
  return { select: selectMock, insert: insertMock };
});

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
    upsertMock.mockResolvedValue({ error: null });
    overrideSelectMock.mockClear();
    upsertMock.mockClear();
    overrideDeleteMock.mockClear();
    overrideEqMock.mockClear();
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

  it("lista os overrides por empresa", async () => {
    const { result } = renderHook(() => useRateLimitDashboardPage(), { wrapper });

    await waitFor(() => expect(result.current.overrides).toHaveLength(1));
    expect(result.current.overrides[0]).toMatchObject({
      company_id: empresaA,
      endpoint: "send-email",
      max_requests: 7,
    });
  });

  it("salva override na chave (empresa, endpoint)", async () => {
    const { result } = renderHook(() => useRateLimitDashboardPage(), { wrapper });
    await waitFor(() => expect(result.current.companies).toHaveLength(1));

    act(() => {
      result.current.handleSaveOverride({
        company_id: empresaA,
        endpoint: "send-whatsapp",
        max_requests: 2,
        window_seconds: 30,
        note: "acordo comercial",
      });
    });

    await waitFor(() => expect(upsertMock).toHaveBeenCalled());
    expect(upsertMock.mock.calls[0][0]).toMatchObject({
      company_id: empresaA,
      endpoint: "send-whatsapp",
      max_requests: 2,
    });
    expect(upsertMock.mock.calls[0][1]).toEqual({ onConflict: "company_id,endpoint" });
    expect(overrideDeleteMock).not.toHaveBeenCalled();
  });

  it("remove a chave antiga quando o endpoint do override muda", async () => {
    const { result } = renderHook(() => useRateLimitDashboardPage(), { wrapper });
    await waitFor(() => expect(result.current.overrides).toHaveLength(1));

    act(() => {
      result.current.handleSaveOverride(
        {
          company_id: empresaA,
          endpoint: "send-email-novo",
          max_requests: 9,
          window_seconds: null,
          note: null,
        },
        { company_id: empresaA, endpoint: "send-email" }
      );
    });

    await waitFor(() => expect(overrideDeleteMock).toHaveBeenCalled());
    expect(overrideEqMock.mock.calls).toEqual([
      ["company_id", empresaA],
      ["endpoint", "send-email"],
    ]);
  });

  it("exclui o override pela chave composta", async () => {
    const { result } = renderHook(() => useRateLimitDashboardPage(), { wrapper });
    await waitFor(() => expect(result.current.overrides).toHaveLength(1));

    act(() => {
      result.current.handleDeleteOverride({ company_id: empresaA, endpoint: "send-email" });
    });

    await waitFor(() => expect(overrideEqMock).toHaveBeenCalled());
    expect(overrideEqMock.mock.calls).toEqual([
      ["company_id", empresaA],
      ["endpoint", "send-email"],
    ]);
  });
});
