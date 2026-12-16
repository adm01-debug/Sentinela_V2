import { Badge } from "@/components/ui/badge";
import type { BurnoutAssessment, BurnoutLevel } from "@/hooks/useBehaviorPatterns";
export interface BurnoutCardProps {
  assessment: BurnoutAssessment;
}

const LEVEL_VARIANT: Record<BurnoutLevel, "warning" | "destructive" | "secondary"> = {
  low: "secondary",
  moderate: "warning",
  high: "destructive",
};

const LEVEL_LABEL: Record<BurnoutLevel, string> = {
  low: "Baixo",
  moderate: "Moderado",
  high: "Alto",
};

export const BurnoutCard = ({ assessment }: BurnoutCardProps) => {
  if (assessment.level === "low") return null;

  return (
    <div
      className="mt-3 rounded-lg border p-3"
      data-testid="burnout-card"
      data-level={assessment.level}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={LEVEL_VARIANT[assessment.level]}>
          Risco de burnout: {LEVEL_LABEL[assessment.level]}
        </Badge>
        <span className="text-muted-foreground text-xs">
          {assessment.score}/100 &middot; {assessment.longDays} dia(s) acima de 10h &middot;{" "}
          {assessment.weekendDays} dia(s) de fim de semana
        </span>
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

export default BurnoutCard;
