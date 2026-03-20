import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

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
 * PublicationsAndCitationsChart Component
 * Advanced ECharts composite chart with variable controls
 * Muestra: Publicaciones (barras), Citaciones (línea), CPP (línea punteada)
 */
const PublicationsAndCitationsChart: React.FC<PublicationsAndCitationsChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current || !data || data.length === 0) return;

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, null, { renderer: 'canvas' });
    }

    const sortedData = [...data].sort((a, b) => a.year - b.year);
    const years = sortedData.map((d) => d.year);
    const publications = sortedData.map((d) => d.publications);
    const citations = sortedData.map((d) => d.citations);
    const cpp = sortedData.map((d) => d.cpp);

    const series: echarts.EChartsOption['series'] = [
      {
        name: 'Publicaciones',
        type: 'bar',
        data: publications,
        yAxisIndex: 0,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#3B82F6' },
            { offset: 1, color: '#1E40AF' },
          ]),
          borderRadius: [4, 4, 0, 0],
        },
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#60A5FA' },
              { offset: 1, color: '#3B82F6' },
            ]),
            shadowColor: 'rgba(59, 130, 246, 0.5)',
            shadowBlur: 12,
          },
        },
        label: { show: false },
      },
      {
        name: 'Citaciones',
        type: 'line',
        data: citations,
        yAxisIndex: 1,
        smooth: true,
        itemStyle: { color: '#EF4444', borderWidth: 2, borderColor: '#ffffff' },
        lineStyle: { color: '#EF4444', width: 2.5 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(239, 68, 68, 0.2)' },
            { offset: 1, color: 'rgba(239, 68, 68, 0.01)' },
          ]),
        },
        emphasis: {
          itemStyle: { borderWidth: 3, borderColor: '#ffffff', shadowColor: 'rgba(239, 68, 68, 0.5)', shadowBlur: 10 },
          lineStyle: { width: 3.5 },
        },
        symbolSize: 5,
      },
      {
        name: 'CPP por Año',
        type: 'line',
        data: cpp,
        yAxisIndex: 2,
        smooth: false,
        itemStyle: { color: '#FBBF24', borderWidth: 2, borderColor: '#ffffff' },
        lineStyle: { color: '#FBBF24', width: 2.5, type: 'dashed' },
        emphasis: {
          itemStyle: { borderWidth: 3, borderColor: '#ffffff', shadowColor: 'rgba(251, 191, 36, 0.5)', shadowBlur: 10 },
          lineStyle: { width: 3.5 },
        },
        symbolSize: 5,
      },
    ];

    const option: echarts.EChartsOption = {
      title: {
        text: 'Análisis Multivariable: Producción y Citaciones',
        subtext: 'Publicaciones (barras) · Citaciones (línea) · CPP (línea punteada)',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
          color: '#1f2937',
        },
        subtextStyle: {
          fontSize: 12,
          color: '#6b7280',
        },
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(31, 41, 55, 0.95)',
        borderColor: '#4b5563',
        textStyle: {
          color: '#f3f4f6',
          fontSize: 12,
        },
        formatter: (params: any) => {
          if (!Array.isArray(params) || params.length === 0) return '';
          let html = `<div class="font-bold text-blue-300 mb-2">Año: ${params[0].axisValue}</div>`;
          params.forEach((param: any) => {
            if (param.value !== undefined) {
              html += `<div class="text-sm">
                <span style="color: ${param.color}; font-weight: bold;">●</span>
                <span>${param.name}: </span>
                <span class="font-bold">${param.value.toFixed(2)}</span>
              </div>`;
            }
          });
          return html;
        },
      },
      legend: {
        data: ['Publicaciones', 'Citaciones', 'CPP por Año'],
        top: 60,
        textStyle: {
          color: '#6b7280',
          fontSize: 12,
        },
        selectedMode: 'multiple',
      },
      grid: {
        top: 120,
        left: 60,
        right: 100,
        bottom: 80,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: years,
        boundaryGap: true,
        axisLabel: {
          color: '#6b7280',
          fontSize: 11,
        },
        axisLine: {
          lineStyle: {
            color: '#d1d5db',
          },
        },
        axisTick: {
          lineStyle: {
            color: '#e5e7eb',
          },
        },
      },
      yAxis: [
        {
          type: 'value',
          name: 'Publicaciones',
          position: 'left',
          alignTicks: true,
          axisLabel: {
            color: '#3B82F6',
            fontSize: 11,
          },
          axisLine: {
            lineStyle: {
              color: '#3B82F6',
            },
          },
          splitLine: {
            lineStyle: {
              color: '#e5e7eb',
              type: 'dashed',
            },
          },
        },
        {
          type: 'value',
          name: 'Citaciones',
          position: 'right',
          alignTicks: true,
          axisLabel: {
            color: '#EF4444',
            fontSize: 11,
          },
          axisLine: {
            lineStyle: {
              color: '#EF4444',
            },
          },
          splitLine: {
            show: false,
          },
        },
        {
          type: 'value',
          name: 'CPP',
          position: 'right',
          offset: 50,
          alignTicks: true,
          axisLabel: {
            color: '#FBBF24',
            fontSize: 11,
          },
          axisLine: {
            lineStyle: {
              color: '#FBBF24',
            },
          },
          splitLine: {
            show: false,
          },
        },
      ],
      series,
      toolbox: {
        show: true,
        right: 10,
        top: 60,
        feature: {
          dataZoom: {
            yAxisIndex: 'none',
            title: {
              zoom: 'Zoom',
              back: 'Restaurar',
            },
          },
          restore: {
            title: 'Restaurar',
          },
          saveAsImage: {
            title: 'Guardar como imagen',
            pixelRatio: 2,
          },
        },
      },
      dataZoom: [
        {
          type: 'slider',
          start: 0,
          end: 100,
          bottom: 0,
          textStyle: {
            color: '#6b7280',
          },
        },
      ],
    };

    chartInstance.current.setOption(option);

    // Handle resize
    const handleResize = () => {
      chartInstance.current?.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data]);

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h4 className="font-bold text-lg text-slate-800 mb-4">Análisis Multivariable</h4>
        <div className="h-96 flex items-center justify-center text-slate-400 rounded-lg bg-slate-50">
          No hay datos para mostrar
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
      <div className="w-full" ref={chartRef} style={{ height: '500px' }} />
    </div>
  );
};

export default PublicationsAndCitationsChart;
