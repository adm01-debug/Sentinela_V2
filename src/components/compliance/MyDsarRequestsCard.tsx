import { useState } from "react";
import { AlertCircle, FileText, Loader2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  DSAR_OPEN_STATUSES,
  DSAR_STATUS_LABEL,
  DSAR_TYPES,
  dsarTypeLabel,
  prazoLabel,
  useMyDsarRequests,
  type DsarType,
} from "@/hooks/useDsarRequests";

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-info/10 text-info border-info/20",
  in_progress: "bg-warning/10 text-warning border-warning/20",
  fulfilled: "bg-success/10 text-success border-success/20",
  rejected: "bg-destructive/10 text-destructive border-destructive/20",
  cancelled: "bg-muted text-muted-foreground border-border",
};

const dataBR = (iso: string) => new Date(iso).toLocaleDateString("pt-BR");

/**
 * Autoatendimento do titular (LGPD art. 18) na tela de conformidade.
 *
 * Antes disso o pedido do titular nao tinha onde ser registrado: as edges de
 * exclusao e exportacao existiam, mas so um admin as acionava, sem fila nem
 * prazo. Aqui o proprio titular abre o pedido e acompanha.
 */
export function MyDsarRequestsCard() {
  const { requests, openRequest, isLoading, isError, create, isCreating, cancel, isCancelling } =
    useMyDsarRequests();
  const [tipo, setTipo] = useState<DsarType>("access");
  const [detalhes, setDetalhes] = useState("");

  const enviar = async () => {
    await create({ requestType: tipo, details: detalhes });
    setDetalhes("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheck className="text-primary h-4 w-4" aria-hidden="true" />
          Meus direitos como titular dos dados
        </CardTitle>
        <CardDescription>
          A LGPD dá a você o direito de saber, corrigir, levar embora ou eliminar seus dados. O
          encarregado tem <strong>15 dias</strong> para responder.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isError ? (
          <div
            role="alert"
            className="text-muted-foreground flex flex-col items-center gap-2 py-6 text-center text-sm"
          >
            <AlertCircle className="text-destructive h-5 w-5" aria-hidden="true" />
            <span>Não foi possível carregar seus pedidos.</span>
          </div>
        ) : isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <>
            {openRequest ? (
              <div className="bg-muted/30 space-y-2 rounded-lg border p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className={STATUS_STYLE[openRequest.status]}>
                    {DSAR_STATUS_LABEL[openRequest.status]}
                  </Badge>
                  <span className="text-sm font-medium">
                    {dsarTypeLabel(openRequest.request_type)}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    aberto em {dataBR(openRequest.created_at)} · prazo: {prazoLabel(openRequest)}
                  </span>
                </div>
                {openRequest.details && (
                  <p className="text-muted-foreground text-sm">{openRequest.details}</p>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isCancelling}
                  onClick={() => cancel(openRequest.id)}
                >
                  {isCancelling && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
                  Cancelar pedido
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="dsar-tipo">O que você quer pedir</Label>
                  <Select value={tipo} onValueChange={(v) => setTipo(v as DsarType)}>
                    <SelectTrigger id="dsar-tipo">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DSAR_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label} ({t.artigo})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dsar-detalhes">Detalhes (opcional)</Label>
                  <Textarea
                    id="dsar-detalhes"
                    value={detalhes}
                    maxLength={2000}
                    placeholder="Ex.: quero a correção do meu nome no cadastro"
                    onChange={(e) => setDetalhes(e.target.value)}
                  />
                </div>
                <Button onClick={enviar} disabled={isCreating}>
                  {isCreating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <FileText className="mr-2 h-4 w-4" />
                  )}
                  Registrar pedido
                </Button>
              </div>
            )}

            {requests.filter((r) => !DSAR_OPEN_STATUSES.includes(r.status)).length > 0 && (
              <div className="space-y-1.5">
                <p className="text-muted-foreground text-xs font-medium uppercase">Histórico</p>
                <ul className="space-y-1">
                  {requests
                    .filter((r) => !DSAR_OPEN_STATUSES.includes(r.status))
                    .map((r) => (
                      <li key={r.id} className="flex flex-wrap items-center gap-2 text-sm">
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${STATUS_STYLE[r.status]}`}
                        >
                          {DSAR_STATUS_LABEL[r.status]}
                        </Badge>
                        <span>{dsarTypeLabel(r.request_type)}</span>
                        <span className="text-muted-foreground text-xs">
                          {dataBR(r.created_at)}
                        </span>
                        {r.resolution_notes && (
                          <span className="text-muted-foreground text-xs">
                            · {r.resolution_notes}
                          </span>
                        )}
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
