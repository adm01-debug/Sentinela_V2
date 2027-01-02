import { useState } from "react";
import { BarChart3, Clock, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/layout/PageHeader";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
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
import { EmptyState } from "@/components/EmptyStates";
import { diaLocal, useFocusBlocks, useFocusTime } from "@/hooks/useFocusTime";
import { useToast } from "@/hooks/use-toast";
import { formatPercent } from "@/lib/utils/number";

function duration(seg: number): string {
  if (!seg) return "—";
  const h = Math.floor(seg / 3600);
  const m = Math.round((seg % 3600) / 60);
  if (h) return `${h}h${String(m).padStart(2, "0")}`;
  return `${m}min`;
}

function hora(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

/**
 * Focus time.
 *
 * Os numeros vem de `focus_daily_summary` / `focus_blocks_for_day`, derivados
 * das amostras de `keystroke_logs` que o agente ja enviava. Nao ha coleta nova
 * nem metrica inventada: dia sem amostra aparece vazio, nao com zero.
 */
export default function FocusTimePage() {
  const { toast } = useToast();
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [day, setDay] = useState(diaLocal());
  const [selected, setSelected] = useState<string | null>(null);
  // Rascunho dos limiares enquanto a pessoa digita; o valor salvo manda quando
  // o campo nao esta em edicao.
  const [draftBlock, setDraftBlock] = useState<string | null>(null);
  const [draftBreak, setDraftBreak] = useState<string | null>(null);

  const focus = useFocusTime(companyId, day);
  const { companies, empresa, summary, isLoading, error, settings, saveSettings } = focus;
  const { data: blocks, error: blocksError } = useFocusBlocks(selected, empresa, day);

  const totalFoco = summary.reduce((s, r) => s + r.focus_seconds, 0);
  const mediaRatio =
    summary.length > 0
      ? summary.reduce((s, r) => s + Number(r.focus_ratio), 0) / summary.length
      : 0;
  const maiorBloco = summary.reduce((m, r) => Math.max(m, r.longest_block_seconds), 0);

  const handleSave = async (minBlock: number, minBreak: number) => {
    try {
      await saveSettings.mutateAsync({ minBlock, minBreak });
      toast({ title: "Limiares salvos", description: "O recálculo usa os novos valores." });
    } catch (e) {
      toast({
        title: "Não foi possível salvar",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tempo de Foco"
        description="Derivado das amostras de atividade que o agente já coletava. Não há monitoramento novo."
      />

      <div className="flex flex-wrap items-center gap-2">
        {companies.length > 1 && (
          <div className="flex items-center gap-2">
            <Label className="text-muted-foreground text-xs">Empresa</Label>
            <Select value={empresa ?? ""} onValueChange={setCompanyId}>
              <SelectTrigger className="h-9 w-48">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="space-y-1">
          <Label htmlFor="ft-day">Dia</Label>
          <Input
            id="ft-day"
            type="date"
            value={day}
            max={diaLocal()}
            onChange={(e) => setDay(e.target.value)}
            className="h-9 w-40"
          />
        </div>
        <div className="space-y-1">
          <Label>Bloco mínimo (min)</Label>
          <Input
            id="ft-block"
            type="number"
            min={1}
            max={240}
            value={
              draftBlock ?? String(Math.round((settings?.focus_min_block_seconds ?? 900) / 60))
            }
            onChange={(e) => setDraftBlock(e.target.value)}
            onBlur={() => {
              const texto = draftBlock;
              setDraftBlock(null);
              if (texto === null || texto.trim() === "") return;
              const v = Number(texto);
              if (!Number.isFinite(v) || v <= 0 || v > 240) return;
              void handleSave(v * 60, settings?.focus_min_break_seconds ?? 300);
            }}
            className="h-9 w-24"
          />
        </div>
        <div className="space-y-1">
          <Label>Pausa que quebra (min)</Label>
          <Input
            id="ft-break"
            type="number"
            min={0}
            max={60}
            value={
              draftBreak ?? String(Math.round((settings?.focus_min_break_seconds ?? 300) / 60))
            }
            onChange={(e) => setDraftBreak(e.target.value)}
            onBlur={() => {
              const texto = draftBreak;
              setDraftBreak(null);
              if (texto === null || texto.trim() === "") return;
              const v = Number(texto);
              if (!Number.isFinite(v) || v < 0 || v > 60) return;
              void handleSave(settings?.focus_min_block_seconds ?? 900, v * 60);
            }}
            className="h-9 w-24"
          />
        </div>
      </div>

      <div className="bg-card grid grid-cols-2 gap-3 rounded-md border p-3 md:flex md:flex-wrap md:items-center md:gap-x-6 md:gap-y-2">
        <div className="flex items-baseline gap-2">
          <span className="text-muted-foreground text-xs">Tempo em foco no dia</span>
          <span className="text-2xl leading-7 font-semibold tabular-nums">
            {duration(totalFoco)}
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-muted-foreground text-xs">Proporção do tempo ativo</span>
          <span className="text-2xl leading-7 font-semibold tabular-nums">
            {formatPercent(mediaRatio, 1)}
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-muted-foreground text-xs">Maior bloco ininterrupto</span>
          <span className="text-2xl leading-7 font-semibold tabular-nums">
            {duration(maiorBloco)}
          </span>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <BarChart3 className="h-4 w-4" />
            Por funcionário
          </CardTitle>
          <CardDescription className="text-xs">
            Clique em uma linha para ver os blocos do dia.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : error ? (
            <p className="text-destructive text-sm">
              Não foi possível carregar: {error instanceof Error ? error.message : String(error)}
            </p>
          ) : summary.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="Sem atividade neste dia"
              description="Nenhuma amostra de atividade coletada. Escolha outro dia ou verifique o agente."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Funcionário</TableHead>
                  <TableHead>Foco</TableHead>
                  <TableHead>Ativo</TableHead>
                  <TableHead>Blocos</TableHead>
                  <TableHead>Maior bloco</TableHead>
                  <TableHead>Interrupções</TableHead>
                  <TableHead numeric>% em foco</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.map((r) => (
                  <TableRow
                    key={r.employee_name}
                    className="cursor-pointer"
                    onClick={() => setSelected(r.employee_name)}
                  >
                    <TableCell className="font-medium">{r.employee_name}</TableCell>
                    <TableCell numeric>{duration(r.focus_seconds)}</TableCell>
                    <TableCell className="text-muted-foreground text-right tabular-nums">
                      {duration(r.active_seconds)}
                    </TableCell>
                    <TableCell numeric>{r.blocks}</TableCell>
                    <TableCell numeric>{duration(r.longest_block_seconds)}</TableCell>
                    <TableCell className="text-right tabular-nums">{r.interruptions}</TableCell>
                    <TableCell numeric>
                      <div className="flex items-center justify-end gap-1">
                        <TrendingUp className="text-muted-foreground h-3 w-3" />
                        {formatPercent(Number(r.focus_ratio), 1)}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {selected && (
        <Card>
          <CardHeader>
            <CardTitle>Blocos de {selected}</CardTitle>
            <CardDescription>
              {blocksError
                ? `Erro: ${blocksError instanceof Error ? blocksError.message : String(blocksError)}`
                : "Períodos contínuos com interrupção menor que a pausa configurada."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!blocks?.length ? (
              <p className="text-muted-foreground text-sm">
                Nenhum bloco acima do mínimo neste dia.
              </p>
            ) : (
              <div className="space-y-2">
                {blocks.map((b) => (
                  <div
                    key={b.block_start}
                    className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                  >
                    <span className="font-mono">
                      {hora(b.block_start)} — {hora(b.block_end)}
                    </span>
                    <span className="text-muted-foreground">{duration(b.duration_seconds)}</span>
                    <div className="flex gap-1">
                      {(b.apps ?? []).slice(0, 3).map((a) => (
                        <Badge key={a} variant="outline" className="text-xs">
                          {a}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Button variant="ghost" size="sm" className="mt-3" onClick={() => setSelected(null)}>
              Fechar
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
