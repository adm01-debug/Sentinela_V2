import { memo, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataError, EmptyState } from "@/components/EmptyStates";
import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/SearchInput";
import { Label } from "@/components/ui/label";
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
import { useChartColors } from "@/hooks/useChartColors";
import { cn } from "@/lib/utils";

// E148 — página de referência visual do padrão. Só existe em desenvolvimento
// (rota dentro de `import.meta.env.DEV`), porque serve para quem cria tela
// conferir cor, texto e componente em um lugar só. Ver
// docs/auditoria-design/PADRAO-ALVO.md.

interface Swatch {
  name: string;
  className: string;
  note?: string;
}

const THEME_COLORS: Swatch[] = [
  { name: "background", className: "bg-background" },
  { name: "foreground", className: "bg-foreground" },
  { name: "card", className: "bg-card" },
  { name: "popover", className: "bg-popover" },
  { name: "primary", className: "bg-primary" },
  { name: "primary-hover", className: "bg-primary-hover" },
  { name: "secondary", className: "bg-secondary" },
  { name: "muted", className: "bg-muted" },
  { name: "muted-foreground", className: "bg-muted-foreground" },
  { name: "accent", className: "bg-accent" },
  { name: "success", className: "bg-success" },
  { name: "warning", className: "bg-warning" },
  { name: "info", className: "bg-info" },
  { name: "destructive", className: "bg-destructive" },
  { name: "border", className: "bg-border" },
  { name: "input", className: "bg-input" },
  { name: "ring", className: "bg-ring" },
  { name: "sidebar", className: "bg-sidebar" },
  { name: "sidebar-accent", className: "bg-sidebar-accent" },
  { name: "sidebar-border", className: "bg-sidebar-border" },
];

const TEXT_ROLES: { role: string; className: string; note: string }[] = [
  { role: "Legenda", className: "text-xs", note: "12 / 16 · 400 ou 500" },
  { role: "Corpo", className: "text-sm", note: "14 / 20 · 400" },
  { role: "Título de card", className: "text-base font-semibold", note: "16 / 24 · 600" },
  { role: "Título de seção", className: "text-lg font-semibold", note: "18 / 26 · 600" },
  {
    role: "Título de página",
    className: "text-2xl font-semibold tracking-tight",
    note: "22 / 28 · 600",
  },
  {
    role: "Número de destaque",
    className: "text-2xl font-bold tabular-nums tracking-tight",
    note: "22 / 28 · 700",
  },
  {
    role: "Número único",
    className: "text-3xl font-bold tabular-nums tracking-tight",
    note: "28 / 34 · 700",
  },
];

const BUTTON_SIZES = ["xs", "sm", "default"] as const;
const BUTTON_VARIANTS = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
] as const;

const SEVERITIES = [
  { label: "Baixa", className: "bg-info/10 border-info/20 text-info-text" },
  { label: "Média", className: "bg-warning/10 border-warning/20 text-warning-text" },
  { label: "Alta", className: "bg-destructive/10 border-destructive/20 text-destructive-text" },
  { label: "Crítica", className: "bg-destructive/15 border-destructive/30 text-destructive-text" },
];

const SAMPLE_ROWS = [
  { id: "1", name: "Ana Ribeiro", area: "Operações", status: "Ativo" },
  { id: "2", name: "Bruno Salles", area: "Comercial", status: "Pendente" },
  { id: "3", name: "Carla Nunes", area: "Financeiro", status: "Inativo" },
];

