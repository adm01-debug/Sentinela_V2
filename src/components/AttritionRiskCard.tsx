import { UserMinus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AttritionLevel, AttritionRiskAssessment } from "@/hooks/useBehaviorPatterns";

export interface AttritionRiskCardProps {
  assessment: AttritionRiskAssessment;
}

const LEVEL_VARIANT: Record<AttritionLevel, "warning" | "destructive" | "secondary"> = {
  low: "secondary",
  moderate: "warning",
  high: "destructive",
};

const LEVEL_LABEL: Record<AttritionLevel, string> = {
  low: "Baixo",
  moderate: "Moderado",
  high: "Alto",
};

export const AttritionRiskCard = ({ assessment }: AttritionRiskCardProps) => {
  if (assessment.level === "low") return null;

  return (
    <div
      className="mt-3 rounded-lg border p-3"
      data-testid="attrition-risk-card"
      data-level={assessment.level}
    >
      <div className="flex flex-wrap items-center gap-2">
        <UserMinus className="text-muted-foreground h-4 w-4" aria-hidden="true" />
        <Badge variant={LEVEL_VARIANT[assessment.level]}>
          Risco de saída: {LEVEL_LABEL[assessment.level]}
        </Badge>
        <span className="text-muted-foreground text-xs">{assessment.score}/100</span>
      </div>
      <p className="text-foreground mt-1 text-sm">{assessment.summary}</p>
      {assessment.signals.length > 0 && (
        <ul className="text-muted-foreground mt-1 list-disc pl-4 text-xs">
          {assessment.signals.map((signal) => (
            <li key={signal.id}>
              <span className="text-foreground font-medium">{signal.label}:</span> {signal.detail}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AttritionRiskCard;
