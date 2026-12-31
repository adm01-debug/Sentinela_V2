import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useDeviceDetection } from "@/hooks/useDeviceDetection";
import { supabase } from "@/integrations/supabase/client";

// E051: o aviso de aparelho novo deixou de consultar api.ipify.org e o mesmo
// navegador nao cria linha repetida em user_known_devices.

vi.mock("@/lib/logger", () => ({ logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() } }));

type Call = [string, unknown[]];

function makeClient(existing: unknown[]) {
  const calls: Call[] = [];
  const builder: Record<string, unknown> = {};
  const chain = ["select", "insert", "update", "delete", "eq", "neq", "order", "limit", "single"];
  for (const method of chain) {
    builder[method] = vi.fn((...args: unknown[]) => {
      calls.push([method, args]);
      return builder;
    });
  }
  builder.then = (ok: (v: unknown) => unknown) => Promise.resolve(ok({ data: existing, error: null }));
  const from = vi.fn((table: string) => {
    calls.push(["from", [table]]);
    return builder;
  });
  return { from, calls };
}

const fromSpy = vi.spyOn(supabase, "from" as never);

describe("E051 - registro de aparelho novo", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("aparelho novo grava 1 linha e nao chama api.ipify.org", async () => {
    const client = makeClient([]);
    fromSpy.mockImplementation(client.from as never);
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const { result } = renderHook(() => useDeviceDetection());
    const r = await result.current.checkAndRegisterDevice("user-1", "a@b.com");

    expect(r.isNewDevice).toBe(true);
    const inserts = client.calls.filter((c) => c[0] === "insert");
    expect(inserts).toHaveLength(1);
    expect(client.calls.some((c) => c[0] === "from" && c[1][0] === "user_known_devices")).toBe(true);
    // Nenhuma saida para api.ipify.org (ou qualquer terceiro) a partir do navegador.
    expect(fetchSpy).not.toHaveBeenCalledWith(expect.stringContaining("ipify"));
    fetchSpy.mockRestore();
  });

  it("o mesmo aparelho nao repete a linha, so atualiza last_seen_at", async () => {
    const client = makeClient([{ id: "dev-1" }]);
    fromSpy.mockImplementation(client.from as never);

    const { result } = renderHook(() => useDeviceDetection());
    const r = await result.current.checkAndRegisterDevice("user-1", "a@b.com");

    expect(r.isNewDevice).toBe(false);
    expect(client.calls.filter((c) => c[0] === "insert")).toHaveLength(0);
    const updates = client.calls.filter((c) => c[0] === "update");
    expect(updates).toHaveLength(1);
    expect(updates[0][1][0]).toHaveProperty("last_seen_at");
  });

  it("falha na deteccao nao lanca erro para o login", async () => {
    fromSpy.mockImplementation(() => {
      throw new Error("rede fora");
    });
    const { result } = renderHook(() => useDeviceDetection());
    await expect(result.current.checkAndRegisterDevice("user-1", "a@b.com")).resolves.toMatchObject({
      isNewDevice: false,
    });
    await waitFor(() => expect(fromSpy).toHaveBeenCalled());
  });
});
