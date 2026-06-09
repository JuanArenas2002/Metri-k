import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { Card, Badge } from '@juanarenas31/metrik-ui';
import { useThemeVersion } from '../../utils/chartTheme';
import ChartDownloadButton from './ChartDownloadButton';
import type { RevistaMetricaAnual } from '../../types';

const CUARTIL_NUM: Record<string, number> = { Q1: 4, Q2: 3, Q3: 2, Q4: 1 };

// Colores pastel modo claro
const Q_FILL: Record<string, string> = {
  Q1: '#d6f4ea',
  Q2: '#cce3f5',
  Q3: '#fdeaa8',
  Q4: '#f4cccc',
};
// Colores para modo oscuro: mismos matices pero con luminosidad media
const Q_FILL_DARK: Record<string, string> = {
  Q1: '#239e74',
  Q2: '#2f67b5',
  Q3: '#a87f20',
  Q4: '#a83e3e',
};
function isDarkMode(): boolean {
  return document.documentElement.classList.contains('dark');
}
function qFills(): Record<string, string> {
  return isDarkMode() ? Q_FILL_DARK : Q_FILL;
}

/**
 * Paleta de gráficos leída directamente de los tokens oficiales `--metrik-*`
 * (teal / coral / amber). Theme-aware: re-leer en cada cambio de tema.
 */
interface MetrikChart {
  primary: string;
  teal300: string;
  teal700: string;
  coral: string;
  success: string;
  warning: string;
  danger: string;
  fg: string;
  fgMuted: string;
  border: string;
  surface: string;
}

function readMetrik(): MetrikChart {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  return {
    primary: v('--metrik-primary'),
    teal300: v('--metrik-teal-300'),
    teal700: v('--metrik-teal-700'),
    coral: v('--metrik-coral-500'),
    success: v('--metrik-success'),
    warning: v('--metrik-warning'),
    danger: v('--metrik-danger'),
    fg: v('--metrik-fg'),
    fgMuted: v('--metrik-fg-muted'),
    border: v('--metrik-border'),
    surface: v('--metrik-surface'),
  };
}

// Cuartil → tokens metrik (Q1 mejor teal → Q4 peor coral).
function cuartilColors(t: MetrikChart): Record<string, string> {
  return { Q1: t.success, Q2: t.teal300, Q3: t.warning, Q4: t.danger };
}

/**
 * Hook ECharts theme-aware con renderer SVG (necesario para que
 * ChartDownloadButton exporte el <svg> a PNG).
 */
function useEChartSvg(
  ref: React.RefObject<HTMLDivElement | null>,
  build: (t: MetrikChart) => echarts.EChartsOption | null,
  deps: React.DependencyList,
) {
  const themeVersion = useThemeVersion();
  const inst = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const option = build(readMetrik());
    if (!option) {
      inst.current?.dispose();
      inst.current = null;
      return;
    }
    if (!inst.current) {
      inst.current = echarts.init(ref.current, null, { renderer: 'svg' });
    }
    inst.current.setOption(option, { notMerge: true });
    const ro = new ResizeObserver(() => inst.current?.resize());
    ro.observe(ref.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, themeVersion]);

  useEffect(
    () => () => {
      inst.current?.dispose();
      inst.current = null;
    },
    [],
  );
}

// ── Card wrapper compartido ─────────────────────────────────────────────────────

function ChartCard({
  title,
  filename,
  chartRef,
  meta,
  children,
}: {
  title: string;
  filename: string;
  chartRef: React.RefObject<HTMLElement | null>;
  meta?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className="overflow-hidden p-0 transition-shadow hover:shadow-md">
      <div className="px-4 pt-4 pb-1 flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-fg font-mono">{title}</p>
        <div className="flex items-center gap-2">
          {meta}
          <ChartDownloadButton targetRef={chartRef} filename={filename} />
        </div>
      </div>
      {children}
    </Card>
  );
}

function EmptyChart({ label }: { label: string }) {
  return (
    <Card className="p-6 flex items-center justify-center h-64 text-fg-muted text-sm">{label}</Card>
  );
}

// ── SJR ──────────────────────────────────────────────────────────────────────

