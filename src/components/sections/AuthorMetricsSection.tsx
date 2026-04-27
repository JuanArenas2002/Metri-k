import React, { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import { useAuthorMetrics } from '../../hooks';
import type { PlatformMetrics } from '../../types';
import {
  FiLoader,
  FiAlertCircle,
  FiRefreshCw,
  FiTrendingUp,
  FiBarChart2,
  FiAward,
  FiCalendar,
  FiUnlock,
  FiBookOpen,
  FiGlobe,
  FiUsers,
  FiMaximize2,
  FiArrowLeft,
  FiLayers,
} from 'react-icons/fi';

// ── Constants ──────────────────────────────────────────────────────────────────

const OA_COLORS: Record<string, string> = {
  gold:    '#F59E0B',
  green:   '#10B981',
  hybrid:  '#8B5CF6',
  bronze:  '#CD7F32',
  closed:  '#94A3B8',
  diamond: '#06B6D4',
};

const LANG_LABELS: Record<string, string> = {
  eng: 'Inglés',
  spa: 'Español',
  por: 'Portugués',
  fra: 'Francés',
  deu: 'Alemán',
  ita: 'Italiano',
};

// ── Platform config ────────────────────────────────────────────────────────────

const PLATFORM_META: Record<string, { label: string; color: string }> = {
  scopus:         { label: 'Scopus',          color: '#3B82F6' },
  openalex:       { label: 'OpenAlex',        color: '#10B981' },
  wos:            { label: 'Web of Science',  color: '#F59E0B' },
  cvlac:          { label: 'CvLAC',           color: '#8B5CF6' },
  datos_abiertos: { label: 'Datos Abiertos',  color: '#94A3B8' },
};

function platformLabel(p: string) { return PLATFORM_META[p.toLowerCase()]?.label ?? p.charAt(0).toUpperCase() + p.slice(1); }
function platformColor(p: string) { return PLATFORM_META[p.toLowerCase()]?.color ?? '#64748B'; }

// ── PlatformSection ────────────────────────────────────────────────────────────

const PlatformSection: React.FC<{ platforms: PlatformMetrics[] }> = ({ platforms }) => {
  if (!platforms.length) return null;
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center gap-1.5">
        <FiLayers size={11} className="text-slate-400" />
        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Por plataforma de indexación
        </h4>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[360px]">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="px-4 py-2 text-left   text-[9px] font-bold text-slate-400 uppercase tracking-wider">Plataforma</th>
              <th className="px-4 py-2 text-center text-[9px] font-bold text-slate-400 uppercase tracking-wider w-20">Pubs</th>
              <th className="px-4 py-2 text-center text-[9px] font-bold text-slate-400 uppercase tracking-wider w-20">H-Index</th>
              <th className="px-4 py-2 text-center text-[9px] font-bold text-slate-400 uppercase tracking-wider w-20">Citas</th>
              <th className="px-4 py-2 text-center text-[9px] font-bold text-slate-400 uppercase tracking-wider w-20">CPP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {platforms.map((p) => {
              const color = platformColor(p.platform);
              return (
                <tr key={p.platform} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                      <span className="text-[12px] font-semibold text-slate-700">
                        {platformLabel(p.platform)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span className="text-[12px] font-bold" style={{ color }}>{p.total_publications}</span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span className="text-[12px] font-bold text-violet-600">{p.h_index}</span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span className="text-[12px] font-bold text-red-500">{p.total_citations.toLocaleString()}</span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span className="text-[12px] font-semibold text-amber-600">{p.cpp.toFixed(2)}</span>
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
  year:  'Producción por Año — Publicaciones · Citaciones · CPP',
  types: 'Distribución por Tipos de Publicación e Idiomas',
  oa:    'Acceso Abierto — Distribución por tipo OA',
};

// ── KPI card ───────────────────────────────────────────────────────────────────

const KpiCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}> = ({ icon, label, value, sub, color }) => (
  <div
    className="flex items-center gap-2.5 p-3 rounded-xl border"
    style={{ background: `${color}0d`, borderColor: `${color}30` }}
  >
    <div
      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-white"
      style={{ backgroundColor: color }}
    >
      {icon}
    </div>
    <div className="min-w-0">
      <div className="text-base font-black leading-none" style={{ color }}>
        {value}
      </div>
      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mt-0.5 leading-tight truncate">
        {label}
      </p>
      {sub && <p className="text-[9px] text-slate-400 leading-tight truncate">{sub}</p>}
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
      instance.current = echarts.init(ref.current, null, { renderer: 'canvas' });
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
  <div className={`bg-white rounded-xl border border-slate-200 shadow-sm p-3 ${className}`}>
    <div className="flex items-center justify-between mb-1">
      <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
        {icon} {title}
      </h4>
      {onExpand && (
        <button
          onClick={onExpand}
          title="Ver en pantalla completa"
          className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
        >
          <FiMaximize2 size={12} />
        </button>
      )}
    </div>
    {hint && <p className="text-[9px] text-slate-400 mb-2">{hint}</p>}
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

function buildYearOption(data: YearDatum[]): echarts.EChartsOption {
  const sorted = [...data].sort((a, b) => a.year - b.year);
  return {
    animation: true,
    animationDuration: 600,
    legend: {
      top: 0, right: 0,
      itemWidth: 10, itemHeight: 8,
      textStyle: { fontSize: 9, color: '#64748b' },
      icon: 'roundRect',
    },
    grid: { top: 28, bottom: 24, left: 8, right: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#1e293b', borderColor: '#334155',
      textStyle: { color: '#f1f5f9', fontSize: 11 },
    },
    xAxis: {
      type: 'category',
      data: sorted.map((d) => String(d.year)),
      axisLabel: { fontSize: 9, color: '#94a3b8' },
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisTick: { show: false },
    },
    yAxis: [
      { type: 'value', axisLabel: { fontSize: 9, color: '#94a3b8' }, splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } } },
      { type: 'value', axisLabel: { fontSize: 9, color: '#94a3b8' }, splitLine: { show: false } },
    ],
    series: [
      {
        name: 'Publicaciones', type: 'bar', yAxisIndex: 0,
        data: sorted.map((d) => d.publications_count),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#60a5fa' }, { offset: 1, color: '#3b82f6' },
          ]),
          borderRadius: [3, 3, 0, 0],
        },
        barMaxWidth: 18,
      },
      {
        name: 'Citaciones', type: 'line', yAxisIndex: 1,
        data: sorted.map((d) => d.citations_count),
        smooth: true, symbol: 'circle', symbolSize: 5,
        lineStyle: { color: '#f87171', width: 2 },
        itemStyle: { color: '#f87171' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#f8717140' }, { offset: 1, color: '#f8717100' },
          ]),
        },
      },
      {
        name: 'CPP', type: 'line', yAxisIndex: 1,
        data: sorted.map((d) => +d.avg_citations_per_pub.toFixed(2)),
        smooth: true, symbol: 'diamond', symbolSize: 5,
        lineStyle: { color: '#a78bfa', width: 2, type: 'dashed' },
        itemStyle: { color: '#a78bfa' },
      },
    ],
  };
}

