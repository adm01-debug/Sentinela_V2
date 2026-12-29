import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { useMemo } from "react";
import { SecurityViolation } from "@/hooks/useSecurityViolations";
import { useChartColors } from "@/hooks/useChartColors";

interface ViolationsByEmployeeChartProps {
  violations: SecurityViolation[];
}

const COLORS = [
  "hsl(0, 84%, 60%)",
  "hsl(25, 95%, 53%)",
  "hsl(38, 92%, 50%)",
  "hsl(217, 91%, 60%)",
  "hsl(262, 83%, 58%)",
];

export function ViolationsByEmployeeChart({ violations }: ViolationsByEmployeeChartProps) {
  const c = useChartColors();
  const data = useMemo(() => {
    const employeeCounts = violations.reduce(
      (acc, v) => {
        const name = v.employee_name || "Unknown";
        acc[name] = (acc[name] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return (
      Object.entries(employeeCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        // 6 nomes cabem na altura de 180px do cartao; 10 estouravam.
        .slice(0, 6)
    );
  }, [violations]);

  if (data.length === 0) {
    return (
      <div className="text-muted-foreground flex h-full items-center justify-center text-center">
        Nenhuma violação registrada
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis type="number" tick={c.axisTick} stroke={c.border} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="name"
          stroke="hsl(var(--muted-foreground))"
          tick={c.axisTick}
          tickFormatter={(v: string) => (v.length > 14 ? `${v.slice(0, 14)}…` : v)}
          width={90}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Bar dataKey="count" radius={[0, 4, 4, 0]}>
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
