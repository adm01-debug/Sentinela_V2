import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { AlertTriangle, Boxes, Download, Lock, ShieldCheck, Zap } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, ErrorEmptyState } from "@/components/EmptyStates";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  ENDPOINT_PADRAO,
  FORNECEDOR_LABEL,
  type EdrAcao,
  type EdrFornecedor,
  useEdrConsole,
} from "@/hooks/useEdrConsole";
import { SEVERITY_CLASS, severityLabel } from "@/lib/severity";

const SEVERIDADE_COR: Record<string, string> = SEVERITY_CLASS;

function acaoLabel(a: string): string {
  return (
    {
      isolar_host: "Isolar host",
      liberar_host: "Liberar host",
      coletar_triagem: "Coletar triagem",
      varrer_host: "Varrer host",
    }[a] ?? a
  );
}

export default function EdrConsolesPage() {
  const { user } = useAuth();
  const [aba, setAba] = useState("consoles");
  const [dialogoAberto, setDialogoAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [fornecedor, setFornecedor] = useState<EdrFornecedor>("crowdstrike");
  const [nome, setNome] = useState("");
  const [endpoint, setEndpoint] = useState(ENDPOINT_PADRAO.crowdstrike);
  const [credencial, setCredencial] = useState("");
  const [permiteIsolamento, setPermiteIsolamento] = useState(false);
  const [dias, setDias] = useState(7);
  const [alvoAcao, setAlvoAcao] = useState<{ id: string; hostname: string; acao: EdrAcao } | null>(
    null
  );
  const [motivoAcao, setMotivoAcao] = useState("");

  const empresaQuery = useQuery({
    queryKey: ["edr-empresa", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_user_company_id", { _user_id: user!.id });
      if (error) throw error;
      return typeof data === "string" && data ? data : null;
    },
  });

  const companyId = empresaQuery.data ?? null;
  const {
    consoles,
    deteccoes,
    acoes,
    carregando,
    erro,
    recarregar,
    salvarConsole,
    importar,
    testar,
    acionar,
  } = useEdrConsole(companyId);

  const resumo = useMemo(() => {
    const correlacionadas = deteccoes.filter((d) => d.correlacionada).length;
    const criticas = deteccoes.filter((d) => d.severidade_caso === "critical").length;
    const hosts = new Set(deteccoes.map((d) => d.hostname)).size;
    return { total: deteccoes.length, correlacionadas, criticas, hosts };
  }, [deteccoes]);

  function abrirNovo() {
    setEditandoId(null);
    setFornecedor("crowdstrike");
    setNome("");
    setEndpoint(ENDPOINT_PADRAO.crowdstrike);
    setCredencial("");
    setPermiteIsolamento(false);
    setDias(7);
    setDialogoAberto(true);
  }

  function salvar() {
    if (!nome.trim()) return;
    salvarConsole.mutate(
      {
        id: editandoId ?? undefined,
        fornecedor,
        nome: nome.trim(),
        endpoint: endpoint.trim(),
        credencial,
        permite_isolamento: permiteIsolamento,
        dias_retroativos: dias,
      },
      { onSuccess: () => setDialogoAberto(false) }
    );
  }

  if (empresaQuery.isLoading) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (empresaQuery.isError) {
    return (
      <div className="p-6">
        <ErrorEmptyState
          title="Não foi possível ler a empresa"
          errorMessage={(empresaQuery.error as Error).message}
          onRetry={() => void empresaQuery.refetch()}
        />
      </div>
    );
  }

  if (!companyId) {
    return (
      <div className="p-6">
        <EmptyState
          type="no-data"
          title="Sem empresa vinculada"
          description="A integração com console de endpoint e configurada por empresa. Peca ao administrador para vincular seu usuário."
        />
      </div>
    );
  }

  if (erro) {
    return (
      <div className="p-6">
        <ErrorEmptyState
          title="Não foi possível carregar os consoles"
          errorMessage={(erro as Error).message}
          onRetry={() => void recarregar()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Integração EDR/XDR"
        description="Detecção de endpoint do CrowdStrike, SentinelOne e Defender correlacionada com as violações de política do Sentinela."
        actions={<Button onClick={abrirNovo}>Novo console</Button>}
        showBackButton={false}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Detecções</CardDescription>
            <CardTitle className="text-2xl">{resumo.total}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Correlacionadas com violação</CardDescription>
            <CardTitle className="text-2xl">{resumo.correlacionadas}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Críticas</CardDescription>
            <CardTitle className="text-2xl">{resumo.criticas}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Hosts atingidos</CardDescription>
            <CardTitle className="text-2xl">{resumo.hosts}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Alert>
        <ShieldCheck className="h-4 w-4" />
        <AlertTitle>Por que correlacionar importa</AlertTitle>
        <AlertDescription>
          Uma detecção isolada e barulho. A mesma máquina que já violou política e apareceu num
          alerta de endpoint e um caso: a severidade sobe automaticamente e entra na fila do time de
          segurança.
        </AlertDescription>
      </Alert>

      <Tabs value={aba} onValueChange={setAba}>
        <TabsList>
          <TabsTrigger value="consoles">Consoles</TabsTrigger>
          <TabsTrigger value="detecções">Detecções</TabsTrigger>
          <TabsTrigger value="ações">Ações</TabsTrigger>
        </TabsList>

        <TabsContent value="consoles" className="space-y-4">
          {carregando ? (
            <Skeleton className="h-40 w-full" />
          ) : consoles.length === 0 ? (
            <EmptyState
              type="no-data"
              title="Nenhum console conectado"
              description="Conecte o console do seu provedor de endpoint para trazer as detecções para dentro do Sentinela."
              primaryAction={{ label: "Conectar console", onClick: abrirNovo }}
            />
          ) : (
            <Card>
              <CardContent className="p-3 pt-4 md:p-6 md:pt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Fornecedor</TableHead>
                      <TableHead>Saúde</TableHead>
                      <TableHead>Isolamento</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {consoles.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell>
                          <div className="font-medium">{c.nome}</div>
                          <div className="text-muted-foreground text-xs">{c.endpoint}</div>
                        </TableCell>
                        <TableCell>{FORNECEDOR_LABEL[c.fornecedor]}</TableCell>
                        <TableCell>
                          {c.ultimo_erro ? (
                            <div className="space-y-1">
                              <Badge variant="destructive">{c.falhas_consecutivas} falha(s)</Badge>
                              <div className="text-muted-foreground max-w-[220px] truncate text-xs">
                                {c.ultimo_erro}
                              </div>
                            </div>
                          ) : c.ultimo_sucesso_em ? (
                            <Badge variant="secondary">
                              ok em {format(new Date(c.ultimo_sucesso_em), "dd/MM/yyyy HH:mm")}
                            </Badge>
                          ) : (
                            <Badge variant="outline">nunca sincronizado</Badge>
                          )}
                          {c.pausado_ate && new Date(c.pausado_ate) > new Date() && (
                            <div className="mt-1 flex items-center gap-1 text-xs text-amber-600">
                              <AlertTriangle className="h-3 w-3" /> pausado ate{" "}
                              {format(new Date(c.pausado_ate), "HH:mm")}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          {c.permite_isolamento ? (
                            <span className="inline-flex items-center gap-1 text-sm">
                              <Lock className="h-3 w-3" /> permitido
                            </span>
                          ) : (
                            <span className="text-muted-foreground text-sm">não permitido</span>
                          )}
                        </TableCell>
                        <TableCell className="space-x-2 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => testar.mutate(c.id)}
                            disabled={testar.isPending}
                          >
                            Testar
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => importar.mutate(c.id)}
                            disabled={importar.isPending}
                          >
                            <Download className="mr-1 h-3 w-3" />
                            Importar
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="detecções" className="space-y-4">
          {carregando ? (
            <Skeleton className="h-40 w-full" />
          ) : deteccoes.length === 0 ? (
            <EmptyState
              type="no-data"
              title="Nenhuma detecção importada"
              description="Use o botao Importar no console para trazer as detecções do período configurado."
            />
          ) : (
            <Card>
              <CardContent className="p-3 pt-4 md:p-6 md:pt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Quando</TableHead>
                      <TableHead>Host</TableHead>
                      <TableHead>Detecção</TableHead>
                      <TableHead>Severidade</TableHead>
                      <TableHead>Correlação</TableHead>
                      <TableHead className="text-right">Contenção</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deteccoes.map((d) => {
                      const consoleDoFornecedor = consoles.find(
                        (c) => c.fornecedor === d.fornecedor
                      );
                      return (
                        <TableRow key={d.id}>
                          <TableCell className="text-sm whitespace-nowrap">
                            {format(new Date(d.ocorrida_em), "dd/MM/yyyy HH:mm")}
                          </TableCell>
                          <TableCell className="font-mono text-sm">{d.hostname}</TableCell>
                          <TableCell>
                            <div className="max-w-[280px] truncate">{d.titulo}</div>
                            {d.tecnica_mitre && (
                              <div className="text-muted-foreground text-xs">
                                MITRE {d.tecnica_mitre}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge className={SEVERIDADE_COR[d.severidade_caso] ?? ""}>
                              {severityLabel(d.severidade_caso)}
                            </Badge>
                            {d.severidade_caso !== d.severidade && (
                              <div className="text-muted-foreground text-xs">
                                base {severityLabel(d.severidade)}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            {d.correlacionada ? (
                              <Badge variant="secondary" className="gap-1">
                                <Zap className="h-3 w-3" />
                                {d.violacao_ids.length} violação(ões) por {d.motivo_correlacao}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground text-xs">sem vínculo</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {consoleDoFornecedor ? (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={!consoleDoFornecedor.permite_isolamento}
                                title={
                                  consoleDoFornecedor.permite_isolamento
                                    ? "Pedir isolamento do host ao console"
                                    : "Habilite o isolamento no console para usar esta ação"
                                }
                                onClick={() => {
                                  setMotivoAcao("");
                                  setAlvoAcao({
                                    id: consoleDoFornecedor.id,
                                    hostname: d.hostname,
                                    acao: "isolar_host",
                                  });
                                }}
                              >
                                Isolar
                              </Button>
                            ) : (
                              <span className="text-muted-foreground text-xs">console ausente</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="ações" className="space-y-4">
          {carregando ? (
            <Skeleton className="h-40 w-full" />
          ) : acoes.length === 0 ? (
            <EmptyState
              type="no-data"
              title="Nenhuma ação pedida"
              description="Toda isolação, liberação ou varredura solicitada ao console aparece aqui com autor, hora e resultado."
            />
          ) : (
            <Card>
              <CardContent className="p-3 pt-4 md:p-6 md:pt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Quando</TableHead>
                      <TableHead>Ação</TableHead>
                      <TableHead>Host</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Motivo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {acoes.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell className="text-sm whitespace-nowrap">
                          {format(new Date(a.solicitada_em), "dd/MM/yyyy HH:mm")}
                        </TableCell>
                        <TableCell>{acaoLabel(a.acao)}</TableCell>
                        <TableCell className="font-mono text-sm">{a.hostname}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              a.status === "falhou" || a.status === "recusada"
                                ? "destructive"
                                : "secondary"
                            }
                          >
                            {a.status}
                          </Badge>
                          {a.erro && <div className="text-muted-foreground text-xs">{a.erro}</div>}
                        </TableCell>
                        <TableCell className="text-muted-foreground max-w-[240px] truncate text-sm">
                          {a.motivo ?? "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={dialogoAberto} onOpenChange={setDialogoAberto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editandoId ? "Editar console" : "Conectar console"}</DialogTitle>
            <DialogDescription>
              A credencial fica cifrada e nunca volta para a tela. No campo de token, deixe vazio ao
              editar para manter a atual.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Fornecedor</Label>
              <Select
                value={fornecedor}
                onValueChange={(v) => {
                  const f = v as EdrFornecedor;
                  setFornecedor(f);
                  setEndpoint(ENDPOINT_PADRAO[f]);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(FORNECEDOR_LABEL) as EdrFornecedor[]).map((f) => (
                    <SelectItem key={f} value={f}>
                      {FORNECEDOR_LABEL[f]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edr-nome">Nome</Label>
              <Input
                id="edr-nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Falcon produção"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edr-endpoint">Endpoint</Label>
              <Input
                id="edr-endpoint"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
              />
              <p className="text-muted-foreground text-xs">
                Somente HTTPS. Enderecos internos são recusados.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edr-token">Token de API</Label>
              <Input
                id="edr-token"
                type="password"
                value={credencial}
                onChange={(e) => setCredencial(e.target.value)}
                placeholder={editandoId ? "deixe vazio para manter" : "cole o token do console"}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edr-dias">Dias de retrocesso na importação</Label>
              <Input
                id="edr-dias"
                type="number"
                min={1}
                max={90}
                value={dias}
                onChange={(e) => setDias(Number(e.target.value) || 7)}
              />
            </div>
            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <div className="text-sm font-medium">Permitir isolamento de host</div>
                <div className="text-muted-foreground text-xs">
                  Sem isto o Sentinela não pede contenção ao console, mesmo em detecção crítica.
                </div>
              </div>
              <Switch checked={permiteIsolamento} onCheckedChange={setPermiteIsolamento} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogoAberto(false)}>
              Cancelar
            </Button>
            <Button onClick={salvar} disabled={!nome.trim() || salvarConsole.isPending}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!alvoAcao} onOpenChange={(o) => !o && setAlvoAcao(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Isolar host</DialogTitle>
            <DialogDescription>
              Isto corta a rede de <span className="font-mono">{alvoAcao?.hostname}</span> e derruba
              o trabalho de quem estiver usando a máquina. A ação fica registrada com seu nome.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="edr-motivo">Motivo</Label>
            <Input
              id="edr-motivo"
              value={motivoAcao}
              onChange={(e) => setMotivoAcao(e.target.value)}
              placeholder="ex: ransomware em propagação"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAlvoAcao(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              disabled={acionar.isPending}
              onClick={() => {
                if (!alvoAcao) return;
                acionar.mutate(
                  {
                    consoleId: alvoAcao.id,
                    acao: alvoAcao.acao,
                    hostname: alvoAcao.hostname,
                    motivo: motivoAcao,
                  },
                  { onSuccess: () => setAlvoAcao(null) }
                );
              }}
            >
              <Boxes className="mr-1 h-4 w-4" />
              Isolar host
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
