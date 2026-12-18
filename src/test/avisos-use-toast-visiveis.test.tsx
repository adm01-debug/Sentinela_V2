/**
 * O sistema tem DUAS filas de aviso independentes:
 *
 * - `sonner` (`@/components/ui/sonner`), usada por 15 arquivos;
 * - `useToast` (`@/hooks/use-toast`), usada por 80 — e renderizada apenas por
 *   `@/components/ui/toaster`.
 *
 * O `AppProviders` montava so a primeira. Resultado: confirmacao e erro de 80
 * arquivos (trocar senha, apagar dados do titular, exportar planilha, aceitar
 * politica, subir poligono de cerca...) eram emitidos e nunca chegavam na tela.
 *
 * Este teste monta o AppProviders de verdade e exige que um aviso emitido pela
 * fila do `useToast` apareca. Sem o `<Toaster />` da fila, ele falha.
 */
import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { AppProviders } from "@/providers/AppProviders";
import { toast } from "@/hooks/use-toast";

vi.mock("@/providers/AnalyticsProvider", () => ({
  AnalyticsProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
vi.mock("@/providers/AuthProvider", () => ({
  AuthProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
vi.mock("@/providers/AuthDependentProviders", () => ({
  AuthDependentProviders: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

describe("avisos da fila do useToast", () => {
  it("aviso emitido pelo useToast aparece na tela", async () => {
    render(<AppProviders>{null}</AppProviders>);

    await act(async () => {
      toast({ title: "Senha alterada", description: "A nova senha ja esta valendo." });
    });

    expect(await screen.findByText("Senha alterada")).toBeInTheDocument();
    expect(screen.getByText("A nova senha ja esta valendo.")).toBeInTheDocument();
  });
});
