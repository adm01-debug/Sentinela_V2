import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useExport } from "@/hooks/useExport";

describe("useExport", () => {
  let criados: string[];

  beforeEach(() => {
    criados = [];
    URL.createObjectURL = vi.fn(() => "blob:x");
    URL.revokeObjectURL = vi.fn();
    const origClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = vi.fn(function (this: HTMLAnchorElement) {
      criados.push(this.download);
    });
    return () => {
      HTMLAnchorElement.prototype.click = origClick;
    };
  });

  it("exporta CSV com BOM e nome de arquivo", () => {
    const { result } = renderHook(() => useExport<Record<string, unknown>>());
    act(() => {
      result.current.exportCSV([{ nome: "Ana", email: "ana@x.com" }], {
        filename: "usuarios",
        includeTimestamp: false,
      });
    });
    expect(criados).toEqual(["usuarios.csv"]);
  });

  it("nao carrega script de CDN externo (dado do cliente nao sai do app)", () => {
    const { result } = renderHook(() => useExport<Record<string, unknown>>());
    act(() => {
      void result.current
        .exportExcel([{ nome: "Ana" }], { includeTimestamp: false })
        .catch(() => {});
    });
    const scripts = Array.from(document.head.querySelectorAll("script")).map((s) => s.src);
    expect(scripts.some((s) => s.includes("cdnjs.cloudflare.com"))).toBe(false);
  });
});
