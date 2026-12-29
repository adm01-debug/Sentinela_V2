import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchInput } from "@/components/ui/SearchInput";

describe("SearchInput", () => {
  it("expõe o campo com nome acessível", () => {
    render(<SearchInput value="" onChange={() => {}} placeholder="Buscar departamento" />);
    expect(screen.getByRole("textbox", { name: "Buscar departamento" })).toBeInTheDocument();
  });

  it("limpa o texto pelo botão quando há conteúdo", async () => {
    const onChange = vi.fn();
    render(<SearchInput value="vendas" onChange={onChange} placeholder="Buscar" />);
    await userEvent.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(onChange).toHaveBeenCalledWith("");
  });

  it("não mostra botão de limpar com o campo vazio", () => {
    render(<SearchInput value="" onChange={() => {}} />);
    expect(screen.queryByRole("button", { name: "Limpar busca" })).toBeNull();
  });
});
