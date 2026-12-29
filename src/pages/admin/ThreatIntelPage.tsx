import { useState } from "react";
import { AlertTriangle, Check, Copy, Network, RefreshCw, Share2, ShieldOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/EmptyState";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { useThreatIntel, comIndicador } from "@/hooks/useThreatIntel";
import { useToast } from "@/hooks/use-toast";

function Cartao({ titulo, valor, nota }: { titulo: string; valor: number; nota?: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{titulo}</CardDescription>
        <CardTitle className="text-2xl tabular-nums">{valor}</CardTitle>
      </CardHeader>
      {nota ? (
        <CardContent className="pt-0">
          <p className="text-muted-foreground text-xs">{nota}</p>
        </CardContent>
      ) : null}
    </Card>
  );
}

export default function ThreatIntelPage() {
  const { toast } = useToast();
  const { companyId, settings, resumo, urlCollection, isLoading, isError, error, refetch, salvar } =
    useThreatIntel();
  const [dias, setDias] = useState<string>("");
  const [copiado, setCopiado] = useState(false);

  const ativo = Boolean(settings?.compartilhamento_ativo);
  const diasEfetivos = settings?.dias_padrao ?? 30;
  const totalIndicadores = resumo ? comIndicador(resumo) : 0;

  const copiar = async () => {
    if (!urlCollection) return;
    try {
      await navigator.clipboard.writeText(urlCollection);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      toast({
        title: "Não foi possível copiar",
        description: "Copie manualmente pelo campo ao lado.",
        variant: "destructive",
      });
    }
  };

  const alternar = async (novo: boolean) => {
    try {
      await salvar.mutateAsync({ compartilhamento_ativo: novo });
      toast({
        title: novo ? "Compartilhamento ligado" : "Compartilhamento desligado",
        description: novo
          ? "A collection passa a responder com os indicadores do período."
          : "A collection responde 403 — nenhum indicador sai.",
      });
    } catch (e) {
      toast({
        title: "Falha ao salvar",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    }
  };

  const aplicarDias = async () => {
    const n = Number(dias);
    if (!Number.isFinite(n) || n < 1 || n > 365) {
      toast({
        title: "Janela inválida",
        description: "Escolha entre 1 e 365 dias.",
        variant: "destructive",
      });
      return;
    }
    try {
      await salvar.mutateAsync({ dias_padrao: Math.round(n) });
      setDias("");
      toast({ title: "Janela atualizada", description: `Padrão de ${Math.round(n)} dias.` });
    } catch (e) {
      toast({
        title: "Falha ao salvar",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <ErrorEmptyState
          title="Não foi possível carregar a inteligência de ameaças"
          errorMessage={error?.message}
          onRetry={refetch}
        />
      </div>
    );
  }

  if (!companyId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={AlertTriangle}
          title="Usuário sem empresa vinculada"
          description="O compartilhamento de indicadores é por empresa. Peça ao administrador para vincular seu usuário."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <Share2 className="h-6 w-6" />
          Inteligência de Ameaças (STIX/TAXII)
        </h1>
        <p className="text-muted-foreground text-base md:text-sm">
          As violações de compliance viram indicadores no formato que SIEM, MISP e EDR já leem. O
          nome do funcionário nunca sai: só o ativo observado (IP ou máquina).
        </p>
      </div>

      <Tabs defaultValue="painel">
        <TabsList>
          <TabsTrigger value="painel">Painel</TabsTrigger>
          <TabsTrigger value="como">Como funciona</TabsTrigger>
        </TabsList>

        <TabsContent value="painel" className="space-y-6">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            <Cartao
              titulo="Violações no período"
              valor={resumo?.violacoes ?? 0}
              nota={`Últimos ${diasEfetivos} dias`}
            />
            <Cartao
              titulo="Viram indicador"
              valor={totalIndicadores}
              nota="IP válido ou máquina identificada"
            />
            <Cartao titulo="Com IP" valor={resumo?.com_ip ?? 0} />
            <Cartao
              titulo="Com máquina"
              valor={resumo?.com_host ?? 0}
              nota="Hostname de equipamento"
            />
          </div>

          {resumo && resumo.sem_observavel > 0 ? (
            <div className="border-warning/40 bg-warning/5 flex items-start gap-3 rounded-lg border p-4">
              <AlertTriangle className="text-warning mt-0.5 h-5 w-5 shrink-0" />
              <div className="text-base md:text-sm">
                <p className="font-medium">
                  {resumo.sem_observavel} violação(ões) ficam de fora do compartilhamento
                </p>
                <p className="text-muted-foreground">
                  Elas não têm IP que identifique ativo nem máquina registrada. Um indicador sem
                  observável não é aceito pelo STIX — publicar faria o consumidor recusar o lote
                  inteiro.
                </p>
              </div>
            </div>
          ) : null}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Network className="h-4 w-4" />
                Compartilhamento
              </CardTitle>
              <CardDescription>
                Desligado por padrão. Enquanto está desligado, a URL responde 403 em vez de vazio —
                quem consome sabe que não recebeu nada.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">
                    {ativo ? "Compartilhando indicadores" : "Sem compartilhar"}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {ativo
                      ? "A collection responde com o recorte do período."
                      : "Nenhum indicador é entregue a quem consultar."}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={ativo ? "default" : "secondary"}>
                    {ativo ? (
                      <>
                        <Check className="mr-1 h-3 w-3" /> Ativo
                      </>
                    ) : (
                      <>
                        <ShieldOff className="mr-1 h-3 w-3" /> Desligado
                      </>
                    )}
                  </Badge>
                  <Switch
                    checked={ativo}
                    onCheckedChange={alternar}
                    disabled={salvar.isPending}
                    aria-label="Compartilhar indicadores"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="taxii-url">URL da collection</Label>
                <div className="flex gap-2">
                  <Input
                    id="taxii-url"
                    readOnly
                    value={urlCollection ?? ""}
                    className="font-mono text-base md:text-xs"
                  />
                  <Button variant="outline" onClick={copiar} disabled={!urlCollection}>
                    {copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-muted-foreground text-xs">
                  É esta URL que o SIEM configura. Ela não muda quando você altera a janela.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="janela">Janela padrão (dias)</Label>
                <div className="flex gap-2">
                  <Input
                    id="janela"
                    type="number"
                    min={1}
                    max={365}
                    placeholder={String(diasEfetivos)}
                    value={dias}
                    onChange={(e) => setDias(e.target.value)}
                  />
                  <Button
                    variant="outline"
                    onClick={aplicarDias}
                    disabled={!dias || salvar.isPending}
                  >
                    <RefreshCw className="mr-1 h-4 w-4" /> Aplicar
                  </Button>
                </div>
                <p className="text-muted-foreground text-xs">
                  Quem consultar sem data recebe esses {diasEfetivos} dias. O consumidor pode pedir
                  outro período pelo parâmetro <code>added_after</code>, até 365 dias.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="como" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">O que é publicado</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-2 text-sm">
              <p>
                Cada violação com IP válido ou máquina identificada vira um{" "}
                <strong>Indicator</strong> STIX 2.1. Violações do mesmo ativo viram{" "}
                <strong>um</strong> indicador só, com a lista de violações anexada — sem isso o SIEM
                receberia o mesmo IP dezenas de vezes.
              </p>
              <p>
                A severidade interna vira a nota de confiança da matriz STIX: baixa 25, média 50,
                alta 75, crítica 90.
              </p>
              <p>
                <strong>Nunca sai</strong>: nome do funcionário, descrição livre da violação. Só a
                política e o tipo, que descrevem o evento, não a pessoa.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">O que não é publicado</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-2 text-sm">
              <p>
                <strong>IP que não identifica ativo</strong> — <code>127.0.0.1</code>,{" "}
                <code>0.0.0.0</code>, rede interna de link-local. Publicar isso como ameaça faz todo
                consumidor casar com tudo e não serve para nada.
              </p>
              <p>
                <strong>Ingestão de fora</strong> — o Sentinela só publica. Aceitar indicador de
                terceiro exigiria dono e processo de expiração; não está aqui de propósito.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
