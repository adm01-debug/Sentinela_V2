import { useState } from "react";
import { EyeOff, Loader2, ShieldCheck, AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useScreenCapturePrivacy } from "@/hooks/useScreenCapturePrivacy";
import { DataError } from "@/components/ui/DataState";

/**
 * Configuracao do modo privacy-first das capturas de tela.
 *
 * O que a tela controla (`monitoring_settings.screen_capture`):
 *  - `blur_sensitive`: o agente redige a tela quando a janela ativa casa com um
 *    classificador DLP (CPF, CNPJ, chave de API, palavra sensivel...). A
 *    deteccao roda no agente, antes do upload;
 *  - `interval_minutes`: intervalo de captura. O agente aplica o valor na
 *    proxima sincronizacao de politica (`PolicySync` -> `ScreenshotService`),
 *    sem precisar reinstalar nem reiniciar.
 */
export default function ScreenCapturePrivacyPage() {
  const { policy, isLoading, isError, error, refetch, save, isSaving } = useScreenCapturePrivacy();
  // O que o admin mexeu vence o que veio do servidor; o resto segue a politica
  // salva. Assim nao precisa de `useEffect` sincronizando estado.
  const [draft, setDraft] = useState<{
    blurSensitive?: boolean;
    intervalMinutes?: number;
  }>({});

  const blurSensitive = draft.blurSensitive ?? policy.blurSensitive;
  const intervalMinutes = draft.intervalMinutes ?? policy.intervalMinutes;
  const setBlurSensitive = (valor: boolean) =>
    setDraft((atual) => ({ ...atual, blurSensitive: valor }));
  const setIntervalMinutes = (valor: number) =>
    setDraft((atual) => ({ ...atual, intervalMinutes: valor }));

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    );
  }

  // Sem a politica do servidor o formulario mostraria os defaults e gravaria por
  // cima da configuracao real: no erro, a tela nao abre para edicao.
  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Privacidade das Capturas"
          description="Controla se o agente redige regioes sensiveis antes de enviar a captura de tela."
        />
        <DataError
          title="Não foi possível ler a política de captura"
          error={error}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Privacidade das Capturas"
        description="Controla se o agente redige regioes sensiveis antes de enviar a captura de tela."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">
              Modo privacy-first
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <EyeOff className="text-primary h-5 w-5" />
              <span className="text-2xl font-semibold">
                {blurSensitive ? "Ligado" : "Desligado"}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">
              Marca d&apos;água
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
              <span className="text-2xl font-semibold">Sempre ativa</span>
            </div>
            <p className="text-muted-foreground mt-1 text-xs">
              Origem, data e identificador embutidos em toda captura.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">Intervalo</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-semibold">{policy.intervalMinutes} min</span>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Redigir telas com dado sensível</CardTitle>
          <CardDescription>
            Quando ligado, o agente consulta a janela ativa. Se o título ou a URL casarem com um
            classificador de DLP, a tela é enviada coberta, com a marca d&apos;água por cima, e um
            incidente de DLP é registrado. A detecção acontece na estação — a imagem crua nunca
            chega ao servidor.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
            <div className="space-y-1">
              <Label htmlFor="blur-sensitive" className="text-base">
                Modo privacy-first (blur_sensitive)
              </Label>
              <p className="text-muted-foreground text-sm">
                Agentes aplicam a mudança na próxima sincronização de política (a cada 15 minutos).
              </p>
            </div>
            <Switch
              id="blur-sensitive"
              checked={blurSensitive}
              onCheckedChange={setBlurSensitive}
              aria-label="Ativar modo privacy-first"
            />
          </div>

          <div className="max-w-xs space-y-2">
            <Label htmlFor="interval">Intervalo entre capturas (minutos)</Label>
            <Input
              id="interval"
              type="number"
              min={1}
              max={60}
              value={intervalMinutes}
              onChange={(e) =>
                setIntervalMinutes(Math.max(1, Math.min(60, Number(e.target.value) || 5)))
              }
            />
          </div>

          {!blurSensitive && (
            <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/5 p-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-500" />
              <p className="text-muted-foreground text-sm">
                Com o modo desligado a captura sobe a tela inteira, sem redação, apenas com a marca
                d&apos;água de procedência.
              </p>
            </div>
          )}

          <div className="flex items-center gap-3">
            <Button
              onClick={() => save({ enabled: true, blurSensitive, intervalMinutes })}
              disabled={isSaving}
            >
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar política
            </Button>
            {blurSensitive && (
              <Badge variant="secondary" className="gap-1">
                <EyeOff className="h-3 w-3" /> Privacy-first ativo
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
