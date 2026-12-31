import React, { useState } from "react";
import {
  Mail,
  Plus,
  X,
  Bell,
  Send,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useAlertSettings } from "@/hooks/useAlertSettings";
import { useAlert } from "@/hooks/useAlert";
import { cn } from "@/lib/utils";

export function AlertSettingsPanel() {
  const { settings, loading, updateSettings, addEmail, removeEmail, testNotification } =
    useAlertSettings();
  const [newEmail, setNewEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const [testing, setTesting] = useState(false);
  const { show, dismiss, exibir } = useAlert();

  const handleAddEmail = async () => {
    if (!newEmail.trim()) return;
    setAdding(true);
    try {
      const success = await addEmail(newEmail.trim());
      if (success) setNewEmail("");
      else show("warning", "Esse email j? est? na lista de destinat?rios.");
    } catch (e) {
      show("error", e instanceof Error ? e.message : "N?o foi poss?vel adicionar o email.");
    } finally {
      setAdding(false);
    }
  };

  const salvarSeveridade = (
    campo: "notify_critical" | "notify_high" | "notify_medium" | "notify_low",
    checked: boolean
  ) => {
    updateSettings(
      { [campo]: checked },
      {
        onSuccess: () =>
          show(
            "success",
            checked ? "Severidade inclu?da nos avisos." : "Severidade removida dos avisos."
          ),
        onError: (e: Error) => show("error", `N?o foi poss?vel salvar: ${e.message}`),
      }
    );
  };

  const handleRemoveEmail = async (email: string) => {
    try {
      await removeEmail(email);
    } catch (e) {
      show("error", e instanceof Error ? e.message : "N?o foi poss?vel remover o email.");
    }
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      const enviados = await testNotification();
      show(
        "info",
        enviados > 1
          ? `Email de teste enviado para ${enviados} destinatarios.`
          : "Email de teste enviado.",
      );
    } catch (e) {
      show("error", e instanceof Error ? e.message : "N?o foi poss?vel enviar o email de teste.");
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {exibir((alerta) => {
        const Icone =
          alerta.type === "success" ? CheckCircle2 : alerta.type === "info" ? Info : AlertTriangle;
        return (
          <div
            key={alerta.id}
            role="status"
            aria-live={
              alerta.type === "error" || alerta.type === "warning" ? "assertive" : "polite"
            }
            className={cn(
              "flex items-start gap-2 rounded-md border p-3 text-sm",
              alerta.type === "success" && "border-success/40 bg-success/10",
              alerta.type === "error" && "border-destructive/40 bg-destructive/10 text-destructive",
              alerta.type === "warning" && "border-warning/40 bg-warning/10",
              alerta.type === "info" && "border-border bg-muted"
            )}
          >
            <Icone className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="flex-1">{alerta.message}</span>
            <button
              onClick={() => dismiss(alerta.id)}
              aria-label="Fechar aviso"
              className="hover:bg-foreground/10 rounded-sm p-0.5"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}

      {/* Enable/Disable */}
      <div className="border-border bg-card flex items-center justify-between rounded-md border p-4">
        <div className="flex items-center gap-3">
          <Bell className="text-primary h-5 w-5" />
          <div>
            <p className="font-medium">Alertas por Email</p>
            <p className="text-muted-foreground text-sm">
              Receba notificações por email quando violações forem detectadas
            </p>
          </div>
        </div>
        <Switch
          checked={settings?.enabled ?? true}
          onCheckedChange={(checked) =>
            updateSettings(
              { enabled: checked },
              {
                onSuccess: () =>
                  show(
                    "success",
                    checked ? "Alertas por email ativados." : "Alertas por email desativados."
                  ),
                onError: (e: Error) => show("error", `N?o foi poss?vel salvar: ${e.message}`),
              }
            )
          }
        />
      </div>

      {/* Severity Filters */}
      <div className="border-border bg-card space-y-4 rounded-md border p-4">
        <h3 className="font-medium">Notificar por Severidade</h3>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="flex items-center gap-2">
            <Switch
              id="notify-critical"
              checked={settings?.notify_critical ?? true}
              onCheckedChange={(checked) => salvarSeveridade("notify_critical", checked)}
            />
            <Label htmlFor="notify-critical" className="flex items-center gap-2">
              <Badge variant="destructive" className="text-xs">
                Crítica
              </Badge>
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="notify-high"
              checked={settings?.notify_high ?? true}
              onCheckedChange={(checked) => salvarSeveridade("notify_high", checked)}
            />
            <Label htmlFor="notify-high" className="flex items-center gap-2">
              <Badge variant="warning" className="text-xs">
                Alta
              </Badge>
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="notify-medium"
              checked={settings?.notify_medium ?? false}
              onCheckedChange={(checked) => salvarSeveridade("notify_medium", checked)}
            />
            <Label htmlFor="notify-medium" className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                Média
              </Badge>
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="notify-low"
              checked={settings?.notify_low ?? false}
              onCheckedChange={(checked) => salvarSeveridade("notify_low", checked)}
            />
            <Label htmlFor="notify-low" className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                Baixa
              </Badge>
            </Label>
          </div>
        </div>
      </div>

      {/* Email Recipients */}
      <div className="border-border bg-card space-y-4 rounded-md border p-4">
        <h3 className="flex items-center gap-2 font-medium">
          <Mail className="h-4 w-4" />
          Destinatários
        </h3>

        <div className="flex gap-2">
          <Input
            type="email"
            placeholder="email@exemplo.com"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddEmail()}
            className="flex-1"
          />
          <Button onClick={handleAddEmail} disabled={adding || !newEmail.trim()}>
            {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          </Button>
        </div>

        {settings?.recipient_emails && settings.recipient_emails.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {settings.recipient_emails.map((email: string) => (
              <Badge key={email} variant="secondary" className="gap-2 py-1.5 pr-1 pl-3">
                {email}
                <button
                  onClick={() => handleRemoveEmail(email)}
                  aria-label={`Remover ${email}`}
                  className="hover:bg-destructive/20 rounded-sm p-0.5 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">
            Nenhum destinatário configurado. Adicione emails para receber alertas.
          </p>
        )}
      </div>

      {/* Test Button */}
      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={handleTest}
          disabled={testing || !settings?.recipient_emails?.length}
          className="gap-2"
        >
          {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          Enviar Teste
        </Button>
      </div>
    </div>
  );
}
