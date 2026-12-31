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
import { useMemo, useState } from "react";
import { ViolationsDrilldownDialog } from "./ViolationsDrilldownDialog";
import { SecurityViolation } from "@/hooks/useSecurityViolations";
import { useChartColors } from "@/hooks/useChartColors";
import { SEVERITY_CHART_KEY, SEVERITY_LABEL, SEVERITY_ORDER, type Severity } from "@/lib/severity";

interface ViolationsBySeverityChartProps {
  violations: SecurityViolation[];
  /** Callback opcional acionado ao clicar em uma barra (drill-down externo). */
  onSeveritySelect?: (severity: SecurityViolation["severity"]) => void;
  /** Desativa o diálogo interno de drill-down (use quando controlar externamente). */
  disableInternalDrilldown?: boolean;
}

type SeverityKey = Severity;
export function ViolationsBySeverityChart({
  violations,
  onSeveritySelect,
  disableInternalDrilldown = false,
}: ViolationsBySeverityChartProps) {
  const c = useChartColors();
  const [selected, setSelected] = useState<SeverityKey | null>(null);
  const [open, setOpen] = useState(false);

  const severityColors = useMemo(
    () =>
      Object.fromEntries(
        SEVERITY_ORDER.map((nivel) => [nivel, c[SEVERITY_CHART_KEY[nivel]]])
      ) as Record<SeverityKey, string>,
    [c]
  );

  const data = useMemo(() => {
    const severityCounts = violations.reduce(
      (acc, v) => {
        acc[v.severity] = (acc[v.severity] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return SEVERITY_ORDER.map((severity) => ({
      key: severity,
      severity: SEVERITY_LABEL[severity],
      count: severityCounts[severity] || 0,
      color: severityColors[severity],
    }));
  }, [violations, severityColors]);

  const handleClick: (data: { payload?: { key?: SeverityKey } } | undefined) => void = (data) => {
    const key = (data?.payload as { key?: SeverityKey } | undefined)?.key;
    if (!key) return;
    onSeveritySelect?.(key);
    if (!disableInternalDrilldown) {
      setSelected(key);
      setOpen(true);
    }
  };

  return (
    <>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={c.border} />
          <XAxis type="number" tick={c.axisTick} stroke={c.border} />
          <YAxis
            type="category"
            dataKey="severity"
            stroke={c.muted}
            tick={{ fill: c.muted, fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: c.card,
              border: `1px solid ${c.border}`,
              borderRadius: "8px",
              color: c.foreground,
            }}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]} onClick={handleClick} cursor="pointer">
            {data.map((entry) => (
              <Cell
                key={entry.key}
                fill={entry.color}
                role="button"
                tabIndex={0}
                aria-label={`Ver violações de severidade ${entry.severity}`}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {!disableInternalDrilldown && (
        <ViolationsDrilldownDialog
          open={open}
          onOpenChange={setOpen}
          initialSeverity={selected}
          violations={violations}
        />
      )}
    </>
  );
}
