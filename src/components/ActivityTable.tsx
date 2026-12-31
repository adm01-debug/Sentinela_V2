import { memo } from "react";
import { format, isValid } from "date-fns";
import { Activity } from "@/types";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorEmptyState } from "@/components/EmptyStates";

interface Props {
  activities: Activity[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

const formatActivityTime = (timestamp: string | Date) => {
  const parsed = new Date(timestamp);
  if (!isValid(parsed)) return "--";
  return format(parsed, "dd/MM/yyyy HH:mm");
};

const ActivityTableBase = ({ activities, isLoading, isError, onRetry }: Props) => {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (isError && activities.length === 0) {
    return (
      <ErrorEmptyState
        title="Não foi possível carregar as atividades"
        errorMessage="A lista de atividades não pôde ser carregada agora."
        onRetry={onRetry}
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Horário</TableHead>
          <TableHead>Aplicativo</TableHead>
          <TableHead>Funcionário</TableHead>
          <TableHead numeric>Duração</TableHead>
          <TableHead>Classificação</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {activities.map((a) => (
          <TableRow key={a.id}>
            <TableCell>{formatActivityTime(a.timestamp)}</TableCell>
            <TableCell className="font-medium">
              {a.application || "Aplicativo desconhecido"}
            </TableCell>
            <TableCell
              className="text-muted-foreground max-w-[220px] truncate"
              title={a.employeeId}
            >
              {a.employeeId || "Sem funcionário"}
            </TableCell>
            <TableCell numeric className="tabular-nums">
              {Math.max(0, Math.round((a.duration || 0) / 60))}min
            </TableCell>
            <TableCell>
              <Badge variant={a.productive ? "success" : "secondary"}>
                {a.productive ? "Produtivo" : "Improdutivo"}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
export const ActivityTable = memo(ActivityTableBase);
