import { type ReactNode } from "react";
import { X } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface Props {
  filters: { severity?: string; acknowledged?: boolean };
  onChange: (f: { severity?: string; acknowledged?: boolean }) => void;
  /** Slot para o botao de graficos ficar na mesma linha dos filtros. */
  graficos?: ReactNode;
}

const severities = [
  { value: "all", label: "Todas as severidades" },
  { value: "low", label: "Baixa" },
  { value: "medium", label: "Média" },
  { value: "high", label: "Alta" },
  { value: "critical", label: "Crítica" },
];

const acknowledgement = [
  { value: "all", label: "Todos" },
  { value: "false", label: "Pendentes" },
  { value: "true", label: "Reconhecidos" },
];

export const AlertFilters = ({ filters, onChange, graficos }: Props) => (
  <div className="flex flex-wrap items-center gap-2">
    <Select
      value={filters.severity || "all"}
      onValueChange={(value) =>
        onChange({ ...filters, severity: value === "all" ? undefined : value })
      }
    >
      <SelectTrigger className="w-[180px]" aria-label="Filtrar por severidade">
        <SelectValue placeholder="Severidade" />
      </SelectTrigger>
      <SelectContent>
        {severities.map((sev) => (
          <SelectItem key={sev.value} value={sev.value}>
            {sev.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>

    <Select
      value={filters.acknowledged === undefined ? "all" : String(filters.acknowledged)}
      onValueChange={(value) =>
        onChange({
          ...filters,
          acknowledged: value === "all" ? undefined : value === "true",
        })
      }
    >
      <SelectTrigger className="w-[180px]" aria-label="Filtrar por situação">
        <SelectValue placeholder="Situação" />
      </SelectTrigger>
      <SelectContent>
        {acknowledgement.map((ack) => (
          <SelectItem key={ack.value} value={ack.value}>
            {ack.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>

    {(filters.severity || filters.acknowledged !== undefined) && (
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onChange({})}
        aria-label="Limpar filtros"
        title="Limpar filtros"
      >
        <X className="h-4 w-4" />
      </Button>
    )}

    {graficos}
  </div>
);
