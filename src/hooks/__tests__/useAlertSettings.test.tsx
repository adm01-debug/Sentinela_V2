import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { useAlertSettings } from "@/hooks/useAlertSettings";
import { supabase } from "@/integrations/supabase/client";

const settings = {
  id: "s1",
  setting_type: "email",
  enabled: true,
  notify_critical: true,
  notify_high: true,
  notify_medium: false,
  notify_low: false,
  recipient_emails: ["alerta@empresa.com"],
  created_at: "2026-12-31T00:00:00.000Z",
  updated_at: "2026-12-31T00:00:00.000Z",
};

function builder() {
  const b: Record<string, unknown> = {};
  for (const m of ["select", "eq", "order", "limit"]) {
    b[m] = vi.fn(() => b);
  }
  b.maybeSingle = vi.fn(() => Promise.resolve({ data: settings, error: null }));
  return b;
}

let invokeResultado: { data: unknown; error: unknown } = { data: { ok: true }, error: null };
const invoke = vi.fn(() => Promise.resolve(invokeResultado));

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

beforeEach(() => {
  invokeResultado = { data: { ok: true }, error: null };
  invoke.mockClear();
  vi.restoreAllMocks();
  vi.spyOn(supabase, "from").mockImplementation((() => builder()) as never);
  vi.spyOn(supabase, "functions", "get").mockReturnValue({ invoke } as never);
  vi.spyOn(supabase.auth, "getSession").mockResolvedValue({
    data: { session: { user: { email: "admin@empresa.com" } } },
    error: null,
  } as never);
});

describe("useAlertSettings.testNotification", () => {
  it("chama a edge de envio com um email de teste", async () => {
    const { result } = renderHook(() => useAlertSettings(), { wrapper });
    await waitFor(() => expect(result.current.settings).toBeTruthy());

    await result.current.testNotification();

    expect(invoke).toHaveBeenCalledWith(
      "send-email-notification",
      expect.objectContaining({
        body: expect.objectContaining({ teste: true, to: ["alerta@empresa.com"] }),
      }),
    );
  });

  it("propaga o erro do envio em vez de dizer que enviou", async () => {
    invokeResultado = { data: null, error: new Error("Falha no envio") };
    const { result } = renderHook(() => useAlertSettings(), { wrapper });
    await waitFor(() => expect(result.current.settings).toBeTruthy());

    await expect(result.current.testNotification()).rejects.toThrow("Falha no envio");
  });

  it("recusa enviar teste sem destinatario configurado", async () => {
    vi.restoreAllMocks();
    vi.spyOn(supabase, "from").mockImplementation(
      (() => {
        const b: Record<string, unknown> = {};
        for (const m of ["select", "eq", "order", "limit"]) {
          b[m] = vi.fn(() => b);
        }
        b.maybeSingle = vi.fn(() =>
          Promise.resolve({ data: { ...settings, recipient_emails: [] }, error: null }),
        );
        return b;
      }) as never,
    );
    vi.spyOn(supabase, "functions", "get").mockReturnValue({ invoke } as never);

    const { result } = renderHook(() => useAlertSettings(), { wrapper });
    await waitFor(() => expect(result.current.settings).toBeTruthy());

    await expect(result.current.testNotification()).rejects.toThrow(/destinatario/i);
    expect(invoke).not.toHaveBeenCalled();
  });
});
