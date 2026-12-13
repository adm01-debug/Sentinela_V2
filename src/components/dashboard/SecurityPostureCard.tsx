import { AlertCircle, ArrowRight, EyeOff, ShieldAlert, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useDlpIncidentSummary,
  useTopRiskEmployees,
  type RiskLevel,
} from "@/hooks/useSecurityPosture";

const LEVEL_STYLE: Record<RiskLevel, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/20",
  high: "bg-warning/10 text-warning border-warning/20",
  medium: "bg-info/10 text-info border-info/20",
  low: "bg-muted text-muted-foreground border-border",
};

const LEVEL_LABEL: Record<RiskLevel, string> = {
  critical: "Crítico",
  high: "Alto",
  medium: "Médio",
  low: "Baixo",
};

const relativo = (iso: string) => {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "";
  const mins = Math.floor((Date.now() - t) / 60000);
  if (mins < 1) return "agora";
  if (mins < 60) return `${mins} min atrás`;
  const horas = Math.floor(mins / 60);
  if (horas < 24) return `${horas}h atrás`;
  return `${Math.floor(horas / 24)}d atrás`;
};

function PanelError({ texto }: { texto: string }) {
  return (
    <div
      role="alert"
      className="text-muted-foreground flex flex-col items-center gap-2 py-8 text-center text-sm"
    >
      <AlertCircle className="text-destructive h-5 w-5" aria-hidden="true" />
      <span>{texto}</span>
    </div>
  );
}

/**
 * Sparkline da serie diaria. SVG puro de proposito: o card ja e pesado e
 * `recharts` (ResponsiveContainer) nao rende bem em 7 pontos.
 */
function Sparkline({ pontos, rotulo }: { pontos: number[]; rotulo: string }) {
  if (pontos.length < 2) return null;
  const largura = 100;
  const altura = 28;
  const max = Math.max(...pontos, 1);
  const passo = largura / (pontos.length - 1);
  const coords = pontos.map(
    (v, i) => `${(i * passo).toFixed(2)},${(altura - (v / max) * altura).toFixed(2)}`
  );
  return (
    <svg
      viewBox={`0 0 ${largura} ${altura}`}
      className="h-7 w-full"
      preserveAspectRatio="none"
      role="img"
      aria-label={rotulo}
    >
      <polyline
        points={coords.join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function Linhas({ n }: { n: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: n }, (_, i) => (
        <Skeleton key={i} className="h-9 w-full" />
      ))}
    </div>
  );
}

/**
 * Risco por colaborador (UEBA) e incidentes DLP na tela inicial.
 *
 * Por que existe: os dois subsistemas gravavam e exibiam apenas em
 * /admin/ueba* e /admin/dlp*. Quem abre o sistema nao via nada do que ele
 * detectou sem conhecer a URL do painel.
 */
