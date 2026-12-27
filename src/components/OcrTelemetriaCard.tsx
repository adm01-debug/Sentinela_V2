import { ScanEye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useOcrTelemetria, OCR_P95_TARGET_MS } from "@/hooks/useOcrTelemetria";
import { ErrorEmptyState } from "@/components/EmptyStates";

function ms(v: number) {
  return `${Math.round(v)} ms`;
}

export function OcrTelemetriaCard() {
  const { data, isLoading, isError, refetch } = useOcrTelemetria();
  const t = data;

  const dentroDaMeta = (t?.p95Ms ?? 0) <= OCR_P95_TARGET_MS;
  const pctMeta = t && t.p95Ms > 0 ? Math.min(100, (t.p95Ms / OCR_P95_TARGET_MS) * 100) : 0;
  const motivos = Object.entries(t?.nuvem.porMotivo ?? {}).sort((a, b) => b[1] - a[1]);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <ScanEye className="text-primary h-4 w-4" />
          OCR das capturas de tela
          {t && t.amostras > 0 && (
            <Badge variant={dentroDaMeta ? "default" : "destructive"} className="ml-auto text-xs">
              {dentroDaMeta ? "dentro da meta" : "acima da meta"}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <p className="text-muted-foreground text-xs">Carregando telemetria…</p>
        ) : isError ? (
          <ErrorEmptyState
            title="Não foi possível carregar a telemetria"
            errorMessage="Os números de OCR não puderam ser lidos agora."
            onRetry={() => void refetch()}
            className="py-4"
          />
        ) : !t || t.amostras === 0 ? (
          <p className="text-muted-foreground text-xs">
            Nenhuma captura com OCR processado ainda. Os números aparecem assim que os agentes
            enviarem capturas.
          </p>
        ) : (
          <>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-muted-foreground">P95 (meta {OCR_P95_TARGET_MS} ms)</span>
                <span className="font-semibold">{ms(t.p95Ms)}</span>
              </div>
              <Progress value={pctMeta} className="h-1.5" />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-muted-foreground">Latência média</p>
                <p className="text-sm font-semibold">{ms(t.mediaMs)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Acima da meta</p>
                <p className="text-sm font-semibold">
                  {t.acimaDaMeta} de {t.amostras}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Sem verificação DLP</p>
                <p className="text-sm font-semibold">{t.semVerificacao}</p>
              </div>
              <div>
                <p className="text-muted-foreground">OCR em nuvem</p>
                <p className="text-sm font-semibold">
                  {t.nuvem.total > 0 ? `${t.nuvem.total} · ${ms(t.nuvem.mediaMs)}` : "0"}
                </p>
              </div>
            </div>
            {motivos.length > 0 && (
              <div className="border-t pt-2">
                <p className="text-muted-foreground mb-1 text-xs">
                  Motivos do fallback para a nuvem
                </p>
                <div className="flex flex-wrap gap-1">
                  {motivos.map(([motivo, qtd]) => (
                    <Badge key={motivo} variant="secondary" className="text-xs">
                      {motivo.replace(/_/g, " ")} · {qtd}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
