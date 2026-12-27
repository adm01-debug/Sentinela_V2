import { memo, useState, useEffect } from "react";
import { Monitor, RefreshCw, Maximize2, User, Clock } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CAPTURES_BUCKET, isAbsoluteUrl } from "@/hooks/useScreenshots";
import { useFeature } from "@/lib/feature-flags/provider";

/**
 * Lia a tabela `session_recordings` — e nenhuma edge function, nenhum código
 * do agente desktop escreve nessa tabela em lugar nenhum do repositório
 * (`git grep session_recordings` não acha um único INSERT). O cartão sempre
 * mostrou "Nenhuma captura disponível", para toda empresa, desde sempre.
 *
 * A fonte real é `screen_captures` (mesma tabela de `ScreenCapturesCard.tsx`
 * e da tela `/screenshots`): é ali que `agent-collector` grava a cada ciclo
 * de screenshot. `capture_url` tem o mesmo defeito corrigido na PR #578 —
 * guarda caminho de bucket, não URL — resolvido aqui do mesmo jeito.
 */

interface Captura {
  id: string;
  employee_name: string;
  device: string | null;
  capture_url: string;
  app_name: string | null;
  window_title: string | null;
  captured_at: string;
}

interface CapturaExibida extends Captura {
  url: string;
}

const SIGNED_URL_SECONDS = 60 * 60;

async function resolverUrl(bruto: string): Promise<string> {
  const valor = (bruto ?? "").trim();
  if (!valor) return "";
  if (isAbsoluteUrl(valor)) return valor;
  const { data } = await supabase.storage
    .from(CAPTURES_BUCKET)
    .createSignedUrl(valor, SIGNED_URL_SECONDS);
  return data?.signedUrl ?? "";
}

export const LiveViewCard = memo(function LiveViewCard() {
  // Flag realTimeUpdates liga/desliga a assinatura do canal. Antes ela nao tinha
  // consumidor nenhum: o painel gravava no banco e a tela ignorava.
  const { enabled: realTimeUpdates } = useFeature("realTimeUpdates");
  const [employees, setEmployees] = useState<string[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const [latestScreenshot, setLatestScreenshot] = useState<CapturaExibida | null>(null);
  const [loading, setLoading] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  // Fetch unique employees
  useEffect(() => {
    const fetchEmployees = async () => {
      const { data } = await supabase
        .from("screen_captures")
        .select("employee_name")
        .order("captured_at", { ascending: false });

      if (data) {
        const unique = [
          ...new Set(data.map((d: { employee_name: string }) => d.employee_name)),
        ] as string[];
        setEmployees(unique);
        if (unique.length > 0 && !selectedEmployee) {
          setSelectedEmployee(unique[0]);
        }
      }
    };
    fetchEmployees();
  }, [selectedEmployee]);

  // Fetch latest screenshot for selected employee
  const fetchLatestScreenshot = async () => {
    if (!selectedEmployee) return;

    setLoading(true);
    setFalhou(false);
    const { data, error } = await supabase
      .from("screen_captures")
      .select("id, employee_name, device, capture_url, app_name, window_title, captured_at")
      .eq("employee_name", selectedEmployee)
      .order("captured_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("LiveView fetch error", error);
      setFalhou(true);
      setLatestScreenshot(null);
      setLoading(false);
      return;
    }

    if (data) {
      const linha = data as Captura;
      const url = await resolverUrl(linha.capture_url);
      setLatestScreenshot(url ? { ...linha, url } : null);
    } else {
      setLatestScreenshot(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLatestScreenshot();
  }, [selectedEmployee]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!realTimeUpdates) return;
    if (!selectedEmployee) return;

    const channel = supabase
      .channel("live-view-updates")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "screen_captures",
          filter: `employee_name=eq.${selectedEmployee}`,
        },
        (payload: { new: unknown }) => {
          if (payload.new && typeof payload.new === "object") {
            const linha = payload.new as Captura;
            resolverUrl(linha.capture_url).then((url) => {
              if (url) setLatestScreenshot({ ...linha, url });
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedEmployee, realTimeUpdates]);

  const timeSinceUpdate = latestScreenshot
    ? Math.round((Date.now() - new Date(latestScreenshot.captured_at).getTime()) / 1000)
    : null;

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="flex items-center gap-2">
            <Monitor className="text-primary h-5 w-5" />
            Live View
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Selecionar funcionário" />
              </SelectTrigger>
              <SelectContent>
                {employees.map((emp) => (
                  <SelectItem key={emp} value={emp}>
                    <span className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {emp}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              onClick={fetchLatestScreenshot}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!selectedEmployee ? (
            <div className="bg-muted/50 flex h-[400px] items-center justify-center rounded-lg">
              <p className="text-muted-foreground">Selecione um funcionário para visualizar</p>
            </div>
          ) : falhou ? (
            <div className="bg-muted/50 flex h-[400px] items-center justify-center rounded-lg">
              <ErrorEmptyState
                title="Não foi possível carregar a captura"
                errorMessage="A última captura deste funcionário não pôde ser carregada agora."
                onRetry={() => void fetchLatestScreenshot()}
                className="py-6"
              />
            </div>
          ) : !latestScreenshot ? (
            <div className="bg-muted/50 flex h-[400px] items-center justify-center rounded-lg">
              <p className="text-muted-foreground">Nenhuma captura disponível</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="group relative">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setFullscreenOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setFullscreenOpen(true);
                    }
                  }}
                >
                  <img
                    src={latestScreenshot.url}
                    alt="Live screenshot"
                    className="h-auto w-full cursor-pointer rounded-lg border"
                  />
                </div>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100"
                  onClick={() => setFullscreenOpen(true)}
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
                <Badge
                  variant={timeSinceUpdate && timeSinceUpdate < 30 ? "default" : "secondary"}
                  className="absolute top-2 left-2"
                >
                  <Clock className="mr-1 h-3 w-3" />
                  {timeSinceUpdate !== null
                    ? timeSinceUpdate < 60
                      ? `${timeSinceUpdate}s atrás`
                      : `${Math.round(timeSinceUpdate / 60)}min atrás`
                    : "N/A"}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="text-muted-foreground flex items-center gap-4">
                  <span>
                    <strong>App:</strong> {latestScreenshot.app_name || "N/A"}
                  </span>
                  <span>
                    <strong>Janela:</strong>{" "}
                    {latestScreenshot.window_title?.substring(0, 50) || "N/A"}
                  </span>
                </div>
                <span className="text-muted-foreground">
                  {format(new Date(latestScreenshot.captured_at), "HH:mm:ss", { locale: ptBR })}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={fullscreenOpen} onOpenChange={setFullscreenOpen}>
        <DialogContent className="max-h-[95vh] max-w-[95vw]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Monitor className="h-5 w-5" />
              {selectedEmployee} - Live View
            </DialogTitle>
          </DialogHeader>
          {latestScreenshot && (
            <div className="space-y-2">
              <img
                src={latestScreenshot.url}
                alt="Full screen screenshot"
                className="h-auto w-full rounded-lg"
              />
              <div className="text-muted-foreground flex items-center justify-between text-sm">
                <span>
                  {latestScreenshot.app_name} - {latestScreenshot.window_title}
                </span>
                <span>
                  {format(new Date(latestScreenshot.captured_at), "dd/MM/yyyy HH:mm:ss", {
                    locale: ptBR,
                  })}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
});
