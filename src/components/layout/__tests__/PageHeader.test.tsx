import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { PageHeader } from "../PageHeader";

const navigateMock = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...actual, useNavigate: () => navigateMock };
});

describe("PageHeader backFallback", () => {
  it("leva ao fallback informado quando nao ha historico", async () => {
    navigateMock.mockClear();
    vi.spyOn(window.history, "length", "get").mockReturnValue(1);
    render(
      <MemoryRouter initialEntries={["/admin/security"]}>
        <PageHeader title="Segurança" backFallback="/admin" />
      </MemoryRouter>
    );
    await userEvent.click(screen.getByRole("button", { name: /voltar/i }));
    expect(navigateMock).toHaveBeenCalledWith("/admin");
  });

  it("usa /dashboard quando nao recebe fallback", async () => {
    navigateMock.mockClear();
    vi.spyOn(window.history, "length", "get").mockReturnValue(1);
    render(
      <MemoryRouter initialEntries={["/admin/security"]}>
        <PageHeader title="Segurança" />
      </MemoryRouter>
    );
    await userEvent.click(screen.getByRole("button", { name: /voltar/i }));
    expect(navigateMock).toHaveBeenCalledWith("/dashboard");
  });
});
