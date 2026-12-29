import { useState } from "react";
import { format, isValid } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar, Clock, Monitor } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/PageHeader";
import { DatePicker } from "@/components/ui/DatePicker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/Skeleton";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { useActivities } from "@/hooks/useActivities";
import { useEmployees } from "@/hooks/useEmployees";

interface Employee {
  id: string;
  name: string;
}

interface Activity {
  application?: string;
  windowTitle?: string;
  title?: string;
  timestamp?: string;
  duration?: number;
}

interface DataWithArray {
  data?: Employee[] | Activity[];
}

const safeTime = (timestamp?: string) => {
  if (!timestamp) return "--:--";
  const date = new Date(timestamp);
  return isValid(date) ? format(date, "HH:mm") : "--:--";
};

export default function ActivityTimelinePage() {
  const [date, setDate] = useState<Date>(new Date());
  const [employeeId, setEmployeeId] = useState<string>("");
  const { data: employeesData } = useEmployees();
  const {
    data: activitiesData,
    isLoading,
    isError,
    refetch,
  } = useActivities({
    startDate: date.toISOString().split("T")[0],
    endDate: date.toISOString().split("T")[0],
    employee_name: employeeId || undefined,
  });

  const employees = (
    Array.isArray(employeesData) ? employeesData : (employeesData as DataWithArray)?.data || []
  ) as Employee[];
  const activities = (
    Array.isArray(activitiesData) ? activitiesData : (activitiesData as DataWithArray)?.data || []
  ) as Activity[];

  return (
    <div className="space-y-6">
      <PageHeader showBackButton={false} title="Linha do tempo de atividades" />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <Select value={employeeId} onValueChange={setEmployeeId}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Funcionário" />
            </SelectTrigger>
            <SelectContent>
              {employees?.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DatePicker date={date} onDateChange={(d: Date | undefined) => d && setDate(d)} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            {format(date, "EEEE, d 'de' MMMM", { locale: ptBR })}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : isError && activities?.length === 0 ? (
            <ErrorEmptyState
              title="Não foi possível carregar a timeline"
              errorMessage="As atividades deste dia não puderam ser carregadas agora."
              onRetry={() => void refetch()}
            />
          ) : activities?.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center">
              Nenhuma atividade registrada neste dia.
            </p>
          ) : (
            <div className="relative">
              <div className="bg-border absolute top-0 bottom-0 left-4 w-0.5" />
              <div className="space-y-6">
                {activities?.map((activity, index) => (
                  <div key={index} className="relative pl-10">
                    <div className="bg-primary border-background absolute left-2.5 h-3 w-3 rounded-full border-2" />
                    <div className="bg-card hover:bg-accent/50 flex items-start gap-4 rounded-md border p-4 transition-colors">
                      <div className="min-w-0 flex-1 break-words">
                        <div className="flex items-center gap-2">
                          <Monitor className="text-muted-foreground h-4 w-4" />
                          <span className="font-medium">{activity.application}</span>
                        </div>
                        <p className="text-muted-foreground mt-1 text-sm">
                          {activity.windowTitle || activity.title}
                        </p>
                      </div>
                      <div className="text-muted-foreground flex items-center gap-1 text-sm">
                        <Clock className="h-4 w-4" />
                        {safeTime(activity.timestamp)} -{" "}
                        {Math.max(0, Math.round((activity.duration || 0) / 60))}min
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