const YearChart: React.FC<{ data: YearDatum[]; height?: number }> = ({ data, height = 190 }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEChart(ref, buildYearOption(data));
  return <div ref={ref} style={{ height, width: '100%' }} />;
};

// ── Horizontal bar chart ───────────────────────────────────────────────────────

interface HBarItem { label: string; value: number; pct?: number }

function buildHBarOption(items: HBarItem[], color: string): echarts.EChartsOption {
  const sorted = [...items].sort((a, b) => a.value - b.value);
  return {
    animation: true, animationDuration: 500,
    grid: { top: 4, bottom: 4, left: 4, right: 56, containLabel: true },
    tooltip: { trigger: 'axis', backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#f1f5f9', fontSize: 11 } },
    xAxis: { type: 'value', axisLabel: { show: false }, splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } } },
    yAxis: {
      type: 'category',
      data: sorted.map((i) => i.label),
      axisLabel: { fontSize: 9, color: '#64748b', width: 90, overflow: 'truncate' },
      axisLine: { show: false }, axisTick: { show: false },
    },
    series: [{
      type: 'bar',
      data: sorted.map((i) => i.value),
      label: {
        show: true, position: 'right', fontSize: 9, color: '#64748b',
        formatter: (p: { dataIndex: number; value: number }) => {
          const item = sorted[p.dataIndex];
          return item?.pct !== undefined ? `${p.value} (${item.pct.toFixed(0)}%)` : String(p.value);
        },
      },
      itemStyle: { color, borderRadius: [0, 3, 3, 0] },
      barMaxWidth: 14,
    }],
  };
}

const HBarChart: React.FC<{ items: HBarItem[]; color: string; height?: number }> = ({ items, color, height }) => {
  const ref = useRef<HTMLDivElement>(null);
  const h = height ?? Math.max(100, items.length * 22);
  useEChart(ref, buildHBarOption(items, color));
  return <div ref={ref} style={{ height: h, width: '100%' }} />;
};

