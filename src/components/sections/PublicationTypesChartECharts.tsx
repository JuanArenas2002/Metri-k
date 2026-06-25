import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { readChartTheme, useThemeVersion } from '../../utils/chartTheme';
import ChartDownloadButton from './ChartDownloadButton';

interface PublicationType {
  type: string;
  count: number;
  percentage: number;
}

interface PublicationTypesChartProps {
  data: PublicationType[];
}

/**
 * PublicationTypesChart — ECharts donut, theme-aware. Click toggles a slice.
 */
const PublicationTypesChart: React.FC<PublicationTypesChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const themeVersion = useThemeVersion();

  useEffect(() => {
    if (!chartRef.current || !data || data.length === 0) return;
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, null, { renderer: 'svg' });
    }
    const t = readChartTheme();

    const pieData = data.map((item, index) => ({
      name: item.type,
      value: item.count,
      itemStyle: { color: t.palette[index % t.palette.length] },
    }));

    const option: echarts.EChartsOption = {
      title: {
        text: 'Distribución de Tipos de Publicación',
        subtext: 'Clasificación por categoría de investigación',
        left: 'center',
        textStyle: { fontSize: 15, fontWeight: 600, color: t.text },
        subtextStyle: { color: t.textMuted, fontSize: 11 },
      },
      tooltip: {
        trigger: 'item',
        backgroundColor: t.tooltipBg,
        borderColor: t.tooltipBg,
        textStyle: { color: t.tooltipFg },
        formatter: '{b}: {c} ({d}%)',
      },
      legend: {
        orient: 'vertical',
        left: 'left',
        top: 80,
        textStyle: { color: t.textMuted, fontSize: 11 },
        itemGap: 8,
      },
      series: [
        {
          name: 'Tipo de Publicación',
          type: 'pie',
          radius: ['35%', '70%'],
          center: ['65%', '52%'],
          data: pieData,
          label: { show: false },
          labelLine: { show: false },
          emphasis: {
            itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.25)' },
            label: { show: true, fontSize: 12, fontWeight: 600, color: t.text },
          },
        },
      ],
    };

    chartInstance.current.setOption(option, { notMerge: true });

    const handleClick = (params: { componentSubType?: string; name?: string }) => {
      if (params.componentSubType === 'pie' && params.name) {
        chartInstance.current?.dispatchAction({ type: 'toggleSelected', name: params.name });
      }
    };
    chartInstance.current.on('click', handleClick);

    const ro = new ResizeObserver(() => chartInstance.current?.resize());
    ro.observe(chartRef.current);
    return () => {
      ro.disconnect();
      chartInstance.current?.off('click', handleClick);
    };
  }, [data, themeVersion]);

  useEffect(() => () => {
    chartInstance.current?.dispose();
    chartInstance.current = null;
  }, []);

  if (!data || data.length === 0) {
    return (
      <div className="card p-6">
        <h4 className="font-semibold text-base text-text mb-4" style={{ fontFamily: 'var(--font-display)' }}>
          Tipos de Publicación
        </h4>
        <div className="h-80 flex items-center justify-center text-text-muted rounded-lg bg-bg-soft">
          No hay datos para mostrar
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full card overflow-hidden">
      <ChartDownloadButton targetRef={chartRef} filename="tipos-publicacion" className="absolute top-2 right-2 z-10" />
      <div className="w-full text-xs text-text-muted bg-bg-soft px-4 py-2 text-center border-b border-border">
        Haz clic en el gráfico o en la leyenda para mostrar/ocultar categorías
      </div>
      <div className="w-full" ref={chartRef} style={{ height: '400px' }} />
    </div>
  );
};

export default PublicationTypesChart;
