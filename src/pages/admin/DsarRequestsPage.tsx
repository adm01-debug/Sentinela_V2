import { toast } from "sonner";
import { useState } from "react";
import { AlertCircle, AlertTriangle, Clock, Download, Loader2, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/StatCard";
import { supabase } from "@/integrations/supabase/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { gerarZip, sha256Hex } from "@/lib/pacotePericial";
import {
  DSAR_STATUS_LABEL,
  diasRestantes,
  dsarTypeLabel,
  prazoLabel,
  useAdminDsarRequests,
  type DsarRequest,
} from "@/hooks/useDsarRequests";

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-info/10 text-info border-info/20",
  in_progress: "bg-warning/10 text-warning border-warning/20",
  fulfilled: "bg-success/10 text-success border-success/20",
  rejected: "bg-destructive/10 text-destructive border-destructive/20",
  cancelled: "bg-muted text-muted-foreground border-border",
};

const dataBR = (iso: string) => new Date(iso).toLocaleDateString("pt-BR");

// Direito de acesso e portabilidade sao os unicos que entregam copia do dado
// (art. 18, II e V). Eliminacao, correcao e oposicao nao geram arquivo.
const PEDE_COPIA = ["access", "portability"];

const pedeCopia = (req: DsarRequest): boolean =>
  PEDE_COPIA.includes(req.request_type) &&
  (req.status === "pending" || req.status === "in_progress");

const nomeDoArquivo = (req: DsarRequest, extensao: string) =>
  `titular-${req.request_type}-${req.id.slice(0, 8)}.${extensao}`;

type ArquivoDoPacote = { nome: string; contagem: number; content: string };

/**
 * Monta o ZIP do titular: um arquivo por fonte + manifest.json com o SHA-256
 * de cada um. O manifesto tem de ser byte a byte igual ao conteudo emitido.
 */
export async function montarZipDoPacote(
  req: DsarRequest,
  arquivos: ArquivoDoPacote[]
): Promise<Blob> {
  const manifesto = [];
  for (const a of [...arquivos].sort((x, y) => x.nome.localeCompare(y.nome))) {
    manifesto.push({ nome: a.nome, linhas: a.contagem, sha256: await sha256Hex(a.content) });
  }
  const manifest = {
    pedido: req.id,
    tipo: req.request_type,
    titular: req.subject_name ?? null,
    gerado_em: new Date().toISOString(),
    arquivos: manifesto,
  };
  return gerarZip([
    ...arquivos.map((a) => ({ nome: a.nome, conteudo: a.content })),
    { nome: "manifest.json", conteudo: JSON.stringify(manifest, null, 2) },
  ]);
}

