/**
 * Paleta categorial unificada de Metri-K (metrik-ui v0.4.0).
 *
 * Single source of truth para colores de series en charts. Usa tokens CSS
 * (`var(--metrik-*)`), nunca hex hardcoded — así light/dark mode funcionan
 * automáticamente. Para SVG (recharts) los `var()` resuelven directo como
 * `fill`/`stroke`. Para ECharts, resuelve el token a un color real con
 * `readChartTheme()` / `getComputedStyle` antes de pasarlo al canvas.
 *
 * Jerarquía semántica:
 *   teal  → serie principal
 *   blue  → serie informativa / referencia   (rol `info` de v0.4.0)
 *   coral → resaltar / pico
 *   slate → baseline / promedio
 */

export const METRIK_CATEGORICAL = [
  'var(--metrik-teal-500)', // serie principal
  'var(--metrik-blue-500)', // serie informativa / referencia
  'var(--metrik-coral-500)', // resaltar / pico
  'var(--metrik-slate-400)', // baseline / promedio
  // extensión:
  'var(--metrik-teal-300)',
  'var(--metrik-blue-300)',
  'var(--metrik-coral-300)',
] as const;

export const METRIK_SEQUENTIAL_BLUE = [
  'var(--metrik-blue-100)',
  'var(--metrik-blue-300)',
  'var(--metrik-blue-500)',
  'var(--metrik-blue-700)',
  'var(--metrik-blue-900)',
] as const;
