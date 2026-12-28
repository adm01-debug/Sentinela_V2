import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useActiveEmployees } from '@/hooks/useActiveEmployees';

interface Props {
  filters: { startDate: string; endDate: string; employeeId?: string };
  onChange: (f: { startDate: string; endDate: string; employeeId?: string }) => void;
}

export const ActivityFilters = ({ filters, onChange }: Props) => {
  const { data: employees } = useActiveEmployees();
  const TODOS = 'todos';
  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="space-y-1">
        <Label htmlFor="employee-filter">Funcionário</Label>
        {/* O valor e o NOME: keystroke_logs e security_violations nao tem
          employee_id, e useActivities ja entrega employee_name no campo. */}
        <Select
          value={filters.employeeId || TODOS}
          onValueChange={(value) =>
            onChange({ ...filters, employeeId: value === TODOS ? undefined : value })
          }
        >
          <SelectTrigger id="employee-filter" className="w-[220px]">
            <SelectValue placeholder="Todos os funcionários" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TODOS}>Todos os funcionários</SelectItem>
            {(employees ?? []).map((emp) => (
              <SelectItem key={emp.id} value={emp.name}>
                {emp.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="start-date">Data inicial</Label>
        <Input
          id="start-date"
          type="date"
          value={filters.startDate}
          onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="end-date">Data final</Label>
        <Input
          id="end-date"
          type="date"
          value={filters.endDate}
          onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
        />
      </div>
      <Button
        variant="outline"
        onClick={() => {
          const end = new Date();
          const start = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
          onChange({
            ...filters,
            startDate: start.toISOString().split('T')[0],
            endDate: end.toISOString().split('T')[0],
          });
        }}
      >
        Últimos 7 dias
      </Button>
      <Button
        variant="outline"
        onClick={() => {
          const end = new Date();
          const start = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
          onChange({
            ...filters,
            startDate: start.toISOString().split('T')[0],
            endDate: end.toISOString().split('T')[0],
          });
        }}
      >
        Últimos 30 dias
      </Button>
    </div>
  );
};
