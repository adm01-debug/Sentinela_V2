import { render, screen, fireEvent, act } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { KeyboardShortcutsProvider } from "@/components/KeyboardShortcutsProvider";
import { KeyboardShortcutsDialog } from "@/components/KeyboardShortcutsDialog";
import type { KeyboardShortcut } from "@/hooks/useGlobalShortcuts";

const atalhos: KeyboardShortcut[] = [
  {
    key: "d",
    alt: true,
    description: "Ir para Dashboard",
    category: "Navegação",
    action: () => {},
  },
  {
    key: "e",
    alt: true,
    description: "Ir para Funcionários",
    category: "Navegação",
    action: () => {},
  },
  { key: "?", shift: true, description: "Mostrar atalhos", category: "Geral", action: () => {} },
];

describe("KeyboardShortcutsDialog", () => {
  it("mostra os atalhos que existem, formatados", () => {
    render(
      <MemoryRouter>
        <KeyboardShortcutsDialog open onOpenChange={() => {}} shortcuts={atalhos} />
      </MemoryRouter>
    );

    expect(screen.getByText("Ir para Dashboard")).toBeTruthy();
    expect(screen.getByText("Alt + D")).toBeTruthy();
    expect(screen.getByText("Alt + E")).toBeTruthy();
  });

  it("nao documenta atalho que nao existe", () => {
    render(
      <MemoryRouter>
        <KeyboardShortcutsDialog open onOpenChange={() => {}} shortcuts={atalhos} />
      </MemoryRouter>
    );

    expect(screen.queryByText(/paleta de comandos/i)).toBeNull();
    expect(screen.queryByText(/recolher sidebar|expandir\/recolher/i)).toBeNull();
  });
});

describe("KeyboardShortcutsProvider", () => {
  it("abre um unico modal ao pressionar Shift + ?", () => {
    render(
      <MemoryRouter>
        <KeyboardShortcutsProvider>
          <div>conteudo</div>
        </KeyboardShortcutsProvider>
      </MemoryRouter>
    );

    expect(screen.queryAllByRole("dialog")).toHaveLength(0);

    act(() => {
      fireEvent.keyDown(document.body, { key: "?", shiftKey: true });
    });

    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getByText("Ir para Dashboard")).toBeTruthy();
  });
});
