import { useMemo } from "react";
import { Trophy, Medal, Award, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useSecurityViolations, SecurityViolation } from "@/hooks/useSecurityViolations";

interface EmployeeRanking {
  name: string;
  totalViolations: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
}

export function EmployeeViolationsRanking() {
  const { data: violations = [], isLoading } = useSecurityViolations();

  const ranking = useMemo(() => {
    const employeeMap = new Map<string, EmployeeRanking>();

    violations.forEach((violation: SecurityViolation) => {
      const employeeName = violation.employee_name || "Unknown";
      const existing = employeeMap.get(employeeName) || {
        name: employeeName,
        totalViolations: 0,
        criticalCount: 0,
        highCount: 0,
        mediumCount: 0,
        lowCount: 0,
      };

      existing.totalViolations += 1;
      if (violation.severity === "critical") existing.criticalCount += 1;
      else if (violation.severity === "high") existing.highCount += 1;
      else if (violation.severity === "medium") existing.mediumCount += 1;
      else existing.lowCount += 1;

      employeeMap.set(employeeName, existing);
    });

    return Array.from(employeeMap.values())
      .sort((a, b) => b.totalViolations - a.totalViolations)
      .slice(0, 10);
  }, [violations]);

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="text-warning h-5 w-5" />;
    if (index === 1) return <Medal className="text-muted-foreground h-5 w-5" />;
    if (index === 2) return <Award className="text-warning-text h-5 w-5" />;
    return <span className="text-muted-foreground w-5 text-center text-sm">{index + 1}</span>;
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="text-destructive h-5 w-5" />
            Ranking de Violações
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-muted h-12 animate-pulse rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (ranking.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="text-destructive h-5 w-5" />
            Ranking de Violações
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground py-8 text-center">Nenhuma violação registrada</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="text-destructive h-5 w-5" />
          Ranking de Violações
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {ranking.map((employee, index) => (
            <div
              key={employee.name}
              className="bg-muted/50 hover:bg-muted flex items-center gap-3 rounded-lg p-3 transition-colors"
            >
              <div className="flex w-6 items-center justify-center">{getRankIcon(index)}</div>

              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                  {getInitials(employee.name)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{employee.name}</p>
                <div className="mt-1 flex gap-1">
                  {employee.criticalCount > 0 && (
                    <Badge variant="destructive" className="px-1.5 py-0 text-xs">
                      {employee.criticalCount} críticas
                    </Badge>
                  )}
                  {employee.highCount > 0 && (
                    <Badge
                      variant="outline"
                      className="border-warning/40 text-warning-text px-1.5 py-0 text-xs"
                    >
                      {employee.highCount} altas
                    </Badge>
                  )}
                </div>
              </div>

              <div className="text-right">
                <p className="text-destructive text-2xl font-bold">{employee.totalViolations}</p>
                <p className="text-muted-foreground text-xs">violações</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
