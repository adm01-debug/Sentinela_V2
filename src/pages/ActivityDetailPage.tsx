import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, Monitor, Keyboard, Mouse, Calendar } from "lucide-react";
import { format, isValid } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useActivity } from "@/hooks/useActivities";
import { ErrorEmptyState } from "@/components/EmptyStates";

export default function ActivityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: activity, isLoading, isError, refetch } = useActivity(id!);

  if (isLoading)
    return (
      <div className="space-y-6">
        <Skeleton className="h-96" />
      </div>
    );
  if (isError)
    return (
      <ErrorEmptyState
        title="Não foi possível carregar a atividade"
        errorMessage="Os detalhes desta atividade não puderam ser carregados agora."
        onRetry={() => void refetch()}
      />
    );
  if (!activity) return <div>Atividade não encontrada</div>;

  const timestamp = new Date(activity.timestamp);
  const formattedDate = isValid(timestamp)
    ? format(timestamp, "PPP 'às' HH:mm", { locale: ptBR })
    : "Data indisponível";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Detalhes da Atividade"
        actions={
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Informações Gerais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <Monitor className="text-muted-foreground h-4 w-4" />
              <span className="font-medium">Aplicação:</span>
              {activity.application || "N/A"}
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="text-muted-foreground h-4 w-4" />
              <span className="font-medium">Data:</span>
              {formattedDate}
            </div>
            <div className="flex items-center gap-2">
              <Clock className="text-muted-foreground h-4 w-4" />
              <span className="font-medium">Duração:</span>
              {Math.round((activity.duration || 0) / 60)} minutos
            </div>
            <div>
              <span className="font-medium">Produtivo:</span>
              <Badge className="ml-2" variant={activity.productive ? "default" : "secondary"}>
                {activity.productive ? "Sim" : "Não"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Métricas de Atividade</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <Keyboard className="text-muted-foreground h-4 w-4" />
              <span className="font-medium">Teclas digitadas:</span>
              {activity.keystrokes || 0}
            </div>
            <div className="flex items-center gap-2">
              <Mouse className="text-muted-foreground h-4 w-4" />
              <span className="font-medium">Título:</span>
              {activity.title || "N/A"}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
