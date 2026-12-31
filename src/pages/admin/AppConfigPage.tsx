import { AlertTriangle, Loader2, RefreshCw, Save, ShieldCheck, Wrench } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  MAINTENANCE_MESSAGE_MAX_LENGTH,
  MAX_SESSION_MINUTES,
  MIN_SESSION_MINUTES,
  summarizeAppConfig,
  useAppConfigPage,
} from "@/hooks/useAppConfigPage";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-destructive text-sm">{message}</p>;
}

export default function AppConfigPage() {
  const {
    config,
    companyId,
    form,
    setForm,
    dirty,
    errors,
    showErrors,
    hasErrors,
    isLoading,
    isError,
    errorMessage,
    isSaving,
    hasRow,
    submit,
    reset,
  } = useAppConfigPage();

  const summary = config ? summarizeAppConfig(config) : null;
  const visibleErrors = showErrors ? errors : {};

  return (
    <div className="space-y-6">
      <PageHeader
        title="Configurações Globais"
        description="Modo de manutenção, tempo de sessão e MFA obrigatório."
      />


      <Alert>
        <ShieldCheck className="h-4 w-4" />
        <AlertTitle>Onde esta configuração é aplicada</AlertTitle>
        <AlertDescription>
          A leitura desta configuração é restrita a administradores pelo próprio banco (RLS); a
          escrita também. Os valores ficam guardados por empresa (uma linha por tenant). Modo de
          manutenção: o MainLayout mostra a mensagem aos usuários comuns e mantém o acesso do
          administrador. Tempo de sessão: o useSecurity desconecta o usuário inativo nesse prazo
          (mínimo 5 min, padrão 15 min). MFA obrigatório: o MFAGuard leva o administrador sem
          aplicativo autenticador ao cadastro (usuário comum não é afetado).
        </AlertDescription>
      </Alert>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : isError ? (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Falha ao carregar as configurações</AlertTitle>
          <AlertDescription>{errorMessage ?? "Erro desconhecido"}</AlertDescription>
        </Alert>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Modo de manutenção</CardDescription>
                <CardTitle className="text-2xl">
                  {summary?.maintenanceActive ? "Ativo" : "Desligado"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant={summary?.maintenanceActive ? "destructive" : "secondary"}>
                  {summary?.maintenanceActive ? "usuários comuns bloqueados" : "operação normal"}
                </Badge>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>MFA obrigatório (administradores)</CardDescription>
                <CardTitle className="text-2xl">
                  {summary?.mfaRequired ? "Exigido" : "Opcional"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant={summary?.mfaRequired ? "default" : "secondary"}>
                  {summary?.mfaRequired ? "autenticador exigido do admin" : "sem exigência"}
                </Badge>
              </CardContent>
            </Card>
           <Card>
              <CardHeader className="pb-2">
                <CardDescription>Escopo</CardDescription>
                <CardTitle className="text-2xl">{companyId ? "Empresa" : "Global"}</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground text-sm">
                {companyId ? "uma linha para esta empresa" : "sem empresa vinculada ao seu usuário"}
              </CardContent>
            </Card>
          </div>

          {!hasRow && (
            <Alert>
              <Wrench className="h-4 w-4" />
              <AlertTitle>Nenhuma linha de configuração existe ainda</AlertTitle>
              <AlertDescription>
                Os valores mostrados são os padrões do sistema. Ao salvar, a primeira configuração
                deste escopo e criada.
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Manutenção, sessão e segurança</CardTitle>
              <CardDescription>
                Com o modo de manutenção ligado, o usuário comum vê a mensagem abaixo e o
                administrador continua entrando. O tempo de sessão vale para todos.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label htmlFor="maintenance-mode">Modo de manuten\u00e7\u00e3o</Label>
                  <p className="text-muted-foreground text-sm">
                    Bloqueia o uso do sistema pelos usuários comuns (o administrador segue com a
                    mensagem de manutenção no topo).
                  </p>
                </div>
                <Switch
                  id="maintenance-mode"
                  checked={form.maintenanceMode}
                  onCheckedChange={(checked) => setForm({ maintenanceMode: checked })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maintenance-message">Mensagem de manuten\u00e7\u00e3o</Label>
                <Textarea
                  id="maintenance-message"
                  value={form.maintenanceMessage}
                  maxLength={MAINTENANCE_MESSAGE_MAX_LENGTH + 50}
                  onChange={(event) => setForm({ maintenanceMessage: event.target.value })}
                  placeholder="Ex.: Estamos atualizando o sistema. Voltamos as 22h."
                />
                <p className="text-muted-foreground text-xs">
                  {form.maintenanceMessage.length}/{MAINTENANCE_MESSAGE_MAX_LENGTH} caracteres
                </p>
                <FieldError message={visibleErrors.maintenanceMessage} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="session-timeout">Tempo de sess\u00e3o (minutos)</Label>
                <Input
                  id="session-timeout"
                  type="number"
                  inputMode="numeric"
                  min={MIN_SESSION_MINUTES}
                  max={MAX_SESSION_MINUTES}
                  value={form.sessionTimeoutMinutes}
                  onChange={(event) => setForm({ sessionTimeoutMinutes: event.target.value })}
                />
                <p className="text-muted-foreground text-xs">
                  Utilizado {MIN_SESSION_MINUTES} a {MAX_SESSION_MINUTES} minutos. Padrão: 15.
                </p>
                <FieldError message={visibleErrors.sessionTimeoutMinutes} />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label htmlFor="mfa-required">Exigir MFA dos administradores</Label>
                  <p className="text-muted-foreground text-sm">
                    O administrador sem aplicativo autenticador cadastrado é levado ao cadastro
                    (com 7 dias de prazo). Usuário comum não é afetado.
                  </p>
                </div>
                <Switch
                  id="mfa-required"
                  checked={form.mfaRequired}
                  onCheckedChange={(checked) => setForm({ mfaRequired: checked })}
                />
              </div>
            </CardContent>
          </Card>

          {showErrors && hasErrors && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Corrija os campos destacados antes de salvar</AlertTitle>
              <AlertDescription>
                Nenhuma alteração foi enviada ao banco; o rascunho continua aqui.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex items-center gap-3">
            <Button onClick={submit} disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Salvar configurações
            </Button>
            <Button variant="outline" onClick={reset} disabled={isSaving || !dirty} type="button">
              <RefreshCw className="mr-2 h-4 w-4" />
              Descartar rascunho
            </Button>
            {dirty && <Badge variant="secondary">alterações não salvas</Badge>}
          </div>
        </>
      )}
    </div>
  );
}
