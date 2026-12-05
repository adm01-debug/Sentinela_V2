import { Eye } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useColorBlindMode, type ColorBlindMode } from "@/hooks/useColorBlindMode";

const ROTULOS: Record<ColorBlindMode, string> = {
  none: "Nenhum",
  protanopia: "Protanopia (vermelho)",
  deuteranopia: "Deuteranopia (verde)",
  tritanopia: "Tritanopia (azul)",
  achromatopsia: "Acromatopsia (sem cores)",
};

/**
 * Os graficos do sistema usam cor como unico canal de distincao em varias
 * telas. O filtro SVG do hook neutraliza a paleta para quem tem deficiencia
 * de visao de cores; a preferencia fica no localStorage e sobrevive ao reload.
 */
export function ColorBlindModePanel() {
  const { mode, setColorBlindMode, resetMode, SVGFilters, availableModes } = useColorBlindMode();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="h-5 w-5" aria-hidden="true" />
          Modo daltonismo
        </CardTitle>
        <CardDescription>
          Ajusta as cores da interface para quem tem deficiencia de visao de cores.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SVGFilters />
        <Select value={mode} onValueChange={(v) => setColorBlindMode(v as ColorBlindMode)}>
          <SelectTrigger className="sm:w-64" aria-label="Modo de visao de cores">
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            {availableModes.map((m) => (
              <SelectItem key={m} value={m}>
                {ROTULOS[m]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={resetMode} disabled={mode === "none"}>
          Restaurar cores
        </Button>
      </CardContent>
    </Card>
  );
}
