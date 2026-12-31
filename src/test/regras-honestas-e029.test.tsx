import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/hooks/useInternetAccessPage", () => ({
  useInternetAccessPage: () => ({
    rules: [],
    stats: { total: 0, active: 0, allowed: 0 },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
    formData: {},
    setFormData: vi.fn(),
    handleOpenCreate: vi.fn(),
    handleEdit: vi.fn(),
    handleDelete: vi.fn(),
    handleSubmit: vi.fn(),
    handleToggleActive: vi.fn(),
    isDialogOpen: false,
    setIsDialogOpen: vi.fn(),
    editingRule: null,
    isSaving: false,
    handleCloseDialog: vi.fn(),
  }),
}));

import InternetAccessPage from "@/pages/InternetAccessPage";

const ler = (rel: string) => readFileSync(resolve(__dirname, "..", rel), "utf8");

describe("E029 - regras de aplicativo e internet nao prometem bloqueio", () => {
  it("a tela de internet diz que apenas registra e nao mostra cartoes de bloqueio", () => {
    render(
      <MemoryRouter>
        <InternetAccessPage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/sao apenas registro/i)).toBeTruthy();
    expect(screen.getByText(/Nenhum site e bloqueado/i)).toBeTruthy();
    expect(screen.queryByText("Total Bloqueados")).toBeNull();
  });

  it("o rotulo do status proibido nao usa a palavra bloqueado", () => {
    const dados = ler("data/settingsData.ts");
    expect(dados).toMatch(/blocked:\s*"[^"]*Proibido"/);
    expect(dados).not.toMatch(/blocked:\s*"[^"]*Bloqueado/);
  });

  it("a aba de aplicativos avisa que a regra nao e aplicada na estacao", () => {
    const pagina = ler("pages/Settings.tsx");
    expect(pagina).toContain("Regras de aplicativo ainda nao sao aplicadas na estacao");
    expect(pagina).toContain("so registra a decisao");
  });

  it("D04: a tela saiu do menu e da paleta e a rota antiga redireciona", () => {
    expect(ler("components/AppSidebar.tsx")).not.toContain('"/internet-access"');
    expect(ler("components/CommandPalette.tsx")).not.toContain('"/internet-access"');
    expect(ler("routes/AppRoutes.tsx")).toContain(
      '<Route path="/internet-access" element={<Navigate to="/violations" replace />} />',
    );
    expect(ler("routes/AppRoutes.tsx")).not.toContain('element={<InternetAccessPage />}');
  });
});