export const SJRChart: React.FC<{ data: RevistaMetricaAnual[] }> = ({ data }) => {
  const ref = useRef<HTMLDivElement>(null);
  const sorted = [...data].sort((a, b) => a.anio - b.anio).filter((d) => d.sjr != null);
  const hasData = sorted.length > 0;

  useEChartSvg(
    ref,
    (t) =>
      !hasData
        ? null
        : {
            tooltip: {
              trigger: 'axis',
              backgroundColor: t.fg,
              borderColor: t.fg,
              textStyle: { color: t.surface, fontSize: 12 },
              formatter: (params: any) => {
                const p = Array.isArray(params) ? params[0] : params;
                return `<div style="font-weight:bold;margin-bottom:4px">Año: ${p.axisValue}</div><div>SJR: <strong>${Number(p.value).toFixed(3)}</strong></div>`;
              },
            },
            grid: { top: 20, left: 50, right: 30, bottom: 40, containLabel: true },
            xAxis: {
              type: 'category',
              data: sorted.map((d) => d.anio),
              axisLabel: { color: t.fgMuted, fontSize: 11 },
              axisLine: { lineStyle: { color: t.border } },
            },
            yAxis: {
              type: 'value',
              axisLabel: { color: t.fgMuted, fontSize: 11, formatter: (v: number) => v.toFixed(2) },
              axisLine: { lineStyle: { color: t.primary } },
              splitLine: { lineStyle: { color: t.border, type: 'dashed' } },
            },
            series: [
              {
                type: 'line',
                data: sorted.map((d) => d.sjr!),
                smooth: true,
                symbol: 'circle',
                symbolSize: 7,
                itemStyle: { color: t.primary, borderColor: t.surface, borderWidth: 2 },
                lineStyle: { color: t.primary, width: 2.5 },
                areaStyle: {
                  color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: t.primary },
                    { offset: 1, color: 'transparent' },
                  ]),
                  opacity: 0.2,
                },
                label: {
                  show: true,
                  position: 'top',
                  fontSize: 11,
                  fontWeight: 'bold',
                  color: t.fg,
                  formatter: (p: any) => Number(p.value).toFixed(3),
                },
              },
            ],
          },
    [data],
  );

  if (!hasData) return <EmptyChart label="Sin datos de SJR disponibles" />;

  return (
    <ChartCard title="Evolución SJR" filename="evolucion-sjr" chartRef={ref}>
      <div ref={ref} style={{ height: 300, width: '100%' }} />
    </ChartCard>
  );
};

// ── Heatmap Cuartil × Año × Categoría ──────────────────────────────────────────

export const CuartilChart: React.FC<{ data: RevistaMetricaAnual[] }> = ({ data }) => {
  const ref = useRef<HTMLDivElement>(null);

  const sortedYears = [...data].sort((a, b) => a.anio - b.anio).map((d) => d.anio);
  const lookup = new Map<string, Map<number, string>>();
  for (const m of data) {
    const cats = Array.isArray(m.categorias) ? m.categorias : [];
    for (const c of cats) {
      if (!c?.categoria || !c?.cuartil) continue;
      const inner = lookup.get(c.categoria) ?? new Map<number, string>();
      inner.set(m.anio, c.cuartil.toUpperCase());
      lookup.set(c.categoria, inner);
    }
  }
  const categorias = Array.from(lookup.keys()).sort((a, b) => a.localeCompare(b));

  const points: Array<[number, number, number]> = [];
  categorias.forEach((cat, yIdx) => {
    sortedYears.forEach((year, xIdx) => {
      const q = lookup.get(cat)?.get(year);
      if (q && CUARTIL_NUM[q]) points.push([xIdx, yIdx, CUARTIL_NUM[q]]);
    });
  });

  const numToQ = (n: number): string => (n === 4 ? 'Q1' : n === 3 ? 'Q2' : n === 2 ? 'Q3' : n === 1 ? 'Q4' : '');
  const empty = categorias.length === 0 || sortedYears.length === 0;
  const chartHeight = empty ? 280 : Math.max(200, Math.min(800, categorias.length * 38 + 80));

  useEChartSvg(
    ref,
    (t) => {
      if (empty) return null;
      const fills = qFills();
      return {
        tooltip: {
          backgroundColor: t.fg,
          borderColor: t.fg,
          textStyle: { color: t.surface, fontSize: 12 },
          formatter: (p: unknown) => {
            const [x, y, n] = (p as { data: [number, number, number] }).data;
            const q = numToQ(n);
            return (
              `<div style="font-weight:bold;margin-bottom:4px">${categorias[y]}</div>` +
              `<div>Año: <strong>${sortedYears[x]}</strong></div>` +
              `<div>Cuartil: <strong>${q}</strong></div>`
            );
          },
        },
        grid: { top: 44, left: 10, right: 20, bottom: 24, containLabel: true },
        xAxis: {
          type: 'category',
          data: sortedYears.map(String),
          splitArea: { show: true, areaStyle: { color: isDarkMode() ? ['rgba(255,255,255,0.06)', 'rgba(0,0,0,0.06)'] : ['rgba(255,255,255,0.5)', 'rgba(0,0,0,0.02)'] } },
          axisLabel: { color: t.fgMuted, fontSize: 11 },
          axisLine: { lineStyle: { color: t.border } },
          axisTick: { show: false },
        },
        yAxis: {
          type: 'category',
          data: categorias,
          splitArea: { show: true, areaStyle: { color: isDarkMode() ? ['rgba(255,255,255,0.06)', 'rgba(0,0,0,0.06)'] : ['rgba(255,255,255,0.5)', 'rgba(0,0,0,0.02)'] } },
          axisLabel: {
            color: t.fgMuted,
            fontSize: 11,
            width: 160,
            overflow: 'break',
            align: 'right',
            lineHeight: 16,
            margin: 14,
          },
          axisLine: { show: false },
          axisTick: { show: false },
        },
        visualMap: {
          type: 'piecewise',
          show: true,
          inverse: true,
          orient: 'horizontal',
          top: 6,
          left: 'center',
          itemGap: 20,
          itemWidth: 10,
          itemHeight: 10,
          textGap: 5,
          textStyle: { fontSize: 11, color: t.fgMuted },
          pieces: [
            { min: 0.5, max: 1.5, label: 'Q4', color: fills.Q4 },
            { min: 1.5, max: 2.5, label: 'Q3', color: fills.Q3 },
            { min: 2.5, max: 3.5, label: 'Q2', color: fills.Q2 },
            { min: 3.5, max: 4.5, label: 'Q1', color: fills.Q1 },
          ],
        },
        series: [
          {
            type: 'heatmap',
            data: points,
            label: { show: false },
            itemStyle: { borderColor: 'rgba(255,255,255,0.85)', borderWidth: 2, borderRadius: 2 },
            emphasis: { itemStyle: { shadowBlur: 6, shadowColor: 'rgba(0,0,0,0.15)', borderWidth: 0 } },
          },
        ],
      };
    },
    [data],
  );

  if (empty) return <EmptyChart label="Sin datos de cuartil por categoría" />;

  return (
    <ChartCard
      title="Cuartil por categoría y año"
      filename="cuartil-por-categoria"
      chartRef={ref}
      meta={
        <span className="text-2xs font-semibold uppercase tracking-wider text-fg-muted">
          {categorias.length} categorías · {sortedYears.length} años
        </span>
      }
    >
      <div ref={ref} style={{ height: chartHeight, width: '100%' }} />
    </ChartCard>
  );
};

