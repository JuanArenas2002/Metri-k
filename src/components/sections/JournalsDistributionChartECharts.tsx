import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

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
 * JournalsDistributionChart Component
 * Interactive ECharts horizontal bar chart for top journals
 */
const JournalsDistributionChart: React.FC<JournalsDistributionChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current || !data || data.length === 0) return;

    // Inicializar chart
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, null, { renderer: 'canvas' });
    }

    // Ordenar por publicaciones descendente y tomar top 10
    const sortedData = [...data].sort((a, b) => b.publications - a.publications).slice(0, 10);

    const journals = sortedData.map((d) => d.journal);
    const publications = sortedData.map((d) => d.publications);
    const citations = sortedData.map((d) => d.citations);

    const option: echarts.EChartsOption = {
      title: {
        text: 'Top 10 Revistas Científicas',
        subtext: 'Distribución de publicaciones por revista',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
          color: '#1f2937',
        },
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(31, 41, 55, 0.9)',
        borderColor: '#4b5563',
        textStyle: {
          color: '#f3f4f6',
        },
        axisPointer: {
          type: 'shadow',
        },
        formatter: (params: any) => {
          if (!Array.isArray(params)) return '';
          let html = `<div class="font-semibold text-blue-300 mb-2">${params[0].axisValue}</div>`;
          params.forEach((param: any) => {
            html += `<div class="text-sm">
              <span style="color: ${param.color}">${param.name}: </span>
              <span class="font-bold">${param.value}</span>
            </div>`;
          });
          return html;
        },
      },
      legend: {
        data: ['Publicaciones', 'Citaciones'],
        top: 50,
        textStyle: {
          color: '#6b7280',
          fontSize: 12,
        },
      },
      grid: {
        top: 100,
        left: 250,
        right: 40,
        bottom: 50,
        containLabel: false,
      },
      xAxis: {
        type: 'value',
        axisLabel: {
          color: '#6b7280',
          fontSize: 11,
        },
        axisLine: {
          lineStyle: {
            color: '#d1d5db',
          },
        },
        splitLine: {
          lineStyle: {
            color: '#e5e7eb',
            type: 'dashed',
          },
        },
      },
      yAxis: {
        type: 'category',
        data: journals,
        axisLabel: {
          color: '#6b7280',
          fontSize: 10,
          width: 240,
          overflow: 'truncate',
        },
        axisLine: {
          lineStyle: {
            color: '#d1d5db',
          },
        },
      },
      series: [
        {
          name: 'Publicaciones',
          type: 'bar',
          data: publications,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
              { offset: 0, color: '#3B82F6' },
              { offset: 1, color: '#60A5FA' },
            ]),
            borderRadius: [0, 4, 4, 0],
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
                { offset: 0, color: '#1E40AF' },
                { offset: 1, color: '#3B82F6' },
              ]),
              shadowColor: 'rgba(59, 130, 246, 0.5)',
              shadowBlur: 10,
            },
          },
          label: {
            show: true,
            position: 'right',
            color: '#374151',
            fontSize: 11,
            fontWeight: 'bold',
          },
        },
        {
          name: 'Citaciones',
          type: 'bar',
          data: citations,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
              { offset: 0, color: '#EF4444' },
              { offset: 1, color: '#F87171' },
            ]),
            borderRadius: [0, 4, 4, 0],
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
                { offset: 0, color: '#B91C1C' },
                { offset: 1, color: '#EF4444' },
              ]),
              shadowColor: 'rgba(239, 68, 68, 0.5)',
              shadowBlur: 10,
            },
          },
          label: {
            show: true,
            position: 'right',
            color: '#374151',
            fontSize: 11,
            fontWeight: 'bold',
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
        <h4 className="font-bold text-lg text-slate-800 mb-4">Distribución de Revistas</h4>
        <div className="h-80 flex items-center justify-center text-slate-400 rounded-lg bg-slate-50">
          No hay datos para mostrar
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
      <div className="w-full" ref={chartRef} style={{ height: '450px' }} />
    </div>
  );
};

export default JournalsDistributionChart;
