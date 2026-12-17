import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";

const { mutateAsync, teams } = vi.hoisted(() => ({
  mutateAsync: vi.fn().mockResolvedValue({ id: "t1", name: "Vendas" }),
  teams: [
    { id: "t1", name: "Comercial", member_count: 3 },
    { id: "t2", name: "Suporte", member_count: 1 },
  ],
}));

vi.mock("@/hooks/useTeams", () => ({
  useTeams: () => ({
    data: teams,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  }),
  useCreateTeam: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateTeam: () => ({ mutateAsync, isPending: false }),
  useDeleteTeam: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock("@/hooks/useChartColors", () => ({
  useChartColors: () => ({ primary: "#000", series: ["#000"] }),
}));

vi.mock("@/components/charts", () => ({
  BaseBarChart: () => <div data-testid="bar-chart" />,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
  }),
}));

import { MemoryRouter } from "react-router-dom";
import TeamsPage from "@/pages/TeamsPage";

const renderPage = () =>
  render(
    <MemoryRouter>
      <TeamsPage />
    </MemoryRouter>
  );

describe("TeamsPage - renomear equipe", () => {
  beforeEach(() => mutateAsync.mockClear());

  it("o menu da equipe oferece Renomear e o submit chama useUpdateTeam com o novo nome", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Ações da equipe Comercial" }));

    const renomear = await screen.findByRole("menuitem", { name: "Renomear" });
    renomear.focus();
    await user.keyboard("{Enter}");

    const input = await screen.findByRole("textbox", { name: "Renomear" });
    expect(input).toHaveValue("Comercial");

    await user.clear(input);
    await user.type(input, "Vendas");
    await user.click(screen.getByRole("button", { name: "common.save" }));

    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith({ id: "t1", name: "Vendas" }));
  });

  it("bloqueia o submit quando o nome ja existe em outra equipe", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole("button", { name: "Ações da equipe Comercial" }));
    const renomear = await screen.findByRole("menuitem", { name: "Renomear" });
    renomear.focus();
    await user.keyboard("{Enter}");

    const input = await screen.findByRole("textbox", { name: "Renomear" });
    await user.clear(input);
    await user.type(input, "Suporte");

    expect(await screen.findByText("Já existe uma equipe com esse nome.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "common.save" })).toBeDisabled();
    expect(mutateAsync).not.toHaveBeenCalled();
  });
});
