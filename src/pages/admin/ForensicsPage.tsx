import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSearch,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/EmptyState";
import { useEvidenceExports, type EvidenceExport } from "@/hooks/useEvidenceExports";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ForensicCasesTab } from "@/components/admin/ForensicCasesTab";

const TOM_BADGE: Record<
  EvidenceExport["status"],
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  pendente: { label: "Pendente", variant: "outline" },
  selado: { label: "Selado", variant: "secondary" },
  verificado: { label: "Verificado", variant: "default" },
  adulterado: { label: "Adulterado", variant: "destructive" },
};

function dataHora(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR");
}

function hashCurto(hash: string | null): string {
  if (!hash) return "—";
  return `${hash.slice(0, 8)}…${hash.slice(-4)}`;
}

/**
 * Pacote de custodia da trilha de auditoria.
 *
 * A tela nao desenha o status: ele vem do banco. `verify_evidence_export`
 * recalcula o manifesto contra as linhas de hoje, entao o selo "verificado"
 * so aparece depois de uma checagem real.
 */
function CustodiaTab() {
  const { toast } = useToast();
  const { exports, isLoading, error, createExport, verifyExport, downloadManifest } =
    useEvidenceExports();
  const [form, setForm] = useState({
    title: "",
    reason: "",
    fromSeq: "1",
    toSeq: "",
    module: "",
  });

  const handleCreate = async () => {
    const from = Number(form.fromSeq);
    const to = Number(form.toSeq);
    if (!Number.isFinite(from) || !Number.isFinite(to)) {
      toast({
        title: "Intervalo invalido",
        description: "Informe numeros de elo validos.",
        variant: "destructive",
      });
      return;
    }
    try {
      await createExport.mutateAsync({
        title: form.title,
        reason: form.reason,
        fromSeq: from,
        toSeq: to,
        module: form.module || undefined,
      });
      toast({
        title: "Pacote selado",
        description: "O manifesto foi calculado a partir dos registros reais.",
      });
      setForm({ title: "", reason: "", fromSeq: "1", toSeq: "", module: "" });
    } catch (e) {
      toast({
        title: "Nao foi possivel criar o pacote",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    }
  };

  const handleVerify = async (id: string) => {
    try {
      const r = await verifyExport.mutateAsync(id);
      if (r.status === "verificado") {
        toast({
          title: "Pacote intacto",
          description: `${r.items} registros conferidos${r.redacted_after > 0 ? ` · ${r.redacted_after} redigidos depois do selo` : ""}.`,
        });
      } else {
        toast({
          title: "Pacote adulterado",
          description: `${r.missing} registro(s) do pacote nao conferem com a trilha.`,
          variant: "destructive",
        });
      }
    } catch (e) {
      toast({
        title: "Falha na verificacao",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    }
  };

  const handleDownload = async (item: EvidenceExport) => {
    try {
      await downloadManifest(item);
    } catch (e) {
      toast({
        title: "Falha ao baixar o manifesto",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    }
  };

  const adulterados = exports.filter((e) => e.status === "adulterado").length;

  return (
    <div className="space-y-6">

      {adulterados > 0 && (
        <div className="border-destructive/40 bg-destructive/5 flex items-start gap-2 rounded-md border p-3 text-sm">
          <AlertTriangle className="text-destructive mt-0.5 h-4 w-4" />
          <span>
            <strong>{adulterados} pacote(s) nao conferem</strong> com a trilha. Registros do pacote
            foram alterados ou removidos depois do selo.
          </span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Novo pacote</CardTitle>
          <CardDescription>
            O intervalo e por numero de elo da cadeia (`chain_seq`), nao por data — e o que garante
            que nenhum registro ficou de fora no meio.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="fx-title">Titulo do pedido</Label>
            <Input
              id="fx-title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Caso 2026-11 / Cliente X"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="fx-reason">Motivo</Label>
            <Input
              id="fx-reason"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Solicitacao formal do cliente / auditoria"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="fx-from">Elo inicial</Label>
            <Input
              id="fx-from"
              type="number"
              min={1}
              value={form.fromSeq}
              onChange={(e) => setForm({ ...form, fromSeq: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="fx-to">Elo final</Label>
            <Input
              id="fx-to"
              type="number"
              min={1}
              value={form.toSeq}
              onChange={(e) => setForm({ ...form, toSeq: e.target.value })}
              placeholder="Ultimo elo a incluir"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="fx-module">Modulo (opcional)</Label>
            <Input
              id="fx-module"
              value={form.module}
              onChange={(e) => setForm({ ...form, module: e.target.value })}
              placeholder="ex.: auth, rh, reports"
            />
          </div>
          <div className="flex items-end">
            <Button
              onClick={handleCreate}
              disabled={
                createExport.isPending || !form.title.trim() || !form.reason.trim() || !form.toSeq
              }
            >
              <ShieldCheck className="mr-2 h-4 w-4" />
              {createExport.isPending ? "Selando…" : "Selar pacote"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pacotes</CardTitle>
          <CardDescription>
            Reconferir recalcula o manifesto contra a trilha agora. Baixar entrega o manifesto para
            o perito.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : error ? (
            <p className="text-destructive text-sm">
              Nao foi possivel carregar os pacotes:{" "}
              {error instanceof Error ? error.message : String(error)}
            </p>
          ) : exports.length === 0 ? (
            <EmptyState
              icon={FileSearch}
              title="Nenhum pacote criado"
              description="Crie o primeiro pacote para gerar prova verificavel de um intervalo da trilha."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pedido</TableHead>
                  <TableHead>Intervalo</TableHead>
                  <TableHead>Registros</TableHead>
                  <TableHead>Manifesto</TableHead>
                  <TableHead>Situacao</TableHead>
                  <TableHead>Criado</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {exports.map((item) => {
                  const tom = TOM_BADGE[item.status];
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="font-medium">{item.title}</div>
                        <div className="text-muted-foreground text-xs">{item.reason}</div>
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap">
                        {item.scope_from_seq}..{item.scope_to_seq}
                      </TableCell>
                      <TableCell>{item.item_count}</TableCell>
                      <TableCell className="font-mono text-xs">
                        {hashCurto(item.manifest_hash)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={tom.variant} className="inline-flex items-center gap-1">
                          {item.status === "verificado" && <CheckCircle2 className="h-3 w-3" />}
                          {item.status === "adulterado" && <AlertTriangle className="h-3 w-3" />}
                          {tom.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                        {dataHora(item.created_at)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleVerify(item.id)}
                            disabled={verifyExport.isPending}
                          >
                            <RefreshCw className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleDownload(item)}>
                            <Download className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Investigacao forense em duas frentes: o pacote de custodia prova que a trilha
 * nao foi alterada; o caso diz quem tratou o incidente e como terminou. As duas
 * abas usam a mesma trilha imutavel por baixo.
 */
export default function ForensicsPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <FileSearch className="h-6 w-6" />
          Investigacao Forense
        </h1>
        <p className="text-muted-foreground text-sm">
          Envelope auditavel sobre a trilha imutavel e o caso que agrupa os eventos de um incidente
          sob um responsavel e um prazo. O hash e calculado pelo banco a partir dos registros reais
          — quem recebe o pacote consegue reconferir sem acesso ao sistema.
        </p>
      </div>

      <Tabs defaultValue="custodia" className="space-y-4">
        <TabsList>
          <TabsTrigger value="custodia">Custodia</TabsTrigger>
          <TabsTrigger value="casos">Casos</TabsTrigger>
        </TabsList>
        <TabsContent value="custodia">
          <CustodiaTab />
        </TabsContent>
        <TabsContent value="casos">
          <ForensicCasesTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
