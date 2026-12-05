import { describe, it, expect, vi, afterEach } from "vitest";
import { toast } from "@/components/ui/sonner";

describe("toast acessivel", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.useRealTimers();
  });

  it("anuncia erro de forma assertiva para leitores de tela", () => {
    vi.useFakeTimers();
    toast.error("Falha ao salvar");
    const live = document.querySelector('[aria-live="assertive"]');
    expect(live).not.toBeNull();
    vi.advanceTimersByTime(150);
    expect(live?.textContent).toBe("Falha ao salvar");
  });

  it("anuncia sucesso de forma educada", () => {
    vi.useFakeTimers();
    toast.success("Violacao resolvida");
    const live = document.querySelector('[aria-live="polite"]');
    expect(live).not.toBeNull();
    vi.advanceTimersByTime(150);
    expect(live?.textContent).toBe("Violacao resolvida");
  });
});
