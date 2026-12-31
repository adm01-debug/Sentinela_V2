import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { countBySeverity, useEmployeeViolations } from "@/hooks/useEmployeeViolations";
import { supabase } from "@/integrations/supabase/client";

type Resposta = { data: unknown; error: unknown };
let resposta: Resposta = { data: [], error: null };
const filtros: Record<string, unknown> = {};

function builder() {
  const b: Record<string, unknown> = {};
  for (const m of ["select", "eq", "order", "limit", "gte", "lte"]) {
    b[m] = vi.fn((...args: unknown[]) => {
      filtros[m] = args;
      return b;
    });
  }
  b.then = (ok: (v: unknown) => unknown, err?: (e: unknown) => unknown) =>
    Promise.resolve(resposta).then(ok, err);
  return b;
}

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

beforeEach(() => {
  resposta = { data: [], error: null };
  for (const k of Object.keys(filtros)) delete filtros[k];
  vi.restoreAllMocks();
  vi.spyOn(supabase, "from").mockImplementation((() => builder()) as never);
});

describe("useEmployeeViolations", () => {
  it("filtra security_violations pelo nome do colaborador", async () => {
    resposta = {
      data: [
        {
          id: "v1",
          employee_name: "Ana Souza",
          policy_name: "Uso de pendrive",
          violation_type: "usb",
          severity: "high",
          description: null,
          status: "open",
          created_at: "2026-12-20T10:00:00Z",
        },
      ],
      error: null,
    };

    const { result } = renderHook(() => useEmployeeViolations("Ana Souza"), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
    expect(filtros.eq).toEqual(["employee_name", "Ana Souza"]);
    expect(filtros.limit).toEqual([20]);
  });

  it("não consulta enquanto o nome do colaborador não chegou", () => {
    const spy = vi.spyOn(supabase, "from");
    const { result } = renderHook(() => useEmployeeViolations(undefined), { wrapper });

    expect(result.current.fetchStatus).toBe("idle");
    expect(spy).not.toHaveBeenCalled();
  });

  it("propaga o erro da RLS em vez de fingir lista vazia", async () => {
    resposta = { data: null, error: { message: "permission denied" } };

    const { result } = renderHook(() => useEmployeeViolations("Ana Souza"), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect((result.current.error as Error).message).toBe("permission denied");
  });
});

describe("countBySeverity", () => {
  it("conta por severidade e ignora valor desconhecido", () => {
    const base = {
      employee_name: "Ana",
      policy_name: "p",
      violation_type: "t",
      description: null,
      status: "open",
      created_at: "2026-12-20T10:00:00Z",
    };
    const totais = countBySeverity([
      { ...base, id: "1", severity: "critical" },
      { ...base, id: "2", severity: "high" },
      { ...base, id: "3", severity: "high" },
      { ...base, id: "4", severity: "outro" },
    ]);
    expect(totais).toEqual({ critical: 1, high: 2, medium: 0, low: 0 });
  });
});
