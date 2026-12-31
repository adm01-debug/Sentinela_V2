import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useInternetAccessPage } from "@/hooks/useInternetAccessPage";

// Colunas reais de internet_access_rules (migration 20261121180000).
const COLUNAS = [
  "name",
  "rule_type",
  "pattern",
  "pattern_type",
  "applies_to",
  "is_active",
] as const;

const insertMock = vi.fn().mockResolvedValue({ error: null });
const eqMock = vi.fn().mockResolvedValue({ error: null });

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("internet_access_rules - contrato com o banco", () => {
  beforeEach(() => {
    insertMock.mockClear();
    eqMock.mockClear();
    vi.mocked(supabase.from).mockImplementation((tabela: string) => {
      if (tabela !== "internet_access_rules") {
        throw new Error(`tabela inesperada: ${tabela}`);
      }
      return {
        select: () => ({ order: () => Promise.resolve({ data: [], error: null }) }),
        insert: insertMock,
        update: () => ({ eq: eqMock }),
        delete: () => ({ eq: eqMock }),
      } as never;
    });
  });

  it("grava somente colunas que existem na tabela", async () => {
    const { result } = renderHook(() => useInternetAccessPage(), { wrapper });
    act(() => result.current.handleOpenCreate());
    act(() => {
      result.current.setFormData((prev) => ({
        ...prev,
        name: "Redes sociais",
        target_type: "domain",
        target_value: "facebook.com",
      }));
    });
    await act(async () => {
      await result.current.handleSubmit();
    });
    await waitFor(() => expect(insertMock).toHaveBeenCalledTimes(1));

    const enviado = insertMock.mock.calls[0][0] as Record<string, unknown>;
    expect(Object.keys(enviado).sort()).toEqual([...COLUNAS].sort());
    expect(enviado.pattern).toBe("facebook.com");
    expect(enviado.rule_type).toBe("block");
    expect(enviado.pattern_type).toBe("domain");
  });

  it("le a tabela de regras e nao a tabela por colaborador", async () => {
    renderHook(() => useInternetAccessPage(), { wrapper });
    await waitFor(() =>
      expect(vi.mocked(supabase.from).mock.calls.some(([t]) => t === "internet_access_rules")).toBe(
        true
      )
    );
    const tabelas = vi.mocked(supabase.from).mock.calls.map(([t]) => t);
    expect(tabelas).not.toContain("internet_access_settings");
  });
});
