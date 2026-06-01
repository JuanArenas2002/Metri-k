import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { Card, Button, Spinner } from '@juanarenas31/metrik-ui';

interface Props {
  title: string;
  subtitle?: string;
  /** Opción de ECharts ya construida (incluye colores resueltos del tema). */
  option: echarts.EChartsOption;
  /** Nombre del PNG al descargar (sin extensión). */
  filename: string;
  height?: number;
  isLoading?: boolean;
  /** Si no hay datos, muestra un mensaje en lugar del gráfico. */
  isEmpty?: boolean;
  className?: string;
}

/**
 * Tarjeta estándar para un gráfico ECharts del proyecto.
 * Maneja init/dispose/resize y ofrece descarga PNG (regla del proyecto).
 */
const EChartsStatCard: React.FC<Props> = ({
  title,
  subtitle,
  option,
  filename,
  height = 300,
  isLoading,
  isEmpty,
  className,
}) => {
  const elRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!elRef.current || isLoading || isEmpty) return;
    if (!chartRef.current) {
      chartRef.current = echarts.init(elRef.current, null, { renderer: 'canvas' });
    }
    chartRef.current.setOption(option, { notMerge: true });
    const ro = new ResizeObserver(() => chartRef.current?.resize());
    ro.observe(elRef.current);
    return () => ro.disconnect();
  }, [option, isLoading, isEmpty]);

  useEffect(
    () => () => {
      chartRef.current?.dispose();
      chartRef.current = null;
    },
    []
  );

  const handleDownload = () => {
    const inst = chartRef.current;
    if (!inst) return;
    const surface =
      getComputedStyle(document.documentElement).getPropertyValue('--color-surface').trim() || '#ffffff';
    const url = inst.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: surface });
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.png`;
    a.click();
  };

  return (
    <Card className={`p-0 overflow-hidden flex flex-col ${className ?? ''}`}>
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-fg truncate">{title}</h3>
          {subtitle && <p className="text-[12px] text-fg-muted mt-0.5">{subtitle}</p>}
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleDownload}
          disabled={isLoading || isEmpty}
          title="Descargar como PNG"
          aria-label={`Descargar ${title} como PNG`}
          className="flex-shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
        </Button>
      </div>
      <div className="relative w-full" style={{ height }}>
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center text-fg-muted">
            <Spinner />
          </div>
        ) : isEmpty ? (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-fg-subtle">
            Sin datos para mostrar
          </div>
        ) : (
          <div ref={elRef} className="w-full h-full" />
        )}
      </div>
    </Card>
  );
};

export default EChartsStatCard;
