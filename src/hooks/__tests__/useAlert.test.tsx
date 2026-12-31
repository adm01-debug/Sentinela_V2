import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useAlert } from "../useAlert";

describe("useAlert", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("mostra o alerta e o remove sozinho ao fim da duracao", () => {
    const { result } = renderHook(() => useAlert());

    act(() => {
      result.current.success("Salvo", 1000);
    });
    expect(result.current.alerts).toHaveLength(1);
    expect(result.current.alerts[0].message).toBe("Salvo");

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.alerts).toHaveLength(0);
  });

  it("duracao zero mantem o alerta na tela ate ser dispensado", () => {
    const { result } = renderHook(() => useAlert());

    act(() => {
      result.current.error("Falhou", 0);
    });
    act(() => {
      vi.advanceTimersByTime(60000);
    });
    expect(result.current.alerts).toHaveLength(1);

    act(() => {
      result.current.dismiss(result.current.alerts[0].id);
    });
    expect(result.current.alerts).toHaveLength(0);
  });

  it("descartar antes do prazo cancela o timer pendente", () => {
    const { result } = renderHook(() => useAlert());

    let id = "";
    act(() => {
      id = result.current.info("Em andamento", 5000);
    });
    act(() => {
      result.current.dismiss(id);
    });
    expect(result.current.alerts).toHaveLength(0);

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.alerts).toHaveLength(0);
  });

  it("ao desmontar, os timers pendentes sao cancelados", () => {
    const { result, unmount } = renderHook(() => useAlert());

    act(() => {
      result.current.warning("Some ao desmontar", 3000);
      result.current.info("Outro", 4000);
    });
    expect(vi.getTimerCount()).toBe(2);

    unmount();

    // Sem o cleanup os dois timers seguiam vivos e chamavam setState depois
    // do componente sair da arvore.
    expect(vi.getTimerCount()).toBe(0);
  });

  it("acumula varios alertas e dispensa cada um pelo seu id", () => {
    const { result } = renderHook(() => useAlert());

    act(() => {
      result.current.success("um", 0);
      result.current.error("dois", 0);
    });
    expect(result.current.alerts.map((a) => a.message)).toEqual(["um", "dois"]);

    act(() => {
      result.current.dismiss(result.current.alerts[0].id);
    });
    expect(result.current.alerts.map((a) => a.message)).toEqual(["dois"]);
  });
});
