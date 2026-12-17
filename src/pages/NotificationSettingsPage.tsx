import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ButtonLoading } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { BrowserPushCard } from "@/components/settings/BrowserPushCard";

export default function NotificationSettingsPage() {
  const { data: settings, isLoading } = useQuery({
    queryKey: ["notification-settings"],
    queryFn: async () => {
      // Antes: `.select("*").limit(1)` sem filtro nenhum — devolvia uma linha
      // arbitraria, que podia ser a do `slack_fallback` (outra finalidade) ou,
      // agora que a tabela e por empresa (20261202090000), a linha global
      // mesmo havendo a da empresa. `company_id` descendente com NULL no fim
      // faz a linha da propria empresa vencer.
      const { data, error } = await supabase
        .from("alert_notification_settings")
        .select("*")
        .eq("setting_type", "email")
        .order("company_id", { ascending: false, nullsFirst: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  if (isLoading)
    return (
      <div className="p-6">
        <Skeleton className="h-96" />
      </div>
    );

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Bell className="text-primary h-6 w-6" />
          Notificações
        </h1>
        <p className="text-muted-foreground mt-1">
          Configure alertas por email e push no navegador
        </p>
      </div>
      <CardEmail key={settings?.id ?? "nova"} linha={settings ?? null} />
      <BrowserPushCard />
    </div>
  );
}

interface LinhaAlerta {
  id?: string;
  enabled?: boolean | null;
  notify_critical?: boolean | null;
  notify_high?: boolean | null;
  notify_medium?: boolean | null;
  notify_low?: boolean | null;
  recipient_emails?: string[] | null;
}

/**
 * Formulario de e-mail. Recebe a linha ja carregada, para que o estado inicial
 * seja o do banco: antes ele nascia em constantes fixas e nunca era
 * sincronizado, entao a tela mostrava os defaults e o Salvar gravava esses
 * defaults por cima da configuracao real.
 */
function CardEmail({ linha }: { linha: LinhaAlerta | null }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [enabled, setEnabled] = useState(linha?.enabled ?? true);
  const [critical, setCritical] = useState(linha?.notify_critical ?? true);
  const [high, setHigh] = useState(linha?.notify_high ?? true);
  const [medium, setMedium] = useState(linha?.notify_medium ?? false);
  const [low, setLow] = useState(linha?.notify_low ?? false);
  const [emails, setEmails] = useState((linha?.recipient_emails ?? []).join(", "));

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        enabled,
        notify_critical: critical,
        notify_high: high,
        notify_medium: medium,
        notify_low: low,
        recipient_emails: emails
          .split(",")
          .map((e) => e.trim())
          .filter(Boolean),
        setting_type: "email",
      };
      if (linha?.id) {
        const { error } = await supabase
          .from("alert_notification_settings")
          .update(payload)
          .eq("id", linha.id);
        if (error) throw error;
      } else {
        // `company_id` fica fora do payload de proposito: o trigger
        // `preenche_company_id` (20261202090000) o resolve a partir de quem
        // esta logado, e a policy de escrita so aceita a propria empresa.
        const { error } = await supabase.from("alert_notification_settings").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notification-settings"] });
      toast({ title: "Salvo!" });
    },
    onError: (e: Error) => toast({ title: "Erro", description: e.message, variant: "destructive" }),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Email</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Habilitado</Label>
          <Switch checked={enabled} onCheckedChange={setEnabled} />
        </div>
        <div className="flex items-center justify-between">
          <Label>Crítica</Label>
          <Switch checked={critical} onCheckedChange={setCritical} />
        </div>
        <div className="flex items-center justify-between">
          <Label>Alta</Label>
          <Switch checked={high} onCheckedChange={setHigh} />
        </div>
        <div className="flex items-center justify-between">
          <Label>Média</Label>
          <Switch checked={medium} onCheckedChange={setMedium} />
        </div>
        <div className="flex items-center justify-between">
          <Label>Baixa</Label>
          <Switch checked={low} onCheckedChange={setLow} />
        </div>
        <div>
          <Label>Emails</Label>
          <Input
            value={emails}
            onChange={(e) => setEmails(e.target.value)}
            placeholder="email@example.com"
          />
        </div>
        <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
          {saveMutation.isPending ? (
            <ButtonLoading className="mr-2">Salvando</ButtonLoading>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Salvar
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

export { NotificationSettingsPage };
