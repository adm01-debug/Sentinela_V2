import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useLocalStorage } from "@/hooks/useLocalStorage";

describe("useLocalStorage", () => {
  beforeEach(() => localStorage.clear());

  it("usa o valor inicial quando a chave nao existe", () => {
    const { result } = renderHook(() => useLocalStorage("cfg", { tema: "claro" }));
    expect(result.current[0]).toEqual({ tema: "claro" });
  });

  it("le o valor ja gravado no localStorage", () => {
    localStorage.setItem("cfg", JSON.stringify({ tema: "escuro" }));
    const { result } = renderHook(() => useLocalStorage("cfg", { tema: "claro" }));
    expect(result.current[0]).toEqual({ tema: "escuro" });
  });

  it("grava no localStorage e atualiza o estado", () => {
    const { result } = renderHook(() => useLocalStorage("n", 1));
    act(() => {
      result.current[1](42);
    });
    expect(result.current[0]).toBe(42);
    expect(localStorage.getItem("n")).toBe("42");
  });

  it("cai no valor inicial quando o conteudo gravado e invalido", () => {
    localStorage.setItem("quebrado", "{nao-e-json");
    const { result } = renderHook(() => useLocalStorage("quebrado", "padrao"));
    expect(result.current[0]).toBe("padrao");
  });
});
