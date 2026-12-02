/**
 * `alert_notification_settings` passou a ter uma linha por empresa
 * (migration 20261202090000), com a linha `company_id IS NULL` valendo como
 * padrao de quem nao tem a sua.
 *
 * Isto exige tres coisas de todo consumidor, e cada uma era um defeito real:
 *
 *  1. filtrar por `setting_type` — `useSettings.ts:19` e
 *     `NotificationSettingsPage.tsx:20-24` liam `.select('*').limit(1)` sem
 *     filtro nenhum e podiam devolver a linha do `slack_fallback`;
 *  2. desempatar por `company_id` descendente com NULL no fim — a RLS deixa
 *     visiveis DUAS linhas (a da empresa e a global), e `maybeSingle()` com
 *     duas linhas estoura PGRST116;
 *  3. no upsert, `onConflict` tem de ser o par `(company_id, setting_type)` —
 *     `SlackFallbackSettingsCard.tsx:112` mandava `setting_type`, que depois da
 *     migration falha com 42P10.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { useSettings, useUpdateSettings } from "@/hooks/useSettings";
import { supabase } from "@/integrations/supabase/client";

interface Chamada {
  metodo: string;
  args: unknown[];
}

let chamadas: Chamada[] = [];
let resposta: { data: unknown; error: unknown } = { data: null, error: null };

function builder() {
  const b: Record<string, unknown> = {};
  for (const m of ["select", "eq", "order", "limit", "upsert", "insert", "update", "maybeSingle"]) {
    b[m] = vi.fn((...args: unknown[]) => {
      chamadas.push({ metodo: m, args });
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

const arg = (metodo: string, n = 0) => chamadas.find((c) => c.metodo === metodo)?.args[n];

beforeEach(() => {
  chamadas = [];
  resposta = { data: null, error: null };
  vi.spyOn(supabase, "from").mockImplementation((() => builder()) as never);
});

describe("leitura da configuracao de alerta", () => {
  it("filtra o tipo e faz a linha da empresa vencer a global", async () => {
    resposta = {
      data: { id: "da-empresa", enabled: true, company_id: "c-1", setting_type: "email" },
      error: null,
    };

    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(arg("eq", 0)).toBe("setting_type");
    expect(arg("eq", 1)).toBe("email");
    expect(arg("order", 0)).toBe("company_id");
    expect(arg("order", 1)).toEqual({ ascending: false, nullsFirst: false });
    expect(arg("limit", 0)).toBe(1);
    expect((result.current.data as { id?: string }).id).toBe("da-empresa");
  });

  it("sem linha nenhuma devolve o padrao, sem quebrar a tela", async () => {
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect((result.current.data as { enabled?: boolean }).enabled).toBe(true);
  });

  it("falha de consulta propaga como erro, nao como ausencia de configuracao", async () => {
    resposta = { data: null, error: { message: "permission denied" } };
    const { result } = renderHook(() => useSettings(), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

describe("escrita da configuracao de alerta", () => {
  it("upsert resolve conflito pelo par (company_id, setting_type)", async () => {
    resposta = { data: { id: "x" }, error: null };
    const { result } = renderHook(() => useUpdateSettings(), { wrapper });

    result.current.mutate({ enabled: false });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(arg("upsert", 1)).toEqual({ onConflict: "company_id,setting_type" });
  });

  it("o payload leva setting_type explicito, senao o DEFAULT da coluna decide por conta", async () => {
    resposta = { data: { id: "x" }, error: null };
    const { result } = renderHook(() => useUpdateSettings(), { wrapper });

    result.current.mutate({ enabled: false });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(arg("upsert", 0)).toMatchObject({ setting_type: "email", enabled: false });
  });
});

// Contrato de codigo-fonte: alcanca os consumidores que um teste de hook nao
// alcanca sem montar a tela inteira, e pega regressao em consumidor NOVO.
describe("contrato de codigo-fonte dos consumidores", () => {
  const raiz = path.resolve(__dirname, "..");
  const arquivos = [
    "hooks/useSettings.ts",
    "hooks/useAlertSettings.ts",
    "hooks/useIntegrations.ts",
    "pages/NotificationSettingsPage.tsx",
    "components/admin/SlackFallbackSettingsCard.tsx",
  ];
  // Os comentarios citam o codigo ANTIGO de proposito (para quem for ler
  // entender o que mudou), e uma varredura ingenua casaria com a citacao.
  const fonte = (f: string) =>
    readFileSync(path.join(raiz, f), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^[ \t]*\/\/.*$/gm, "");

  it("nenhum upsert conflita so por setting_type (seria 42P10 em producao)", () => {
    for (const f of arquivos) {
      expect(fonte(f), f).not.toMatch(/onConflict:\s*["']setting_type["']/);
    }
  });

  it("toda leitura desempata por company_id com NULL no fim", () => {
    for (const f of arquivos) {
      const src = fonte(f);
      if (!src.includes("alert_notification_settings")) continue;
      expect(src, f).toMatch(/order\(\s*["']company_id["']/);
      expect(src, f).toMatch(/nullsFirst:\s*false/);
    }
  });

  it("nenhuma leitura usa maybeSingle sem limit(1) antes", () => {
    for (const f of arquivos) {
      const src = fonte(f);
      if (!src.includes("alert_notification_settings")) continue;
      const trechos = src.split("alert_notification_settings").slice(1);
      for (const t of trechos) {
        const janela = t.slice(0, 900);
        // Vale para LEITURA: `upsert`/`insert`/`update` tambem terminam em
        // `maybeSingle()` e nao precisam de `limit`.
        const escrita = /\.(upsert|insert|update)\(/.test(janela.split("maybeSingle()")[0] ?? "");
        if (!escrita && janela.includes("maybeSingle()")) {
          expect(janela.indexOf("limit(1)"), `${f}: maybeSingle sem limit(1)`).toBeGreaterThan(-1);
          expect(janela.indexOf("limit(1)")).toBeLessThan(janela.indexOf("maybeSingle()"));
        }
      }
    }
  });
});
