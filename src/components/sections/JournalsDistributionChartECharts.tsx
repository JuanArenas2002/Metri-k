import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { readChartTheme, useThemeVersion } from '../../utils/chartTheme';
import ChartDownloadButton from './ChartDownloadButton';

interface JournalDistribution {
  journal: string;
  publications: number;
  citations: number;
  h_index?: number;
}

interface JournalsDistributionChartProps {
  data: JournalDistribution[];
}

/**
 * JournalsDistributionChart — horizontal bars, top 10 journals. Theme-aware.
 */
const JournalsDistributionChart: React.FC<JournalsDistributionChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const themeVersion = useThemeVersion();

  useEffect(() => {
    if (!chartRef.current || !data || data.length === 0) return;
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, null, { renderer: 'svg' });
    }
    const t = readChartTheme();

    const sorted = [...data].sort((a, b) => b.publications - a.publications).slice(0, 10);
    const journals = sorted.map((d) => d.journal);
    const publications = sorted.map((d) => d.publications);
    const citations = sorted.map((d) => d.citations);

    const option: echarts.EChartsOption = {
      title: {
        text: 'Top 10 Revistas Científicas',
        subtext: 'Distribución de publicaciones por revista',
        left: 'center',
        textStyle: { fontSize: 15, fontWeight: 600, color: t.text },
        subtextStyle: { color: t.textMuted, fontSize: 11 },
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: t.tooltipBg,
        borderColor: t.tooltipBg,
        textStyle: { color: t.tooltipFg },
        axisPointer: { type: 'shadow' },
      },
      legend: {
        data: ['Publicaciones', 'Citaciones'],
        top: 50,
        textStyle: { color: t.textMuted, fontSize: 12 },
        icon: 'roundRect',
      },
      grid: { top: 100, left: 250, right: 40, bottom: 50, containLabel: false },
      xAxis: {
        type: 'value',
        axisLabel: { color: t.axis, fontSize: 11 },
        axisLine: { lineStyle: { color: t.border } },
        splitLine: { lineStyle: { color: t.grid, type: 'dashed' } },
      },
      yAxis: {
        type: 'category',
        data: journals,
        axisLabel: { color: t.textMuted, fontSize: 10, width: 240, overflow: 'truncate' },
        axisLine: { lineStyle: { color: t.border } },
      },
      series: [
        {
          name: 'Publicaciones',
          type: 'bar',
          data: publications,
          itemStyle: { color: t.palette[0], borderRadius: [0, 4, 4, 0] },
          label: { show: true, position: 'right', color: t.textMuted, fontSize: 11, fontWeight: 600 },
        },
        {
          name: 'Citaciones',
          type: 'bar',
          data: citations,
          itemStyle: { color: t.palette[3], borderRadius: [0, 4, 4, 0] },
          label: { show: true, position: 'right', color: t.textMuted, fontSize: 11, fontWeight: 600 },
        },
      ],
    };

    chartInstance.current.setOption(option, { notMerge: true });

    const ro = new ResizeObserver(() => chartInstance.current?.resize());
    ro.observe(chartRef.current);
    return () => ro.disconnect();
  }, [data, themeVersion]);

  useEffect(() => () => {
    chartInstance.current?.dispose();
    chartInstance.current = null;
  }, []);

  if (!data || data.length === 0) {
    return (
      <div className="card p-6">
        <h4 className="font-semibold text-base text-text mb-4" style={{ fontFamily: 'var(--font-display)' }}>
          Distribución de Revistas
        </h4>
        <div className="h-80 flex items-center justify-center text-text-muted rounded-lg bg-bg-soft">
          No hay datos para mostrar
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full card overflow-hidden">
      <ChartDownloadButton targetRef={chartRef} filename="distribucion-revistas" className="absolute top-2 right-2 z-10" />
      <div className="w-full" ref={chartRef} style={{ height: '450px' }} />
    </div>
  );
};

export default JournalsDistributionChart;
