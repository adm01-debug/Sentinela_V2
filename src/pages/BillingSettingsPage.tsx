import { Check, X, Mail } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSubscription } from "@/hooks/useSubscription";
import {
  PLAN_REQUEST_STATUS_LABEL,
  type PlanKey as PlanRequestKey,
  usePlanChangeRequests,
} from "@/hooks/usePlanChangeRequests";
import { label, PLAN } from "@/constants/labels";

type PlanKey = "free" | "starter" | "professional" | "enterprise";

interface Plan {
  key: PlanKey;
  name: string;
  tagline: string;
  retention: string;
  screenshotRetention: string;
  features: Record<string, boolean | string>;
  highlight?: boolean;
}

const FEATURE_KEYS: Array<{ key: string; label: string }> = [
  { key: "dashboard", label: "Dashboard analítico" },
  { key: "timeline", label: "Linha do tempo detalhada" },
  { key: "schedules", label: "Jornadas de trabalho" },
  { key: "categories", label: "Categorização de aplicações" },
  { key: "station_block", label: "Bloqueio de estação" },
  { key: "screenshots", label: "Captura de tela" },
  { key: "geo", label: "Rastreio por geolocalização" },
  { key: "keystrokes", label: "Análise de teclas/mouse" },
  { key: "sso", label: "Integração SSO (Azure AD)" },
  { key: "api", label: "OpenAPI + Webhooks" },
];

const PLANS: Plan[] = [
  {
    key: "free",
    name: "Free",
    tagline: "Para times pequenos",
    retention: "30 dias",
    screenshotRetention: "1 dia",
    features: {
      dashboard: true,
      timeline: true,
      schedules: true,
      categories: true,
      station_block: false,
      screenshots: true,
      geo: false,
      keystrokes: false,
      sso: false,
      api: false,
    },
  },
  {
    key: "starter",
    name: "Starter",
    tagline: "Times em crescimento",
    retention: "60 dias",
    screenshotRetention: "3 dias",
    features: {
      dashboard: true,
      timeline: true,
      schedules: true,
      categories: true,
      station_block: false,
      screenshots: true,
      geo: false,
      keystrokes: false,
      sso: false,
      api: false,
    },
  },
  {
    key: "professional",
    name: "Professional",
    tagline: "Recursos avançados",
    retention: "90 dias",
    screenshotRetention: "5 dias",
    highlight: true,
    features: {
      dashboard: true,
      timeline: true,
      schedules: true,
      categories: true,
      station_block: true,
      screenshots: true,
      geo: true,
      keystrokes: true,
      sso: true,
      api: true,
    },
  },
  {
    key: "enterprise",
    name: "Enterprise",
    tagline: "Solução corporativa",
    retention: "Customizável",
    screenshotRetention: "Customizável",
    features: {
      dashboard: true,
      timeline: true,
      schedules: true,
      categories: true,
      station_block: true,
      screenshots: true,
      geo: true,
      keystrokes: true,
      sso: true,
      api: true,
    },
  },
];

const PLAN_STATUS_LABEL: Record<string, string> = {
  active: "Ativo",
  trialing: "Em teste",
  past_due: "Pagamento pendente",
  cancelled: "Cancelado",
  inactive: "Inativo",
};

