import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, formatDistanceStrict } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  AlertTriangle,
  Camera,
  Image as ImageIcon,
  MapPin,
  Monitor,
  Shield,
  Target,
  Clock,
  ExternalLink,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/Skeleton";
import { supabase } from "@/integrations/supabase/client";
import { resolveDisplayUrls } from "@/hooks/useScreenshots";
import { cn } from "@/lib/utils";
import { SEVERITY_CLASS, severityLabel } from "@/lib/severity";
import { violationStatusLabel, violationTypeLabel } from "@/lib/violation-labels";

interface Props {
  violationId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Janela em minutos ao redor da violação. Default 30. */
  windowMinutes?: number;
}

interface ViolationRow {
  id: string;
  employee_name: string | null;
  policy_name: string | null;
  violation_type: string | null;
  severity: string | null;
  description: string | null;
  device: string | null;
  ip_address: string | null;
  created_at: string;
  screenshot_url: string | null;
  location: string | null;
  status: string | null;
  resolution_notes: string | null;
}

interface CaptureRow {
  id: string;
  captured_at: string;
  capture_url: string | null;
  app_name: string | null;
  window_title: string | null;
  extracted_text: string | null;
}

interface RelatedViolationRow {
  id: string;
  created_at: string;
  violation_type: string | null;
  severity: string | null;
  description: string | null;
  policy_name: string | null;
}

type TimelineEvent =
  | {
      kind: "violation-main";
      at: string;
      violation: ViolationRow;
    }
  | {
      kind: "violation-related";
      at: string;
      violation: RelatedViolationRow;
    }
  | {
      kind: "capture";
      at: string;
      capture: CaptureRow;
    };

const severityTone: Record<string, string> = SEVERITY_CLASS;
function formatTime(iso: string) {
  return format(new Date(iso), "HH:mm:ss", { locale: ptBR });
}

function formatFull(iso: string) {
  return format(new Date(iso), "dd/MM/yyyy 'às' HH:mm:ss", { locale: ptBR });
}

function offsetLabel(anchor: string, at: string) {
  const a = new Date(anchor).getTime();
  const b = new Date(at).getTime();
  if (a === b) return "evento central";
  const dist = formatDistanceStrict(new Date(b), new Date(a), { locale: ptBR });
  return b > a ? `+${dist}` : `−${dist}`;
}

/**
 * Timeline detalhada de uma violação: sequência cronológica de screenshots,
 * violações correlatas do mesmo funcionário e evidências ao redor do evento.
 */
