import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Save, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageTransition } from "@/components/PageTransition";
import { supabase } from "@/integrations/supabase/client";

interface Factor {
  id: string;
  name: string;
  display_name: string;
  description: string | null;
  weight: number;
  category: string;
  enabled: boolean;
}

export const UEBASettingsPage = () => {
  const [factors, setFactors] = useState<Factor[]>([]);
  const [shadowMode, setShadowMode] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadFactors = useCallback(async () => {
    const { data, error } = await supabase
      .from("risk_score_factors")
      .select("*")
      .order("category, name");
    setFactors(error ? [] : (data as Factor[]) || []);
    setLoadError(error ? error.message : null);
    setLoading(false);
  }, []);

  // Modo de Calibracao em `app_config.features.ueba_shadow` da empresa do
  // usuario. Sem registro vale ligado (o sistema ainda aprende o normal).
  const loadShadowMode = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id ?? null;
    let companyId: string | null = null;
    if (userId) {
      const { data } = await supabase.rpc("get_user_company_id", { _user_id: userId });
      companyId = (data as string | null) ?? null;
    }
    const base = supabase.from("app_config").select("features");
    const scoped = companyId ? base.eq("company_id", companyId) : base.is("company_id", null);
    const { data, error } = await scoped.maybeSingle();
    if (error) return;
    const features =
      (data as { features?: Record<string, unknown> | null } | null)?.features ?? null;
    setShadowMode(features?.ueba_shadow !== false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadFactors();
      void loadShadowMode();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadFactors, loadShadowMode]);

  const updateFactor = (id: string, patch: Partial<Factor>) => {
    setFactors((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const saveShadowMode = async () => {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id ?? null;
    let companyId: string | null = null;
    if (userId) {
      const { data } = await supabase.rpc("get_user_company_id", { _user_id: userId });
      companyId = (data as string | null) ?? null;
    }
    const base = supabase.from("app_config").select("id, features");
    const scoped = companyId ? base.eq("company_id", companyId) : base.is("company_id", null);
    const { data: existing, error: readError } = await scoped.maybeSingle();
    if (readError) throw readError;
    const row = existing as { id?: string; features?: Record<string, unknown> | null } | null;
    const features = { ...(row?.features ?? {}), ueba_shadow: shadowMode };
    if (row?.id) {
      const { error } = await supabase
        .from("app_config")
        .update({ features, updated_by: userId } as never)
        .eq("id", row.id);
      if (error) throw error;
      return;
    }
    const { error } = await supabase
      .from("app_config")
      .insert({ company_id: companyId, features, updated_by: userId } as never);
    if (error) throw error;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      for (const f of factors) {
        const { error } = await supabase
          .from("risk_score_factors")
          .update({ weight: f.weight, enabled: f.enabled })
          .eq("id", f.id);
        if (error) throw error;
      }
      await saveShadowMode();
      toast.success("Configurações salvas");
    } catch (e) {
      toast.error("Falha ao salvar", { description: e instanceof Error ? e.message : "Unknown" });
    } finally {
      setSaving(false);
    }
  };

  const grouped = factors.reduce<Record<string, Factor[]>>((acc, f) => {
    (acc[f.category] = acc[f.category] || []).push(f);
    return acc;
  }, {});

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          title="Configurações UEBA"
          description="Pesos de fatores e modo shadow"
          backFallback="/admin/ueba"
        />

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Eye className="h-4 w-4" />
              Shadow Mode
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Modo de Calibração</Label>
                <p className="text-muted-foreground mt-1 text-xs">
                  Calcula scores mas não dispara alertas. Recomendado por 30 dias após instalação.
                </p>
              </div>
              <Switch
                checked={shadowMode}
                onCheckedChange={setShadowMode}
                aria-label="Modo de Calibração"
              />
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <Card>
            <CardContent className="text-muted-foreground py-8 text-center text-sm">
              Carregando fatores...
            </CardContent>
          </Card>
        ) : loadError ? (
          <Card>
            <CardContent>
              <ErrorEmptyState
                title="Não foi possível carregar os fatores de risco"
                errorMessage={loadError}
                onRetry={() => void loadFactors()}
              />
            </CardContent>
          </Card>
        ) : (
          Object.entries(grouped).map(([category, items]) => (
            <Card key={category}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm font-medium capitalize">
                  {category}
                  <Badge variant="outline" className="text-xs">
                    {items.length} fatores
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.map((f) => (
                  <div
                    key={f.id}
                    className="border-border grid items-center gap-3 border-b pb-3 last:border-0 sm:grid-cols-[1fr_120px_80px]"
                  >
                    <div>
                      <Label className="text-sm font-medium">{f.display_name}</Label>
                      {f.description && (
                        <p className="text-muted-foreground text-xs">{f.description}</p>
                      )}
                    </div>
                    <div>
                      <Label className="text-xs">Peso</Label>
                      <Input
                        type="number"
                        step="0.1"
                        min="0"
                        max="5"
                        value={f.weight}
                        onChange={(e) =>
                          updateFactor(f.id, { weight: parseFloat(e.target.value) || 0 })
                        }
                        className="h-8"
                      />
                    </div>
                    <div className="flex items-center justify-end">
                      <Switch
                        checked={f.enabled}
                        onCheckedChange={(v) => updateFactor(f.id, { enabled: v })}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))
        )}

        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving || Boolean(loadError)} className="gap-2">
            <Save className="h-4 w-4" />
            {saving ? "Salvando..." : "Salvar Configurações"}
          </Button>
        </div>
      </div>
    </PageTransition>
  );
};

export default UEBASettingsPage;
