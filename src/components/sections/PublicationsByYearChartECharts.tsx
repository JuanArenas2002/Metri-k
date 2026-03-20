import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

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
 * PublicationsByYearChart Component
 * Interactive ECharts line chart showing publication trends
 */
const PublicationsByYearChart: React.FC<PublicationsByYearChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current || !data || data.length === 0) return;

    // Inicializar chart
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, null, { renderer: 'canvas' });
    }

    // Ordenar por año ascendente
    const sortedData = [...data].sort((a, b) => a.year - b.year);
    const years = sortedData.map((d) => d.year);
    const counts = sortedData.map((d) => d.count);
    const citations = sortedData.map((d) => d.citations);

    const option: echarts.EChartsOption = {
      title: {
        text: 'Producción por Año',
        subtext: 'Evolución de la productividad investigativa',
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
        formatter: (params: any) => {
          if (!Array.isArray(params)) return '';
          let html = `<div class="font-semibold text-blue-300 mb-2">Año: ${params[0].axisValue}</div>`;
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
        selectedMode: 'multiple',
      },
      grid: {
        top: 100,
        left: 60,
        right: 40,
        bottom: 60,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: years,
        boundaryGap: false,
        axisLabel: {
          color: '#6b7280',
          fontSize: 11,
        },
        axisLine: {
          lineStyle: {
            color: '#d1d5db',
          },
        },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#6b7280',
          fontSize: 11,
        },
        splitLine: {
          lineStyle: {
            color: '#e5e7eb',
            type: 'dashed',
          },
        },
      },
      series: [
        {
          name: 'Publicaciones',
          type: 'line',
          data: counts,
          smooth: true,
          itemStyle: {
            color: '#3B82F6',
            borderWidth: 2,
            borderColor: '#ffffff',
          },
          lineStyle: {
            color: '#3B82F6',
            width: 3,
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0.05)' },
            ]),
          },
          emphasis: {
            itemStyle: {
              borderWidth: 3,
              borderColor: '#ffffff',
              shadowColor: 'rgba(59, 130, 246, 0.5)',
              shadowBlur: 10,
            },
          },
          symbolSize: 6,
        },
        {
          name: 'Citaciones',
          type: 'line',
          data: citations,
          smooth: true,
          itemStyle: {
            color: '#EF4444',
            borderWidth: 2,
            borderColor: '#ffffff',
          },
          lineStyle: {
            color: '#EF4444',
            width: 3,
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(239, 68, 68, 0.2)' },
              { offset: 1, color: 'rgba(239, 68, 68, 0.01)' },
            ]),
          },
          emphasis: {
            itemStyle: {
              borderWidth: 3,
              borderColor: '#ffffff',
              shadowColor: 'rgba(239, 68, 68, 0.5)',
              shadowBlur: 10,
            },
          },
          symbolSize: 6,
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
        <h4 className="font-bold text-lg text-slate-800 mb-4">Publicaciones por Año</h4>
        <div className="h-80 flex items-center justify-center text-slate-400 rounded-lg bg-slate-50">
          No hay datos para mostrar
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
      <div className="w-full" ref={chartRef} style={{ height: '400px' }} />
    </div>
  );
};

export default PublicationsByYearChart;