// ── OA donut ───────────────────────────────────────────────────────────────────

function buildOAOption(statuses: [string, number][], percentage: number): echarts.EChartsOption {
  const pieData = statuses.length
    ? statuses.map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
        itemStyle: { color: OA_COLORS[name] ?? '#94A3B8' },
      }))
    : [{ name: 'Sin datos', value: 1, itemStyle: { color: '#e2e8f0' } }];

  return {
    animation: true, animationDuration: 800,
    legend: {
      bottom: 0, left: 'center', orient: 'horizontal',
      itemWidth: 8, itemHeight: 8,
      textStyle: { fontSize: 9, color: '#64748b' }, icon: 'circle',
    },
    tooltip: { trigger: 'item', backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#f1f5f9', fontSize: 11 }, formatter: '{b}: {c} ({d}%)' },
    graphic: [
      { type: 'text', left: 'center', top: '30%', style: { text: `${percentage.toFixed(0)}%`, fill: '#10b981', fontSize: 18, fontWeight: 'bold', textAlign: 'center' } },
      { type: 'text', left: 'center', top: '46%', style: { text: 'acceso abierto', fill: '#94a3b8', fontSize: 8, textAlign: 'center' } },
    ],
    series: [{
      type: 'pie', radius: ['45%', '68%'], center: ['50%', '44%'],
      data: pieData, label: { show: false }, emphasis: { scale: true, scaleSize: 5 },
    }],
  };
}

