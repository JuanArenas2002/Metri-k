import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { readChartTheme, useThemeVersion } from '../../utils/chartTheme';
import ChartDownloadButton from './ChartDownloadButton';

interface PublicationByYear {
  year: number;
  count: number;
  percentage: number;
  citations: number;
  avg_citations_per_publication: number;
}

interface PublicationsByYearChartProps {
  data: PublicationByYear[];
}

/**
 * PublicationsByYearChart — ECharts line chart, theme-aware via tokens.
 */
const PublicationsByYearChart: React.FC<PublicationsByYearChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const themeVersion = useThemeVersion();

  useEffect(() => {
    if (!chartRef.current || !data || data.length === 0) return;
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, null, { renderer: 'svg' });
    }
    const t = readChartTheme();

    const sorted = [...data].sort((a, b) => a.year - b.year);
    const years = sorted.map((d) => d.year);
    const counts = sorted.map((d) => d.count);
    const citations = sorted.map((d) => d.citations);

    const option: echarts.EChartsOption = {
      title: {
        text: 'Producción por Año',
        subtext: 'Evolución de la productividad investigativa',
        left: 'center',
        textStyle: { fontSize: 15, fontWeight: 600, color: t.text },
        subtextStyle: { color: t.textMuted, fontSize: 11 },
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: t.tooltipBg,
        borderColor: t.tooltipBg,
        textStyle: { color: t.tooltipFg },
      },
      legend: {
        data: ['Publicaciones', 'Citaciones'],
        top: 52,
        textStyle: { color: t.textMuted, fontSize: 12 },
        icon: 'roundRect',
      },
      grid: { top: 100, left: 50, right: 30, bottom: 50, containLabel: true },
      xAxis: {
        type: 'category',
        data: years,
        boundaryGap: false,
        axisLabel: { color: t.axis, fontSize: 11 },
        axisLine: { lineStyle: { color: t.border } },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: t.axis, fontSize: 11 },
        splitLine: { lineStyle: { color: t.grid, type: 'dashed' } },
      },
      series: [
        {
          name: 'Publicaciones',
          type: 'line',
          data: counts,
          smooth: true,
          symbolSize: 6,
          itemStyle: { color: t.palette[0], borderWidth: 2, borderColor: t.surface },
          lineStyle: { color: t.palette[0], width: 3 },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: t.palette[0] },
              { offset: 1, color: 'transparent' },
            ]),
            opacity: 0.18,
          },
        },
        {
          name: 'Citaciones',
          type: 'line',
          data: citations,
          smooth: true,
          symbolSize: 6,
          itemStyle: { color: t.palette[3], borderWidth: 2, borderColor: t.surface },
          lineStyle: { color: t.palette[3], width: 3 },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: t.palette[3] },
              { offset: 1, color: 'transparent' },
            ]),
            opacity: 0.12,
          },
        },
      ],
    };

    chartInstance.current.setOption(option, { notMerge: true });

    const ro = new ResizeObserver(() => chartInstance.current?.resize());
    ro.observe(chartRef.current);
    return () => ro.disconnect();
  }, [data, themeVersion]);

  // Dispose on unmount
  useEffect(() => () => {
    chartInstance.current?.dispose();
    chartInstance.current = null;
  }, []);

  if (!data || data.length === 0) {
    return (
      <div className="card p-6">
        <h4 className="font-semibold text-base text-text mb-4" style={{ fontFamily: 'var(--font-display)' }}>
          Publicaciones por Año
        </h4>
        <div className="h-80 flex items-center justify-center text-text-muted rounded-lg bg-bg-soft">
          No hay datos para mostrar
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full card overflow-hidden">
      <ChartDownloadButton targetRef={chartRef} filename="publicaciones-por-anio" className="absolute top-2 right-2 z-10" />
      <div className="w-full" ref={chartRef} style={{ height: '400px' }} />
    </div>
  );
};

export default PublicationsByYearChart;
