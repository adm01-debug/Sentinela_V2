import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { usePagination } from "@/hooks/usePagination";

const dados = Array.from({ length: 25 }, (_, i) => i + 1);

describe("usePagination", () => {
  it("fatia a primeira pagina e calcula totais", () => {
    const { result } = renderHook(() => usePagination(dados, { initialPageSize: 10 }));
    expect(result.current.paginatedData).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(result.current.totalPages).toBe(3);
    expect(result.current.totalItems).toBe(25);
    expect(result.current.startIndex).toBe(1);
    expect(result.current.endIndex).toBe(10);
    expect(result.current.hasNextPage).toBe(true);
    expect(result.current.hasPrevPage).toBe(false);
  });

  it("nextPage e prevPage respeitam os limites", () => {
    const { result } = renderHook(() => usePagination(dados, { initialPageSize: 10 }));

    act(() => result.current.prevPage());
    expect(result.current.page).toBe(1);

    act(() => result.current.nextPage());
    act(() => result.current.nextPage());
    expect(result.current.page).toBe(3);

    act(() => result.current.nextPage());
    expect(result.current.page).toBe(3);
    expect(result.current.hasNextPage).toBe(false);
  });

  it("ultima pagina pode ter menos itens", () => {
    const { result } = renderHook(() =>
      usePagination(dados, { initialPage: 3, initialPageSize: 10 })
    );
    expect(result.current.paginatedData).toEqual([21, 22, 23, 24, 25]);
    expect(result.current.endIndex).toBe(25);
  });

  it("goToPage limita ao intervalo valido", () => {
    const { result } = renderHook(() => usePagination(dados, { initialPageSize: 10 }));

    act(() => result.current.goToPage(99));
    expect(result.current.page).toBe(3);

    act(() => result.current.goToPage(-5));
    expect(result.current.page).toBe(1);
  });

  it("mudar o tamanho da pagina volta para a primeira", () => {
    const { result } = renderHook(() => usePagination(dados, { initialPageSize: 10 }));
    act(() => result.current.goToPage(2));
    act(() => result.current.setPageSize(5));

    expect(result.current.page).toBe(1);
    expect(result.current.pageSize).toBe(5);
    expect(result.current.totalPages).toBe(5);
    expect(result.current.paginatedData).toEqual([1, 2, 3, 4, 5]);
  });

  it("lista vazia nao tem paginas", () => {
    const { result } = renderHook(() => usePagination([] as number[]));
    expect(result.current.totalPages).toBe(0);
    expect(result.current.paginatedData).toEqual([]);
    expect(result.current.hasNextPage).toBe(false);
  });
});
