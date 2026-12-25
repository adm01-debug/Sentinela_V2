import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Input } from "@/components/ui/input";

describe("Input", () => {
  it("guarda tudo o que se digita mesmo sem controlled value", async () => {
    render(<Input placeholder="Nome" />);
    const campo = screen.getByPlaceholderText("Nome");
    await userEvent.type(campo, "Ana");
    expect(campo).toHaveValue("Ana");
  });

  it("mantém a digitação com register(), que devolve nome, ref, onChange e onBlur", async () => {
    const registrado: { nome?: string; ref: HTMLInputElement | null } = { ref: null };
    render(
      <Input
        placeholder="Nome"
        name="nome"
        ref={(node) => {
          registrado.ref = node;
        }}
        onChange={(e) => {
          registrado.nome = e.target.value;
        }}
        onBlur={() => {}}
      />
    );
    await userEvent.type(screen.getByPlaceholderText("Nome"), "Ana");
    expect(registrado.nome).toBe("Ana");
    expect(registrado.ref).toBeInstanceOf(HTMLInputElement);
  });

  it("usa o value da tela quando informado", async () => {
    render(<Input value="fixo" onChange={() => {}} placeholder="Travado" />);
    const campo = screen.getByPlaceholderText("Travado");
    await userEvent.type(campo, "x");
    expect(campo).toHaveValue("fixo");
  });

  it("repassa o onChange do chamador junto com o controle interno", async () => {
    const onChange = vi.fn();
    render(<Input placeholder="Busca" clearable onChange={onChange} />);
    const campo = screen.getByPlaceholderText("Busca");
    await userEvent.type(campo, "ab");
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(campo).toHaveValue("ab");
    await userEvent.click(screen.getByRole("button"));
    expect(campo).toHaveValue("");
  });
});
