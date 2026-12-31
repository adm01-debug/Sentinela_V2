import { describe, it, expect, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";

const inserir = vi.fn(() => ({ select: () => ({ maybeSingle: () => Promise.resolve({ data: { id: "1" }, error: null }) }) }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({ insert: (payload: unknown) => { inserir(payload); return { select: () => ({ maybeSingle: () => Promise.resolve({ data: { id: "1" }, error: null }) }) }; } }),
  },
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { useCreateWhitelistIP } from "@/hooks/useIPWhitelist";

function wrapper({ children }: { children: ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return createElement(QueryClientProvider, { client: qc }, children);
}

describe("whitelist de IP", () => {
  it("grava bypass_auth sempre false, mesmo se a tela pedir outra coisa", async () => {
    const { result } = renderHook(() => useCreateWhitelistIP(), { wrapper });
    result.current.mutate({ ip_address: "203.0.113.10", bypass_auth: true } as never);
    await waitFor(() => expect(inserir).toHaveBeenCalled());
    expect(inserir.mock.calls[0][0]).toMatchObject({ ip_address: "203.0.113.10", bypass_auth: false });
  });
});
