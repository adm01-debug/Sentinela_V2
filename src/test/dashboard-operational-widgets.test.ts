import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ler = (rel: string) => readFileSync(resolve(__dirname, rel), "utf8");

const dashboard = ler("../pages/DashboardPage.tsx");
const wrappers = ler("../components/dashboard/DashboardOperationalWidgets.tsx");
const hooks = ler("../hooks/useDashboardWidgets.ts");
const layout = ler("../hooks/useDashboardLayout.ts");

/**
 * Trava de wiring dos widgets que ficaram meses no repo sem consumidor.
 * Sem este teste, apagar o import do dashboard "nao quebra nada" e o widget
 * volta a ser codigo morto — foi exatamente assim que os 6 chegaram aqui.
 */
describe("widgets operacionais do dashboard (wiring)", () => {
  const ids = ["quick-tasks", "notifications", "deadlines", "system-status"];

  it("o dashboard renderiza os quatro widgets", () => {
    expect(dashboard).toContain("DashboardQuickTasks");
    expect(dashboard).toContain("DashboardNotifications");
    expect(dashboard).toContain("DashboardDeadlines");
    expect(dashboard).toContain("DashboardSystemStatus");
    for (const id of ids) {
      expect(dashboard.replace(/\s+/g, " ")).toContain(`isVisible('${id}')`);
    }
  });

  it("cada widget orfao ganhou um consumidor no wrapper", () => {
    expect(wrappers).toContain("QuickTasksWidget");
    expect(wrappers).toContain("NotificationsWidget");
    expect(wrappers).toContain("UpcomingEventsWidget");
    expect(wrappers).toContain("SystemStatusWidget");
  });

  it("os widgets apontam para a fonte real, nao para estado local", () => {
    // tasks: tabela real; antes o QuickTasks guardava tudo em useState.
    expect(hooks).toContain('.from("tasks")');
    // notificacoes: a mesma consulta do sino do cabecalho.
    expect(hooks).toContain("notificationService.getHeaderNotifications");
    // status: edge publica que mede banco e storage.
    expect(hooks).toContain("/functions/v1/health-check");
    // prazos: fila de DSAR, com prazo legal correndo.
    expect(wrappers).toContain("useAdminDsarRequests");
    expect(wrappers).toContain("prazoLabel");
  });

  it("os quatro ids existem no layout padrao para poderem ser desligados", () => {
    for (const id of ids) {
      expect(layout).toContain(`id: "${id}"`);
    }
  });
});
