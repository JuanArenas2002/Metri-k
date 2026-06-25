import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { Card } from '@juanarenas31/metrik-ui';
import { useThemeVersion, readChartTheme } from '../../utils/chartTheme';
import ChartDownloadButton from './ChartDownloadButton';
import type { ProductionMetrics } from '../../types';

interface Props {
  metrics?: ProductionMetrics;
  yearRange?: string;
}

/** Tipologías de producción · color desde la paleta chart-N (índice en theme.palette). */
const BARS = [
  { key: 'gnc', label: 'Nuevo Conocimiento', palette: 0 },
  { key: 'dti', label: 'Desarrollo Tecnológico', palette: 3 },
  { key: 'asc', label: 'Apropiación / Divulgación', palette: 6 },
  { key: 'frh', label: 'Formación Rec. Humano', palette: 2 },
] as const;

/**
 * Producción por Tipología — barras ECharts con renderer SVG (necesario para que
 * ChartDownloadButton exporte el <svg> a PNG). Theme-aware: re-lee tokens en cada
 * cambio de tema.
 */
const ProductionByTypologyChart: React.FC<Props> = ({ metrics, yearRange = '2018 – 2025' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const themeVersion = useThemeVersion();
  const inst = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const t = readChartTheme();

    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: t.tooltipBg,
        borderColor: t.tooltipBg,
        textStyle: { color: t.tooltipFg, fontSize: 12 },
      },
      grid: { top: 16, left: 8, right: 16, bottom: 8, containLabel: true },
      xAxis: {
        type: 'category',
        data: BARS.map((b) => b.label),
        axisLabel: { color: t.axis, fontSize: 10, interval: 0, width: 78, overflow: 'break', lineHeight: 13 },
        axisLine: { lineStyle: { color: t.grid } },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: t.axis, fontSize: 11 },
        splitLine: { lineStyle: { color: t.grid, type: 'dashed' } },
      },
      series: [
        {
          type: 'bar',
          barMaxWidth: 40,
          data: BARS.map((b) => ({
            value: metrics ? metrics[b.key] : 0,
            itemStyle: { color: t.palette[b.palette], borderRadius: [4, 4, 0, 0] },
          })),
        },
      ],
    };

    if (!inst.current) {
      inst.current = echarts.init(ref.current, null, { renderer: 'svg' });
    }
    inst.current.setOption(option, { notMerge: true });
    const ro = new ResizeObserver(() => inst.current?.resize());
    ro.observe(ref.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metrics, themeVersion]);

  useEffect(
    () => () => {
      inst.current?.dispose();
      inst.current = null;
    },
    [],
  );

  return (
    <Card className="p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-semibold text-base text-fg tracking-tight font-display">Producción por Tipología</h3>
          <p className="text-xs text-fg-muted mt-0.5">Producción científica</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs tabular-nums font-mono text-fg-muted">{yearRange}</span>
          <ChartDownloadButton targetRef={ref} filename="produccion-por-tipologia" />
        </div>
      </div>
      <div ref={ref} className="h-52 w-full" />
    </Card>
  );
};

export default ProductionByTypologyChart;
