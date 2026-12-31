import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

import ApiDocsPage from "@/pages/ApiDocsPage";

describe("ApiDocsPage", () => {
  it("avisa que a API publica v1 nao esta publicada", () => {
    render(<ApiDocsPage />);
    expect(
      screen.getByText(/especifica\u00e7\u00e3o planejada, ainda n\u00e3o publicada/i)
    ).toBeInTheDocument();
  });

  it("mostra o caminho de integracao disponivel hoje", () => {
    render(<ApiDocsPage />);
    expect(
      screen.getAllByText(/Integra\u00e7\u00e3o dispon\u00edvel hoje/).length
    ).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("Supabase REST (PostgREST)")).toBeInTheDocument();
    expect(screen.getByText(/Webhooks de sa\u00edda/)).toBeInTheDocument();
  });

  it("marca os endpoints como previstos, nao como disponiveis", () => {
    render(<ApiDocsPage />);
    expect(screen.getByText("Endpoints previstos (v1)")).toBeInTheDocument();
    expect(screen.queryByText("Endpoints Dispon\u00edveis")).not.toBeInTheDocument();
  });
});
