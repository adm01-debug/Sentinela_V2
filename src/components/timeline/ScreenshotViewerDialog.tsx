import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/Skeleton";
import { Badge } from "@/components/ui/badge";
import { useScreenshot } from "@/hooks/useScreenshots";

interface Props {
  screenshotId: string | null;
  onOpenChange: (open: boolean) => void;
}

/**
 * Lia `capture_url` direto num `<img src>`. Essa coluna guarda duas coisas
 * diferentes em produção: linha antiga tem URL completa, e a linha que o
 * `agent-collector` grava tem CAMINHO no bucket privado
 * (`<employee>/<chave>/<timestamp>.jpg`) — precisa de URL assinada antes de
 * abrir no navegador. Toda captura do agente (a maioria, hoje) aparecia como
 * imagem quebrada. `useScreenshot` já resolve isso (mesma lógica usada em
 * `ScreenshotDetailPage`); aqui só se reaproveita.
 */
export function ScreenshotViewerDialog({ screenshotId, onOpenChange }: Props) {
  const open = !!screenshotId;
  const { data, isLoading } = useScreenshot(screenshotId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{data?.window_title ?? data?.app_name ?? "Screenshot"}</DialogTitle>
          <DialogDescription>
            {data
              ? `${data.employee_name} • ${format(new Date(data.captured_at), "dd/MM/yyyy HH:mm:ss", { locale: ptBR })}`
              : "Carregando detalhes..."}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <Skeleton className="h-96 w-full" />
        ) : !data ? (
          <div className="text-muted-foreground p-8 text-center">Screenshot não encontrado.</div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {data.app_name && <Badge variant="secondary">{data.app_name}</Badge>}
              {data.device && <Badge variant="outline">{data.device}</Badge>}
            </div>
            <div className="bg-muted overflow-hidden rounded-lg border">
              <img
                src={data.url}
                alt={data.window_title ?? "Screenshot"}
                className="h-auto max-h-[60vh] w-full object-contain"
                loading="lazy"
              />
            </div>
            {data.extracted_text && (
              <div className="bg-card rounded-lg border p-3">
                <div className="text-muted-foreground mb-1 text-xs font-semibold">
                  Texto extraído (OCR)
                </div>
                <pre className="text-foreground max-h-40 overflow-auto text-xs whitespace-pre-wrap">
                  {data.extracted_text}
                </pre>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