/** Vermelho no prazo vencido: e o unico estado com consequencia legal. */
function PrazoCell({ req }: { req: DsarRequest }) {
  const d = diasRestantes(req.due_at);
  const aberto = req.status === "pending" || req.status === "in_progress";
  if (!aberto) return <span className="text-muted-foreground text-xs">—</span>;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium ${
        d < 0 ? "text-destructive" : d <= 3 ? "text-warning" : "text-muted-foreground"
      }`}
    >
      {d < 0 ? (
        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
      ) : (
        <Clock className="h-3 w-3" aria-hidden="true" />
      )}
      {prazoLabel(req)}
    </span>
  );
}

/**
 * Fila de triagem dos pedidos do titular (LGPD art. 18).
 *
 * Ordenada por prazo, nao por data de criacao: o que importa aqui e o que vence
 * primeiro.
 */
export default function DsarRequestsPage() {
  const {
    requests,
    resumo,
    statusFilter,
    setStatusFilter,
    isLoading,
    isError,
    review,
    isReviewing,
  } = useAdminDsarRequests();
  const [entregando, setEntregando] = useState<string | null>(null);
  const [emEdicao, setEmEdicao] = useState<string | null>(null);
  const [notas, setNotas] = useState("");
  const [evidencia, setEvidencia] = useState("");

  const abrirTriagem = (req: DsarRequest) => {
    setEmEdicao(req.id);
    setNotas(req.resolution_notes ?? "");
    setEvidencia(req.evidence_ref ?? "");
  };

  // A extracao so existe amarrada ao pedido: a edge confere que ele esta aberto,
  // que e do titular e da empresa de quem pede, e recorta as linhas pela pessoa.
  // `functions.invoke` descarta o corpo binario, entao a chamada vai por fetch.
  const entregarCopia = async (req: DsarRequest, formato: "csv" | "json") => {
    setEntregando(req.id);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Sessão expirada: entre de novo para entregar a cópia.");

      const url = `${import.meta.env.VITE_SUPABASE_URL as string}/functions/v1/export-data`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string,
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          dsar_request_id: req.id,
          // Pacote completo: todas as fontes do titular, uma por arquivo, com
          // manifest.json (SHA-256 de cada um) dentro do ZIP.
          type: "completo",
          format: formato,
        }),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        throw new Error(payload?.error ?? `A extra??o foi recusada (${res.status}).`);
      }

      const pacote = (await res.json()) as { arquivos?: ArquivoDoPacote[] };
      const arquivos = Array.isArray(pacote.arquivos) ? pacote.arquivos : [];
      if (arquivos.length === 0) {
        throw new Error("A extra??o voltou sem nenhuma fonte do titular.");
      }

      const blob = await montarZipDoPacote(req, arquivos);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = nomeDoArquivo(req, "zip");
      link.click();
      URL.revokeObjectURL(link.href);

      // A evidencia e o que fecha o prazo legal: sem ela o pedido fica sem prova.
      setEvidencia(`exportacao ${link.download}`);
      toast("Cópia entregue", {
        description: `${link.download} foi baixado. A prova já está preenchida para você confirmar.`,
      });
    } catch (e) {
      toast.error("Não foi possível entregar a cópia", {
        description: e instanceof Error ? e.message : String(e),
      });
    } finally {
      setEntregando(null);
    }
  };

  const aplicar = async (id: string, status: "in_progress" | "fulfilled" | "rejected") => {
    await review({ id, status, notes: notas, evidenceRef: evidencia });
    setEmEdicao(null);
    setNotas("");
    setEvidencia("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pedidos do titular (LGPD)"
        description="Direitos do art. 18: acesso, portabilidade, eliminação, correção e oposição. Prazo legal de 15 dias."
        showBackButton={false}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Na fila"
          value={resumo.abertos}
          isLoading={isLoading}
          accentColor="primary"
        />
        <StatCard
          title="Vencidos"
          value={resumo.vencidos}
          isLoading={isLoading}
          accentColor="destructive"
          description="prazo legal estourado"
        />
        <StatCard
          title="Vencem em 3 dias"
          value={resumo.vencendoEm3Dias}
          isLoading={isLoading}
          accentColor="warning"
        />
        <StatCard
          title="No filtro atual"
          value={resumo.total}
          isLoading={isLoading}
          accentColor="info"
        />
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">Fila de atendimento</CardTitle>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[220px]" aria-label="Filtrar por situação">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="open">Em aberto (prazo correndo)</SelectItem>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="pending">Recebidos</SelectItem>
              <SelectItem value="in_progress">Em atendimento</SelectItem>
              <SelectItem value="fulfilled">Atendidos</SelectItem>
              <SelectItem value="rejected">Recusados</SelectItem>
              <SelectItem value="cancelled">Cancelados</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {isError ? (
            <div
              role="alert"
              className="text-muted-foreground flex flex-col items-center gap-2 py-10 text-center text-sm"
            >
              <AlertCircle className="text-destructive h-5 w-5" aria-hidden="true" />
              <span>Não foi possível carregar a fila de pedidos.</span>
            </div>
          ) : isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : requests.length === 0 ? (
            <div className="text-muted-foreground flex flex-col items-center gap-2 py-10 text-center text-sm">
              <ShieldCheck className="text-success h-5 w-5" aria-hidden="true" />
              <span>Nenhum pedido nesta situação.</span>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Titular</TableHead>
                  <TableHead>Pedido</TableHead>
                  <TableHead>Situação</TableHead>
                  <TableHead>Aberto em</TableHead>
                  <TableHead>Prazo</TableHead>
                  <TableHead className="text-right">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((req) => (
                  <>
                    <TableRow key={req.id}>
                      <TableCell>
                        <span className="block max-w-[280px] truncate text-sm font-medium">
                          {req.subject_name || req.subject_email}
                        </span>
                        {req.subject_name && (
                          <span
                            className="text-muted-foreground block max-w-[280px] truncate text-xs"
                            title={req.subject_email}
                          >
                            {req.subject_email}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="py-1 text-sm">
                        {dsarTypeLabel(req.request_type)}
                        {req.details && (
                          <span
                            className="text-muted-foreground block max-w-[320px] truncate text-xs"
                            title={req.details}
                          >
                            {req.details}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="py-1 whitespace-nowrap">
                        <Badge variant="outline" className={STATUS_STYLE[req.status]}>
                          {DSAR_STATUS_LABEL[req.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground py-1 text-sm whitespace-nowrap">
                        {dataBR(req.created_at)}
                      </TableCell>
                      <TableCell>
                        <PrazoCell req={req} />
                      </TableCell>
                      <TableCell className="py-1 text-right">
                        {req.status === "pending" || req.status === "in_progress" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8"
                            onClick={() => abrirTriagem(req)}
                          >
                            Triar
                          </Button>
                        ) : (
                          <span className="text-muted-foreground text-xs">
                            {req.handled_at ? dataBR(req.handled_at) : "—"}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                    {emEdicao === req.id && (
                      <TableRow key={`${req.id}-triagem`}>
                        <TableCell colSpan={6} className="bg-muted/30">
                          <div className="space-y-3 p-2">
                            <div className="grid gap-3 sm:grid-cols-2">
                              <div className="space-y-1.5">
                                <Label htmlFor={`notas-${req.id}`}>
                                  Justificativa / resposta ao titular
                                </Label>
                                <Textarea
                                  id={`notas-${req.id}`}
                                  value={notas}
                                  maxLength={2000}
                                  onChange={(e) => setNotas(e.target.value)}
                                  placeholder="Obrigatória para recusar o pedido"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor={`evid-${req.id}`}>Prova do atendimento</Label>
                                <Input
                                  id={`evid-${req.id}`}
                                  value={evidencia}
                                  maxLength={500}
                                  onChange={(e) => setEvidencia(e.target.value)}
                                  placeholder="Ex.: id da exportação ou protocolo da exclusão"
                                />
                              </div>
                            </div>
                            {pedeCopia(req) && (
                              <div className="border-border bg-background flex flex-wrap items-center gap-2 rounded-md border p-2">
                                <span className="text-muted-foreground text-xs">
                                  Entregar a cópia ao titular (só o dado desta pessoa):
                                </span>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  className="h-7"
                                  disabled={entregando === req.id}
                                  onClick={() => entregarCopia(req, "csv")}
                                >
                                  {entregando === req.id ? (
                                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Download className="mr-1.5 h-3.5 w-3.5" />
                                  )}
                                  CSV
                                </Button>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  className="h-7"
                                  disabled={entregando === req.id}
                                  onClick={() => entregarCopia(req, "json")}
                                >
                                  JSON
                                </Button>
                              </div>
                            )}
                            <div className="flex flex-wrap gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isReviewing}
                                onClick={() => aplicar(req.id, "in_progress")}
                              >
                                {isReviewing && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
                                Em atendimento
                              </Button>
                              <Button
                                size="sm"
                                disabled={isReviewing}
                                onClick={() => aplicar(req.id, "fulfilled")}
                              >
                                Marcar como atendido
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={isReviewing}
                                onClick={() => aplicar(req.id, "rejected")}
                              >
                                Recusar
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => setEmEdicao(null)}>
                                Fechar
                              </Button>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
