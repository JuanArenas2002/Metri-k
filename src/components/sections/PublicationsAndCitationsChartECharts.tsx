import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { readChartTheme, useThemeVersion } from '../../utils/chartTheme';
import ChartDownloadButton from './ChartDownloadButton';

interface PublicationAndCitationData {
  year: number;
  publications: number;
  citations: number;
  cpp: number;
}

interface PublicationsAndCitationsChartProps {
  data: PublicationAndCitationData[];
}

/**
 * PublicationsAndCitationsChart — composite bar+line+line with 3 axes.
 * Theme-aware via tokens, with zoom/save toolbox.
 */
const PublicationsAndCitationsChart: React.FC<PublicationsAndCitationsChartProps> = ({ data }) => {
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
    const publications = sorted.map((d) => d.publications);
    const citations = sorted.map((d) => d.citations);
    const cpp = sorted.map((d) => d.cpp);

    const cPub = t.palette[0];
    const cCit = t.palette[3];
    const cCpp = t.palette[2];

    const option: echarts.EChartsOption = {
      title: {
        text: 'Análisis Multivariable: Producción y Citaciones',
        subtext: 'Publicaciones (barras) · Citaciones (línea) · CPP (línea punteada)',
        left: 'center',
        textStyle: { fontSize: 15, fontWeight: 600, color: t.text },
        subtextStyle: { fontSize: 12, color: t.textMuted },
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: t.tooltipBg,
        borderColor: t.tooltipBg,
        textStyle: { color: t.tooltipFg, fontSize: 12 },
      },
      legend: {
        data: ['Publicaciones', 'Citaciones', 'CPP por Año'],
        top: 60,
        textStyle: { color: t.textMuted, fontSize: 12 },
        icon: 'roundRect',
      },
      grid: { top: 120, left: 50, right: 90, bottom: 70, containLabel: true },
      xAxis: {
        type: 'category',
        data: years,
        boundaryGap: true,
        axisLabel: { color: t.axis, fontSize: 11 },
        axisLine: { lineStyle: { color: t.border } },
        axisTick: { lineStyle: { color: t.grid } },
      },
      yAxis: [
        {
          type: 'value',
          name: 'Publicaciones',
          position: 'left',
          alignTicks: true,
          axisLabel: { color: cPub, fontSize: 11 },
          axisLine: { lineStyle: { color: cPub } },
          splitLine: { lineStyle: { color: t.grid, type: 'dashed' } },
        },
        {
          type: 'value',
          name: 'Citaciones',
          position: 'right',
          alignTicks: true,
          axisLabel: { color: cCit, fontSize: 11 },
          axisLine: { lineStyle: { color: cCit } },
          splitLine: { show: false },
        },
        {
          type: 'value',
          name: 'CPP',
          position: 'right',
          offset: 50,
          alignTicks: true,
          axisLabel: { color: cCpp, fontSize: 11 },
          axisLine: { lineStyle: { color: cCpp } },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: 'Publicaciones',
          type: 'bar',
          data: publications,
          yAxisIndex: 0,
          itemStyle: { color: cPub, borderRadius: [4, 4, 0, 0] },
          label: { show: false },
        },
        {
          name: 'Citaciones',
          type: 'line',
          data: citations,
          yAxisIndex: 1,
          smooth: true,
          symbolSize: 5,
          itemStyle: { color: cCit, borderWidth: 2, borderColor: t.surface },
          lineStyle: { color: cCit, width: 2.5 },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: cCit },
              { offset: 1, color: 'transparent' },
            ]),
            opacity: 0.14,
          },
        },
        {
          name: 'CPP por Año',
          type: 'line',
          data: cpp,
          yAxisIndex: 2,
          smooth: false,
          symbolSize: 5,
          itemStyle: { color: cCpp, borderWidth: 2, borderColor: t.surface },
          lineStyle: { color: cCpp, width: 2.5, type: 'dashed' },
        },
      ],
      toolbox: {
        show: true,
        right: 10,
        top: 60,
        iconStyle: { borderColor: t.textMuted },
        feature: {
          dataZoom: { yAxisIndex: 'none', title: { zoom: 'Zoom', back: 'Restaurar' } },
          restore: { title: 'Restaurar' },
        },
      },
      dataZoom: [{ type: 'slider', start: 0, end: 100, bottom: 0, textStyle: { color: t.textMuted } }],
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
          Análisis Multivariable
        </h4>
        <div className="h-96 flex items-center justify-center text-text-muted rounded-lg bg-bg-soft">
          No hay datos para mostrar
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full card overflow-hidden">
      <ChartDownloadButton targetRef={chartRef} filename="publicaciones-citaciones" className="absolute top-2 right-2 z-10" />
      <div className="w-full" ref={chartRef} style={{ height: '500px' }} />
    </div>
  );
};

export default PublicationsAndCitationsChart;