export function ViolationTimelineDialog({
  violationId,
  open,
  onOpenChange,
  windowMinutes = 30,
}: Props) {
  const [selectedCapture, setSelectedCapture] = useState<CaptureRow | null>(null);

  const violationQuery = useQuery({
    queryKey: ["violation-timeline", "main", violationId],
    enabled: !!violationId && open,
    staleTime: 60_000,
    queryFn: async (): Promise<ViolationRow | null> => {
      if (!violationId) return null;
      const { data, error } = await supabase
        .from("security_violations")
        .select(
          "id, employee_name, policy_name, violation_type, severity, description, device, ip_address, created_at, screenshot_url, location, status, resolution_notes"
        )
        .eq("id", violationId)
        .maybeSingle();
      if (error) throw error;
      return (data as ViolationRow | null) ?? null;
    },
  });

  const main = violationQuery.data;
  const employeeName = main?.employee_name ?? null;
  const anchor = main?.created_at ?? null;

  const correlationQuery = useQuery({
    queryKey: [
      "violation-timeline",
      "correlations",
      violationId,
      employeeName,
      anchor,
      windowMinutes,
    ],
    enabled: !!main && !!employeeName && !!anchor && open,
    staleTime: 60_000,
    queryFn: async () => {
      const anchorDate = new Date(anchor as string);
      const start = new Date(anchorDate.getTime() - windowMinutes * 60_000).toISOString();
      const end = new Date(anchorDate.getTime() + windowMinutes * 60_000).toISOString();

      const [capsRes, relRes] = await Promise.all([
        supabase
          .from("screen_captures")
          .select("id, captured_at, capture_url, app_name, window_title, extracted_text")
          .eq("employee_name", employeeName as string)
          .gte("captured_at", start)
          .lte("captured_at", end)
          .order("captured_at", { ascending: true })
          .limit(50),
        supabase
          .from("security_violations")
          .select("id, created_at, violation_type, severity, description, policy_name")
          .eq("employee_name", employeeName as string)
          .neq("id", violationId as string)
          .gte("created_at", start)
          .lte("created_at", end)
          .order("created_at", { ascending: true })
          .limit(50),
      ]);
      if (capsRes.error) throw capsRes.error;
      if (relRes.error) throw relRes.error;

      const capturas = (capsRes.data ?? []) as CaptureRow[];
      // `capture_url` guarda URL completa (linha antiga) OU caminho no bucket
      // privado (linha do agent-collector, a maioria hoje) — o resto deste
      // componente usa o valor direto num `<img src>`, que so funciona no
      // primeiro caso. Resolvido em lote antes de virar estado da query.
      const resolvidas = await resolveDisplayUrls(capturas.map((c) => c.capture_url));

      return {
        captures: capturas.map((c) => ({
          ...c,
          capture_url: resolvidas.get((c.capture_url ?? "").trim()) ?? null,
        })),
        related: (relRes.data ?? []) as RelatedViolationRow[],
      };
    },
  });

  const events: TimelineEvent[] = useMemo(() => {
    if (!main) return [];
    const list: TimelineEvent[] = [
      { kind: "violation-main", at: main.created_at, violation: main },
    ];
    for (const c of correlationQuery.data?.captures ?? []) {
      list.push({ kind: "capture", at: c.captured_at, capture: c });
    }
    for (const v of correlationQuery.data?.related ?? []) {
      list.push({ kind: "violation-related", at: v.created_at, violation: v });
    }
    list.sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
    return list;
  }, [main, correlationQuery.data]);

  const isLoading = violationQuery.isLoading || (!!main && correlationQuery.isLoading);
  const captureCount = correlationQuery.data?.captures.length ?? 0;
  const relatedCount = correlationQuery.data?.related.length ?? 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] max-w-4xl flex-col overflow-hidden">
        <DialogHeader className="shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Target className="text-destructive h-5 w-5" />
            Timeline da violação
          </DialogTitle>
          <DialogDescription>
            Sequência cronológica de eventos e evidências ao redor do incidente (±{windowMinutes}{" "}
            min).
          </DialogDescription>
        </DialogHeader>

        {isLoading && !main ? (
          <div className="space-y-3">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : !main ? (
          <div className="text-muted-foreground py-8 text-center text-sm">
            Violação não encontrada.
          </div>
        ) : (
          <div className="flex-1 space-y-5 overflow-y-auto pr-1">
            {/* Header meta */}
            <div className="bg-card space-y-3 rounded-md border p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className={severityTone[main.severity ?? "medium"] ?? severityTone.medium}>
                  {severityLabel(main.severity ?? "medium")}
                </Badge>
                {main.status && (
                  <Badge variant="outline">{violationStatusLabel(main.status)}</Badge>
                )}
                {main.violation_type && (
                  <Badge variant="secondary" className="gap-1">
                    <Shield className="h-3 w-3" /> {violationTypeLabel(main.violation_type)}
                  </Badge>
                )}
                <span className="text-muted-foreground ml-auto text-xs">
                  {formatFull(main.created_at)}
                </span>
              </div>
              {main.policy_name && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Política violada: </span>
                  <span className="text-foreground font-medium">{main.policy_name}</span>
                </div>
              )}
              <div className="text-muted-foreground grid gap-2 text-xs sm:grid-cols-4">
                {main.employee_name && (
                  <div>
                    <div className="tracking-wide uppercase">Funcionário</div>
                    <div className="text-foreground font-medium">{main.employee_name}</div>
                  </div>
                )}
                {main.device && (
                  <div className="flex items-start gap-1.5">
                    <Monitor className="mt-0.5 h-3.5 w-3.5" />
                    <div>
                      <div className="tracking-wide uppercase">Dispositivo</div>
                      <div className="text-foreground font-medium">{main.device}</div>
                    </div>
                  </div>
                )}
                {main.ip_address && (
                  <div>
                    <div className="tracking-wide uppercase">IP</div>
                    <div className="text-foreground font-mono">{main.ip_address}</div>
                  </div>
                )}
                {main.location && (
                  <div className="flex items-start gap-1.5">
                    <MapPin className="mt-0.5 h-3.5 w-3.5" />
                    <div>
                      <div className="tracking-wide uppercase">Localização</div>
                      <div className="text-foreground font-medium">{main.location}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Resumo correlações */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatChip
                icon={Camera}
                label="Capturas de tela"
                value={captureCount}
                tone="primary"
              />
              <StatChip
                icon={AlertTriangle}
                label="Violações correlatas"
                value={relatedCount}
                tone="destructive"
              />
              <StatChip icon={Clock} label="Janela" value={`±${windowMinutes}m`} tone="muted" />
              <StatChip icon={Target} label="Eventos" value={events.length} tone="success" />
            </div>

            {/* Timeline */}
            <div className="relative">
              <div className="bg-border absolute top-0 bottom-0 left-4 w-px" aria-hidden />
              <ol className="space-y-3">
                {events.map((ev, idx) => (
                  <TimelineItem
                    key={`${ev.kind}-${idx}-${ev.at}`}
                    event={ev}
                    anchor={main.created_at}
                    onOpenCapture={(c) => setSelectedCapture(c)}
                  />
                ))}
              </ol>
            </div>

            {main.resolution_notes && (
              <div className="border-success/30 bg-success/5 rounded-md border p-3">
                <div className="text-success text-xs font-medium">Notas de resolução</div>
                <p className="text-foreground mt-1 text-sm whitespace-pre-wrap">
                  {main.resolution_notes}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Screenshot expandido inline */}
        {selectedCapture && (
          <Dialog open={!!selectedCapture} onOpenChange={(o) => !o && setSelectedCapture(null)}>
            <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-base">
                  <Camera className="text-primary h-4 w-4" />
                  {selectedCapture.app_name ?? "Captura de tela"}
                </DialogTitle>
                <DialogDescription>
                  {formatFull(selectedCapture.captured_at)}
                  {selectedCapture.window_title ? ` — ${selectedCapture.window_title}` : ""}
                </DialogDescription>
              </DialogHeader>
              {selectedCapture.capture_url ? (
                <img
                  src={selectedCapture.capture_url}
                  alt={`Captura ${selectedCapture.app_name ?? ""}`}
                  className="bg-muted max-h-[65vh] w-full rounded-sm border object-contain"
                  loading="lazy"
                />
              ) : (
                <div className="text-muted-foreground py-8 text-center text-sm">
                  Captura indisponível.
                </div>
              )}
              {selectedCapture.extracted_text && (
                <div className="bg-muted/30 text-muted-foreground max-h-40 overflow-y-auto rounded-sm border p-3 text-xs whitespace-pre-wrap">
                  <div className="text-foreground mb-1 font-medium">OCR</div>
                  {selectedCapture.extracted_text}
                </div>
              )}
            </DialogContent>
          </Dialog>
        )}
      </DialogContent>
    </Dialog>
  );
}

function StatChip({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Camera;
  label: string;
  value: number | string;
  tone: "primary" | "destructive" | "muted" | "success";
}) {
  const toneClass =
    tone === "primary"
      ? "text-primary"
      : tone === "destructive"
        ? "text-destructive"
        : tone === "success"
          ? "text-success"
          : "text-muted-foreground";
  return (
    <div className="bg-card flex items-center gap-2 rounded-md border px-3 py-2">
      <Icon className={cn("h-4 w-4", toneClass)} />
      <div className="min-w-0">
        <div className="text-muted-foreground text-xs tracking-wide uppercase">{label}</div>
        <div className="text-foreground text-sm font-semibold">{value}</div>
      </div>
    </div>
  );
}

function TimelineItem({
  event,
  anchor,
  onOpenCapture,
}: {
  event: TimelineEvent;
  anchor: string;
  onOpenCapture: (c: CaptureRow) => void;
}) {
  const time = formatTime(event.at);
  const offset = offsetLabel(anchor, event.at);

  if (event.kind === "violation-main") {
    return (
      <li className="relative pl-10">
        <span className="bg-destructive ring-destructive/20 absolute top-2 left-2 flex h-5 w-5 items-center justify-center rounded-full ring-4">
          <Target className="text-destructive-foreground h-3 w-3" />
        </span>
        <div className="border-destructive/40 bg-destructive/5 rounded-md border-2 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-foreground text-sm font-semibold">
              {violationTypeLabel(event.violation.violation_type)}
            </div>
            <span className="text-muted-foreground font-mono text-xs">
              {time} · {offset}
            </span>
          </div>
          {event.violation.description && (
            <p className="text-muted-foreground mt-1 line-clamp-2 text-sm">
              {event.violation.description}
            </p>
          )}
          {event.violation.screenshot_url && (
            <a
              href={event.violation.screenshot_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary mt-2 inline-flex items-center gap-1 text-xs hover:underline"
            >
              <ImageIcon className="h-3 w-3" /> Ver screenshot da violação
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </li>
    );
  }

  if (event.kind === "violation-related") {
    return (
      <li className="relative pl-10">
        <span className="bg-warning ring-warning/20 absolute top-2 left-2 flex h-5 w-5 items-center justify-center rounded-full ring-4">
          <AlertTriangle className="text-warning-foreground h-3 w-3" />
        </span>
        <div className="bg-warning/5 rounded-md border p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-foreground text-sm font-medium">
              Violação correlata: {violationTypeLabel(event.violation.violation_type)}
            </div>
            <span className="text-muted-foreground font-mono text-xs">
              {time} · {offset}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
            {event.violation.severity && (
              <Badge className={severityTone[event.violation.severity] ?? severityTone.medium}>
                {severityLabel(event.violation.severity)}
              </Badge>
            )}
            {event.violation.policy_name && (
              <span className="text-muted-foreground">{event.violation.policy_name}</span>
            )}
          </div>
          {event.violation.description && (
            <p className="text-muted-foreground mt-1 line-clamp-2 text-sm">
              {event.violation.description}
            </p>
          )}
        </div>
      </li>
    );
  }

  // capture
  const cap = event.capture;
  return (
    <li className="relative pl-10">
      <span className="bg-primary ring-primary/15 absolute top-2 left-2 flex h-5 w-5 items-center justify-center rounded-full ring-4">
        <Camera className="text-primary-foreground h-3 w-3" />
      </span>
      <div className="bg-card flex gap-3 rounded-md border p-3">
        {cap.capture_url ? (
          <button
            type="button"
            onClick={() => onOpenCapture(cap)}
            className="bg-muted focus-visible:ring-primary shrink-0 overflow-hidden rounded-sm border focus-visible:ring-2 focus-visible:outline-none"
            aria-label="Ampliar captura"
          >
            <img
              src={cap.capture_url}
              alt={cap.app_name ?? "Captura"}
              className="h-16 w-24 object-cover"
              loading="lazy"
            />
          </button>
        ) : (
          <div className="bg-muted text-muted-foreground flex h-16 w-24 shrink-0 items-center justify-center rounded-sm border">
            <ImageIcon className="h-5 w-5" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="text-foreground truncate text-sm font-medium">
              {cap.app_name ?? "Captura de tela"}
            </div>
            <span className="text-muted-foreground shrink-0 font-mono text-xs">
              {time} · {offset}
            </span>
          </div>
          {cap.window_title && (
            <div className="text-muted-foreground truncate text-xs">{cap.window_title}</div>
          )}
          {cap.extracted_text && (
            <div className="text-muted-foreground mt-1 line-clamp-2 text-xs">
              {cap.extracted_text}
            </div>
          )}
          {cap.capture_url && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onOpenCapture(cap)}
              className="mt-1 px-2 text-xs"
            >
              Ampliar
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}
