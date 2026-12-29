import { Gauge } from "lucide-react";
import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAppCategories } from "@/hooks/useAppCategories";

interface AppUsageInput {
  app: string;
  duration: number;
}

interface Props {
  usage: AppUsageInput[];
  idleSeconds?: number;
}

export function ProductivityScoreCard({ usage, idleSeconds = 0 }: Props) {
  const { byIdentifier } = useAppCategories();

  const score = useMemo(() => {
    let productive = 0;
    let unproductive = 0;
    let neutral = 0;
    for (const u of usage) {
      const cat = byIdentifier.get(u.app.toLowerCase())?.category ?? "neutral";
      if (cat === "productive") productive += u.duration;
      else if (cat === "unproductive") unproductive += u.duration;
      else neutral += u.duration;
    }
    const total = productive + unproductive + neutral + idleSeconds;
    if (total === 0) return null;
    // Peso: produtivo=1.0, neutro=0.5, ocioso=0, improdutivo=0
    return Math.round(((productive + neutral * 0.5) / total) * 100);
  }, [usage, byIdentifier, idleSeconds]);

  const semDados = score === null;
  const label = semDados
    ? "Sem dados no período"
    : score >= 80
      ? "Excelente"
      : score >= 60
        ? "Bom"
        : score >= 40
          ? "Regular"
          : "Baixo";

  const scoreClass =
    score === null
      ? ""
      : score >= 80
        ? "text-success"
        : score >= 60
          ? "text-info"
          : score >= 40
            ? "text-warning"
            : "text-destructive";

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Gauge className="text-primary h-5 w-5" />
          Pontuação de produtividade
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-3 flex items-end justify-between">
          <span className={`text-2xl font-semibold tabular-nums ${scoreClass}`}>
            {semDados ? "—" : score}
          </span>
          <span className="text-muted-foreground text-sm">{label}</span>
        </div>
        <Progress
          value={score ?? 0}
          className="h-2"
          aria-label={
            semDados ? "Pontuação indisponível: sem dados no período" : `Pontuação: ${score} de 100`
          }
        />
        <p className="text-muted-foreground mt-2 text-xs">
          Baseado em % de tempo produtivo vs. ocioso e improdutivo.
        </p>
      </CardContent>
    </Card>
  );
}
