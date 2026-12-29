import { useState, memo, useEffect, useMemo, ReactNode } from "react";
import {
  Monitor,
  Loader2,
  Maximize2,
  FileText,
  Copy,
  Check,
  Search,
  X,
  Clock,
  AlertTriangle,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { logger } from "@/lib/logger";
import { resolveDisplayUrls } from "@/hooks/useScreenshots";
import { useRateLimit } from "@/hooks/useRateLimit";
import { severityLabel } from "@/lib/severity";

interface ScreenCapture {
  id: string;
  employee_name: string;
  device: string | null;
  capture_url: string;
  app_name: string | null;
  window_title: string | null;
  captured_at: string;
  extracted_text: string | null;
  ocr_processed_at: string | null;
  privacy_mode: string | null;
  redacted: boolean | null;
  redaction_classifiers: string[] | null;
  watermark_id: string | null;
}

interface SensitiveKeyword {
  rule_value: string;
  severity: string;
}

function ScreenCapturesCardBase() {
  const [captures, setCaptures] = useState<ScreenCapture[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCapture, setSelectedCapture] = useState<ScreenCapture | null>(null);
  const [ocrLoading, setOcrLoading] = useState<string | null>(null);
  const { consume } = useRateLimit();
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sensitiveKeywords, setSensitiveKeywords] = useState<SensitiveKeyword[]>([]);
  // Instante do carregamento das capturas: ler o relogio durante o render e
  // chamada impura (regra react-hooks/purity).
  const [loadedAt, setLoadedAt] = useState(0);
  const [searchTotal, setSearchTotal] = useState(0);

  // Busca no servidor: a consulta inicial traz as 50 ultimas capturas, mas o
  // placeholder promete "texto OCR" sobre o historico inteiro. Aqui a consulta
  // vai ao banco com `ilike` sobre `extracted_text`, `employee_name`,
  // `window_title` e `app_name`, e o resultado substitui a lista.
  useEffect(() => {
    const termo = searchQuery.trim();
    let ativo = true;
    const timer = setTimeout(
      async () => {
        try {
          let consulta = supabase.from("screen_captures").select("*");
          if (termo) {
            const padrao = `%${termo.replace(/[%_]/g, "")}%`;
            consulta = consulta.or(
              [
                `extracted_text.ilike.${padrao}`,
                `employee_name.ilike.${padrao}`,
                `window_title.ilike.${padrao}`,
                `app_name.ilike.${padrao}`,
              ].join(",")
            );
          }
          const { data, error } = await consulta
            .order("captured_at", { ascending: false })
            .limit(50);

          if (error) throw error;
          if (!ativo) return;
          const linhas = data || [];
          const resolvidas = await resolveDisplayUrls(linhas.map((c) => c.capture_url));
          if (!ativo) return;
          setCaptures(
            linhas.map((c) => ({
              ...c,
              capture_url: resolvidas.get((c.capture_url ?? "").trim()) ?? "",
            }))
          );
          setSearchTotal(termo ? linhas.length : 0);
        } catch (error) {
          logger.error("Error searching screen captures:", error);
        } finally {
          if (ativo) {
            setLoadedAt(Date.now());
            setLoading(false);
          }
        }
      },
      termo ? 300 : 0
    );
    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  useEffect(() => {
    let ativo = true;
    const carregar = async () => {
      try {
        const { data, error } = await supabase
          .from("violation_rules")
          .select("rule_value, severity")
          .eq("rule_type", "blocked_keyword")
          .eq("is_active", true);

        if (error) throw error;
        if (ativo) setSensitiveKeywords(data || []);
      } catch (error) {
        logger.error("Error fetching sensitive keywords:", error);
      }
    };
    carregar();
    return () => {
      ativo = false;
    };
  }, []);

  const filteredCaptures = useMemo(() => {
    if (!searchQuery.trim()) return captures.slice(0, 12);
    const query = searchQuery.toLowerCase();
    return captures.filter(
      (capture) =>
        capture.extracted_text?.toLowerCase().includes(query) ||
        capture.employee_name.toLowerCase().includes(query) ||
        capture.window_title?.toLowerCase().includes(query) ||
        capture.app_name?.toLowerCase().includes(query)
    );
  }, [captures, searchQuery]);

  // Captura redigida nao tem o que extrair: o agente ja cobriu a regiao
  // sensivel antes do upload, entao o OCR so devolveria a tarja.
  const getOcrStatus = (capture: ScreenCapture, agora: number) => {
    if (capture.redacted && !capture.extracted_text) return "redacted";
    if (capture.extracted_text) return "completed";
    if (capture.ocr_processed_at) return "no-text";
    const capturedAt = new Date(capture.captured_at).getTime();
    const twoMinutes = 2 * 60 * 1000;
    if (agora - capturedAt < twoMinutes) return "processing";
    return "pending";
  };

  const findSensitiveKeywordsInText = (text: string): { keyword: string; severity: string }[] => {
    if (!text) return [];
    const textLower = text.toLowerCase();
    return sensitiveKeywords
      .filter((kw) => textLower.includes(kw.rule_value.toLowerCase()))
      .map((kw) => ({ keyword: kw.rule_value, severity: kw.severity }));
  };

  const highlightSensitiveText = (text: string): ReactNode => {
    if (!text || sensitiveKeywords.length === 0) return text;

    // Build regex from all sensitive keywords
    const keywordPatterns = sensitiveKeywords
      .map((kw) => kw.rule_value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .filter(Boolean);

    if (keywordPatterns.length === 0) return text;

    const regex = new RegExp(`(${keywordPatterns.join("|")})`, "gi");
    const parts = text.split(regex);

    return parts.map((part, i) => {
      const matchedKeyword = sensitiveKeywords.find(
        (kw) => kw.rule_value.toLowerCase() === part.toLowerCase()
      );

      if (matchedKeyword) {
        const severityColor =
          matchedKeyword.severity === "critical"
            ? "bg-destructive/30 border-destructive"
            : matchedKeyword.severity === "high"
              ? "bg-warning/30 border-warning"
              : matchedKeyword.severity === "medium"
                ? "bg-info/30 border-info"
                : "bg-muted border-muted-foreground/40";

        return (
          <TooltipProvider key={i}>
            <Tooltip>
              <TooltipTrigger asChild>
                <mark
                  className={`${severityColor} text-foreground cursor-help rounded-sm border px-1 font-semibold`}
                >
                  {part}
                </mark>
              </TooltipTrigger>
              <TooltipContent>
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="text-destructive h-3.5 w-3.5" />
                  <span>
                    Palavra sensível: <strong>{matchedKeyword.rule_value}</strong>
                  </span>
                  <Badge variant="outline" className="ml-1 text-xs">
                    {severityLabel(matchedKeyword.severity)}
                  </Badge>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        );
      }

      return part;
    });
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query.trim()) return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="text-foreground bg-warning/30 rounded px-0.5">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const runOcr = async (capture: ScreenCapture) => {
    setOcrLoading(capture.id);
    try {
      // Teto por plano (`plan_rate_limits.ocr-screenshot`): sem esta checagem o
      // plano do cliente era só texto no painel, porque nada no front consultava.
      const limite = await consume({ endpoint: "ocr-screenshot" });
      if (!limite.allowed) {
        toast.error(
          `Limite do plano ${limite.plan} atingido (${limite.maxRequests} por janela). ` +
            `Tente de novo em ${limite.retryAfter ?? 60}s.`
        );
        return;
      }

      const { data, error } = await supabase.functions.invoke("ocr-screenshot", {
        body: {
          screenshot_id: capture.id,
          screenshot_url: capture.capture_url,
        },
      });

      if (error) throw error;

      if (data.error) {
        // A edge responde 503 com `hint` quando falta a credencial do OCR e 502
        // quando o provedor recusa: a dica diz o que fazer, e sem ela o admin
        // só via "erro".
        toast.error(data.hint ? `${data.error} — ${data.hint}` : data.error);
        return;
      }

      // A edge devolve o texto em `text` (ocr-screenshot/index.ts:279), não em
      // `extracted_text`: a tela lia o campo errado e gravava `undefined` no
      // estado local, então o OCR NUNCA mostrou texto — com ou sem credencial.
      const texto = typeof data.text === "string" ? data.text : "";

      // Update local state
      setCaptures((prev) =>
        prev.map((c) =>
          c.id === capture.id
            ? { ...c, extracted_text: texto, ocr_processed_at: new Date().toISOString() }
            : c
        )
      );

      if (selectedCapture?.id === capture.id) {
        setSelectedCapture({
          ...selectedCapture,
          extracted_text: texto,
          ocr_processed_at: new Date().toISOString(),
        });
      }

      // O sucesso era anunciado mesmo sem texto nenhum.
      if (!texto || texto === "[NO TEXT DETECTED]") {
        toast.info("Nenhum texto foi encontrado nesta captura.");
      } else {
        toast.success(`Texto extraído: ${texto.split(/\s+/).filter(Boolean).length} palavras`);
      }
    } catch (error) {
      logger.error("OCR error:", error);
      toast.error("Erro ao extrair texto da imagem");
    } finally {
      setOcrLoading(null);
    }
  };

  const copyText = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Texto copiado!");
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="text-primary h-5 w-5" />
            Capturas de Tela
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center py-8">
          <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Monitor className="text-primary h-5 w-5" />
              Capturas de Tela
            </CardTitle>
            <div className="relative max-w-xs flex-1">
              <Search className="text-muted-foreground absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2" />
              <Input
                placeholder="Buscar por texto OCR..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 pr-8 pl-8 text-base md:text-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          {searchQuery && (
            <p className="text-muted-foreground mt-2 text-xs">
              {searchTotal} resultado(s) no histórico para &quot;{searchQuery}&quot;
              {!searchTotal &&
                filteredCaptures.length > 0 &&
                " — resultados apenas das últimas capturas carregadas"}
            </p>
          )}
        </CardHeader>
        <CardContent>
          {captures.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center">Nenhuma captura de tela</p>
          ) : filteredCaptures.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center">
              Nenhum resultado encontrado para &quot;{searchQuery}&quot;
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {filteredCaptures.map((capture) => (
                <div
                  key={capture.id}
                  role="button"
                  tabIndex={0}
                  className="group border-border/50 bg-muted/30 relative cursor-pointer overflow-hidden rounded-sm border"
                  onClick={() => setSelectedCapture(capture)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedCapture(capture);
                    }
                  }}
                >
                  <div className="relative aspect-video">
                    <img
                      src={capture.capture_url}
                      alt={`Captura de ${capture.employee_name}`}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/placeholder.svg";
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                      <Maximize2 className="h-5 w-5 text-white" />
                      {capture.extracted_text && <FileText className="text-success h-5 w-5" />}
                    </div>
                    {/* OCR Status Badge */}
                    <div className="absolute top-1 left-1 flex flex-col gap-1">
                      {capture.redacted && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Badge
                                variant="secondary"
                                className="bg-accent text-accent-foreground gap-1 px-1 text-xs"
                              >
                                <EyeOff className="h-2.5 w-2.5" />
                                Redigida
                              </Badge>
                            </TooltipTrigger>
                            <TooltipContent>
                              <div className="space-y-1 text-xs">
                                <p className="font-semibold">Tela redigida pelo agente</p>
                                <p>
                                  Classificadores:{" "}
                                  {(capture.redaction_classifiers || []).join(", ") || "n/d"}
                                </p>
                                {capture.watermark_id && (
                                  <p className="font-mono">
                                    Marca d&apos;água: {capture.watermark_id.slice(0, 8)}
                                  </p>
                                )}
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                      {capture.watermark_id && !capture.redacted && (
                        <Badge
                          variant="secondary"
                          className="bg-muted text-muted-foreground gap-1 px-1 text-xs"
                          title={`Marca d'água ${capture.watermark_id}`}
                        >
                          <ShieldCheck className="h-2.5 w-2.5" />
                          Marcada
                        </Badge>
                      )}
                    </div>
                    <div className="absolute top-1 right-1">
                      {(() => {
                        const status = getOcrStatus(capture, loadedAt);
                        if (status === "completed") {
                          return (
                            <Badge
                              variant="secondary"
                              className="bg-success text-success-foreground px-1 text-xs"
                            >
                              OCR
                            </Badge>
                          );
                        }
                        if (status === "processing") {
                          return (
                            <Badge
                              variant="secondary"
                              className="bg-info text-info-foreground flex items-center gap-1 px-1 text-xs"
                            >
                              <Loader2 className="h-2.5 w-2.5 animate-spin" />
                              OCR
                            </Badge>
                          );
                        }
                        if (status === "redacted") {
                          return (
                            <Badge
                              variant="secondary"
                              className="bg-accent text-accent-foreground px-1 text-xs"
                            >
                              Redigida
                            </Badge>
                          );
                        }
                        if (status === "no-text") {
                          return (
                            <Badge
                              variant="secondary"
                              className="bg-muted text-muted-foreground px-1 text-xs"
                            >
                              Sem texto
                            </Badge>
                          );
                        }
                        return (
                          <Badge
                            variant="secondary"
                            className="bg-warning text-warning-foreground flex items-center gap-1 px-1 text-xs"
                          >
                            <Clock className="h-2.5 w-2.5" />
                            Pendente
                          </Badge>
                        );
                      })()}
                    </div>
                  </div>
                  <div className="p-2">
                    <p className="truncate text-sm font-medium">
                      {highlightMatch(capture.employee_name, searchQuery)}
                    </p>
                    <p className="text-muted-foreground truncate text-xs">
                      {highlightMatch(
                        capture.window_title || capture.app_name || "Desktop",
                        searchQuery
                      )}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {new Date(capture.captured_at).toLocaleString("pt-BR")}
                    </p>
                    {searchQuery &&
                      capture.extracted_text?.toLowerCase().includes(searchQuery.toLowerCase()) && (
                        <p className="text-success-text mt-1 truncate text-xs">
                          <FileText className="mr-1 inline h-3 w-3" />
                          Texto OCR contém &quot;{searchQuery}&quot;
                        </p>
                      )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedCapture} onOpenChange={() => setSelectedCapture(null)}>
        <DialogContent className="max-h-[90vh] max-w-5xl">
          {selectedCapture && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{selectedCapture.employee_name}</h3>
                  <p className="text-muted-foreground text-sm">
                    {selectedCapture.window_title || selectedCapture.app_name || "Desktop"}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {new Date(selectedCapture.captured_at).toLocaleString("pt-BR")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {selectedCapture.redacted && (
                    <Badge variant="secondary" className="bg-accent text-accent-foreground gap-1">
                      <EyeOff className="h-3 w-3" />
                      Redigida
                    </Badge>
                  )}
                  {selectedCapture.device && (
                    <Badge variant="outline">{selectedCapture.device}</Badge>
                  )}
                  <Button
                    size="sm"
                    variant={selectedCapture.extracted_text ? "outline" : "default"}
                    onClick={() => runOcr(selectedCapture)}
                    disabled={
                      ocrLoading === selectedCapture.id ||
                      (!!selectedCapture.redacted && !selectedCapture.extracted_text)
                    }
                  >
                    {ocrLoading === selectedCapture.id ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Extraindo...
                      </>
                    ) : (
                      <>
                        <FileText className="mr-2 h-4 w-4" />
                        {selectedCapture.extracted_text ? "Reprocessar OCR" : "Extrair Texto (OCR)"}
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <Tabs defaultValue="image" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="image">Imagem</TabsTrigger>
                  <TabsTrigger value="text" disabled={!selectedCapture.extracted_text}>
                    Texto Extraído
                    {selectedCapture.extracted_text && (
                      <Badge variant="secondary" className="ml-2 text-xs">
                        OCR
                      </Badge>
                    )}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="image" className="mt-4">
                  <img
                    src={selectedCapture.capture_url}
                    alt={`Captura de ${selectedCapture.employee_name}`}
                    className="w-full rounded-lg"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/placeholder.svg";
                    }}
                  />
                </TabsContent>

                <TabsContent value="text" className="mt-4">
                  {selectedCapture.extracted_text && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <p className="text-muted-foreground text-xs">
                            Processado em:{" "}
                            {selectedCapture.ocr_processed_at
                              ? new Date(selectedCapture.ocr_processed_at).toLocaleString("pt-BR")
                              : "N/A"}
                          </p>
                          {(() => {
                            const foundKeywords = findSensitiveKeywordsInText(
                              selectedCapture.extracted_text!
                            );
                            if (foundKeywords.length > 0) {
                              return (
                                <Badge
                                  variant="destructive"
                                  className="flex items-center gap-1 text-xs"
                                >
                                  <AlertTriangle className="h-3 w-3" />
                                  {foundKeywords.length} palavra(s) sensível(is)
                                </Badge>
                              );
                            }
                            return null;
                          })()}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyText(selectedCapture.extracted_text!)}
                        >
                          {copied ? (
                            <Check className="mr-1 h-4 w-4" />
                          ) : (
                            <Copy className="mr-1 h-4 w-4" />
                          )}
                          Copiar
                        </Button>
                      </div>
                      <ScrollArea className="bg-muted/30 h-[400px] rounded-md border p-4">
                        <pre className="font-mono text-base whitespace-pre-wrap md:text-sm">
                          {highlightSensitiveText(selectedCapture.extracted_text)}
                        </pre>
                      </ScrollArea>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

// Memo wrappers
export const ScreenCapturesCard = memo(ScreenCapturesCardBase);
