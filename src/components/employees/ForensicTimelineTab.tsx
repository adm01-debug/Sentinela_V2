import { useMemo, useState } from "react";
import { format } from "date-fns";
import { AlertTriangle, Activity, FileWarning, ScanEye, ShieldAlert, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/Skeleton";
import { EmptyState } from "@/components/EmptyState";
import {
  useForensicTimeline,
  type ForensicEvent,
  type ForensicSource,
} from "@/hooks/useForensicTimeline";
import type { BadgeVariant } from "@/lib/severity";
import { SEVERITY_BADGE_VARIANT, severityLabel } from "@/lib/severity";

const FONTES: { key: ForensicSource; label: string; icon: typeof Activity }[] = [
  { key: "acoes", label: "Cadastro", icon: Activity },
  { key: "infracoes", label: "Infrações", icon: AlertTriangle },
  { key: "dlp", label: "DLP", icon: FileWarning },
  { key: "capturas", label: "Capturas", icon: ScanEye },
  { key: "sessoes", label: "Sessões", icon: ShieldAlert },
];

const TOM_SEVERIDADE: Record<string, BadgeVariant> = SEVERITY_BADGE_VARIANT;
function GrupoEvento({ evento, nomeFonte }: { evento: ForensicEvent; nomeFonte: string }) {
  return (
    <li className="relative pl-6">
      <span className="bg-border absolute top-2 left-0 h-2 w-2 -translate-x-1/2 rounded-full" />
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground w-36 shrink-0 font-mono text-xs">
          {format(new Date(evento.quando), "dd/MM/yyyy HH:mm")}
        </span>
        <Badge variant="secondary" className="text-[10px]">
          {nomeFonte}
        </Badge>
        {evento.severidade && (
          <Badge variant={TOM_SEVERIDADE[evento.severidade]} className="text-[10px]">
            {severityLabel(evento.severidade)}
          </Badge>
        )}
        <span className="text-sm font-medium">{evento.titulo}</span>
      </div>
      {evento.detalhe && (
        <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs">{evento.detalhe}</p>
      )}
    </li>
  );
}

/**
 * Linha do tempo forense: junta cadastro, infrações, DLP, capturas e sessões do
 * colaborador em ordem cronológica. As abas separadas continuam existindo; esta
 * é a visão de investigação, que responde "o que aconteceu, e em que ordem".
 */
export function ForensicTimelineTab({
  employeeId,
  employeeName,
}: {
  employeeId: string;
  employeeName?: string | null;
}) {
  const { data, isLoading, isError, error } = useForensicTimeline(
    employeeId,
    employeeName ?? undefined
  );
  const [filtro, setFiltro] = useState<ForensicSource | "todas">("todas");

  const eventos = useMemo(() => {
    const todos = data?.eventos ?? [];
    return filtro === "todas" ? todos : todos.filter((e) => e.fonte === filtro);
  }, [data, filtro]);

  const semNome = !employeeName;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant={filtro === "todas" ? "default" : "outline"}
          onClick={() => setFiltro("todas")}
        >
          Tudo
        </Button>
        {FONTES.map(({ key, label, icon: Icon }) => (
          <Button
            key={key}
            size="sm"
            variant={filtro === key ? "default" : "outline"}
            onClick={() => setFiltro(key)}
          >
            <Icon className="mr-1 h-3 w-3" />
            {label}
          </Button>
        ))}
      </div>

      {(data?.falhas.length ?? 0) > 0 && (
        <div className="border-destructive/40 bg-destructive/5 flex items-start gap-2 rounded-md border p-3 text-sm">
          <AlertTriangle className="text-destructive mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {data!.falhas.length} fonte(s) não responderam ({data!.falhas[0]}). A linha do tempo
            abaixo está incompleta — o histórico é só das fontes que abriram.
          </span>
        </div>
      )}

      {semNome && (
        <div className="bg-muted/40 flex items-start gap-2 rounded-md border p-3 text-sm">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Este colaborador não tem nome no cadastro, e as fontes de segurança (
            <code className="text-xs">security_violations</code>,{" "}
            <code className="text-xs">dlp_incidents</code>,{" "}
            <code className="text-xs">screen_captures</code>) se ligam ao evento pelo nome. Só as
            ações de cadastro aparecem aqui até o nome ser preenchido.
          </span>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-destructive text-sm">
          Não foi possível montar a linha do tempo:{" "}
          {error instanceof Error ? error.message : String(error)}
        </p>
      ) : eventos.length === 0 ? (
        <EmptyState
          icon={ScanEye}
          title="Nada registrado"
          description="Nenhuma fonte tem evento para este colaborador no período consultado."
        />
      ) : (
        <ul className="relative space-y-3 border-l pl-1">
          {eventos.map((evento) => (
            <GrupoEvento
              key={evento.id}
              evento={evento}
              nomeFonte={FONTES.find((f) => f.key === evento.fonte)?.label ?? evento.fonte}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
