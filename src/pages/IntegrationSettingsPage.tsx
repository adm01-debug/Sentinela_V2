import { Plug, Key, Globe, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useIntegrations } from "@/hooks/useIntegrations";
import { Skeleton } from "@/components/ui/skeleton";

const ITEMS = [
  {
    name: "Chaves de API",
    desc: "Gerencie chaves de API do desktop agent",
    icon: Key,
    path: "/settings/api",
    type: "api",
  },
  {
    name: "Webhooks",
    desc: "Configure endpoints de notificação",
    icon: Globe,
    path: "/integrations/webhooks",
    type: "webhook",
  },
  {
    name: "WhatsApp",
    desc: "Alertas via WhatsApp Business",
    icon: MessageCircle,
    path: "/integrations/whatsapp",
    type: "whatsapp",
  },
  {
    name: "Integrações",
    desc: "Todas as integrações disponíveis",
    icon: Plug,
    path: "/integrations",
    type: "all",
  },
];

export default function IntegrationSettingsPage() {
  const navigate = useNavigate();
  const { integrations, isLoading, error, refetch } = useIntegrations();

  const getStatus = (type) => {
    if (type === "api" || type === "all") return "configured";
    const items = integrations.filter((i) => i.type === type);
    return items.some((i) => i.enabled) ? "configured" : "available";
  };

  return (
    <div className="space-y-6">
      <PageHeader
        showBackButton={false}
        title="Integrações"
        description="Gerencie conexões do sistema"
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {ITEMS.map((item) => {
          const status = getStatus(item.type);
          return (
            <Card key={item.name} className="transition-shadow hover:shadow-md">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <item.icon className="text-primary h-5 w-5" />
                    {item.name}
                  </CardTitle>
                  {isLoading ? (
                    <Skeleton className="h-5 w-20" />
                  ) : (
                    <Badge variant={status === "configured" ? "default" : "outline"}>
                      {status === "configured" ? "Configurado" : "Disponível"}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-3 text-sm">{item.desc}</p>
                <Button variant="outline" size="sm" onClick={() => navigate(item.path)}>
                  Gerenciar
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
      {error && !isLoading ? (
        <ErrorEmptyState
          title="Não foi possível carregar o estado das integrações"
          errorMessage={error instanceof Error ? error.message : undefined}
          onRetry={() => void refetch()}
        />
      ) : null}
    </div>
  );
}

export { IntegrationSettingsPage };
