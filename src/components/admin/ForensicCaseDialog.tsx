import { FileCheck2, Link2, Save } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Textarea } from "@/components/ui/textarea";
import {
  CASE_ACTION_LABEL,
  CASE_SOURCE_LABEL,
  CASE_STATUS_LABEL,
  useAddCaseEvent,
  useForensicCase,
  useUpdateForensicCase,
  type ForensicCaseDetail,
  type ForensicCaseStatus,
} from "@/hooks/useForensicCases";
import { useIssueForensicReport } from "@/hooks/useIssueForensicReport";

const dataHora = (iso: string | null) =>
  iso ? format(new Date(iso), "dd/MM/yyyy HH:mm") : "sem data";

function Andamento({ caso }: { caso: ForensicCaseDetail }) {
  const atualizar = useUpdateForensicCase();
  const [status, setStatus] = useState<ForensicCaseStatus>(caso.status);
  const [conclusao, setConclusao] = useState(caso.resolution ?? "");
  const texto = conclusao.trim();
  const faltaConclusao = status === "closed" && !texto;
  const mudou = status !== caso.status || texto !== (caso.resolution ?? "");

  return (
    <section className="space-y-3" aria-labelledby="fcd-andamento">
      <h3 id="fcd-andamento" className="font-medium">
        Andamento
      </h3>
      <div className="space-y-1">
        <Label htmlFor="fcd-status">Situação</Label>
        <Select value={status} onValueChange={(v) => setStatus(v as ForensicCaseStatus)}>
          <SelectTrigger id="fcd-status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(CASE_STATUS_LABEL).map(([valor, rotulo]) => (
              <SelectItem key={valor} value={valor}>
                {rotulo}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="fcd-conclusao">Conclusão</Label>
        <Textarea
          id="fcd-conclusao"
          rows={3}
          value={conclusao}
          onChange={(e) => setConclusao(e.target.value)}
          placeholder="O que foi apurado e qual providência foi tomada"
          aria-invalid={faltaConclusao}
          aria-describedby={faltaConclusao ? "fcd-conclusao-erro" : undefined}
        />
        {faltaConclusao && (
          <p id="fcd-conclusao-erro" className="text-destructive text-sm">
            Escreva a conclusão para encerrar o caso.
          </p>
        )}
      </div>
      <Button
        // A situacao so vai quando muda: reenviar "closed" regravaria a data de encerramento.
        onClick={() =>
          atualizar.mutate({
            id: caso.id,
            resolution: texto || null,
            ...(status !== caso.status && { status }),
          })
        }
        disabled={!mudou || faltaConclusao || atualizar.isPending}
      >
        <Save className="h-4 w-4" />
        {atualizar.isPending ? "Salvando…" : "Salvar andamento"}
      </Button>
    </section>
  );
}

function Eventos({ caso }: { caso: ForensicCaseDetail }) {
  const vincular = useAddCaseEvent();
  const [fonte, setFonte] = useState("security_violation");
  const [idDoEvento, setIdDoEvento] = useState("");

  return (
    <section className="space-y-3" aria-labelledby="fcd-eventos">
      <h3 id="fcd-eventos" className="font-medium">
        Eventos vinculados ({caso.events.length})
      </h3>
      {caso.events.length === 0 ? (
        <p className="text-muted-foreground text-sm">Nenhum evento vinculado a este caso.</p>
      ) : (
        <ul className="space-y-1 text-sm">
          {caso.events.map((e) => (
            <li key={e.id} className="flex justify-between gap-3">
              <span className="min-w-0 break-words">
                {CASE_SOURCE_LABEL[e.source] ?? e.source}: {e.label ?? e.source_id}
              </span>
              <span className="text-muted-foreground shrink-0">{dataHora(e.occurred_at)}</span>
            </li>
          ))}
        </ul>
      )}
      {caso.status !== "closed" && (
        <form
          className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            vincular.mutate(
              { caseId: caso.id, source: fonte, sourceId: idDoEvento.trim() },
              { onSuccess: () => setIdDoEvento("") }
            );
          }}
        >
          <div className="space-y-1">
            <Label htmlFor="fcd-fonte">Tipo do evento</Label>
            <Select value={fonte} onValueChange={setFonte}>
              <SelectTrigger id="fcd-fonte">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CASE_SOURCE_LABEL).map(([valor, rotulo]) => (
                  <SelectItem key={valor} value={valor}>
                    {rotulo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="fcd-evento">ID do evento</Label>
            <Input
              id="fcd-evento"
              value={idDoEvento}
              onChange={(e) => setIdDoEvento(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            variant="outline"
            disabled={!idDoEvento.trim() || vincular.isPending}
          >
            <Link2 className="h-4 w-4" />
            {vincular.isPending ? "Vinculando…" : "Vincular"}
          </Button>
        </form>
      )}
    </section>
  );
}

/** Detalhe do caso: andamento, eventos, histórico e emissão do laudo. */
export function ForensicCaseDialog({
  caseId,
  onClose,
}: {
  caseId: string | null;
  onClose: () => void;
}) {
  const { data: caso, isLoading, error } = useForensicCase(caseId ?? undefined);
  const emitir = useIssueForensicReport();

  return (
    <Dialog open={caseId !== null} onOpenChange={(aberto) => !aberto && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{caso?.title ?? "Caso forense"}</DialogTitle>
          <DialogDescription>
            {caso?.summary ?? "Andamento, eventos e laudo do caso."}
          </DialogDescription>
        </DialogHeader>
        {isLoading && <Skeleton className="h-64 w-full" />}
        {error && (
          <p role="alert" className="text-destructive text-sm">
            Não foi possível carregar o caso: {error.message}
          </p>
        )}
        {caso && (
          <div className="space-y-6">
            <Andamento key={`${caso.id}:${caso.status}:${caso.resolution ?? ""}`} caso={caso} />
            <Eventos caso={caso} />
            <section className="space-y-2" aria-labelledby="fcd-historico">
              <h3 id="fcd-historico" className="font-medium">
                Histórico
              </h3>
              <ul className="space-y-1 text-sm">
                {caso.activity.map((a) => (
                  <li key={a.id} className="flex justify-between gap-3">
                    <span>{CASE_ACTION_LABEL[a.action] ?? a.action}</span>
                    <span className="text-muted-foreground shrink-0">{dataHora(a.created_at)}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="space-y-2 border-t pt-4">
              <Button onClick={() => emitir.mutate(caso.id)} disabled={emitir.isPending}>
                <FileCheck2 className="h-4 w-4" />
                {emitir.isPending ? "Emitindo…" : "Emitir laudo"}
              </Button>
              <p className="text-muted-foreground text-sm">
                Baixa um PDF com código e QR code. A emissão fica registrada no histórico.
              </p>
            </section>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