export default function BillingSettingsPage() {
  const { subscription, isLoading } = useSubscription();
  const currentPlan: PlanKey | null = subscription ? (subscription.plan as PlanKey) : null;
  // O pedido de plano e persistido em plan_change_requests (o botao antes so dava toast).
  const { pendingRequest, isSubmitting, requestPlanChange, cancelRequest } =
    usePlanChangeRequests();

  const handleUpgrade = (planKey: PlanKey) => {
    void requestPlanChange({ plan: planKey as PlanRequestKey, currentPlan });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        showBackButton={false}
        title="Planos e Cobrança"
        description="Compare os planos disponíveis e escolha o que atende sua operação."
      />

      {isLoading ? (
        <p className="text-muted-foreground text-sm">Carregando assinatura...</p>
      ) : !subscription ? (
        <Card>
          <CardHeader>
            <CardTitle>Sem assinatura registrada</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            Nenhuma assinatura encontrada para este usuário. Os planos abaixo mostram o que está
            disponível; solicite contato para ativar.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Plano atual
              <Badge variant={subscription.status === "active" ? "default" : "outline"}>
                {PLAN_STATUS_LABEL[subscription.status]}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p className="font-medium">{label(PLAN, subscription.plan)}</p>
            {subscription.currentPeriodEnd && (
              <p className="text-muted-foreground">
                Período atual até{" "}
                {new Date(subscription.currentPeriodEnd).toLocaleDateString("pt-BR")}
                {subscription.cancelAtPeriodEnd && " (não renova)"}
              </p>
            )}
            <p className="text-muted-foreground">
              {subscription.features.length > 0
                ? `${subscription.features.length} recursos inclusos`
                : "Nenhum recurso extra incluso"}
            </p>
          </CardContent>
        </Card>
      )}

      {pendingRequest && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Solicitação em andamento
              <Badge variant="outline">{PLAN_REQUEST_STATUS_LABEL[pendingRequest.status]}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <p>
                Plano solicitado: <strong>{label(PLAN, pendingRequest.requested_plan)}</strong>
              </p>
              <p className="text-muted-foreground">
                Registrada em {new Date(pendingRequest.created_at).toLocaleString("pt-BR")}
              </p>
            </div>
            <Button
              variant="outline"
              disabled={isSubmitting}
              onClick={() => void cancelRequest(pendingRequest.id)}
            >
              Cancelar solicitação
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((plan) => (
          <Card
            key={plan.key}
            className={`relative ${plan.highlight ? "border-primary shadow-lg" : ""}`}
          >
            {plan.highlight && (
              <Badge className="absolute -top-2 left-1/2 -translate-x-1/2">Recomendado</Badge>
            )}
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {plan.name}
                {currentPlan === plan.key && <Badge variant="secondary">Atual</Badge>}
              </CardTitle>
              <p className="text-muted-foreground text-sm">{plan.tagline}</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm">
                <p className="text-muted-foreground">Retenção de dados</p>
                <p className="font-medium">{plan.retention}</p>
              </div>
              <div className="text-sm">
                <p className="text-muted-foreground">Retenção de screenshots</p>
                <p className="font-medium">{plan.screenshotRetention}</p>
              </div>
              <Button
                className="w-full"
                variant={
                  currentPlan === plan.key ? "secondary" : plan.highlight ? "default" : "outline"
                }
                disabled={currentPlan === plan.key || Boolean(pendingRequest) || isSubmitting}
                onClick={() => handleUpgrade(plan.key)}
              >
                {currentPlan === plan.key ? (
                  "Plano atual"
                ) : pendingRequest ? (
                  "Solicitação em aberto"
                ) : (
                  <>
                    <Mail className="mr-2 h-4 w-4" />
                    Solicitar contato
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Comparativo Detalhado</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Recurso</TableHead>
                {PLANS.map((p) => (
                  <TableHead key={p.key} className="text-center">
                    {p.name}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {FEATURE_KEYS.map((f) => (
                <TableRow key={f.key}>
                  <TableCell className="font-medium">{f.label}</TableCell>
                  {PLANS.map((p) => {
                    const v = p.features[f.key];
                    return (
                      <TableCell key={p.key} className="text-center">
                        {typeof v === "boolean" ? (
                          v ? (
                            <Check className="text-success mx-auto h-4 w-4" aria-label="Incluído" />
                          ) : (
                            <X
                              className="text-muted-foreground mx-auto h-4 w-4"
                              aria-label="Não incluído"
                            />
                          )
                        ) : (
                          <span className="text-sm">{v}</span>
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
