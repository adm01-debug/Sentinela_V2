import { useState } from "react";
import { describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useOpenerTracking } from "@/hooks/useReturnFocus";

function Raiz() {
  useOpenerTracking();
  return null;
}

function Gatilho({ abrir, rotulo }: { abrir: (open: boolean) => void; rotulo: string }) {
  return (
    <button type="button" onClick={() => abrir(true)}>
      {rotulo}
    </button>
  );
}

describe("foco devolvido ao botão que abriu a janela", () => {
  it("volta ao gatilho ao fechar o Dialog com Esc", async () => {
    const user = userEvent.setup();
    function Tela() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Raiz />
          <Gatilho abrir={setOpen} rotulo="Abrir diálogo" />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent aria-describedby={undefined}>
              <DialogTitle>Diálogo</DialogTitle>
              <input aria-label="campo" />
            </DialogContent>
          </Dialog>
        </>
      );
    }
    render(<Tela />);
    const gatilho = screen.getByRole("button", { name: "Abrir diálogo" });
    gatilho.focus();
    await user.click(gatilho);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(gatilho).toHaveFocus());
  });

  it("volta ao gatilho ao fechar o Sheet com Esc", async () => {
    const user = userEvent.setup();
    function Tela() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Raiz />
          <Gatilho abrir={setOpen} rotulo="Abrir painel" />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent aria-describedby={undefined}>
              <SheetTitle>Painel</SheetTitle>
              <input aria-label="campo" />
            </SheetContent>
          </Sheet>
        </>
      );
    }
    render(<Tela />);
    const gatilho = screen.getByRole("button", { name: "Abrir painel" });
    gatilho.focus();
    await user.click(gatilho);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(gatilho).toHaveFocus());
  });

  it("volta ao gatilho ao confirmar a exclusão no AlertDialog", async () => {
    const user = userEvent.setup();
    function Tela() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Raiz />
          <Gatilho abrir={setOpen} rotulo="Excluir item" />
          <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogContent aria-describedby={undefined}>
              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction>Excluir</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      );
    }
    render(<Tela />);
    const gatilho = screen.getByRole("button", { name: "Excluir item" });
    gatilho.focus();
    await user.click(gatilho);
    const confirmar = await screen.findByRole("button", { name: "Excluir" });
    await user.click(confirmar);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    await waitFor(() => expect(gatilho).toHaveFocus());
  });
});
