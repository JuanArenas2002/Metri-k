import React, { useMemo, useState } from 'react';
import { ICONS } from '../../constants';
import type { ChartDataPoint } from '../../types';

interface BarChartProps {
  title: string;
  subtitle?: string;
  data: ChartDataPoint[];
  dateRange?: string;
  onDateRangeChange?: (range: string) => void;
  isLoading?: boolean;
}

/**
 * BarChart — Soft SaaS bar visualisation.
 *
 * Bars use the chart-N palette from tokens (cycling), so theming applies
 * automatically. Hover lifts the bar and reveals a value tooltip.
 */
const BarChart: React.FC<BarChartProps> = ({
  title,
  subtitle,
  data,
  dateRange = '2018 – 2025',
  onDateRangeChange,
  isLoading = false,
}) => {
  const [hovered, setHovered] = useState<number | null>(null);

  const maxValue = useMemo(
    () => Math.max(...data.map((d) => d.value), 10),
    [data],
  );
  const scale = 100 / maxValue;

  if (isLoading) {
    return (
      <div className="card p-5 lg:p-6">
        <div className="h-5 w-1/2 rounded shimmer mb-2" />
        <div className="h-3 w-1/3 rounded shimmer mb-7" />
        <div className="h-56 rounded-lg shimmer" />
      </div>
    );
  }

  const niceTicks = [
    maxValue,
    Math.round(maxValue * 0.75),
    Math.round(maxValue * 0.5),
    Math.round(maxValue * 0.25),
    0,
  ];

  const colorFor = (item: ChartDataPoint, index: number): string => {
    if (item.gradient?.from) return item.gradient.from;
    return `var(--chart-${(index % 8) + 1})`;
  };

  return (
    <div className="card p-5 lg:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5">
        <div className="min-w-0">
          <h4
            className="text-base font-semibold tracking-tight text-text truncate"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {title}
          </h4>
          {subtitle && <p className="text-xs mt-0.5 text-text-muted truncate">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={() => onDateRangeChange?.(dateRange)}
          className="btn btn-secondary text-xs flex-shrink-0"
        >
          <span className="material-symbols-outlined text-[15px] text-text-muted">
            {ICONS.CALENDAR}
          </span>
          <span className="tabular-nums">{dateRange}</span>
          <span className="material-symbols-outlined text-[15px] text-text-faint">
            {ICONS.EXPAND_MORE}
          </span>
        </button>
      </div>

      {/* Chart */}
      <div className="relative h-56 sm:h-64 flex items-end gap-2 sm:gap-3 pl-9 pt-6 pb-6">
        {/* Grid + Y-axis ticks */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pl-9 pt-6 pb-6">
          {niceTicks.map((v) => (
            <div key={v} className="flex items-center gap-2 w-full">
              <span className="absolute left-0 text-[10px] font-mono tabular-nums text-text-faint w-7 text-right">
                {v}
              </span>
              <div
                className="flex-1 border-t"
                style={{
                  borderColor: 'var(--chart-grid)',
                  borderStyle: 'dashed',
                }}
              />
            </div>
          ))}
        </div>

        {/* Bars */}
        <div className="flex-1 flex items-end justify-around relative z-10 h-full">
          {data.map((item, index) => {
            const height = Math.max(item.value * scale, 1.5);
            const color = colorFor(item, index);
            const isHovered = hovered === index;

            return (
              <div
                key={`${item.label}-${index}`}
                className="flex flex-col items-center gap-1.5 w-full h-full justify-end cursor-pointer"
                onMouseEnter={() => setHovered(index)}
                onMouseLeave={() => setHovered(null)}
              >
                {/* Tooltip value */}
                <span
                  className={[
                    'text-[10.5px] font-mono tabular-nums font-medium transition-opacity duration-fast',
                    'rounded px-1.5 py-0.5',
                    isHovered ? 'opacity-100' : 'opacity-0',
                  ].join(' ')}
                  style={{
                    color: 'var(--chart-tooltip-fg)',
                    background: 'var(--chart-tooltip-bg)',
                  }}
                >
                  {item.value}
                </span>

                {/* Bar */}
                <div
                  className="w-7 sm:w-9 rounded-t-md transition-all duration-base ease-out-soft relative"
                  style={{
                    height: `${height}%`,
                    background: color,
                    transform: isHovered ? 'translateY(-2px)' : 'none',
                    opacity: hovered === null || isHovered ? 1 : 0.55,
                  }}
                  aria-label={`${item.label}: ${item.value}`}
                />

                {/* X-label */}
                <span className="text-[10px] font-medium text-text-muted text-center leading-tight">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend (only when bars have distinct colours, i.e. categorical) */}
      {data.length > 1 && data.length <= 8 && (
        <div className="flex flex-wrap justify-center gap-3 mt-4 pt-4 border-t border-border">
          {data.map((item, i) => (
            <div key={`${item.label}-${i}-legend`} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                style={{ background: colorFor(item, i) }}
                aria-hidden
              />
              <span className="text-xs font-medium text-text-soft">{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BarChart;
