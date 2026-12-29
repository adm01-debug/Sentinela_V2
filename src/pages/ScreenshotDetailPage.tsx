import { useState } from "react";
import { useParams } from "react-router-dom";
import { Download, Clock, Monitor, User } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useScreenshot } from "@/hooks/useScreenshots";
import { Lightbox } from "@/components/ui/Lightbox";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorEmptyState } from "@/components/EmptyStates";

export default function ScreenshotDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: screenshot, isLoading, isError, refetch } = useScreenshot(id!);
  const [lightboxAberto, setLightboxAberto] = useState(false);

  if (isLoading)
    return (
      <div className="space-y-6">
        <Skeleton className="h-96" />
      </div>
    );
  if (isError)
    return (
      <ErrorEmptyState
        title="Não foi possível carregar a captura"
        errorMessage="Os dados desta captura de tela não puderam ser carregados agora."
        onRetry={() => void refetch()}
      />
    );
  if (!screenshot) return <div>Captura de tela não encontrada</div>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Captura de tela"
        description={screenshot.employee_name}
        actions={
          <a href={screenshot.url} download>
            <Button>
              <Download className="mr-2 h-4 w-4" />
              Baixar
            </Button>
          </a>
        }
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <button
            type="button"
            onClick={() => setLightboxAberto(true)}
            className="focus-visible:ring-ring block w-full cursor-zoom-in rounded-lg focus:outline-none focus-visible:ring-2"
            aria-label="Ampliar captura de tela"
          >
            <img
              src={screenshot.url}
              alt={`Captura de tela de ${screenshot.employee_name}`}
              className="w-full rounded-lg shadow-lg"
            />
          </button>
        </div>
        <Card>
          <CardContent className="space-y-4 pt-4">
            <div className="flex items-center gap-2">
              <User className="text-muted-foreground h-4 w-4" />
              <span className="font-medium">{screenshot.employee_name}</span>
            </div>
            <div className="flex items-center gap-2">
              <Monitor className="text-muted-foreground h-4 w-4" />
              <span>{screenshot.app_name || "N/A"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="text-muted-foreground h-4 w-4" />
              <span>{format(new Date(screenshot.captured_at), "dd/MM/yyyy HH:mm:ss")}</span>
            </div>
          </CardContent>
        </Card>
      </div>
      <Lightbox
        open={lightboxAberto}
        onOpenChange={setLightboxAberto}
        initialIndex={0}
        images={[
          {
            src: screenshot.url,
            alt: `Captura de tela de ${screenshot.employee_name}`,
            title: screenshot.app_name ?? undefined,
          },
        ]}
      />
    </div>
  );
}
