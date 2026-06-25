import React, { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import { Button } from '@juanarenas31/metrik-ui';
import ChartDownloadButton from './ChartDownloadButton';
import { useAuthorMetrics } from '../../hooks/useAuthorMetrics';
import type { PlatformMetrics } from '../../types';
import { readChartTheme, useThemeVersion, type ChartTheme } from '../../utils/chartTheme';

// ── Constants ──────────────────────────────────────────────────────────────────

const OA_COLORS: Record<string, string> = {
  gold: 'var(--chart-3)',
  green: 'var(--chart-2)',
  hybrid: 'var(--chart-6)',
  bronze: 'var(--chart-5)',
  closed: 'var(--chart-8)',
  diamond: 'var(--chart-7)',
};

const LANG_LABELS: Record<string, string> = {
  eng: 'Inglés',
  spa: 'Español',
  por: 'Portugués',
  fra: 'Francés',
  deu: 'Alemán',
  ita: 'Italiano',
};

const PLATFORM_META: Record<string, { label: string; color: string }> = {
  scopus: { label: 'Scopus', color: 'var(--chart-1)' },
  openalex: { label: 'OpenAlex', color: 'var(--chart-2)' },
  wos: { label: 'Web of Science', color: 'var(--chart-3)' },
  cvlac: { label: 'CvLAC', color: 'var(--chart-6)' },
  datos_abiertos: { label: 'Datos Abiertos', color: 'var(--chart-8)' },
};

function platformLabel(p: string) {
  return PLATFORM_META[p.toLowerCase()]?.label ?? p.charAt(0).toUpperCase() + p.slice(1);
}
function platformColor(p: string) {
  return PLATFORM_META[p.toLowerCase()]?.color ?? 'var(--color-text-muted)';
}

// ── PlatformSection ────────────────────────────────────────────────────────────

const PlatformSection: React.FC<{ platforms: PlatformMetrics[] }> = ({ platforms }) => {
  if (!platforms.length) return null;
  return (
    <div className="card overflow-hidden">
      <div className="px-4 py-2.5 border-b border-border bg-surface-muted flex items-center gap-1.5">
        <span className="material-symbols-outlined text-[11px] text-fg-subtle">layers</span>
        <h4 className="text-2xs font-semibold text-fg-muted uppercase tracking-uppercase">
          Por plataforma de indexación
        </h4>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[360px]">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-2 text-left text-2xs font-semibold text-fg-subtle uppercase tracking-uppercase">Plataforma</th>
              <th className="px-4 py-2 text-center text-2xs font-semibold text-fg-subtle uppercase tracking-uppercase w-20">Pubs</th>
              <th className="px-4 py-2 text-center text-2xs font-semibold text-fg-subtle uppercase tracking-uppercase w-20">H-Index</th>
              <th className="px-4 py-2 text-center text-2xs font-semibold text-fg-subtle uppercase tracking-uppercase w-20">Citas</th>
              <th className="px-4 py-2 text-center text-2xs font-semibold text-fg-subtle uppercase tracking-uppercase w-20">CPP</th>
            </tr>
          </thead>
          <tbody>
            {platforms.map((p) => {
              const color = platformColor(p.platform);
              return (
                <tr key={p.platform} className="border-b border-border last:border-b-0 hover:bg-surface-muted transition-colors">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                      <span className="text-xs font-medium text-fg">{platformLabel(p.platform)}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span className="text-xs font-semibold tabular-nums" style={{ color }}>{p.total_publications}</span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span className="text-xs font-semibold tabular-nums text-fg-muted">{p.h_index}</span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span className="text-xs font-semibold tabular-nums text-fg-muted">{p.total_citations.toLocaleString()}</span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span className="text-xs font-medium tabular-nums text-fg-muted">{p.cpp.toFixed(2)}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

type ChartKey = 'year' | 'types' | 'oa';

const CHART_TITLES: Record<ChartKey, string> = {
  year: 'Producción por Año — Publicaciones · Citaciones · CPP',
  types: 'Distribución por Tipos de Publicación e Idiomas',
  oa: 'Acceso Abierto — Distribución por tipo OA',
};

// ── KPI card ───────────────────────────────────────────────────────────────────

const KpiCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}> = ({ icon, label, value, sub, color }) => (
  <div className="flex items-center gap-2.5 p-3 rounded-lg border border-border bg-surface">
    <div
      className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 text-white"
      style={{ backgroundColor: color }}
    >
      {icon}
    </div>
    <div className="min-w-0">
      <div className="text-base font-semibold leading-none tabular-nums text-fg font-display">
        {value}
      </div>
      <p className="text-2xs font-medium uppercase tracking-uppercase text-fg-muted mt-0.5 leading-tight truncate">
        {label}
      </p>
      {sub && <p className="text-2xs text-fg-subtle leading-tight truncate">{sub}</p>}
    </div>
  </div>
);

// ── ECharts hook ───────────────────────────────────────────────────────────────

function useEChart(
  ref: React.RefObject<HTMLDivElement | null>,
  option: echarts.EChartsOption | null,
) {
  const instance = useRef<echarts.ECharts | null>(null);
  useEffect(() => {
    if (!ref.current || !option) return;
    if (!instance.current) {
      instance.current = echarts.init(ref.current, null, { renderer: 'svg' });
    }
    instance.current.setOption(option, { notMerge: true });
    const ro = new ResizeObserver(() => instance.current?.resize());
    ro.observe(ref.current);
    return () => {
      ro.disconnect();
      instance.current?.dispose();
      instance.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [option]);
}

// ── Chart card wrapper ─────────────────────────────────────────────────────────

const ChartCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  hint?: string;
  onExpand?: () => void;
  children: React.ReactNode;
  className?: string;
}> = ({ title, icon, hint, onExpand, children, className = '' }) => (
  <div className={`card p-3 ${className}`}>
    <div className="flex items-center justify-between mb-1">
      <h4 className="text-2xs font-semibold text-fg-muted uppercase tracking-uppercase flex items-center gap-1.5">
        {icon} {title}
      </h4>
      {onExpand && (
        <button type="button"
          onClick={onExpand}
          title="Ver en pantalla completa"
          className="p-1 rounded-md text-fg-subtle hover:text-accent hover:bg-accent-soft transition-colors"
        >
          <span className="material-symbols-outlined text-[12px]">open_in_full</span>
        </button>
      )}
    </div>
    {hint && <p className="text-2xs text-fg-subtle mb-2">{hint}</p>}
    {children}
  </div>
);

// ── Year chart ─────────────────────────────────────────────────────────────────

interface YearDatum {
  year: number;
  publications_count: number;
  citations_count: number;
  avg_citations_per_pub: number;
}

function buildYearOption(data: YearDatum[], t: ChartTheme): echarts.EChartsOption {
  const sorted = [...data].sort((a, b) => a.year - b.year);
  return {
    animation: true,
    animationDuration: 600,
    legend: {
      top: 0,
      right: 0,
      itemWidth: 10,
      itemHeight: 8,
      textStyle: { fontSize: 9, color: t.textMuted },
      icon: 'roundRect',
    },
    grid: { top: 28, bottom: 24, left: 8, right: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      backgroundColor: t.tooltipBg,
      borderColor: t.tooltipBg,
      textStyle: { color: t.tooltipFg, fontSize: 11 },
    },
    xAxis: {
      type: 'category',
      data: sorted.map((d) => String(d.year)),
      axisLabel: { fontSize: 9, color: t.axis },
      axisLine: { lineStyle: { color: t.border } },
      axisTick: { show: false },
    },
    yAxis: [
      { type: 'value', axisLabel: { fontSize: 9, color: t.axis }, splitLine: { lineStyle: { color: t.grid, type: 'dashed' } } },
      { type: 'value', axisLabel: { fontSize: 9, color: t.axis }, splitLine: { show: false } },
    ],
    series: [
      {
        name: 'Publicaciones',
        type: 'bar',
        yAxisIndex: 0,
        data: sorted.map((d) => d.publications_count),
        itemStyle: { color: t.palette[0], borderRadius: [3, 3, 0, 0] },
        barMaxWidth: 18,
      },
      {
        name: 'Citaciones',
        type: 'line',
        yAxisIndex: 1,
        data: sorted.map((d) => d.citations_count),
        smooth: true,
        symbol: 'circle',
        symbolSize: 5,
        lineStyle: { color: t.palette[3], width: 2 },
        itemStyle: { color: t.palette[3] },
      },
      {
        name: 'CPP',
        type: 'line',
        yAxisIndex: 1,
        data: sorted.map((d) => +d.avg_citations_per_pub.toFixed(2)),
        smooth: true,
        symbol: 'diamond',
        symbolSize: 5,
        lineStyle: { color: t.palette[5], width: 2, type: 'dashed' },
        itemStyle: { color: t.palette[5] },
      },
    ],
  };
}

const YearChart: React.FC<{ data: YearDatum[]; height?: number; downloadName?: string }> = ({ data, height = 190, downloadName }) => {
  const ref = useRef<HTMLDivElement>(null);
  const themeVersion = useThemeVersion();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const option = React.useMemo(() => buildYearOption(data, readChartTheme()), [data, themeVersion]);
  useEChart(ref, option);
  return (
    <div className="relative">
      {downloadName && <ChartDownloadButton targetRef={ref} filename={downloadName} className="absolute top-0 right-0 z-10" />}
      <div ref={ref} style={{ height, width: '100%' }} />
    </div>
  );
};

// ── Horizontal bar chart ───────────────────────────────────────────────────────

interface HBarItem {
  label: string;
  value: number;
  pct?: number;
}

function buildHBarOption(items: HBarItem[], color: string, t: ChartTheme): echarts.EChartsOption {
  const sorted = [...items].sort((a, b) => a.value - b.value);
  return {
    animation: true,
    animationDuration: 500,
    grid: { top: 4, bottom: 4, left: 4, right: 56, containLabel: true },
    tooltip: { trigger: 'axis', backgroundColor: t.tooltipBg, borderColor: t.tooltipBg, textStyle: { color: t.tooltipFg, fontSize: 11 } },
    xAxis: { type: 'value', axisLabel: { show: false }, splitLine: { lineStyle: { color: t.grid, type: 'dashed' } } },
    yAxis: {
      type: 'category',
      data: sorted.map((i) => i.label),
      axisLabel: { fontSize: 9, color: t.textMuted, width: 90, overflow: 'truncate' },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        type: 'bar',
        data: sorted.map((i) => i.value),
        label: {
          show: true,
          position: 'right',
          fontSize: 9,
          color: t.textMuted,
          formatter: (p) => {
            const item = sorted[p.dataIndex];
            return item?.pct !== undefined ? `${p.value} (${item.pct.toFixed(0)}%)` : String(p.value);
          },
        },
        itemStyle: { color, borderRadius: [0, 3, 3, 0] },
        barMaxWidth: 14,
      },
    ],
  };
}

const HBarChart: React.FC<{ items: HBarItem[]; color: string; height?: number; downloadName?: string }> = ({ items, color, height, downloadName }) => {
  const ref = useRef<HTMLDivElement>(null);
  const themeVersion = useThemeVersion();
  const h = height ?? Math.max(100, items.length * 22);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const option = React.useMemo(() => buildHBarOption(items, color, readChartTheme()), [items, color, themeVersion]);
  useEChart(ref, option);
  return (
    <div className="relative">
      {downloadName && <ChartDownloadButton targetRef={ref} filename={downloadName} className="absolute top-0 right-0 z-10" />}
      <div ref={ref} style={{ height: h, width: '100%' }} />
    </div>
  );
};

// ── OA donut ───────────────────────────────────────────────────────────────────

function resolveVar(token: string): string {
  if (!token.startsWith('var(')) return token;
  const name = token.slice(4, -1).trim();
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#94A3B8';
}

function buildOAOption(statuses: [string, number][], percentage: number, t: ChartTheme): echarts.EChartsOption {
  const pieData = statuses.length
    ? statuses.map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
        itemStyle: { color: resolveVar(OA_COLORS[name] ?? 'var(--chart-8)') },
      }))
    : [{ name: 'Sin datos', value: 1, itemStyle: { color: t.border } }];

  return {
    animation: true,
    animationDuration: 800,
    legend: {
      bottom: 0,
      left: 'center',
      orient: 'horizontal',
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { fontSize: 9, color: t.textMuted },
      icon: 'circle',
    },
    tooltip: { trigger: 'item', backgroundColor: t.tooltipBg, borderColor: t.tooltipBg, textStyle: { color: t.tooltipFg, fontSize: 11 }, formatter: '{b}: {c} ({d}%)' },
    graphic: [
      { type: 'text', left: 'center', top: '30%', style: { text: `${percentage.toFixed(0)}%`, fill: t.success, fontSize: 18, fontWeight: 'bold', align: 'center' } },
      { type: 'text', left: 'center', top: '46%', style: { text: 'acceso abierto', fill: t.textMuted, fontSize: 8, align: 'center' } },
    ],
    series: [
      {
        type: 'pie',
        radius: ['45%', '68%'],
        center: ['50%', '44%'],
        data: pieData,
        label: { show: false },
        emphasis: { scale: true, scaleSize: 5 },
      },
    ],
  };
}

const OADonut: React.FC<{ statuses: [string, number][]; percentage: number; height?: number; downloadName?: string }> = ({
  statuses,
  percentage,
  height = 180,
  downloadName,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const themeVersion = useThemeVersion();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const option = React.useMemo(() => buildOAOption(statuses, percentage, readChartTheme()), [statuses, percentage, themeVersion]);
  useEChart(ref, option);
  return (
    <div className="relative">
      {downloadName && <ChartDownloadButton targetRef={ref} filename={downloadName} className="absolute top-0 right-0 z-10" />}
      <div ref={ref} style={{ height, width: '100%' }} />
    </div>
  );
};

// ── Main component ─────────────────────────────────────────────────────────────

interface AuthorMetricsSectionProps {
  authorId: string | number;
}

const AuthorMetricsSection: React.FC<AuthorMetricsSectionProps> = ({ authorId }) => {
  const { data, isLoading, error, fetchMetrics } = useAuthorMetrics();
  const [expanded, setExpanded] = useState<ChartKey | null>(null);

  useEffect(() => {
    fetchMetrics(authorId);
  }, [authorId, fetchMetrics]);

  // ── Loading ──
  if (isLoading) {
    return (
      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined animate-spin text-accent text-[15px]">progress_activity</span>
          <span className="text-sm font-medium text-fg-muted">Cargando métricas…</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-14 rounded-lg shimmer" />)}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[190, 180, 180].map((h, i) => <div key={i} className="rounded-lg shimmer" style={{ height: h }} />)}
        </div>
      </div>
    );
  }

  // ── Error ──
  if (error) {
    return (
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3 p-4 rounded-lg bg-danger-soft" style={{ boxShadow: 'inset 0 0 0 1px var(--color-danger)' }}>
          <span className="material-symbols-outlined text-[18px] text-danger flex-shrink-0 mt-0.5">error</span>
          <div>
            <p className="font-semibold text-danger text-sm mb-1">Error al cargar métricas</p>
            <p className="text-xs text-danger font-mono opacity-80">{error}</p>
            <Button variant="danger" size="sm" onClick={() => fetchMetrics(authorId)} className="mt-3" leftIcon={<span className="material-symbols-outlined text-[13px]">refresh</span>}>
              Reintentar
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const {
    platforms = [],
    general_metrics: gm,
    open_access: oa,
    publication_types,
    top_journals,
    publications_by_year,
    languages,
    institutional_publications,
  } = data;

  const oaStatuses = Object.entries(oa.oa_status_distribution).sort((a, b) => b[1] - a[1]);
  const typeItems: HBarItem[] = publication_types.slice(0, 8).map((t) => ({ label: t.type_name, value: t.count, pct: t.percentage }));
  const langItems: HBarItem[] = Object.entries(languages).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([code, count]) => ({ label: LANG_LABELS[code] ?? code.toUpperCase(), value: count }));

  // ── Expanded view ──
  if (expanded) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3 bg-surface border-b border-border flex-shrink-0">
          <Button variant="secondary" size="sm" onClick={() => setExpanded(null)} leftIcon={<span className="material-symbols-outlined text-[13px]">arrow_back</span>}>
            Volver
          </Button>
          <span className="text-xs font-medium text-fg-muted truncate">{CHART_TITLES[expanded]}</span>
        </div>

        <div className="flex-1 overflow-auto p-4 sm:p-5 bg-bg">
          {expanded === 'year' && (
            <>
              <p className="text-2xs text-fg-subtle mb-3">Click en la leyenda para activar o desactivar cada variable.</p>
              <YearChart data={publications_by_year} height={460} />
            </>
          )}
          {expanded === 'types' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 h-full">
              <div>
                <p className="text-xs font-medium text-fg-muted uppercase tracking-uppercase mb-3 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[12px] text-accent">bar_chart</span> Tipos de Publicación
                </p>
                <HBarChart items={typeItems} color="var(--chart-6)" height={Math.max(180, typeItems.length * 30)} />
              </div>
              <div>
                <p className="text-xs font-medium text-fg-muted uppercase tracking-uppercase mb-3 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[12px] text-accent">language</span> Idiomas
                </p>
                <HBarChart items={langItems} color="var(--chart-7)" height={Math.max(140, langItems.length * 30)} />
              </div>
            </div>
          )}
          {expanded === 'oa' && (
            <>
              <p className="text-2xs text-fg-subtle mb-3">Click en la leyenda para mostrar u ocultar cada categoría.</p>
              <OADonut statuses={oaStatuses} percentage={oa.open_access_percentage} height={460} />
            </>
          )}
        </div>
      </div>
    );
  }

  // ── Normal view ──
  return (
    <div className="p-4 sm:p-5 space-y-4">
      {platforms.length > 0 && <PlatformSection platforms={platforms} />}

      {platforms.length > 0 && (
        <div className="flex items-center gap-1.5 pt-1">
          <span className="text-2xs font-medium text-fg-muted uppercase tracking-uppercase">General combinado</span>
          <span className="text-2xs text-fg-subtle">(máximo entre plataformas)</span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <KpiCard icon={<span className="material-symbols-outlined text-[14px]">menu_book</span>} label="Publicaciones" value={gm.total_publications} color="var(--chart-1)" />
        <KpiCard icon={<span className="material-symbols-outlined text-[14px]">bar_chart</span>} label="Citaciones" value={gm.total_citations.toLocaleString()} color="var(--chart-4)" />
        <KpiCard icon={<span className="material-symbols-outlined text-[14px]">workspace_premium</span>} label="H-Index" value={gm.h_index} color="var(--chart-6)" />
        <KpiCard icon={<span className="material-symbols-outlined text-[14px]">trending_up</span>} label="CPP" value={gm.cpp.toFixed(2)} sub="citas/pub" color="var(--chart-3)" />
        <KpiCard icon={<span className="material-symbols-outlined text-[14px]">calendar_month</span>} label="Años activos" value={gm.years_active_count} sub={`${gm.years_active_from}–${gm.years_active_to}`} color="var(--chart-2)" />
        <KpiCard icon={<span className="material-symbols-outlined text-[14px]">trending_up</span>} label="Prom./año" value={gm.avg_publications_per_year.toFixed(1)} color="var(--chart-5)" />
        <KpiCard icon={<span className="material-symbols-outlined text-[14px]">lock_open</span>} label="Acceso abierto" value={`${oa.open_access_percentage.toFixed(0)}%`} sub={`${oa.open_access_count}/${gm.total_publications}`} color="var(--chart-2)" />
        <KpiCard icon={<span className="material-symbols-outlined text-[14px]">group</span>} label="Institucionales" value={institutional_publications} color="var(--chart-5)" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <ChartCard title="Producción por Año" icon={<span className="material-symbols-outlined text-[11px] text-accent">calendar_month</span>} hint="Click en leyenda para activar/desactivar" onExpand={() => setExpanded('year')}>
          <YearChart data={publications_by_year} height={190} downloadName="metricas-produccion-por-anio" />
        </ChartCard>

        <ChartCard title="Tipos & Idiomas" icon={<span className="material-symbols-outlined text-[11px] text-accent">bar_chart</span>} onExpand={() => setExpanded('types')}>
          {typeItems.length > 0 && (
            <>
              <p className="text-2xs font-medium text-fg-subtle mb-1 uppercase tracking-uppercase">Tipos</p>
              <HBarChart items={typeItems} color="var(--chart-6)" downloadName="metricas-tipos-publicacion" />
            </>
          )}
          {langItems.length > 0 && (
            <div className="border-t border-border mt-2 pt-2">
              <p className="text-2xs font-medium text-fg-subtle mb-1 uppercase tracking-uppercase flex items-center gap-1">
                <span className="material-symbols-outlined text-[11px] text-accent">language</span> Idiomas
              </p>
              <HBarChart items={langItems} color="var(--chart-7)" downloadName="metricas-idiomas" />
            </div>
          )}
        </ChartCard>

        <ChartCard title="Acceso Abierto" icon={<span className="material-symbols-outlined text-[11px] text-accent">lock_open</span>} hint="Click en leyenda para filtrar" onExpand={() => setExpanded('oa')}>
          <OADonut statuses={oaStatuses} percentage={oa.open_access_percentage} height={180} downloadName="metricas-acceso-abierto" />
        </ChartCard>
      </div>

      {top_journals.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-4 py-2.5 border-b border-border bg-surface-muted">
            <h4 className="text-2xs font-semibold text-fg-muted uppercase tracking-uppercase flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[11px] text-accent">menu_book</span> Revistas Principales
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[400px]">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-2 text-left text-2xs font-semibold text-fg-subtle uppercase tracking-uppercase">Revista</th>
                  <th className="px-4 py-2 text-left text-2xs font-semibold text-fg-subtle uppercase tracking-uppercase hidden sm:table-cell">ISSN</th>
                  <th className="px-4 py-2 text-center text-2xs font-semibold text-fg-subtle uppercase tracking-uppercase w-14">Pubs</th>
                  <th className="px-4 py-2 text-center text-2xs font-semibold text-fg-subtle uppercase tracking-uppercase w-14">Citas</th>
                  <th className="px-4 py-2 text-center text-2xs font-semibold text-fg-subtle uppercase tracking-uppercase w-14">C/P</th>
                </tr>
              </thead>
              <tbody>
                {top_journals.map((j, i) => (
                  <tr key={j.journal_name} className="border-b border-border last:border-b-0 hover:bg-surface-muted transition-colors">
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xs font-semibold text-fg-subtle w-3 flex-shrink-0 tabular-nums">{i + 1}</span>
                        <span className="text-xs font-medium text-fg line-clamp-1">{j.journal_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2 hidden sm:table-cell">
                      <span className="text-2xs text-fg-subtle font-mono">{j.issn ?? '—'}</span>
                    </td>
                    <td className="px-4 py-2 text-center"><span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--chart-1)' }}>{j.publications_count}</span></td>
                    <td className="px-4 py-2 text-center"><span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--chart-4)' }}>{j.total_citations.toLocaleString()}</span></td>
                    <td className="px-4 py-2 text-center"><span className="text-xs font-medium tabular-nums text-fg-muted">{j.avg_citations.toFixed(1)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuthorMetricsSection;
