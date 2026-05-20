import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { RevistaMetricaAnual } from '../../types';

const CUARTIL_COLOR: Record<string, string> = {
  Q1: '#16A34A', Q2: '#3B82F6', Q3: '#F59E0B', Q4: '#DC2626',
};
const CUARTIL_NUM: Record<string, number> = { Q1: 4, Q2: 3, Q3: 2, Q4: 1 };

function useEChart(
  ref: React.RefObject<HTMLDivElement | null>,
  option: echarts.EChartsOption | null
) {
  useEffect(() => {
    if (!ref.current || !option) return;
    const container = ref.current;
    const chart = echarts.init(container);
    chart.setOption(option);
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(container);
    const onResize = () => chart.resize();
    window.addEventListener('resize', onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onResize);
      chart.dispose();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [option]);
}

export const SJRChart: React.FC<{ data: RevistaMetricaAnual[] }> = ({ data }) => {
  const ref = useRef<HTMLDivElement>(null);
  const sorted = [...data].sort((a, b) => a.anio - b.anio).filter(d => d.sjr != null);

  const option: echarts.EChartsOption | null = sorted.length === 0 ? null : {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(31,41,55,0.95)',
      borderColor: '#4b5563',
      textStyle: { color: '#f3f4f6', fontSize: 12 },
      formatter: (params: any) => {
        const p = Array.isArray(params) ? params[0] : params;
        return `<div style="font-weight:bold;color:#93C5FD;margin-bottom:4px">Año: ${p.axisValue}</div><div>SJR: <strong>${Number(p.value).toFixed(3)}</strong></div>`;
      },
    },
    grid: { top: 20, left: 50, right: 30, bottom: 40, containLabel: true },
    xAxis: { type: 'category', data: sorted.map(d => d.anio), axisLabel: { color: '#6b7280', fontSize: 11 }, axisLine: { lineStyle: { color: '#d1d5db' } } },
    yAxis: { type: 'value', axisLabel: { color: '#3B82F6', fontSize: 11, formatter: (v: number) => v.toFixed(2) }, axisLine: { lineStyle: { color: '#3B82F6' } }, splitLine: { lineStyle: { color: '#e5e7eb', type: 'dashed' } } },
    series: [{ type: 'line', data: sorted.map(d => d.sjr!), smooth: true, symbol: 'circle', symbolSize: 7, itemStyle: { color: '#3B82F6', borderColor: '#fff', borderWidth: 2 }, lineStyle: { color: '#3B82F6', width: 2.5 }, areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(59,130,246,0.25)' }, { offset: 1, color: 'rgba(59,130,246,0.02)' }]) }, label: { show: true, position: 'top', fontSize: 11, fontWeight: 'bold' as const, color: '#1E40AF', formatter: (p: any) => Number(p.value).toFixed(3) } }],
    toolbox: { show: true, right: 10, top: 5, feature: { saveAsImage: { title: 'Guardar', pixelRatio: 2 } } },
  };

  useEChart(ref, option);

  if (!option) return <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center justify-center h-64 text-slate-400 text-sm">Sin datos de SJR disponibles</div>;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="px-4 pt-4 pb-1">
        <p className="text-sm font-bold" style={{ color: '#1E3A8A', fontFamily: "'Fira Code', monospace" }}>Evolución SJR</p>
      </div>
      <div ref={ref} style={{ height: 280, width: '100%' }} />
    </div>
  );
};

export const CuartilChart: React.FC<{ data: RevistaMetricaAnual[] }> = ({ data }) => {
  const ref = useRef<HTMLDivElement>(null);
  const sorted = [...data].sort((a, b) => a.anio - b.anio).filter(d => d.cuartil);
  const years = sorted.map(d => d.anio);
  const colors = sorted.map(d => CUARTIL_COLOR[d.cuartil!.toUpperCase()] ?? '#94A3B8');

  const option: echarts.EChartsOption | null = sorted.length === 0 ? null : {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(31,41,55,0.95)',
      borderColor: '#4b5563',
      textStyle: { color: '#f3f4f6', fontSize: 12 },
      formatter: (params: any) => {
        const p = Array.isArray(params) ? params[0] : params;
        const idx = years.indexOf(Number(p.axisValue));
        const q = idx >= 0 ? sorted[idx].cuartil?.toUpperCase() : '—';
        const col = CUARTIL_COLOR[q ?? ''] ?? '#94A3B8';
        return `<div style="font-weight:bold;color:#93C5FD;margin-bottom:4px">Año: ${p.axisValue}</div><div>Cuartil: <strong style="color:${col}">${q}</strong></div>`;
      },
    },
    grid: { top: 20, left: 50, right: 30, bottom: 40, containLabel: true },
    xAxis: { type: 'category', data: years, axisLabel: { color: '#6b7280', fontSize: 11 }, axisLine: { lineStyle: { color: '#d1d5db' } } },
    yAxis: { type: 'value', min: 0, max: 4, interval: 1, axisLabel: { color: '#6b7280', fontSize: 11, formatter: (v: number) => ['', 'Q4', 'Q3', 'Q2', 'Q1'][v] ?? '' }, splitLine: { lineStyle: { color: '#e5e7eb', type: 'dashed' } } },
    series: [{ type: 'bar', data: sorted.map((d, i) => ({ value: CUARTIL_NUM[d.cuartil!.toUpperCase()] ?? 0, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: colors[i] }, { offset: 1, color: colors[i] + '99' }]), borderRadius: [4, 4, 0, 0] } })), barMaxWidth: 40, label: { show: true, position: 'top', formatter: (p: any) => sorted[p.dataIndex]?.cuartil?.toUpperCase() ?? '', color: '#374151', fontSize: 11, fontWeight: 'bold' } }],
    toolbox: { show: true, right: 10, top: 5, feature: { saveAsImage: { title: 'Guardar', pixelRatio: 2 } } },
  };

  useEChart(ref, option);

  if (!option) return <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center justify-center h-64 text-slate-400 text-sm">Sin datos de cuartil disponibles</div>;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="px-4 pt-4 pb-1">
        <p className="text-sm font-bold" style={{ color: '#1E3A8A', fontFamily: "'Fira Code', monospace" }}>Evolución del Cuartil</p>
      </div>
      <div ref={ref} style={{ height: 280, width: '100%' }} />
    </div>
  );
};

