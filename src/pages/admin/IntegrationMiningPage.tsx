import { useMemo, useState } from "react";
import { ArrowRight, Network, Plug, RefreshCw, Save, UserRoundX } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  formatarMinutos,
  janelaPadrao,
  PROVIDER_LABEL,
  PROVIDERS,
  useCollaborationConnectors,
  useCollaborationNetwork,
  useCollaborationPeople,
  useCollaborationSettings,
  useEmpresaDoUsuario,
  useSaveCollaborationSettings,
  useSaveConnector,
  type CollaborationProvider,
} from "@/hooks/useIntegrationMining";

const DIAS = [7, 30, 90];

/**
 * Integration mining: quem fala com quem, por qual ferramenta, e se essa
 * conversa cai fora do expediente.
 *
 * A tela le o que o banco agregou. Nenhum numero e calculado aqui, para a
 * conta do juridico e a conta da tela serem a mesma.
 */
export default function IntegrationMiningPage() {
  const empresaQuery = useEmpresaDoUsuario();
  const companyId = empresaQuery.data ?? null;

  const [dias, setDias] = useState(30);
  const janela = useMemo(() => janelaPadrao(dias), [dias]);

  const redeQuery = useCollaborationNetwork(companyId, janela.de, janela.ate);
  const pessoasQuery = useCollaborationPeople(companyId, janela.de, janela.ate);
  const settingsQuery = useCollaborationSettings(companyId);
  const connectorsQuery = useCollaborationConnectors(companyId);
  const salvarSettings = useSaveCollaborationSettings();
  const salvarConnector = useSaveConnector();

  const [retencao, setRetencao] = useState<number | null>(null);
  const [minPar, setMinPar] = useState<number | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [novoProvider, setNovoProvider] = useState<CollaborationProvider>("slack");
  const [novoSecret, setNovoSecret] = useState("");

  const retencaoDias = retencao ?? settingsQuery.data?.retention_days ?? 180;
  const minEventos = minPar ?? settingsQuery.data?.min_eventos_por_par ?? 3;

  const rede = redeQuery.data ?? [];
  const pessoas = pessoasQuery.data ?? [];
  const conectores = connectorsQuery.data ?? [];

  const isolados = pessoas.filter((p) => p.pares <= 1);
  const maisSocial = [...rede].sort((a, b) => b.eventos - a.eventos).slice(0, 10);
  const foraExpediente = pessoas
    .filter((p) => (p.pct_fora_expediente ?? 0) >= 30)
    .sort((a, b) => (b.pct_fora_expediente ?? 0) - (a.pct_fora_expediente ?? 0));

  const salvar = async () => {
    if (!companyId) return;
    setAviso(null);
    try {
      await salvarSettings.mutateAsync({
        company_id: companyId,
        retention_days: retencaoDias,
        fora_do_expediente: settingsQuery.data?.fora_do_expediente ?? true,
        min_eventos_por_par: minEventos,
      });
      setRetencao(null);
      setMinPar(null);
      setAviso("Parâmetros salvos.");
      void redeQuery.refetch();
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "Falha ao salvar.");
    }
  };

  const ligarConector = async () => {
    if (!companyId) return;
    setAviso(null);
    try {
      await salvarConnector.mutateAsync({
        company_id: companyId,
        provider: novoProvider,
        secret_ref: novoSecret,
        enabled: true,
      });
      setNovoSecret("");
      setAviso(`${PROVIDER_LABEL[novoProvider]} gravado.`);
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "Falha ao gravar o conector.");
    }
  };

  const alternarConector = async (
    provider: CollaborationProvider,
    secretRef: string | null,
    enabled: boolean
  ) => {
    if (!companyId) return;
    try {
      await salvarConnector.mutateAsync({
        company_id: companyId,
        provider,
        secret_ref: secretRef ?? "",
        enabled,
      });
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "Falha ao alterar o conector.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mineração de Integrações"
        showBackButton={false}
        description="Quem fala com quem, por qual ferramenta, e quanto disso cai fora do expediente. Nenhuma mensagem é lida — só a aresta entre pessoas."
        actions={
          <Button
            variant="outline"
            onClick={() => {
              void redeQuery.refetch();
              void pessoasQuery.refetch();
              void connectorsQuery.refetch();
            }}
            disabled={redeQuery.isFetching || pessoasQuery.isFetching}
          >
            <RefreshCw
              className={redeQuery.isFetching || pessoasQuery.isFetching ? "animate-spin" : ""}
            />
            Atualizar
          </Button>
        }
      />

      {empresaQuery.isError && (
        <ErrorEmptyState
          title="Não foi possível ler a empresa"
          errorMessage={(empresaQuery.error as Error)?.message}
          onRetry={() => void empresaQuery.refetch()}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Janela e retenção</CardTitle>
          <CardDescription>
            A retenção é aplicada pelo enforcer de retenção do sistema: evento mais antigo que o
            prazo é apagado e some de todas as contas.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-4">
          <div className="space-y-2">
            <Label>Período</Label>
            <Select value={String(dias)} onValueChange={(v) => setDias(Number(v))}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DIAS.map((d) => (
                  <SelectItem key={d} value={String(d)}>
                    Últimos {d} dias
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="retencao">Retenção (dias)</Label>
            <Input
              id="retencao"
              type="number"
              min={7}
              max={3650}
              className="w-32"
              value={retencaoDias}
              onChange={(e) => setRetencao(Number(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="minPar">Mín. de eventos por par</Label>
            <Input
              id="minPar"
              type="number"
              min={1}
              max={1000}
              className="w-32"
              value={minEventos}
              onChange={(e) => setMinPar(Number(e.target.value))}
            />
          </div>
          <Button onClick={salvar} disabled={salvarSettings.isPending || !companyId}>
            <Save />
            Salvar
          </Button>
          {aviso && <p className="text-muted-foreground text-sm">{aviso}</p>}
        </CardContent>
      </Card>

      <Tabs defaultValue="rede" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rede">Rede</TabsTrigger>
          <TabsTrigger value="pessoas">Pessoas</TabsTrigger>
          <TabsTrigger value="conectores">Conectores</TabsTrigger>
        </TabsList>

        <TabsContent value="rede">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Par mais ativo no período</CardTitle>
              <CardDescription>
                Uma aresta por par de pessoas. Duração é somada por aresta — uma call de três
                pessoas não vira três calls.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {redeQuery.isError ? (
                <ErrorEmptyState
                  title="Não foi possível ler a rede"
                  errorMessage="A consulta de colaboração falhou. Tente novamente."
                  onRetry={() => void redeQuery.refetch()}
                />
              ) : redeQuery.isLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : rede.length === 0 ? (
                <EmptyState
                  icon={Network}
                  title="Nenhuma interação no período"
                  description="Ligue um conector na aba Conectores para começar a receber eventos."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Par</TableHead>
                      <TableHead>Eventos</TableHead>
                      <TableHead>Canais</TableHead>
                      <TableHead>Ferramentas</TableHead>
                      <TableHead>Tempo juntos</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {maisSocial.map((par) => (
                      <TableRow key={`${par.pessoa_a}::${par.pessoa_b}`}>
                        <TableCell className="flex items-center gap-2 text-sm">
                          {par.pessoa_a}
                          <ArrowRight className="text-muted-foreground h-3 w-3" />
                          {par.pessoa_b}
                        </TableCell>
                        <TableCell>{par.eventos}</TableCell>
                        <TableCell>{par.canais}</TableCell>
                        <TableCell className="space-x-1">
                          {par.provedores.map((p) => (
                            <Badge key={p} variant="secondary">
                              {PROVIDER_LABEL[p as CollaborationProvider] ?? p}
                            </Badge>
                          ))}
                        </TableCell>
                        <TableCell>{formatarMinutos(par.minutos)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pessoas" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserRoundX className="h-4 w-4" />
                Isolados no período ({isolados.length})
              </CardTitle>
              <CardDescription>
                Fala com uma pessoa ou nenhuma. É sinal a cruzar com risco de saída — não é
                julgamento de desempenho.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pessoasQuery.isError ? (
                <ErrorEmptyState
                  title="Não foi possível ler os perfis"
                  errorMessage="A consulta de colaboração falhou. Tente novamente."
                  onRetry={() => void pessoasQuery.refetch()}
                />
              ) : pessoasQuery.isLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : isolados.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Ninguém isolado no período. Todo funcionário toca pelo menos dois colegas.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Pessoa</TableHead>
                      <TableHead>Pares</TableHead>
                      <TableHead>Eventos</TableHead>
                      <TableHead>Tempo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isolados.map((p) => (
                      <TableRow key={p.pessoa}>
                        <TableCell className="text-sm">{p.pessoa}</TableCell>
                        <TableCell>{p.pares}</TableCell>
                        <TableCell>{p.eventos}</TableCell>
                        <TableCell>{formatarMinutos(p.minutos)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Colaboração fora do expediente</CardTitle>
              <CardDescription>
                Colaboração acontece fora do horário, mas quando vira rotina ela é sobrecarga. Só
                aparece quem passa de 30% do tempo fora do expediente.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pessoasQuery.isError ? (
                <ErrorEmptyState
                  title="Não foi possível ler o tempo fora do expediente"
                  errorMessage="A consulta de colaboração falhou. Tente novamente."
                  onRetry={() => void pessoasQuery.refetch()}
                />
              ) : pessoasQuery.isLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : foraExpediente.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Nenhum funcionário acima de 30% de interação fora do expediente.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Pessoa</TableHead>
                      <TableHead>Fora do expediente</TableHead>
                      <TableHead>Tempo fora</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {foraExpediente.map((p) => (
                      <TableRow key={p.pessoa}>
                        <TableCell className="text-sm">{p.pessoa}</TableCell>
                        <TableCell>
                          <Badge variant="destructive">{p.pct_fora_expediente}%</Badge>
                        </TableCell>
                        <TableCell>{formatarMinutos(p.minutos_fora_expediente)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="conectores">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Plug className="h-4 w-4" />
                Conectores
              </CardTitle>
              <CardDescription>
                Aqui você registra apenas o NOME do secret que guarda o token. O token nunca entra
                pela tela nem fica nesta tabela.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {connectorsQuery.isError ? (
                <ErrorEmptyState
                  title="Não foi possível ler os conectores"
                  errorMessage="A consulta de conectores falhou. Tente novamente."
                  onRetry={() => void connectorsQuery.refetch()}
                />
              ) : connectorsQuery.isLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : null}
              {conectores.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ferramenta</TableHead>
                      <TableHead>Secret</TableHead>
                      <TableHead>Última sincronização</TableHead>
                      <TableHead>Ativo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {conectores.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="text-sm">
                          {PROVIDER_LABEL[c.provider] ?? c.provider}
                        </TableCell>
                        <TableCell className="font-mono text-xs">{c.secret_ref ?? "—"}</TableCell>
                        <TableCell className="text-muted-foreground text-xs">
                          {c.last_sync_at
                            ? new Date(c.last_sync_at).toLocaleString("pt-BR")
                            : "nunca"}
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={c.enabled}
                            aria-label={`Ativar ${PROVIDER_LABEL[c.provider] ?? c.provider}`}
                            onCheckedChange={(v) =>
                              void alternarConector(c.provider, c.secret_ref, v)
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              <div className="flex flex-wrap items-end gap-4 border-t pt-4">
                <div className="space-y-2">
                  <Label>Ferramenta</Label>
                  <Select
                    value={novoProvider}
                    onValueChange={(v) => setNovoProvider(v as CollaborationProvider)}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PROVIDERS.map((p) => (
                        <SelectItem key={p} value={p}>
                          {PROVIDER_LABEL[p]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secret">Nome do secret</Label>
                  <Input
                    id="secret"
                    className="w-64"
                    placeholder="SLACK_BOT_TOKEN"
                    value={novoSecret}
                    onChange={(e) => setNovoSecret(e.target.value)}
                  />
                </div>
                <Button onClick={ligarConector} disabled={salvarConnector.isPending || !companyId}>
                  <Plug />
                  Gravar conector
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
