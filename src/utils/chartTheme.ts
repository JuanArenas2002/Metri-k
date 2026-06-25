import { useEffect, useState } from 'react';

/**
 * Chart theming bridge.
 *
 * ECharts/Recharts can't read CSS variables directly, so we resolve the
 * current token values from the document at render time. Pair with
 * useThemeVersion() to re-read whenever the theme attribute flips.
 */

export interface ChartTheme {
  palette: string[];
  grid: string;
  axis: string;
  tooltipBg: string;
  tooltipFg: string;
  text: string;
  textMuted: string;
  textFaint: string;
  surface: string;
  border: string;
  accent: string;
  success: string;
  warning: string;
  danger: string;
}

/**
 * Resuelve un custom property a su color CONCRETO (rgb/hex).
 *
 * `getComputedStyle().getPropertyValue('--chart-1')` devuelve la cadena
 * `var(--metrik-teal-500)` SIN sustituir (los custom properties no resuelven
 * var() en su propio valor computado). Eso rompe canvas (no parsea `var()`) y
 * la exportación a PNG (el SVG aislado no resuelve tokens del documento).
 *
 * Aplicando el valor a una propiedad real (`color`) sobre un elemento sonda,
 * el navegador SÍ sustituye los var() y podemos leer el rgb() final.
 */
function resolveColor(probe: HTMLElement, name: string): string {
  probe.style.color = '';
  probe.style.color = `var(${name})`;
  return getComputedStyle(probe).color || '';
}

export function readChartTheme(): ChartTheme {
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden;pointer-events:none';
  document.body.appendChild(probe);
  const v = (name: string) => resolveColor(probe, name);
  const theme: ChartTheme = {
    palette: [
      v('--chart-1'),
      v('--chart-2'),
      v('--chart-3'),
      v('--chart-4'),
      v('--chart-5'),
      v('--chart-6'),
      v('--chart-7'),
      v('--chart-8'),
    ],
    grid: v('--chart-grid'),
    axis: v('--chart-axis'),
    tooltipBg: v('--chart-tooltip-bg'),
    tooltipFg: v('--chart-tooltip-fg'),
    text: v('--color-text'),
    textMuted: v('--color-text-muted'),
    textFaint: v('--color-text-faint'),
    surface: v('--color-surface'),
    border: v('--color-border'),
    accent: v('--color-accent'),
    success: v('--color-success'),
    warning: v('--color-warning'),
    danger: v('--color-danger'),
  };
  probe.remove();
  return theme;
}

/**
 * Returns an incrementing version that changes whenever <html data-theme>
 * flips. Use as a dependency to re-build chart options on theme change.
 */
export function useThemeVersion(): number {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const obs = new MutationObserver(() => setVersion((v) => v + 1));
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });
    return () => obs.disconnect();
  }, []);
  return version;
}
