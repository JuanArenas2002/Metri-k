import React from 'react';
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
 * BarChart Component
 * Displays a bar chart with gradient fills
 * Responsive and interactive with hover effects
 */
const BarChart: React.FC<BarChartProps> = ({
  title,
  subtitle,
  data,
  dateRange = '2018 - 2025',
  onDateRangeChange,
  isLoading = false,
}) => {
  // Calculate max value for scaling
  const maxValue = Math.max(...data.map((d) => d.value), 200);
  const scale = 100 / maxValue;

  if (isLoading) {
    return (
      <div className="bg-surface-container-lowest p-4 lg:p-8 rounded-xl ghost-shadow animate-pulse">
        <div className="h-10 bg-slate-200 rounded mb-8" />
        <div className="h-64 lg:h-80 bg-slate-200 rounded" />
      </div>
    );
  }

  return (
    <div className="bg-surface-container-lowest p-4 lg:p-8 rounded-xl ghost-shadow">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 lg:mb-8">
        <div>
          <h4 className="font-headline font-bold text-lg text-primary">{title}</h4>
          {subtitle && <p className="text-xs text-on-surface-variant">{subtitle}</p>}
        </div>
        <button
          onClick={() => onDateRangeChange?.(dateRange)}
          className="flex items-center gap-2 px-3 py-1.5 bg-surface-container-low border border-outline-variant/30 rounded-lg hover:bg-surface-container transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm text-primary/60">{ICONS.CALENDAR}</span>
          <span className="text-xs font-bold text-primary">{dateRange}</span>
          <span className="material-symbols-outlined text-sm text-primary/60">{ICONS.EXPAND_MORE}</span>
        </button>
      </div>

      {/* Chart Container */}
      <div className="space-y-6 overflow-x-auto">
        {/* Y-Axis Grid and Labels */}
        <div className="relative h-60 sm:h-72 flex items-end gap-4 sm:gap-6 px-6 sm:px-12 mb-8 pt-10">
          <div className="absolute left-0 top-0 h-full w-full flex flex-col justify-between pointer-events-none pb-8">
            {[200, 150, 100, 50, 0].map((value) => (
              <div key={value} className="border-b border-slate-100 w-full h-0 flex items-center">
                <span className="text-[10px] font-bold text-slate-400 -ml-10 w-8 text-right">
                  {value}
                </span>
              </div>
            ))}
          </div>

          {/* Bars Container */}
          <div className="flex-1 flex items-end justify-between relative z-10 h-full pb-8">
            {data.map((item, index) => {
              const height = item.value * scale;
              const gradient = item.gradient || { from: '#8E2DE2', to: '#4A00E0' };

              return (
                <div
                  key={`${item.label}-${index}`}
                  className="flex flex-col items-center gap-2 w-full group cursor-pointer h-full justify-end"
                >
                  <div
                    className="w-14 rounded-t-lg shadow-md transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg relative"
                    style={{
                      height: `${height}%`,
                      background: `linear-gradient(180deg, ${gradient.from} 0%, ${gradient.to} 100%)`,
                    }}
                  >
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 text-xs font-bold text-primary whitespace-nowrap">
                      {item.value}
                    </div>
                  </div>
                  <span className="absolute -bottom-6 text-[10px] font-bold text-on-surface-variant text-center leading-none">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        {data.some((d) => d.gradient) && (
          <div className="flex justify-center items-center gap-6 mt-10 border-t border-slate-100 pt-4 flex-wrap">
            {data.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-sm"
                  style={{
                    background: `linear-gradient(180deg, ${item.gradient?.from || '#8E2DE2'} 0%, ${
                      item.gradient?.to || '#4A00E0'
                    } 100%)`,
                  }}
                />
                <span className="text-[10px] font-bold text-primary">{item.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BarChart;
