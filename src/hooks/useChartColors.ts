import { useMemo } from "react";
import { useTheme } from "@/providers/ThemeProvider";

/**
 * Returns resolved chart colors that work in SVG attributes.
 * CSS custom properties via var() don't work in SVG fill/stroke attributes,
 * so we compute the actual HSL values.
 */
export function useChartColors() {
  const { theme } = useTheme();

  return useMemo(() => {
    const root = document.documentElement;
    const style = getComputedStyle(root);

    const resolve = (varName: string): string => {
      const val = style.getPropertyValue(varName).trim();
      return val ? `hsl(${val})` : "currentColor";
    };

    const primary = resolve("--primary");
    const info = resolve("--info");
    const success = resolve("--success");
    const warning = resolve("--warning");
    const accent = resolve("--accent");

    return {
      primary,
      info,
      success,
      warning,
      accent,
      series: [
        resolve("--chart-1"),
        resolve("--chart-2"),
        resolve("--chart-3"),
        resolve("--chart-4"),
        resolve("--chart-5"),
        resolve("--chart-6"),
      ],
      destructive: resolve("--destructive"),
      muted: resolve("--muted-foreground"),
      foreground: resolve("--foreground"),
      border: resolve("--border"),
      card: resolve("--card"),
    };
    // Re-compute when theme changes
  }, [theme]);
}
