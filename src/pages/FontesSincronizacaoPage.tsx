import { useState } from "react";
import {
  Building2,
  Users,
  Package,
  RefreshCw,
  Search,
  AlertCircle,
  CheckCircle2,
  UserRound,
  Paintbrush,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { DataError } from "@/components/ui/DataState";
import {
  useEmpresasEspelho,
  useColaboradoresEspelho,
  useProdutosEspelho,
  useFontesSyncRuns,
  useContatosEmpresa,
  useTecnicasProduto,
  type EmpresaEspelho,
  type PapelEmpresa,
  type ProdutoEspelho,
} from "@/hooks/useFontesEspelho";

const PAPEL_LABEL: Record<PapelEmpresa, string> = {
  cliente: "Cliente",
  fornecedor: "Fornecedor",
  transportadora: "Transportadora",
};

const PAPEL_VARIANTE: Record<PapelEmpresa, "default" | "secondary" | "outline"> = {
  cliente: "default",
  fornecedor: "secondary",
  transportadora: "outline",
};

const STATUS_RUN = {
  sucesso: { icone: CheckCircle2, classe: "text-success-text", rotulo: "Sucesso" },
  parcial: { icone: AlertCircle, classe: "text-warning-text", rotulo: "Parcial" },
  falha: { icone: AlertCircle, classe: "text-destructive", rotulo: "Falha" },
  em_andamento: { icone: RefreshCw, classe: "text-info-text", rotulo: "Em andamento" },
} as const;

function formatarData(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

function LinhaCarregando({ colunas }: { colunas: number }) {
  return (
    <TableRow>
      {Array.from({ length: colunas }).map((_, i) => (
        <TableCell key={i}>
          <Skeleton className="h-4 w-full" />
        </TableCell>
      ))}
    </TableRow>
  );
}

// O hook mora aqui dentro, e nao no componente que devolve o DialogContent:
// o DialogContent so monta os filhos quando o dialogo abre, entao a consulta
// sai no clique. Chamando um nivel acima, cada linha da tabela dispararia a
// propria query ja no carregamento da pagina.
function ListaContatos({ empresaOrigemId }: { empresaOrigemId: string }) {
  const contatos = useContatosEmpresa(empresaOrigemId);

  return (
    <>
      {contatos.isError ? (
        <p className="text-destructive text-sm">Não foi possível carregar os contatos.</p>
      ) : contatos.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : (contatos.data ?? []).length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Nenhum contato sincronizado para esta empresa.
        </p>
      ) : (
        <ul className="divide-y" aria-label="Contatos da empresa">
          {(contatos.data ?? []).map((c) => (
            <li key={c.id} className="flex flex-col gap-0.5 py-3">
              <span className="flex items-center gap-2 font-medium">
                {[c.nome, c.sobrenome].filter(Boolean).join(" ")}
                {c.papel && <Badge variant="outline">{c.papel}</Badge>}
              </span>
              {c.cargo && <span className="text-muted-foreground text-sm">{c.cargo}</span>}
              <span className="text-muted-foreground text-sm">
                {[c.email, c.telefone, c.whatsapp].filter(Boolean).join(" · ") ||
                  "Sem canal de contato registrado"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function ContatosDaEmpresa({ empresa }: { empresa: EmpresaEspelho }) {
  return (
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>{empresa.razao_social}</DialogTitle>
        <DialogDescription>Contatos espelhados do Singu. Somente consulta.</DialogDescription>
      </DialogHeader>
      <ListaContatos empresaOrigemId={empresa.origem_id} />
    </DialogContent>
  );
}

function ListaTecnicas({ produtoOrigemId }: { produtoOrigemId: string }) {
  const tecnicas = useTecnicasProduto(produtoOrigemId);

  return (
    <>
      {tecnicas.isError ? (
        <p className="text-destructive text-sm">Não foi possível carregar as técnicas.</p>
      ) : tecnicas.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : (tecnicas.data ?? []).length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Nenhuma técnica de personalização sincronizada para este produto.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Técnica</TableHead>
              <TableHead>Local</TableHead>
              <TableHead>Área máx.</TableHead>
              <TableHead>Prazo</TableHead>
              <TableHead numeric>Qtd. mín.</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(tecnicas.data ?? []).map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-medium">{t.tecnica}</TableCell>
                <TableCell className="text-sm">{t.local_aplicacao ?? "—"}</TableCell>
                <TableCell className="text-sm">{t.area_maxima ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {t.prazo_dias != null ? `${t.prazo_dias} dias` : "—"}
                </TableCell>
                <TableCell numeric className="text-muted-foreground text-sm">
                  {t.quantidade_minima != null ? t.quantidade_minima : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </>
  );
}

function TecnicasDoProduto({ produto }: { produto: ProdutoEspelho }) {
  return (
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>{produto.nome}</DialogTitle>
        <DialogDescription>
          Técnicas de personalização espelhadas do Promo Gifts. Somente consulta.
        </DialogDescription>
      </DialogHeader>
      <ListaTecnicas produtoOrigemId={produto.origem_id} />
    </DialogContent>
  );
}

export default function FontesSincronizacaoPage() {
  const [buscaEmpresa, setBuscaEmpresa] = useState("");
  const [buscaColaborador, setBuscaColaborador] = useState("");
  const [buscaProduto, setBuscaProduto] = useState("");

  const empresas = useEmpresasEspelho({ busca: buscaEmpresa });
  const funcionários = useColaboradoresEspelho(buscaColaborador);
  const produtos = useProdutosEspelho(buscaProduto);
  const runs = useFontesSyncRuns();

  const ultimaPorFonte = (fonte: string) => (runs.data ?? []).find((r) => r.fonte === fonte);

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Sincronização de Fontes</h1>
        <p className="text-muted-foreground mt-1">
          Dados espelhados de sistemas externos. A fonte da verdade permanece em cada sistema de
          origem — aqui a leitura é somente consulta.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            fonte: "singu" as const,
            titulo: "Singu",
            descricao: "Clientes, fornecedores e transportadoras",
            icone: Building2,
          },
          {
            fonte: "departamento_pessoal" as const,
            titulo: "Departamento Pessoal",
            descricao: "Funcionários e cargos",
            icone: Users,
          },
          {
            fonte: "promo_gifts" as const,
            titulo: "Promo Gifts",
            descricao: "Produtos e personalização",
            icone: Package,
          },
        ].map(({ fonte, titulo, descricao, icone: Icone }) => {
          const run = ultimaPorFonte(fonte);
          const status = run ? STATUS_RUN[run.status] : null;
          const StatusIcone = status?.icone;

          return (
            <Card key={fonte}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Icone className="h-4 w-4" />
                  {titulo}
                </CardTitle>
                <CardDescription>{descricao}</CardDescription>
              </CardHeader>
              <CardContent className="text-sm">
                {runs.isLoading ? (
                  <Skeleton className="h-4 w-32" />
                ) : runs.isError ? (
                  <p className="text-destructive text-xs">Não foi possível ler o status.</p>
                ) : status && StatusIcone ? (
                  <div className="space-y-1">
                    <div className={`flex items-center gap-1.5 font-medium ${status.classe}`}>
                      <StatusIcone
                        className={`h-4 w-4 ${run?.status === "em_andamento" ? "animate-spin" : ""}`}
                      />
                      {status.rotulo}
                    </div>
                    <p className="text-muted-foreground">
                      {run?.registros_gravados ?? 0} registros ·{" "}
                      {formatarData(run?.finalizado_em ?? null)}
                    </p>
                    {run?.erro && <p className="text-destructive text-xs">{run.erro}</p>}
                  </div>
                ) : (
                  <p className="text-muted-foreground">Nunca sincronizado</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="empresas">
        <TabsList>
          <TabsTrigger value="empresas">Empresas e contatos</TabsTrigger>
          <TabsTrigger value="funcionários">Funcionários</TabsTrigger>
          <TabsTrigger value="produtos">Catálogo</TabsTrigger>
          <TabsTrigger value="historico">Histórico</TabsTrigger>
        </TabsList>

        <TabsContent value="empresas">
          <Card>
            <CardHeader>
              <CardTitle>Empresas</CardTitle>
              <CardDescription>
                Clientes, fornecedores e transportadoras espelhados do Singu.
              </CardDescription>
              <div className="relative mt-2 max-w-sm">
                <Search className="text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4" />
                <Input
                  placeholder="Buscar por razão social"
                  className="pl-8"
                  value={buscaEmpresa}
                  onChange={(e) => setBuscaEmpresa(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent>
              {empresas.isError ? (
                <EmptyState
                  icon={<AlertCircle className="h-10 w-10" />}
                  title="Não foi possível carregar as empresas"
                  description="Verifique a conexão e tente novamente."
                />
              ) : !empresas.isLoading && (empresas.data ?? []).length === 0 ? (
                <EmptyState
                  icon={<Building2 className="h-10 w-10" />}
                  title="Nenhuma empresa sincronizada"
                  description="As empresas aparecem aqui após a primeira sincronização do Singu."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Razão social</TableHead>
                      <TableHead>Papéis</TableHead>
                      <TableHead>Contato</TableHead>
                      <TableHead>Local</TableHead>
                      <TableHead>Ações</TableHead>
                      <TableHead>Sincronizado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {empresas.isLoading
                      ? Array.from({ length: 5 }).map((_, i) => (
                          <LinhaCarregando key={i} colunas={6} />
                        ))
                      : (empresas.data ?? []).map((e) => (
                          <TableRow key={e.id}>
                            <TableCell className="font-medium">{e.razao_social}</TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {(e.papeis ?? []).map((p) => (
                                  <Badge key={p} variant={PAPEL_VARIANTE[p] ?? "outline"}>
                                    {PAPEL_LABEL[p] ?? p}
                                  </Badge>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {e.email ?? e.telefone ?? "—"}
                            </TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {[e.cidade, e.uf].filter(Boolean).join(" / ") || "—"}
                            </TableCell>
                            <TableCell>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <UserRound className="h-4 w-4" aria-hidden="true" />
                                    Contatos
                                  </Button>
                                </DialogTrigger>
                                <ContatosDaEmpresa empresa={e} />
                              </Dialog>
                            </TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {formatarData(e.sincronizado_em)}
                            </TableCell>
                          </TableRow>
                        ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funcionários">
          <Card>
            <CardHeader>
              <CardTitle>Funcionários</CardTitle>
              <CardDescription>
                Funcionários da Promo Brindes espelhados do Departamento Pessoal. CPF sempre
                mascarado.
              </CardDescription>
              <div className="relative mt-2 max-w-sm">
                <Search className="text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4" />
                <Input
                  placeholder="Buscar por nome ou cargo"
                  className="pl-8"
                  value={buscaColaborador}
                  onChange={(e) => setBuscaColaborador(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent>
              {funcionários.isError ? (
                <EmptyState
                  icon={<AlertCircle className="h-10 w-10" />}
                  title="Não foi possível carregar os funcionários"
                  description="Verifique a conexão e tente novamente."
                />
              ) : !funcionários.isLoading && (funcionários.data ?? []).length === 0 ? (
                <EmptyState
                  icon={<Users className="h-10 w-10" />}
                  title="Nenhum funcionário sincronizado"
                  description="Os funcionários aparecem aqui após a primeira sincronização do Departamento Pessoal."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Cargo</TableHead>
                      <TableHead>Departamento</TableHead>
                      <TableHead>Gestor</TableHead>
                      <TableHead>Admissão</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {funcionários.isLoading
                      ? Array.from({ length: 5 }).map((_, i) => (
                          <LinhaCarregando key={i} colunas={5} />
                        ))
                      : (funcionários.data ?? []).map((c) => (
                          <TableRow key={c.id}>
                            <TableCell className="font-medium">{c.nome}</TableCell>
                            <TableCell className="text-sm">{c.cargo ?? "—"}</TableCell>
                            <TableCell className="text-sm">{c.departamento ?? "—"}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {c.gestor_nome ?? "—"}
                            </TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {c.data_admissao ? formatarData(c.data_admissao) : "—"}
                            </TableCell>
                          </TableRow>
                        ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="produtos">
          <Card>
            <CardHeader>
              <CardTitle>Catálogo de produtos</CardTitle>
              <CardDescription>
                Produtos e técnicas de personalização espelhados do Promo Gifts.
              </CardDescription>
              <div className="relative mt-2 max-w-sm">
                <Search className="text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4" />
                <Input
                  placeholder="Buscar por nome ou SKU"
                  className="pl-8"
                  value={buscaProduto}
                  onChange={(e) => setBuscaProduto(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent>
              {produtos.isError ? (
                <EmptyState
                  icon={<AlertCircle className="h-10 w-10" />}
                  title="Não foi possível carregar o catálogo"
                  description="Verifique a conexão e tente novamente."
                />
              ) : !produtos.isLoading && (produtos.data ?? []).length === 0 ? (
                <EmptyState
                  icon={<Package className="h-10 w-10" />}
                  title="Nenhum produto sincronizado"
                  description="O catálogo aparece aqui após a primeira sincronização do Promo Gifts."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produto</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead>Material</TableHead>
                      <TableHead>Técnicas</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {produtos.isLoading
                      ? Array.from({ length: 5 }).map((_, i) => (
                          <LinhaCarregando key={i} colunas={5} />
                        ))
                      : (produtos.data ?? []).map((p) => (
                          <TableRow key={p.id}>
                            <TableCell className="font-medium">{p.nome}</TableCell>
                            <TableCell className="font-mono text-sm">{p.sku ?? "—"}</TableCell>
                            <TableCell className="text-sm">{p.categoria ?? "—"}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {p.material ?? "—"}
                            </TableCell>
                            <TableCell>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <Paintbrush className="h-4 w-4" aria-hidden="true" />
                                    Técnicas
                                  </Button>
                                </DialogTrigger>
                                <TecnicasDoProduto produto={p} />
                              </Dialog>
                            </TableCell>
                          </TableRow>
                        ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="historico">
          <Card>
            <CardHeader>
              <CardTitle>Histórico de sincronização</CardTitle>
              <CardDescription>Últimas 50 execuções, mais recentes primeiro.</CardDescription>
            </CardHeader>
            <CardContent>
              {runs.isLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : runs.isError ? (
                <DataError
                  title="Não foi possível ler o histórico"
                  error={runs.error as Error}
                  onRetry={() => void runs.refetch()}
                />
              ) : (runs.data ?? []).length === 0 ? (
                <EmptyState
                  icon={<RefreshCw className="h-10 w-10" />}
                  title="Nenhuma sincronização executada"
                  description="O histórico registra cada execução por fonte."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fonte</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Lidos</TableHead>
                      <TableHead>Gravados</TableHead>
                      <TableHead>Início</TableHead>
                      <TableHead>Fim</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(runs.data ?? []).map((r) => {
                      const s = STATUS_RUN[r.status];
                      const Icone = s.icone;
                      return (
                        <TableRow key={r.id}>
                          <TableCell className="font-medium capitalize">
                            {r.fonte.replace(/_/g, " ")}
                          </TableCell>
                          <TableCell>
                            <span className={`flex items-center gap-1.5 text-sm ${s.classe}`}>
                              <Icone
                                className={`h-4 w-4 ${r.status === "em_andamento" ? "animate-spin" : ""}`}
                              />
                              {s.rotulo}
                            </span>
                          </TableCell>
                          <TableCell className="text-sm">{r.registros_lidos}</TableCell>
                          <TableCell className="text-sm">{r.registros_gravados}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {formatarData(r.iniciado_em)}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {formatarData(r.finalizado_em)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
