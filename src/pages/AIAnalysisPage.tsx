import {
  Brain,
  Play,
  TrendingUp,
  AlertTriangle,
  BarChart3,
  Lightbulb,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAIAnalysisPage } from "@/hooks/useAIAnalysisPage";
import { AIInsightsPanel } from "@/components/AIInsightsPanel";
import { BehaviorPatternsPanel } from "@/components/BehaviorPatternsPanel";
import { PageHeader } from "@/components/layout/PageHeader";

const typeLabels: Record<string, string> = {
  productivity: "Produtividade",
  behavior: "Comportamento",
  risk: "Risco",
  summary: "Resumo",
  weekly_summary: "Resumo semanal",
  violations: "Violações",
  attendance: "Presença",
  activity: "Atividade",
  keystroke: "Teclas",
};

const typeColors: Record<string, string> = {
  productivity: "bg-green-500/10 text-green-600",
  behavior: "bg-blue-500/10 text-blue-600",
  risk: "bg-red-500/10 text-red-600",
  summary: "bg-purple-500/10 text-purple-600",
  weekly_summary: "bg-purple-500/10 text-purple-600",
  violations: "bg-red-500/10 text-red-600",
  attendance: "bg-amber-500/10 text-amber-600",
  activity: "bg-sky-500/10 text-sky-600",
  keystroke: "bg-sky-500/10 text-sky-600",
};

export default function AIAnalysisPage() {
  const {
    selectedEmployee,
    setSelectedEmployee,
    selectedEmployeeName,
    analysisType,
    setAnalysisType,
    analyses,
    employees,
    stats,
    isLoading,
    isError,
    refetch,
    isAnalyzing,
    handleRunAnalysis,
  } = useAIAnalysisPage();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Análise com IA"
        description="Insights e análises baseadas em inteligência artificial"
        showBackButton={false}
        actions={
          <Button onClick={() => handleRunAnalysis()} disabled={isAnalyzing}>
            {isAnalyzing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Play className="mr-2 h-4 w-4" />
            )}
            {isAnalyzing ? "Analisando..." : "Nova Análise"}
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <Card>
          <CardContent className="p-3 pt-4 md:p-6 md:pt-6">
            <div className="flex items-center gap-2">
              <BarChart3 className="text-primary h-5 w-5" />
              <span className="text-muted-foreground text-sm">Análises</span>
            </div>
            <p className="mt-2 truncate text-3xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 pt-4 md:p-6 md:pt-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              <span className="text-muted-foreground text-sm">Score Médio</span>
            </div>
            <p className="mt-2 truncate text-3xl font-bold">{stats.avgScore}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 pt-4 md:p-6 md:pt-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              <span className="text-muted-foreground text-sm">Análises de Risco</span>
            </div>
            <p className="mt-2 truncate text-3xl font-bold">{stats.byType.risk}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 pt-4 md:p-6 md:pt-6">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              <span className="text-muted-foreground text-sm">Insights</span>
            </div>
            <p className="mt-2 truncate text-3xl font-bold">{stats.recentInsights.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Funcionário" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {employees.map((e) => (
              <SelectItem key={e.id} value={e.id}>
                {e.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={analysisType} onValueChange={setAnalysisType}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os tipos</SelectItem>
            <SelectItem value="productivity">Produtividade</SelectItem>
            <SelectItem value="behavior">Comportamento</SelectItem>
            <SelectItem value="risk">Risco</SelectItem>
            <SelectItem value="summary">Resumo</SelectItem>
            <SelectItem value="violations">Violações</SelectItem>
            <SelectItem value="attendance">Presença</SelectItem>
            <SelectItem value="activity">Atividade</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Análise em tempo real (não persistida em ai_analysis_reports) */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 lg:grid-cols-2">
        <BehaviorPatternsPanel employeeName={selectedEmployeeName} />
        <AIInsightsPanel />
      </div>

      {/* Analyses List */}
      {isError && analyses.length === 0 ? (
        <ErrorEmptyState
          title="Não foi possível carregar as análises"
          errorMessage="A consulta de análises falhou. Tente novamente."
          onRetry={() => refetch()}
        />
      ) : analyses.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground py-12 text-center">
            <Brain className="mx-auto mb-4 h-12 w-12 opacity-50" />
            <p>
              Nenhuma análise encontrada. Selecione um funcionário e clique &quot;Nova Análise&quot;
              para começar.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {analyses.map((analysis) => (
            <Card key={analysis.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base">{analysis.employee_name}</CardTitle>
                    <Badge className={typeColors[analysis.analysis_type] ?? ""}>
                      {typeLabels[analysis.analysis_type] ?? analysis.analysis_type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">Pontuação: {analysis.score}</Badge>
                    <span className="text-muted-foreground text-xs">
                      {format(new Date(analysis.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {analysis.insights.length > 0 && (
                  <div className="mb-3">
                    <h4 className="mb-1 flex items-center gap-1 text-sm font-medium">
                      <Lightbulb className="h-3 w-3" /> Insights
                    </h4>
                    <ul className="text-muted-foreground space-y-1 text-sm">
                      {analysis.insights.slice(0, 3).map((insight, i) => (
                        <li key={i} className="flex items-start gap-1">
                          • {String(insight)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {analysis.recommendations.length > 0 && (
                  <div>
                    <h4 className="mb-1 text-sm font-medium">📋 Recomendações</h4>
                    <ul className="text-muted-foreground space-y-1 text-sm">
                      {analysis.recommendations.slice(0, 3).map((rec, i) => (
                        <li key={i} className="flex items-start gap-1">
                          • {String(rec)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export { AIAnalysisPage };