export const DocsChart: React.FC<{ data: RevistaMetricaAnual[] }> = ({ data }) => {
  const ref = useRef<HTMLDivElement>(null);
  const sorted = [...data].sort((a, b) => a.anio - b.anio).filter(d => d.total_docs != null);


  const option: echarts.EChartsOption | null = sorted.length === 0 ? null : {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(31,41,55,0.95)',
      borderColor: '#4b5563',
      textStyle: { color: '#f3f4f6', fontSize: 12 },
      formatter: (params: any) => {
        if (!Array.isArray(params)) return '';
        let html = `<div style="font-weight:bold;color:#93C5FD;margin-bottom:4px">Año: ${params[0].axisValue}</div>`;
        params.forEach((p: any) => { html += `<div><span style="color:${p.color}">● </span>${p.seriesName}: <strong>${p.value}</strong></div>`; });
        return html;
      },
    },
    legend: { data: ['Documentos', 'Citas (3a)'], top: 5, textStyle: { color: '#6b7280', fontSize: 11 } },
    grid: { top: 55, left: 50, right: 60, bottom: 40, containLabel: true },
    xAxis: { type: 'category', data: sorted.map(d => d.anio), axisLabel: { color: '#6b7280', fontSize: 11 }, axisLine: { lineStyle: { color: '#d1d5db' } } },
    yAxis: [
      { type: 'value', name: 'Docs', axisLabel: { color: '#1E40AF', fontSize: 11 }, axisLine: { lineStyle: { color: '#1E40AF' } }, splitLine: { lineStyle: { color: '#e5e7eb', type: 'dashed' } } },
      { type: 'value', name: 'Citas', position: 'right', axisLabel: { color: '#EF4444', fontSize: 11 }, axisLine: { lineStyle: { color: '#EF4444' } }, splitLine: { show: false } },
    ],
    series: [
      { name: 'Documentos', type: 'bar', yAxisIndex: 0, data: sorted.map(d => d.total_docs!), barMaxWidth: 40, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#3B82F6' }, { offset: 1, color: '#1E40AF' }]), borderRadius: [4, 4, 0, 0] }, label: { show: true, position: 'top', fontSize: 11, fontWeight: 'bold', color: '#1E40AF' } },
      { name: 'Citas (3a)', type: 'line', yAxisIndex: 1, data: sorted.map(d => d.total_citas_3years ?? 0), smooth: true, symbol: 'circle', symbolSize: 6, itemStyle: { color: '#EF4444', borderColor: '#fff', borderWidth: 2 }, lineStyle: { color: '#EF4444', width: 2 }, areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(239,68,68,0.15)' }, { offset: 1, color: 'rgba(239,68,68,0.01)' }]) } },
    ],
    toolbox: { show: true, right: 10, top: 5, feature: { saveAsImage: { title: 'Guardar', pixelRatio: 2 } } },
  };

  useEChart(ref, option);

  if (!option) return <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center justify-center h-64 text-slate-400 text-sm">Sin datos de documentos disponibles</div>;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="px-4 pt-4 pb-1">
        <p className="text-sm font-bold" style={{ color: '#1E3A8A', fontFamily: "'Fira Code', monospace" }}>Producción y Citas</p>
      </div>
      <div ref={ref} style={{ height: 320, width: '100%' }} />
    </div>
  );
};