const OADonut: React.FC<{ statuses: [string, number][]; percentage: number; height?: number }> = ({
  statuses, percentage, height = 180,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  useEChart(ref, buildOAOption(statuses, percentage));
  return <div ref={ref} style={{ height, width: '100%' }} />;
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
      <div className="p-4 sm:p-5 space-y-4 animate-pulse">
        <div className="flex items-center gap-2">
          <FiLoader className="animate-spin text-blue-600" size={15} />
          <span className="text-sm font-semibold text-slate-600">Cargando métricas...</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-14 bg-slate-100 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[190, 180, 180].map((h, i) => <div key={i} className="bg-slate-100 rounded-xl" style={{ height: h }} />)}
        </div>
      </div>
    );
  }

  // ── Error ──
  if (error) {
    return (
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3 p-4 bg-red-50 rounded-xl border border-red-200">
          <FiAlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={18} />
          <div>
            <p className="font-semibold text-red-800 text-sm mb-1">Error al cargar métricas</p>
            <p className="text-xs text-red-600 font-mono">{error}</p>
            <button
              onClick={() => fetchMetrics(authorId)}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
            >
              <FiRefreshCw size={11} /> Reintentar
            </button>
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

  // ── Expanded view — replaces content inside the same drawer, no extra overlay ──
  if (expanded) {
    return (
      <div className="flex flex-col h-full">
        {/* Back bar */}
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3 bg-white border-b border-slate-100 flex-shrink-0">
          <button
            onClick={() => setExpanded(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <FiArrowLeft size={13} /> Volver
          </button>
          <span className="text-xs font-semibold text-slate-500 truncate">{CHART_TITLES[expanded]}</span>
        </div>

        {/* Full chart */}
        <div className="flex-1 overflow-auto p-4 sm:p-5">
          {expanded === 'year' && (
            <>
              <p className="text-[10px] text-slate-400 mb-3">Click en la leyenda para activar o desactivar cada variable.</p>
              <YearChart data={publications_by_year} height={460} />
            </>
          )}
          {expanded === 'types' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 h-full">
              <div>
                <p className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <FiBarChart2 size={12} className="text-purple-500" /> Tipos de Publicación
                </p>
                <HBarChart items={typeItems} color="#8B5CF6" height={Math.max(180, typeItems.length * 30)} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <FiGlobe size={12} className="text-teal-500" /> Idiomas
                </p>
                <HBarChart items={langItems} color="#14B8A6" height={Math.max(140, langItems.length * 30)} />
              </div>
            </div>
          )}
          {expanded === 'oa' && (
            <>
              <p className="text-[10px] text-slate-400 mb-3">Click en la leyenda para mostrar u ocultar cada categoría.</p>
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

      {/* Platform breakdown — shown only when API returns platforms */}
      {platforms.length > 0 && <PlatformSection platforms={platforms} />}

      {/* KPI Grid — general / combined metrics */}
      {platforms.length > 0 && (
        <div className="flex items-center gap-1.5 pt-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">General combinado</span>
          <span className="text-[9px] text-slate-300">(máximo entre plataformas)</span>
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <KpiCard icon={<FiBookOpen size={14} />}   label="Publicaciones"   value={gm.total_publications}                                                    color="#3B82F6" />
        <KpiCard icon={<FiBarChart2 size={14} />}  label="Citaciones"      value={gm.total_citations.toLocaleString()}                                      color="#F87171" />
        <KpiCard icon={<FiAward size={14} />}      label="H-Index"         value={gm.h_index}                                                               color="#A78BFA" />
        <KpiCard icon={<FiTrendingUp size={14} />} label="CPP"             value={gm.cpp.toFixed(2)}             sub="citas/pub"                            color="#FBBF24" />
        <KpiCard icon={<FiCalendar size={14} />}   label="Años activos"    value={gm.years_active_count}         sub={`${gm.years_active_from}–${gm.years_active_to}`} color="#34D399" />
        <KpiCard icon={<FiTrendingUp size={14} />} label="Prom./año"       value={gm.avg_publications_per_year.toFixed(1)}                                  color="#06B6D4" />
        <KpiCard icon={<FiUnlock size={14} />}     label="Acceso abierto"  value={`${oa.open_access_percentage.toFixed(0)}%`} sub={`${oa.open_access_count}/${gm.total_publications}`} color="#10B981" />
        <KpiCard icon={<FiUsers size={14} />}      label="Institucionales" value={institutional_publications}                                                color="#F97316" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">

        <ChartCard
          title="Producción por Año"
          icon={<FiCalendar size={11} className="text-blue-500" />}
          hint="Click en leyenda para activar/desactivar"
          onExpand={() => setExpanded('year')}
        >
          <YearChart data={publications_by_year} height={190} />
        </ChartCard>

        <ChartCard
          title="Tipos & Idiomas"
          icon={<FiBarChart2 size={11} className="text-purple-500" />}
          onExpand={() => setExpanded('types')}
        >
          {typeItems.length > 0 && (
            <>
              <p className="text-[9px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Tipos</p>
              <HBarChart items={typeItems} color="#8B5CF6" />
            </>
          )}
          {langItems.length > 0 && (
            <div className="border-t border-slate-100 mt-2 pt-2">
              <p className="text-[9px] font-semibold text-slate-400 mb-1 uppercase tracking-wider flex items-center gap-1">
                <FiGlobe size={9} className="text-teal-500" /> Idiomas
              </p>
              <HBarChart items={langItems} color="#14B8A6" />
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Acceso Abierto"
          icon={<FiUnlock size={11} className="text-emerald-500" />}
          hint="Click en leyenda para filtrar"
          onExpand={() => setExpanded('oa')}
        >
          <OADonut statuses={oaStatuses} percentage={oa.open_access_percentage} height={180} />
        </ChartCard>
      </div>

      {/* Top journals table */}
      {top_journals.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <FiBookOpen size={11} className="text-blue-600" /> Revistas Principales
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[400px]">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-4 py-2 text-left text-[9px] font-bold text-slate-400 uppercase tracking-wider">Revista</th>
                  <th className="px-4 py-2 text-left text-[9px] font-bold text-slate-400 uppercase tracking-wider hidden sm:table-cell">ISSN</th>
                  <th className="px-4 py-2 text-center text-[9px] font-bold text-slate-400 uppercase tracking-wider w-14">Pubs</th>
                  <th className="px-4 py-2 text-center text-[9px] font-bold text-slate-400 uppercase tracking-wider w-14">Citas</th>
                  <th className="px-4 py-2 text-center text-[9px] font-bold text-slate-400 uppercase tracking-wider w-14">C/P</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {top_journals.map((j, i) => (
                  <tr key={j.journal_name} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-bold text-slate-300 w-3 flex-shrink-0">{i + 1}</span>
                        <span className="text-xs font-medium text-slate-700 line-clamp-1">{j.journal_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2 hidden sm:table-cell">
                      <span className="text-[10px] text-slate-400 font-mono">{j.issn ?? '—'}</span>
                    </td>
                    <td className="px-4 py-2 text-center"><span className="text-xs font-bold text-blue-600">{j.publications_count}</span></td>
                    <td className="px-4 py-2 text-center"><span className="text-xs font-bold text-red-500">{j.total_citations.toLocaleString()}</span></td>
                    <td className="px-4 py-2 text-center"><span className="text-xs font-semibold text-amber-600">{j.avg_citations.toFixed(1)}</span></td>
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
