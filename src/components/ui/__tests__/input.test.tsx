import * as React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Input } from "@/components/ui/input";

// Reproduz o campo de "Esqueci a senha" / Slack: a tela repassa o estado que
// recebe no onChange, mas nao usa <input> nativo — passa pelo Input padrao.
function CampoComOnChangeQueGuarda() {
  const [texto, setTexto] = React.useState("");
  return (
    <Input
      id="email"
      value={texto || undefined}
      onChange={(e) => setTexto(e.target.value)}
    />
  );
}

describe("Input", () => {
  it("nao apaga o que se digita quando a tela so informa o valor no primeiro render", async () => {
    const user = userEvent.setup();
    render(<CampoComOnChangeQueGuarda />);
    const campo = screen.getByRole("textbox") as HTMLInputElement;

    await user.type(campo, "Ana");

    expect(campo.value).toBe("Ana");
  });

  it("mostra o valor salvo que a tela informa", () => {
    render(<Input id="bloco" value="15" onChange={() => {}} />);
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("15");
  });

  it("esvazia o campo pelo botao de limpar mesmo sem value", async () => {
    const user = userEvent.setup();
    const aoLimpar = vi.fn();
    render(<Input id="busca" defaultValue="termo" clearable onClear={aoLimpar} />);
    const campo = screen.getByRole("textbox") as HTMLInputElement;
    expect(campo.value).toBe("termo");

    await user.click(screen.getByRole("button", { name: "Limpar campo" }));

    expect(campo.value).toBe("");
    expect(aoLimpar).toHaveBeenCalled();
  });

  it("nao perde o texto quando a tela re-renderiza sem informar o valor", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Input id="nome" />);
    const campo = screen.getByRole("textbox") as HTMLInputElement;

    await user.type(campo, "Ana");
    rerender(<Input id="nome" />);

    expect(campo.value).toBe("Ana");
  });
});
