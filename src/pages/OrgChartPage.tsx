import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Tree, TreeNode } from "react-organizational-chart";
import { Building2, Users, User, ZoomIn, ZoomOut, Search, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";
import { ErrorEmptyState } from "@/components/EmptyStates";

interface Node {
  id: string;
  name: string;
  type: "company" | "department" | "team" | "employee";
  route?: string;
  count?: number;
  children?: Node[];
}

const ICONES: Record<Node["type"], typeof Building2> = {
  company: Building2,
  department: Building2,
  team: Users,
  employee: User,
};

interface OrgNodeCardProps {
  node: Node;
  highlight: string;
  onClick: () => void;
}

function OrgNodeCard({ node, highlight, onClick }: OrgNodeCardProps) {
  const Icon = ICONES[node.type];
  const matches = highlight.length > 0 && node.name.toLowerCase().includes(highlight.toLowerCase());

  return (
    <button
      type="button"
      onClick={onClick}
      className={`bg-card focus-visible:ring-primary inline-flex flex-col items-center gap-1 rounded-lg border px-4 py-2 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:outline-none ${
        matches ? "ring-primary ring-2" : ""
      }`}
      aria-label={`${node.type} ${node.name}`}
    >
      <Icon className="text-primary h-4 w-4" />
      <span className="text-sm font-medium">{node.name}</span>
      {typeof node.count === "number" && (
        <Badge variant="secondary" className="text-xs">
          {node.count}
        </Badge>
      )}
    </button>
  );
}

// `companies.id` e `companies.name` sao NOT NULL, entao o tipo nao pode ser opcional.
type Empresa = { id: string; name: string };
type Depto = { id: string; name: string | null };
type Equipe = { id: string; name: string | null; company_id: string | null };
type Funcionario = {
  id: string;
  name: string;
  team_id: string | null;
  department: string | null;
  company_id: string | null;
};

interface DadosOrganograma {
  company?: Empresa;
  depts?: Depto[];
  teams?: Equipe[];
  emps?: Funcionario[];
}

// Fora do componente: montar a arvore aqui evita setState durante o render.
function montarArvore(dados: DadosOrganograma): Node | null {
  const company = dados.company;
  if (!company) {
    return null;
  }

  // Build hierarchy: company -> department -> team -> employee
  const deptMap = new Map<string, Node>();
  for (const t of dados.depts ?? []) {
    const deptName = (t.name as string) || "Sem departamento";
    if (!deptMap.has(deptName)) {
      deptMap.set(deptName, {
        id: `dept-${deptName}`,
        name: deptName,
        type: "department",
        children: [],
        count: 0,
      });
    }
  }
  // Ensure at least one department for employees without team
  if (!deptMap.has("Sem departamento")) {
    deptMap.set("Sem departamento", {
      id: "dept-none",
      name: "Sem departamento",
      type: "department",
      children: [],
      count: 0,
    });
  }

  const teamNodes = new Map<string, Node>();
  for (const t of dados.teams ?? []) {
    teamNodes.set(t.id, {
      id: t.id,
      name: t.name || "Equipe sem nome",
      type: "team",
      route: `/admin/teams/${t.id}`,
      children: [],
      count: 0,
    });
  }

  for (const e of dados.emps ?? []) {
    const empNode: Node = {
      id: e.id,
      name: e.name,
      type: "employee",
      route: `/employees/${e.id}`,
    };
    const team = e.team_id ? teamNodes.get(e.team_id) : undefined;
    if (team) {
      team.children!.push(empNode);
      team.count = (team.count ?? 0) + 1;
    } else {
      const deptName = (e.department as string) || "Sem departamento";
      const dept = deptMap.get(deptName) ?? deptMap.get("Sem departamento")!;
      dept.children!.push(empNode);
      dept.count = (dept.count ?? 0) + 1;
    }
  }

  // Attach teams to first department bucket if no explicit dept
  const defaultDept = deptMap.get("Sem departamento")!;
  for (const team of teamNodes.values()) {
    defaultDept.children!.push(team);
    defaultDept.count = (defaultDept.count ?? 0) + (team.count ?? 0);
  }

  const root: Node = {
    id: company.id,
    name: company.name,
    type: "company",
    children: Array.from(deptMap.values()).filter((d) => (d.children?.length ?? 0) > 0),
  };
  return root;
}

async function buscarOrganograma(): Promise<DadosOrganograma> {
  const [companies, depts, teams, emps] = await Promise.all([
    supabase.from("companies").select("id, name").limit(1),
    supabase.from("departments").select("id, name").limit(500),
    supabase.from("teams").select("id, name, company_id").limit(500),
    supabase.from("employees").select("id, name, team_id, department, company_id").limit(2000),
  ]);
  for (const resultado of [companies, depts, teams, emps]) {
    if (resultado.error) throw resultado.error;
  }
  return {
    company: companies.data?.[0],
    depts: depts.data ?? [],
    teams: teams.data ?? [],
    emps: emps.data ?? [],
  };
}

function renderTree(node: Node, highlight: string, onNavigate: (n: Node) => void) {
  const card = <OrgNodeCard node={node} highlight={highlight} onClick={() => onNavigate(node)} />;
  if (!node.children || node.children.length === 0) return card;
  return (
    <TreeNode label={card}>
      {node.children.map((child) => (
        <TreeNode key={child.id} label={renderTree(child, highlight, onNavigate)} />
      ))}
    </TreeNode>
  );
}

export default function OrgChartPage() {
  const nav = useNavigate();
  const [tree, setTree] = useState<Node | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q") ?? "";
  const setSearch = (value: string) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!value) next.delete("q");
        else next.set("q", value);
        return next;
      },
      { replace: true }
    );
  const [zoom, setZoom] = useState(1);
  const [falhou, setFalhou] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setTree(montarArvore(await buscarOrganograma()));
    } catch (err) {
      logger.error("OrgChart load error", err);
      setFalhou(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => void carregar(), 0);
    return () => clearTimeout(id);
  }, [carregar]);

  const tentarNovamente = () => {
    setLoading(true);
    setFalhou(false);
    void carregar();
  };

  const handleNavigate = (node: Node) => {
    if (node.route) nav(node.route);
  };

  const totalEmployees = useMemo(() => {
    if (!tree) return 0;
    let n = 0;
    const walk = (nd: Node) => {
      if (nd.type === "employee") n += 1;
      nd.children?.forEach(walk);
    };
    walk(tree);
    return n;
  }, [tree]);

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Organograma</h1>
          <p className="text-muted-foreground text-sm">
            {totalEmployees} colaborador(es) na estrutura
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="text-muted-foreground absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2" />
            <Input
              aria-label="Buscar no organograma"
              className="w-64 pl-8"
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button
            size="icon"
            variant="outline"
            aria-label="Diminuir zoom"
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            aria-label="Aumentar zoom"
            onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Estrutura Hierárquica</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
            </div>
          ) : falhou ? (
            <ErrorEmptyState
              title="Não foi possível carregar o organograma"
              errorMessage="A estrutura da empresa não respondeu no momento."
              onRetry={tentarNovamente}
              className="py-10"
            />
          ) : !tree ? (
            <p className="text-muted-foreground py-16 text-center">Nenhuma empresa cadastrada.</p>
          ) : (
            <div className="overflow-auto py-6">
              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "top center",
                  transition: "transform 200ms",
                }}
              >
                <Tree
                  lineWidth="1px"
                  lineColor="hsl(var(--border))"
                  lineBorderRadius="8px"
                  label={
                    <OrgNodeCard
                      node={tree}
                      highlight={search}
                      onClick={() => handleNavigate(tree)}
                    />
                  }
                >
                  {tree.children?.map((c) => (
                    <TreeNode key={c.id} label={renderTree(c, search, handleNavigate)} />
                  ))}
                </Tree>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
