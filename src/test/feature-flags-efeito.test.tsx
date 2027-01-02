import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { supabase } from "@/integrations/supabase/client";
import {
  getFeatureFlags,
  initFeatureFlags,
  isFeatureEnabled,
  resetFeatureFlags,
} from "@/lib/feature-flags/index";
import { CATALOGO_DE_FLAGS, efeitoDaFlag, flagsPadrao } from "@/lib/feature-flags/catalogo";

vi.mock("@/providers/AuthProvider", () => ({
  useOptionalAuth: () => null,
}));

type Linha = { name: string; enabled: boolean; company_id: string | null };

let flagsDoBanco: Linha[] = [];
let vinculo: { company_id: string } | null = null;

function from(tabela: string) {
  if (tabela === "user_companies") {
    return {
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: vinculo, error: null }) }),
      }),
    };
  }
  return {
    select: () => ({
      or: async () => ({ data: flagsDoBanco, error: null }),
      // Leitura global (sem empresa): simula o banco devolvendo so as linhas com company_id NULL.
      then: (resolve: (r: unknown) => void) =>
        resolve({
          data: flagsDoBanco.filter((f) => f.company_id === null),
          error: null,
        }),
    }),
  };
}

function proximoTique(vezes = 6) {
  return Promise.all(Array.from({ length: vezes }, () => new Promise((r) => setTimeout(r, 0))));
}

describe("catalogo de flags", () => {
  it("declara efeito para as flags que mudam tela e nao para nome inventado", () => {
    expect(CATALOGO_DE_FLAGS.map((f) => f.nome)).toContain("auto_suspend");
    expect(efeitoDaFlag("autoSuspend")).toMatch(/SOAR/);
    expect(efeitoDaFlag("flag_que_ninguem_le")).toBeNull();
  });

  it("padrao exposto e o mesmo lido por isFeatureEnabled antes do banco", () => {
    expect(flagsPadrao.mobile_app).toBe(false);
    expect(flagsPadrao.dark_mode).toBe(true);
    expect(getFeatureFlags()).toEqual(expect.objectContaining(flagsPadrao));
  });
});

describe("flags por empresa", () => {
  beforeEach(() => {
    resetFeatureFlags();
    flagsDoBanco = [];
    vinculo = null;
    vi.mocked(supabase.from).mockImplementation(from as never);
  });

  it("linha da empresa vence a global quando a global liga e a empresa desliga", async () => {
    flagsDoBanco = [
      { name: "mobile_app", enabled: true, company_id: null },
      { name: "mobile_app", enabled: false, company_id: "empresa-1" },
    ];
    await initFeatureFlags("empresa-1");
    expect(isFeatureEnabled("mobileApp")).toBe(false);
  });

  it("global vale quando a empresa nao tem linha propria", async () => {
    flagsDoBanco = [
      { name: "mobile_app", enabled: true, company_id: null },
      { name: "mobile_app", enabled: false, company_id: "empresa-2" },
    ];
    await initFeatureFlags("empresa-1");
    expect(isFeatureEnabled("mobileApp")).toBe(true);
  });

  it("montar com o usuario logado le a empresa e aplica a flag dela", async () => {
    vi.resetModules();
    vi.doMock("@/providers/AuthProvider", () => ({
      useOptionalAuth: () => ({ user: { id: "user-1" }, isLoading: false }),
    }));
    const { FeatureFlagsProvider: Provider } = await import("@/lib/feature-flags/provider");
    const { isFeatureEnabled: le } = await import("@/lib/feature-flags/index");
    vinculo = { company_id: "empresa-1" };
    flagsDoBanco = [{ name: "auto_suspend", enabled: true, company_id: "empresa-1" }];
    render(<Provider>{null}</Provider>);
    expect(isFeatureEnabled("auto_suspend")).toBe(false);
    await waitFor(() => expect(le("auto_suspend")).toBe(true), { timeout: 3000 });
    vi.doUnmock("@/providers/AuthProvider");
  });

  it("sem usuario a sessao anterior nao vaza: flags voltam ao padrao", async () => {
    vi.resetModules();
    vi.doMock("@/providers/AuthProvider", () => ({
      useOptionalAuth: () => ({ user: null, isLoading: false }),
    }));
    const { FeatureFlagsProvider: Provider } = await import("@/lib/feature-flags/provider");
    const { initFeatureFlags: init, getFeatureFlags: ler } =
      await import("@/lib/feature-flags/index");
    flagsDoBanco = [{ name: "mobile_app", enabled: true, company_id: "empresa-1" }];
    await init("empresa-1");
    expect(ler().mobile_app).toBe(true);
    flagsDoBanco = [{ name: "mobile_app", enabled: true, company_id: "empresa-1" }];
    render(<Provider>{null}</Provider>);
    await proximoTique();
    expect(ler().mobile_app).toBe(false);
    vi.doUnmock("@/providers/AuthProvider");
  });

  it("sem usuario le as flags globais (tela de login descobre o Supabase no boot)", async () => {
    vi.resetModules();
    vi.doMock("@/providers/AuthProvider", () => ({
      useOptionalAuth: () => ({ user: null, isLoading: false }),
    }));
    const { FeatureFlagsProvider: Provider } = await import("@/lib/feature-flags/provider");
    const { isFeatureEnabled: le } = await import("@/lib/feature-flags/index");
    flagsDoBanco = [
      { name: "mobile_app", enabled: true, company_id: null },
      { name: "mobile_app", enabled: false, company_id: "empresa-1" },
    ];
    render(<Provider>{null}</Provider>);
    await waitFor(() => expect(le("mobileApp")).toBe(true), { timeout: 3000 });
    vi.doUnmock("@/providers/AuthProvider");
  });
});