function Section({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("space-y-3", className)}>
      <div>
        <h2 className="text-foreground text-lg font-semibold">{title}</h2>
        <p className="text-muted-foreground text-xs">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function DesignSystemPage() {
  const [buscaEstado, setBuscaEstado] = useState("");
  const chartColors = useChartColors();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-6 sm:px-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Referência visual</h1>
        <p className="text-muted-foreground text-sm">
          Cores, textos, botões, campos, avisos e estados do padrão. Esta página só aparece em
          desenvolvimento — ver{" "}
          <code className="text-xs">docs/auditoria-design/PADRAO-ALVO.md</code>.
        </p>
      </header>

      <Section
        title="Cores do tema"
        description="Use sempre o nome da cor, nunca a família do Tailwind (slate, red, green…)."
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {THEME_COLORS.map((swatch) => (
            <div key={swatch.name} className="space-y-1">
              <div
                className={cn("border-border h-10 w-full rounded-md border", swatch.className)}
                aria-hidden="true"
              />
              <p className="text-muted-foreground truncate text-xs">{swatch.name}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Cores de gráfico"
        description="Resolvidas de useChartColors(), já prontas para SVG."
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {Object.entries(chartColors).flatMap(([name, value]) =>
            (typeof value === "string" ? [value] : []).map((color) => (
              <div key={`${name}-${color}`} className="space-y-1">
                <div
                  className="border-border h-10 w-full rounded-md border"
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
                <p className="text-muted-foreground truncate text-xs">{name}</p>
              </div>
            ))
          )}
        </div>
      </Section>

      <Section title="Textos — 7 papéis" description="O tamanho não cresce com a largura da tela.">
        <Card>
          <CardContent className="space-y-3 pt-4">
            {TEXT_ROLES.map((item) => (
              <div key={item.role} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className={cn(item.className, "text-foreground")}>Análise de risco</span>
                <span className="text-muted-foreground text-xs">
                  {item.role} · {item.note}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </Section>

      <Section title="Botões" description="Todas as variantes nos três tamanhos.">
        <div className="space-y-2">
          {BUTTON_SIZES.map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-2">
              {BUTTON_VARIANTS.map((variant) => (
                <Button key={`${size}-${variant}`} size={size} variant={variant}>
                  {variant}
                </Button>
              ))}
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button disabled>desabilitado</Button>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              com ícone
            </Button>
          </div>
        </div>
      </Section>

      <Section
        title="Campos"
        description="Altura maior no celular (min-h-11) e 16 px de letra para não dar zoom."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="ds-nome">Nome do funcionário</Label>
            <Input id="ds-nome" placeholder="Digite o nome completo" />
            <p className="text-muted-foreground text-xs">Texto de ajuda do campo.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ds-area">Área</Label>
            <Select>
              <SelectTrigger id="ds-area" aria-label="Área">
                <SelectValue placeholder="Selecione a área" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="operacoes">Operações</SelectItem>
                <SelectItem value="comercial">Comercial</SelectItem>
                <SelectItem value="financeiro">Financeiro</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ds-busca">Busca</Label>
            <SearchInput
              value={buscaEstado}
              onChange={setBuscaEstado}
              placeholder="Buscar por nome"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ds-erro">Campo com erro</Label>
            <Input id="ds-erro" aria-invalid defaultValue="valor inválido" />
            <p className="text-destructive text-xs">Informe um endereço de e-mail válido.</p>
          </div>
        </div>
      </Section>

      <Section title="Etiquetas" description="Severidade e status pelos componentes reais.">
        <div className="flex flex-wrap items-center gap-2">
          {SEVERITIES.map((item) => (
            <Badge key={item.label} variant="outline" className={item.className}>
              {item.label}
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default">Padrão</Badge>
          <Badge variant="secondary">Secundário</Badge>
          <Badge variant="outline">Contorno</Badge>
          <Badge variant="destructive">Destrutivo</Badge>
        </div>
      </Section>

      <Section title="Cartão de número" description="Indicador com valor, rótulo e variação.">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "Violações no mês", value: "1.284", delta: "+6% vs. mês anterior" },
            { label: "Casos encerrados", value: "932", delta: "+12% vs. mês anterior" },
            { label: "Tempo médio", value: "2 h 14", delta: "-8% vs. mês anterior" },
          ].map((item) => (
            <Card key={item.label}>
              <CardHeader className="pb-1">
                <CardTitle className="text-muted-foreground text-xs font-medium">
                  {item.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tracking-tight tabular-nums">{item.value}</p>
                <p className="text-muted-foreground text-xs">{item.delta}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section
        title="Tabela"
        description="Cabeçalho discreto, células com text-sm e rolagem horizontal no celular."
      >
        <Card>
          <CardContent className="overflow-x-auto pt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Área</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {SAMPLE_ROWS.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.name}</TableCell>
                    <TableCell className="text-muted-foreground">{row.area}</TableCell>
                    <TableCell>{row.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </Section>

      <Section
        title="Estados de carga, vazio e erro"
        description="Sempre os três, em qualquer lista."
      >
        <div className="grid gap-3 lg:grid-cols-3">
          <Card>
            <CardContent className="pt-4">
              <div className="flex flex-col items-center justify-center gap-3 py-12">
                <Loader2 className="text-primary h-6 w-6 animate-spin" />
                <p className="text-muted-foreground text-sm">Carregando dados...</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <EmptyState
                title="Nenhum registro encontrado"
                description="Ajuste os filtros para ver mais resultados."
              />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <DataError
                title="Erro ao carregar dados"
                description="Não foi possível conectar ao servidor."
              />
            </CardContent>
          </Card>
        </div>
      </Section>
    </div>
  );
}

export default memo(DesignSystemPage);