export function SecurityPostureCard() {
  const navigate = useNavigate();
  const { data: risco, isLoading: riscoLoading, isError: riscoError } = useTopRiskEmployees(5);
  const { data: dlp, isLoading: dlpLoading, isError: dlpError } = useDlpIncidentSummary(7);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card className="card-hover">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <ShieldAlert className="text-warning h-4 w-4" aria-hidden="true" />
              Risco por colaborador
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 text-xs"
              onClick={() => navigate("/admin/ueba")}
            >
              Ver painel <ArrowRight className="h-3 w-3" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {riscoError ? (
            <PanelError texto="Não foi possível carregar os scores de risco." />
          ) : riscoLoading ? (
            <Linhas n={4} />
          ) : (risco?.employees ?? []).length === 0 ? (
            <div className="text-muted-foreground flex flex-col items-center gap-2 py-8 text-center text-sm">
              <ShieldCheck className="text-success h-5 w-5" aria-hidden="true" />
              <span>Nenhum score calculado nos últimos 14 dias.</span>
              <span className="text-xs">
                O baseline roda diariamente e precisa de 7 dias de coleta por colaborador.
              </span>
            </div>
          ) : (
            <ul className="space-y-1.5">
              {(risco?.employees ?? []).map((item) => (
                <li key={item.employeeId}>
                  <button
                    type="button"
                    onClick={() => navigate(`/admin/ueba/${item.employeeId}`)}
                    className="hover:bg-muted/50 flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors"
                  >
                    <Badge variant="outline" className={`shrink-0 ${LEVEL_STYLE[item.level]}`}>
                      {item.score}
                    </Badge>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{item.name}</span>
                      <span className="text-muted-foreground block text-xs">
                        {LEVEL_LABEL[item.level]} · {relativo(item.calculatedAt)}
                        {item.mitreTechniques.length > 0
                          ? ` · ${item.mitreTechniques.slice(0, 3).join(", ")}`
                          : ""}
                      </span>
                    </span>
                    {item.shadowMode && (
                      <span
                        className="text-muted-foreground inline-flex shrink-0 items-center gap-1 text-[10px]"
                        title="Shadow mode: score calculado, alerta não disparado"
                      >
                        <EyeOff className="h-3 w-3" aria-hidden="true" />
                        shadow
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {risco?.truncated && (
            <p className="text-muted-foreground mt-3 text-xs">
              Janela varrida parcialmente ({risco.scanned.toLocaleString("pt-BR")} registros): a
              lista pode não cobrir todos os colaboradores dos últimos 14 dias.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="card-hover">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <ShieldAlert className="text-destructive h-4 w-4" aria-hidden="true" />
              Incidentes DLP · 7 dias
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 text-xs"
              onClick={() => navigate("/admin/dlp/incidents")}
            >
              Ver painel <ArrowRight className="h-3 w-3" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {dlpError ? (
            <PanelError texto="Não foi possível carregar os incidentes DLP." />
          ) : dlpLoading ? (
            <Linhas n={4} />
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-4 gap-2">
                {(dlp?.bySeverity ?? []).map(({ severity, count }) => (
                  <div
                    key={severity}
                    className={`rounded-lg border p-2 text-center ${LEVEL_STYLE[severity]}`}
                  >
                    <div className="text-lg leading-none font-bold">{count}</div>
                    <div className="mt-1 text-[10px] uppercase">{LEVEL_LABEL[severity]}</div>
                  </div>
                ))}
              </div>

              {dlp && dlp.total > 0 && (
                <div className="space-y-3 border-t pt-3">
                  <div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-muted-foreground text-[10px] uppercase">
                        Tendência (7 dias)
                      </span>
                      <span className="text-muted-foreground text-[10px]">
                        pico {Math.max(...dlp.daily.map((d) => d.count))}/dia
                      </span>
                    </div>
                    <div className="text-destructive mt-1">
                      <Sparkline
                        pontos={dlp.daily.map((d) => d.count)}
                        rotulo={`Incidentes DLP por dia nos últimos 7 dias: ${dlp.daily
                          .map((d) => `${d.day}: ${d.count}`)
                          .join(", ")}`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg border p-2">
                      <div className="text-lg leading-none font-bold">{dlp.blocked}</div>
                      <div className="text-muted-foreground mt-1 text-[10px] uppercase">
                        Bloqueios
                      </div>
                    </div>
                    <div className="rounded-lg border p-2">
                      <div className="text-lg leading-none font-bold">{dlp.redacted}</div>
                      <div className="text-muted-foreground mt-1 text-[10px] uppercase">
                        Reda??es
                      </div>
                    </div>
                    <div className="rounded-lg border p-2">
                      <div className="text-lg leading-none font-bold">{dlp.alertOnly}</div>
                      <div className="text-muted-foreground mt-1 text-[10px] uppercase">
                        S? alerta
                      </div>
                    </div>
                  </div>

                  {dlp.topClassifiers.length > 0 && (
                    <div>
                      <span className="text-muted-foreground text-[10px] uppercase">
                        Classificadores mais acionados
                      </span>
                      <ul className="mt-1 space-y-1">
                        {dlp.topClassifiers.map(({ classifier, count }) => {
                          const maior = dlp.topClassifiers[0]?.count || 1;
                          return (
                            <li key={classifier} className="flex items-center gap-2 text-xs">
                              <span className="w-28 shrink-0 truncate">{classifier}</span>
                              <span className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full">
                                <span
                                  className="bg-destructive block h-full rounded-full"
                                  style={{ width: `${Math.round((count / maior) * 100)}%` }}
                                />
                              </span>
                              <span className="text-muted-foreground w-6 shrink-0 text-right tabular-nums">
                                {count}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {dlp && dlp.total === 0 ? (
                <p className="text-muted-foreground py-4 text-center text-sm">
                  Nenhum incidente DLP nos últimos 7 dias.
                </p>
              ) : (
                <>
                  <p className="text-muted-foreground text-xs">
                    {dlp?.actionable ?? 0} de {dlp?.total ?? 0} com severidade alta ou crítica —
                    essas disparam alerta.
                  </p>
                  <ul className="space-y-1">
                    {(dlp?.latest ?? []).map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm"
                      >
                        <Badge
                          variant="outline"
                          className={`shrink-0 text-[10px] ${LEVEL_STYLE[item.severity]}`}
                        >
                          {LEVEL_LABEL[item.severity]}
                        </Badge>
                        <span className="min-w-0 flex-1 truncate">
                          <span className="font-medium">{item.employeeName}</span>{" "}
                          <span className="text-muted-foreground">{item.classifier}</span>
                        </span>
                        <span className="text-muted-foreground shrink-0 text-xs">
                          {relativo(item.detectedAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
