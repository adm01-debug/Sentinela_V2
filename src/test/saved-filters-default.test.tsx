import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactNode } from "react";
import { useSavedFilters } from "@/hooks/useSavedFilters";

// Salvar um filtro ja marcado como padrao nao limpava o padrao anterior: o
// usuario ficava com dois `is_default = true` no mesmo `entity_type`. O banco
// nao garante a regra (`ensure_single_default_filter` nao tem trigger e ainda
// filtra por uma coluna `module` que a tabela nao tem), entao quem garante e
// o hook.

type Operacao = {
  tipo: "update" | "insert" | "select" | "delete";
  payload?: Record<string, unknown>;
  filtros: Array<[string, unknown]>;
};

const operacoes: Operacao[] = [];

function builder(op: Operacao) {
  const encadeia = {
    eq: (coluna: string, valor: unknown) => {
      op.filtros.push([coluna, valor]);
      return encadeia;
    },
    order: () => encadeia,
    select: () => encadeia,
    maybeSingle: () => Promise.resolve({ data: { id: "f1" }, error: null }),
    then: (resolve: (v: unknown) => unknown) =>
      Promise.resolve({ data: [], error: null }).then(resolve),
  };
  return encadeia;
}

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getUser: () => Promise.resolve({ data: { user: { id: "u1" } } }) },
    from: () => ({
      select: () => {
        const op: Operacao = { tipo: "select", filtros: [] };
        operacoes.push(op);
        return builder(op);
      },
      update: (payload: Record<string, unknown>) => {
        const op: Operacao = { tipo: "update", payload, filtros: [] };
        operacoes.push(op);
        return builder(op);
      },
      insert: (payload: Record<string, unknown>) => {
        const op: Operacao = { tipo: "insert", payload, filtros: [] };
        operacoes.push(op);
        return builder(op);
      },
      delete: () => {
        const op: Operacao = { tipo: "delete", filtros: [] };
        operacoes.push(op);
        return builder(op);
      },
    }),
  },
}));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const escritas = () => operacoes.filter((o) => o.tipo === "update" || o.tipo === "insert");

describe("useSavedFilters - um unico filtro padrao", () => {
  beforeEach(() => {
    operacoes.length = 0;
  });

  it("salvar como padrao limpa o padrao anterior antes de inserir", async () => {
    const { result } = renderHook(() => useSavedFilters({ entityType: "employees" }), { wrapper });

    result.current.saveFilter({ name: "Meu filtro", filters: {}, is_default: true });
    await waitFor(() => expect(escritas().length).toBe(2));

    const [limpeza, insercao] = escritas();
    expect(limpeza.tipo).toBe("update");
    expect(limpeza.payload).toEqual({ is_default: false });
    expect(limpeza.filtros).toEqual(
      expect.arrayContaining([
        ["entity_type", "employees"],
        ["user_id", "u1"],
        ["is_default", true],
      ])
    );
    expect(insercao.tipo).toBe("insert");
    expect(insercao.payload?.is_default).toBe(true);
  });

  it("salvar sem marcar como padrao nao mexe nos outros filtros", async () => {
    const { result } = renderHook(() => useSavedFilters({ entityType: "employees" }), { wrapper });

    result.current.saveFilter({ name: "Sem padrao", filters: {} });
    await waitFor(() => expect(escritas().length).toBe(1));

    expect(escritas()[0].tipo).toBe("insert");
    expect(escritas()[0].payload?.is_default).toBe(false);
  });

  it("definir padrao limpa so os filtros do proprio usuario e da mesma entidade", async () => {
    const { result } = renderHook(() => useSavedFilters({ entityType: "reports" }), { wrapper });

    result.current.setDefault("f9");
    await waitFor(() => expect(escritas().length).toBe(2));

    const [limpeza, marcacao] = escritas();
    expect(limpeza.payload).toEqual({ is_default: false });
    expect(limpeza.filtros).toEqual(
      expect.arrayContaining([
        ["entity_type", "reports"],
        ["is_default", true],
        ["user_id", "u1"],
      ])
    );
    expect(marcacao.payload).toEqual({ is_default: true });
    expect(marcacao.filtros).toEqual([["id", "f9"]]);
  });
});
