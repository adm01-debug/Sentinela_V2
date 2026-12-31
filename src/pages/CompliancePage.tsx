import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle, AlertTriangle, Trash2, XCircle, HelpCircle } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompliance } from "@/hooks/useCompliance";
import { useChartColors } from "@/hooks/useChartColors";
import { useAuth } from "@/hooks/useAuth";
import { PolicyAcknowledgmentDialog } from "@/components/PolicyAcknowledgmentDialog";
import { MyDsarRequestsCard } from "@/components/compliance/MyDsarRequestsCard";

export default function CompliancePage() {
  const { rules, counts, checking, compliancePercentage, error, refetch } = useCompliance();
  const compliant = counts.compliant;
  const colors = useChartColors();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const employeeName = user?.name || user?.email || "Funcionário";
  const handleAcknowledged = () => {
    queryClient.invalidateQueries({ queryKey: ["compliance-status"] });
  };

  // Status pie
  // "Nao conforme" era somado em "Parcial", entao uma falha real aparecia como
  // pendencia leve tanto no grafico quanto na lista.
  const statusData = useMemo(
    () =>
      [
        { name: "Conforme", value: counts.compliant, color: colors.success },
        { name: "Parcial", value: counts.partial, color: colors.warning },
        { name: "Não conforme", value: counts.nonCompliant, color: colors.destructive },
        { name: "Não aplicável", value: counts.naoAplicavel, color: colors.muted },
      ].filter((d) => d.value > 0),
    [counts, colors]
  );

  // By category bar
  const categoryData = useMemo(() => {
    const catMap: Record<string, { compliant: number; total: number }> = {};
    rules.forEach((r) => {
      const cat = r.category || "Geral";
      if (!catMap[cat]) catMap[cat] = { compliant: 0, total: 0 };
      catMap[cat].total++;
      if (r.status === "compliant") catMap[cat].compliant++;
    });
    return Object.entries(catMap).map(([name, { compliant, total }]) => ({
      name,
      conformidade: total > 0 ? Math.round((compliant / total) * 100) : 0,
    }));
  }, [rules]);

  if (checking)
    return (
      <div className="space-y-4 p-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Compliance"
        description="Status de conformidade e políticas"
        showBackButton={false}
        actions={
          <Button variant="outline" onClick={() => navigate(ROUTES.EMPLOYEES)}>
            <Trash2 className="mr-2 h-4 w-4" />
            Excluir dados de um titular
          </Button>
        }
      />

      {error && rules.length === 0 && (
        <ErrorEmptyState
          title="Não foi possível carregar a conformidade"
          errorMessage="O status de conformidade não pôde ser medido agora. Os números abaixo estão sem dado real."
          onRetry={() => void refetch()}
        />
      )}

      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="mb-2 flex justify-between">
                <span className="font-medium">Conformidade Geral</span>
                <span className="font-bold">{compliancePercentage}%</span>
              </div>
              <Progress value={compliancePercentage} className="h-3" />
            </div>
            <div className="text-center">
              <p className="text-success text-3xl font-bold">
                {compliant}/{rules.length}
              </p>
              <p className="text-muted-foreground text-xs">Itens conformes</p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {counts.measured} de {counts.total} medidos no banco
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">Termo de ciência das políticas de monitoramento</p>
              <p className="text-muted-foreground text-sm">
                Registre seu aceite para a regra LGPD - Consentimento sair de parcial para conforme.
              </p>
            </div>
            <PolicyAcknowledgmentDialog
              employeeName={employeeName}
              onAcknowledged={handleAcknowledged}
            />
          </div>
        </CardContent>
      </Card>

      {/* Autoatendimento do titular (LGPD art. 18). Fica aqui, e nao numa tela
          separada, porque e onde o funcionario ja vem ler o que o sistema coleta
          sobre ele. */}
      <MyDsarRequestsCard />

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Visão Geral</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusData.map((d, i) => (
                      <Cell key={i} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4">
              {statusData.map((d) => (
                <div key={d.name} className="flex items-center gap-1.5 text-xs">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-muted-foreground">{d.name}</span>
                  <span className="font-medium">{d.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Conformidade por Categoria</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: colors.muted, fontSize: 12 }}
                    stroke={colors.border}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: colors.muted, fontSize: 12 }}
                    stroke={colors.border}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(v) => `${v}%`}
                  />
                  <Bar
                    dataKey="conformidade"
                    name="Conformidade %"
                    fill={colors.success}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        {rules.map((item) => (
          <Card key={item.name}>
            <CardContent className="flex items-start gap-4 p-4">
              {item.status === "compliant" ? (
                <CheckCircle className="text-success mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              ) : item.status === "non-compliant" ? (
                <XCircle className="text-destructive mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle
                  className="text-warning mt-0.5 h-5 w-5 shrink-0"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{item.name}</p>
                  <Badge variant="outline">{item.category}</Badge>
                  {item.source === "plataforma" && (
                    <Badge variant="outline" className="gap-1 text-xs">
                      <HelpCircle className="h-3 w-3" aria-hidden="true" />
                      garantia da plataforma
                    </Badge>
                  )}
                  {item.source === "nao_verificavel" && (
                    <Badge
                      variant="outline"
                      className="text-warning border-warning/30 gap-1 text-xs"
                    >
                      <HelpCircle className="h-3 w-3" aria-hidden="true" />
                      não verificável pelo app
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground mt-1 text-sm">{item.description}</p>
                {/* Evidencia: e o que uma auditoria pede, e o que impede o
                    painel de afirmar conformidade sem prova. */}
                <p className="text-muted-foreground mt-1.5 text-xs">
                  <span className="font-medium">Evidência:</span> {item.evidence}
                </p>
              </div>
              <Badge
                variant={
                  item.status === "compliant"
                    ? "default"
                    : item.status === "non-compliant"
                      ? "destructive"
                      : "secondary"
                }
                className="shrink-0"
              >
                {item.status === "compliant"
                  ? "Conforme"
                  : item.status === "non-compliant"
                    ? "Não conforme"
                    : item.status === "nao-aplicavel"
                      ? "Não aplicável"
                      : "Parcial"}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export { CompliancePage };
