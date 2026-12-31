import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * O painel /admin/feature-flags aceita qualquer nome (snake_case) mas o runtime
 * so conhecia 6 chaves fixas: `if (row.name in next)` descartava em silencio uma
 * flag criada pela tela. Estes testes travam o comportamento novo.
 */

const select = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: (...args: unknown[]) => select(...args) }) },
}));

const carregar = async (linhas: { name: string; enabled: boolean }[], error: unknown = null) => {
  select.mockReturnValue(Promise.resolve({ data: linhas, error }));
  const mod = await import("./index");
  mod.resetFeatureFlags();
  await mod.initFeatureFlags();
  return mod;
};

describe("runtime de feature flags", () => {
  beforeEach(() => {
    select.mockReset();
    vi.resetModules();
  });

  it("aceita flag criada no painel com nome fora das 6 chaves conhecidas", async () => {
    const mod = await carregar([{ name: "pagamento_pix", enabled: true }]);
    expect(mod.isFeatureEnabled("pagamento_pix")).toBe(true);
  });

  it("normaliza o nome igual ao painel: 'Auto Suspend' no banco casa com 'auto_suspend' na tela", async () => {
    const mod = await carregar([{ name: "Auto Suspend", enabled: true }]);
    expect(mod.isFeatureEnabled("auto_suspend")).toBe(true);
    expect(mod.isFeatureEnabled("Auto Suspend")).toBe(true);
  });

  it("flag desconhecida fica desligada (nao vaza true por engano)", async () => {
    const mod = await carregar([{ name: "pagamento_pix", enabled: true }]);
    expect(mod.isFeatureEnabled("nao_existe")).toBe(false);
  });

  it("erro de leitura mantem os defaults em vez de zerar tudo", async () => {
    const mod = await carregar([], { message: "sem RLS" });
    expect(mod.isFeatureEnabled("dark_mode")).toBe(true);
    // Flag fora do catalogo nao existe por padrao: sem dado, fica desligada.
    expect(mod.isFeatureEnabled("new_dashboard")).toBe(false);
  });

  it("reset volta ao estado inicial", async () => {
    const mod = await carregar([]);
    mod.setFeatureFlag("mobileApp", true);
    expect(mod.isFeatureEnabled("mobileApp")).toBe(true);
    mod.resetFeatureFlags();
    expect(mod.isFeatureEnabled("mobileApp")).toBe(false);
  });

  it("notifica os assinantes quando uma flag muda", async () => {
    const mod = await carregar([]);
    const ouvinte = vi.fn();
    const sair = mod.subscribeFeatureFlags(ouvinte);
    mod.setFeatureFlag("darkMode", false);
    expect(ouvinte).toHaveBeenCalled();
    sair();
    ouvinte.mockClear();
    mod.setFeatureFlag("darkMode", true);
    expect(ouvinte).not.toHaveBeenCalled();
  });
});
