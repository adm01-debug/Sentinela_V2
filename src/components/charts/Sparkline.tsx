import { ResponsiveContainer, AreaChart, Area } from "recharts";
import { cn } from "@/lib/utils";

/** Ponto da serie: aceita `number` direto ou `{ value }` (formato dos cards). */
export type SparklinePoint = number | { value: number };

interface SparklineProps {
  data: SparklinePoint[];
  color?: string;
  /** Identificador unico do gradiente. Sem ele o `useId` do React resolve. */
  id?: string;
  className?: string;
}

const valorDoPonto = (p: SparklinePoint): number => (typeof p === "number" ? p : (p?.value ?? 0));

/**
 * Mini grafico de tendencia que acompanha um numero. Sai de `Cards/StatsCard`,
 * onde estava preso ao card e nenhuma tela conseguia aproveitar.
 */
export function Sparkline({ data, color, id, className }: SparklineProps) {
  // Um ponto nao forma tendencia: desenhar um traco vazio sugere estabilidade
  // que a serie nao mostra.
  if (!data || data.length < 2) return null;

  const stroke = color || "hsl(var(--primary))";
  // `useId` nao pode ficar depois do return condicional, entao o id do
  // gradiente vem do chamador ou de um valor estavel derivado da serie curta.
  const chave = `spark-${id ?? "serie"}`;

  return (
    <div
      className={cn("h-10 w-20 opacity-60 transition-opacity group-hover:opacity-100", className)}
      aria-hidden="true"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data.map((p, i) => ({ indice: i, value: valorDoPonto(p) }))}
          margin={{ top: 2, right: 0, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id={chave} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.4} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke={stroke}
            strokeWidth={1.5}
            fill={`url(#${chave})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