// ── Producción y Citas ─────────────────────────────────────────────────────────

export const DocsChart: React.FC<{ data: RevistaMetricaAnual[] }> = ({ data }) => {
  const ref = useRef<HTMLDivElement>(null);
  const sorted = [...data].sort((a, b) => a.anio - b.anio).filter((d) => d.total_docs != null);
  const hasData = sorted.length > 0;

  useEChartSvg(
    ref,
    (t) =>
      !hasData
        ? null
        : {
            tooltip: {
              trigger: 'axis',
              backgroundColor: t.fg,
              borderColor: t.fg,
              textStyle: { color: t.surface, fontSize: 12 },
              formatter: (params: any) => {
                if (!Array.isArray(params)) return '';
                let html = `<div style="font-weight:bold;margin-bottom:4px">Año: ${params[0].axisValue}</div>`;
                params.forEach((p: any) => {
                  html += `<div><span style="color:${p.color}">● </span>${p.seriesName}: <strong>${p.value}</strong></div>`;
                });
                return html;
              },
            },
            legend: {
              data: ['Documentos', 'Citas (3a)'],
              top: 5,
              textStyle: { color: t.fgMuted, fontSize: 11 },
              icon: 'roundRect',
            },
            grid: { top: 55, left: 50, right: 60, bottom: 40, containLabel: true },
            xAxis: {
              type: 'category',
              data: sorted.map((d) => d.anio),
              axisLabel: { color: t.fgMuted, fontSize: 11 },
              axisLine: { lineStyle: { color: t.border } },
            },
            yAxis: [
              {
                type: 'value',
                name: 'Docs',
                axisLabel: { color: t.fgMuted, fontSize: 11 },
                axisLine: { lineStyle: { color: t.primary } },
                splitLine: { lineStyle: { color: t.border, type: 'dashed' } },
              },
              {
                type: 'value',
                name: 'Citas',
                position: 'right',
                axisLabel: { color: t.fgMuted, fontSize: 11 },
                axisLine: { lineStyle: { color: t.coral } },
                splitLine: { show: false },
              },
            ],
            series: [
              {
                name: 'Documentos',
                type: 'bar',
                yAxisIndex: 0,
                data: sorted.map((d) => d.total_docs!),
                barMaxWidth: 40,
                itemStyle: {
                  color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: t.primary },
                    { offset: 1, color: t.teal700 },
                  ]),
                  borderRadius: [4, 4, 0, 0],
                },
                label: { show: true, position: 'top', fontSize: 11, fontWeight: 'bold', color: t.fg },
              },
              {
                name: 'Citas (3a)',
                type: 'line',
                yAxisIndex: 1,
                data: sorted.map((d) => d.total_citas_3years ?? 0),
                smooth: true,
                symbol: 'circle',
                symbolSize: 6,
                itemStyle: { color: t.coral, borderColor: t.surface, borderWidth: 2 },
                lineStyle: { color: t.coral, width: 2 },
                areaStyle: {
                  color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: t.coral },
                    { offset: 1, color: 'transparent' },
                  ]),
                  opacity: 0.12,
                },
              },
            ],
          },
    [data],
  );

  if (!hasData) return <EmptyChart label="Sin datos de documentos disponibles" />;

  return (
    <ChartCard title="Producción y Citas" filename="produccion-y-citas" chartRef={ref}>
      <div ref={ref} style={{ height: 300, width: '100%' }} />
    </ChartCard>
  );
};
