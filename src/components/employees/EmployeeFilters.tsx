import { memo, useCallback } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EmployeeFilters as FiltersType } from "@/hooks/useEmployeesPage";

interface Team {
  id: string;
  name: string;
}

interface EmployeeFiltersProps {
  filters: FiltersType;
  teams: Team[];
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onTeamChange: (value: string) => void;
  onClearFilters: () => void;
  /** Conteudo extra no fim da linha de filtros (ex.: o botao Graficos). */
  actions?: React.ReactNode;
}

function EmployeeFiltersComponent({
  filters,
  teams,
  onSearchChange,
  onStatusChange,
  onTeamChange,
  onClearFilters,
  actions,
}: EmployeeFiltersProps) {
  const hasActiveFilters =
    filters.searchTerm !== "" || filters.statusFilter !== "all" || filters.teamFilter !== "all";

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onSearchChange(e.target.value);
    },
    [onSearchChange]
  );

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search
          className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          placeholder="Buscar por nome, email ou departamento..."
          value={filters.searchTerm}
          onChange={handleSearchChange}
          className="h-9 pl-10"
          aria-label="Buscar funcionários por nome, email ou departamento"
        />
      </div>

      <Select value={filters.statusFilter} onValueChange={onStatusChange}>
        <SelectTrigger
          className="h-9 w-full sm:w-[160px]"
          aria-label="Filtrar por status do funcionário"
        >
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os status</SelectItem>
          <SelectItem value="active">Ativos</SelectItem>
          <SelectItem value="inactive">Inativos</SelectItem>
          <SelectItem value="vacation">Férias</SelectItem>
          <SelectItem value="leave">Afastados</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.teamFilter} onValueChange={onTeamChange}>
        <SelectTrigger className="h-9 w-full sm:w-[160px]" aria-label="Filtrar por equipe">
          <SelectValue placeholder="Equipe" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas as equipes</SelectItem>
          <SelectItem value="none">Sem equipe</SelectItem>
          {teams.map((team) => (
            <SelectItem key={team.id} value={team.id}>
              {team.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={onClearFilters}
          aria-label="Limpar todos os filtros"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}

      {actions && <div className="flex items-center gap-2 sm:ml-auto">{actions}</div>}
    </div>
  );
}

export const EmployeeFilters = memo(EmployeeFiltersComponent);
