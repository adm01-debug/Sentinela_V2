import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useWorker } from "../useWorker";
import { useWorkerFn } from "../useWorkerFn";

// Worker falso controlavel: permite disparar onerror sem navegador real.
class FakeWorker {
  static last: FakeWorker | null = null;
  onmessage: ((e: { data: unknown }) => void) | null = null;
  onerror: ((e: { message?: string }) => void) | null = null;
  onmessageerror: (() => void) | null = null;
  posted: unknown[] = [];
  terminated = false;
  constructor() {
    FakeWorker.last = this;
  }
  postMessage(d: unknown) {
    this.posted.push(d);
  }
  terminate() {
    this.terminated = true;
  }
}

describe("useWorker / useWorkerFn", () => {
  beforeEach(() => {
    FakeWorker.last = null;
    vi.stubGlobal("Worker", FakeWorker);
    vi.stubGlobal(
      "URL",
      Object.assign(URL, {
        createObjectURL: vi.fn(() => "blob:fake"),
        revokeObjectURL: vi.fn(),
      })
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("useWorker libera o loading quando o Worker falha", async () => {
    const { result } = renderHook(() => useWorker((n: number) => n * 2));
    act(() => {
      result.current.run(2);
    });
    expect(result.current.loading).toBe(true);
    act(() => {
      FakeWorker.last?.onerror?.({ message: "CSP bloqueou" });
    });
    await waitFor(() => expect(result.current.loading).toBe(false));
  });

  it("useWorker entrega o resultado e sai do loading no sucesso", async () => {
    const { result } = renderHook(() => useWorker((n: number) => n * 2));
    act(() => {
      result.current.run(21);
    });
    act(() => {
      FakeWorker.last?.onmessage?.({ data: 42 });
    });
    await waitFor(() => expect(result.current.result).toBe(42));
    expect(result.current.loading).toBe(false);
  });

  it("useWorkerFn rejeita em vez de pendurar a Promise quando o Worker falha", async () => {
    const { result } = renderHook(() => useWorkerFn((n: number) => n + 1));
    const p = result.current.execute(1);
    act(() => {
      FakeWorker.last?.onerror?.({ message: "falhou" });
    });
    await expect(p).rejects.toThrow(/falhou/);
  });

  it("useWorkerFn resolve com o resultado do Worker", async () => {
    const { result } = renderHook(() => useWorkerFn((n: number) => n + 1));
    const p = result.current.execute(41);
    act(() => {
      FakeWorker.last?.onmessage?.({ data: 42 });
    });
    await expect(p).resolves.toBe(42);
  });

  it("useWorkerFn rejeita quando o navegador recusa criar o Worker", async () => {
    vi.stubGlobal(
      "Worker",
      class {
        constructor() {
          throw new Error("blocked");
        }
      }
    );
    const { result } = renderHook(() => useWorkerFn((n: number) => n));
    await expect(result.current.execute(1)).rejects.toThrow(/blocked/);
  });
});
