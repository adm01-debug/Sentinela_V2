import { describe, it, expect, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { FormEvent } from "react";
import { useForm } from "@/hooks/useForm";

describe("useForm", () => {
  it("comeca com os valores iniciais", () => {
    const { result } = renderHook(() => useForm({ idade: 0 }, vi.fn()));
    expect(result.current.values).toEqual({ idade: 0 });
  });

  it("handleChange atualiza apenas o campo informado", () => {
    const { result } = renderHook(() => useForm({ idade: 0, outro: 7 }, vi.fn()));
    act(() => {
      result.current.handleChange("idade", 30);
    });
    expect(result.current.values).toEqual({ idade: 30, outro: 7 });
  });

  it("handleSubmit previne o padrao e envia os valores atuais", () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => useForm({ idade: 0 }, onSubmit));

    act(() => {
      result.current.handleChange("idade", 21);
    });

    const preventDefault = vi.fn();
    act(() => {
      result.current.handleSubmit({ preventDefault } as unknown as FormEvent);
    });

    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ idade: 21 });
  });
});
