import React, { Suspense, memo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Shield, AppWindow, Bell, BellRing, UserCog } from "lucide-react";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PolicyToggle } from "@/components/PolicyToggle";
import { ApplicationRuleRow } from "@/components/ApplicationRuleRow";
import { AddApplicationDialog } from "@/components/AddApplicationDialog";
import { EditApplicationDialog } from "@/components/EditApplicationDialog";
import { SettingsAuditLog } from "@/components/SettingsAuditLog";
import { MFASettings } from "@/components/MFASettings";
import { BrowserPushCard } from "@/components/settings/BrowserPushCard";
import { AlertSettingsPanel } from "@/components/AlertSettingsPanel";
import { PageHeader } from "@/components/layout/PageHeader";
import { type ApplicationRule } from "@/hooks/useSettings";
import { usePolicies } from "@/hooks/usePolicies";
import { useApplicationRules } from "@/hooks/useApplicationRules";
import { type SecurityPolicy, categoryLabels } from "@/data/settingsData";
import { SettingsSkeleton } from "@/components/skeletons/SettingsSkeleton";

import { SearchInput } from "@/components/ui/SearchInput";
const SettingsContent = memo(function SettingsContent() {
  const { t } = useTranslation();

  // Real data hooks
  const { policies: rawPolicies, isLoading: policiesLoading, toggle: togglePolicy } = usePolicies();
  const {
    rules: appRules,
    isLoading: rulesLoading,
    add: addAppRule,
    updateStatus: updateAppStatus,
    editRule: editAppRule,
    remove: deleteAppRule,
  } = useApplicationRules();

  const policies = rawPolicies as unknown as SecurityPolicy[];
  const loading = policiesLoading || rulesLoading;

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [editingRule, setEditingRule] = useState<ApplicationRule | null>(null);

  const handlePolicyToggle = (id: string, _enabled: boolean) => {
    togglePolicy(id);
  };

  const handleStatusChange = (id: string, status: "allowed" | "blocked" | "monitored") => {
    updateAppStatus(id, status);
  };

  const devicePolicies = policies.filter((p) => p.category === "device");
  const screenPolicies = policies.filter((p) => p.category === "screen");
  const networkPolicies = policies.filter((p) => p.category === "network");

  const filteredApps = appRules.filter((app) => {
    const matchesSearch = app.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || app.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const appCategories = [
    "all",
    "productivity",
    "communication",
    "entertainment",
    "development",
    "other",
  ];

  if (loading) {
    return <SettingsSkeleton />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("settings.title")}
        description={t("settings.subtitle")}
        showBackButton={false}
      />

      <div>
        <Tabs defaultValue="policies" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-5">
            <TabsTrigger value="policies" className="gap-2">
              <Shield className="h-4 w-4" />
              {t("navigation.policies")}
            </TabsTrigger>
            <TabsTrigger value="apps" className="gap-2">
              <AppWindow className="h-4 w-4" />
              {t("monitoring.applications")}
            </TabsTrigger>
            <TabsTrigger value="alerts" className="gap-2">
              <Bell className="h-4 w-4" />
              {t("settings.alerts")}
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2">
              <BellRing className="h-4 w-4" />
              {t("nav.notifications", "Notificações")}
            </TabsTrigger>
            <TabsTrigger value="account" className="gap-2">
              <UserCog className="h-4 w-4" />
              {t("common.profile")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="policies" className="space-y-6">
            <div className="border-border bg-card rounded-md border p-6">
              <h3 className="mb-4 text-lg font-semibold">{categoryLabels.device}</h3>
              <div className="space-y-3">
                {devicePolicies.map((policy) => (
                  <PolicyToggle key={policy.id} policy={policy} onToggle={handlePolicyToggle} />
                ))}
              </div>
            </div>

            <div className="border-border bg-card rounded-md border p-6">
              <h3 className="mb-4 text-lg font-semibold">{categoryLabels.screen}</h3>
              <div className="space-y-3">
                {screenPolicies.map((policy) => (
                  <PolicyToggle key={policy.id} policy={policy} onToggle={handlePolicyToggle} />
                ))}
              </div>
            </div>

            <div className="border-border bg-card rounded-md border p-6">
              <h3 className="mb-4 text-lg font-semibold">{categoryLabels.network}</h3>
              <div className="space-y-3">
                {networkPolicies.map((policy) => (
                  <PolicyToggle key={policy.id} policy={policy} onToggle={handlePolicyToggle} />
                ))}
              </div>
            </div>

            <div className="border-primary/30 bg-primary/5 rounded-md border p-6">
              <h3 className="mb-2 text-lg font-semibold">{t("common.details")}</h3>
              <p className="text-muted-foreground text-sm">
                <span className="text-success font-medium">
                  {policies.filter((p) => p.enabled).length}
                </span>{" "}
                {t("common.active")} {t("navigation.policies").toLowerCase()}
              </p>
            </div>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <BrowserPushCard />
            <div className="border-border bg-card rounded-md border p-6">
              <h3 className="mb-2 text-lg font-semibold">
                {t("nav.notifications", "Notificações")}
              </h3>
              <p className="text-muted-foreground text-sm">
                {t(
                  "settings.notificationsHint",
                  "Preferências de email e outros canais ficam em Configurações › Notificações."
                )}
              </p>
              <Button asChild variant="outline" className="mt-4">
                <Link to="/settings/notifications">{t("common.open", "Abrir")}</Link>
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="apps" className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row">
              <SearchInput
                className="flex-1"
                value={searchTerm}
                onChange={(v) => setSearchTerm(v)}
                placeholder={t("common.search")}
              />
              <div className="flex flex-wrap gap-2">
                {appCategories.map((cat) => (
                  <Button
                    key={cat}
                    variant={categoryFilter === cat ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCategoryFilter(cat)}
                  >
                    {cat === "all" ? t("common.all") : categoryLabels[cat]}
                  </Button>
                ))}
              </div>
            </div>

            <div className="border-border bg-card rounded-md border p-6">
              <div className="border-warning/30 bg-warning/5 mb-4 rounded-md border p-3 text-sm">
                <p className="font-medium">
                  Regras de aplicativo ainda nao sao aplicadas na estacao
                </p>
                <p className="text-muted-foreground mt-1">
                  Marcar um programa como <strong>Proibido</strong> aqui so registra a decisao: o
                  agente desktop nao fecha nem impede o programa na maquina do colaborador. O
                  monitoramento de uso continua valendo.
                </p>
              </div>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold">{t("monitoring.applications")}</h3>
                <AddApplicationDialog onAdd={addAppRule} />
              </div>
              <div className="space-y-3">
                {filteredApps.map((rule) => (
                  <ApplicationRuleRow
                    key={rule.id}
                    rule={rule}
                    onStatusChange={handleStatusChange}
                    onDelete={deleteAppRule}
                    onEdit={setEditingRule}
                  />
                ))}
                {filteredApps.length === 0 && (
                  <p className="text-muted-foreground py-8 text-center">{t("common.noResults")}</p>
                )}
              </div>
            </div>

            <EditApplicationDialog
              rule={editingRule}
              open={!!editingRule}
              onOpenChange={(open) => !open && setEditingRule(null)}
              onSave={editAppRule}
            />

            <div className="grid grid-cols-3 gap-4">
              <div className="border-success/30 bg-success/5 rounded-md border p-4 text-center">
                <p className="text-success text-2xl font-bold">
                  {appRules.filter((r) => r.status === "allowed").length}
                </p>
                <p className="text-muted-foreground text-sm">{t("common.enabled")}</p>
              </div>
              <div className="border-warning/30 bg-warning/5 rounded-md border p-4 text-center">
                <p className="text-warning text-2xl font-bold">
                  {appRules.filter((r) => r.status === "monitored").length}
                </p>
                <p className="text-muted-foreground text-sm">{t("monitoring.title")}</p>
              </div>
              <div className="border-destructive/30 bg-destructive/5 rounded-md border p-4 text-center">
                <p className="text-destructive text-2xl font-bold">
                  {appRules.filter((r) => r.status === "blocked").length}
                </p>
                <p className="text-muted-foreground text-sm">{t("common.disabled")}</p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-6">
            <div className="border-border bg-card rounded-md border p-6">
              <h3 className="mb-4 text-lg font-semibold">{t("settings.emailNotifications")}</h3>
              <AlertSettingsPanel />
            </div>
          </TabsContent>

          <TabsContent value="account" className="space-y-6">
            <MFASettings />

            <div className="border-border bg-card rounded-md border p-6">
              <h3 className="mb-4 text-lg font-semibold">{t("settings.security")}</h3>
              <div className="text-muted-foreground space-y-4 text-sm">
                <p>• {t("auth.password")}</p>
                <p>• {t("auth.mfaRequired")}</p>
                <p>• {t("auth.sessionExpired")}</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-6">
          <SettingsAuditLog />
        </div>
      </div>
    </div>
  );
});

const LoadingSkeleton = () => (
  <div className="space-y-4 p-6">
    <Skeleton className="h-8 w-64" />
    <div className="grid gap-4 md:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <Skeleton key={i} className="h-24" />
      ))}
    </div>
    <Skeleton className="h-96" />
  </div>
);

export default function Settings() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSkeleton />}>
        <SettingsContent />
      </Suspense>
    </ErrorBoundary>
  );
}
