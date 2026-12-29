import { useMemo } from 'react';
import { useTheme } from '@/providers/ThemeProvider';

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
      return val ? `hsl(${val})` : 'currentColor';
    };

    const series = [1, 2, 3, 4, 5, 6].map((index) => resolve(`--chart-${index}`));
    const muted = resolve('--muted-foreground');
    const axisTick = { fill: muted, fontSize: 12 };

    return {
      series,
      axisTick,
      primary: resolve('--primary'),
      accent: resolve('--accent'),
      success: resolve('--success'),
      warning: resolve('--warning'),
      info: resolve('--info'),
      destructive: resolve('--destructive'),
      muted,
      foreground: resolve('--foreground'),
      border: resolve('--border'),
      card: resolve('--card'),
    };
    // Re-compute when theme changes
  }, [theme]);
}
