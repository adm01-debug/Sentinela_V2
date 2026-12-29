import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  EmployeeStatsPanel,
  type EmployeeStatsData,
} from "@/components/employees/EmployeeStatsPanel";
import { queryKeys } from "@/lib/queryClient";

const stats: EmployeeStatsData = {
  productivity: 73,
  activeDays: 5,
  violations: 2,
  totalKeystrokes: 12345,
  avgHoursPerDay: 7.4,
  presentDays: 4,
};

describe("EmployeeStatsPanel", () => {
  it("exibe as seis metricas reais em vez do texto 'em desenvolvimento'", () => {
    render(<EmployeeStatsPanel stats={stats} periodLabel="25/11/2026 a 02/12/2026" />);

    // O StatCard anima o numero (useCountUp), entao o texto comeca em 0; o
    // aria-label carrega o valor final e e o que o leitor de tela anuncia.
    expect(screen.getByLabelText("Produtividade: 73%")).toBeInTheDocument();
    expect(screen.getByLabelText("Dias com atividade: 5")).toBeInTheDocument();
    expect(screen.getByLabelText("Média de horas por dia: 7 h 24 min")).toBeInTheDocument();
    expect(screen.getByLabelText("Dias presentes: 4")).toBeInTheDocument();
    expect(screen.getByLabelText("Teclas registradas: 12345")).toBeInTheDocument();
    expect(screen.getByLabelText("Violações: 2")).toBeInTheDocument();
    expect(screen.getByText(/25\/11\/2026 a 02\/12\/2026/)).toBeInTheDocument();
    expect(screen.queryByText(/em desenvolvimento/i)).not.toBeInTheDocument();
  });

  it("distingue zero medido de ausencia de coleta", () => {
    render(
      <EmployeeStatsPanel
        stats={{
          productivity: 0,
          activeDays: 0,
          violations: 0,
          totalKeystrokes: 0,
          avgHoursPerDay: 0,
          presentDays: 0,
        }}
        periodLabel="25/11/2026 a 02/12/2026"
      />
    );

    expect(screen.getByText(/zero medido, não ausência de dado/i)).toBeInTheDocument();
  });

  it("nao mostra o aviso de ausencia de coleta quando ha atividade", () => {
    render(<EmployeeStatsPanel stats={stats} periodLabel="x" />);
    expect(screen.queryByText(/zero medido/i)).not.toBeInTheDocument();
  });

  it("mostra estado de erro", () => {
    render(<EmployeeStatsPanel periodLabel="x" isError />);
    expect(screen.getByRole("alert")).toHaveTextContent(/não foi possível carregar/i);
  });

  it("mostra estado vazio com o periodo quando a consulta nao devolve dados", () => {
    render(<EmployeeStatsPanel periodLabel="25/11/2026 a 02/12/2026" />);
    expect(
      screen.getByText(/Sem estatísticas no período \(25\/11\/2026 a 02\/12\/2026\)/)
    ).toBeInTheDocument();
  });
});

describe("queryKeys.employees.stats", () => {
  it("inclui a janela na chave, para periodo diferente nao servir cache velho", () => {
    const a = queryKeys.employees.stats("emp-1", {
      startDate: "2026-11-25",
      endDate: "2026-12-02",
    });
    const b = queryKeys.employees.stats("emp-1", {
      startDate: "2026-10-01",
      endDate: "2026-10-31",
    });

    expect(a).not.toEqual(b);
    expect(a).toContain("2026-11-25");
  });

  it("segue utilizavel sem janela, para invalidacao por funcionario", () => {
    expect(queryKeys.employees.stats("emp-1")).toEqual(["employees", "stats", "emp-1", null, null]);
  });
});
