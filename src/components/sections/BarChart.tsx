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

const BarChart: React.FC<BarChartProps> = ({
  title,
  subtitle,
  data,
  dateRange = '2018 - 2025',
  onDateRangeChange,
  isLoading = false,
}) => {
  const maxValue = Math.max(...data.map((d) => d.value), 200);
  const scale = 100 / maxValue;

  if (isLoading) {
    return (
      <div
        className="rounded-2xl p-5 lg:p-7 animate-pulse"
        style={{
          background: 'rgba(255,255,255,0.9)',
          border: '1px solid rgba(203,213,225,0.6)',
          boxShadow: '0 2px 12px rgba(15,23,42,0.05)',
        }}
      >
        <div className="h-8 bg-slate-200 rounded-lg w-1/2 mb-2" />
        <div className="h-4 bg-slate-100 rounded w-1/3 mb-7" />
        <div className="h-56 bg-slate-100 rounded-xl" />
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl p-5 lg:p-7 overflow-hidden"
      style={{
        background: 'rgba(255,255,255,0.9)',
        border: '1px solid rgba(203,213,225,0.6)',
        boxShadow: '0 2px 12px rgba(15,23,42,0.05)',
      }}
    >
      {/* Top accent */}
      <div className="h-[2px] -mx-5 lg:-mx-7 -mt-5 lg:-mt-7 mb-5 lg:mb-7"
        style={{ background: 'linear-gradient(90deg, #3B82F6 0%, transparent 70%)' }} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h4
            className="font-semibold text-base"
            style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A' }}
          >
            {title}
          </h4>
          {subtitle && (
            <p className="text-[12px] mt-0.5" style={{ color: '#94A3B8' }}>{subtitle}</p>
          )}
        </div>
        <button
          onClick={() => onDateRangeChange?.(dateRange)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-150 hover:opacity-80 flex-shrink-0"
          style={{
            background: 'rgba(30,64,175,0.07)',
            border: '1px solid rgba(30,64,175,0.12)',
            color: '#1E40AF',
          }}
        >
          <span className="material-symbols-outlined text-[15px]">{ICONS.CALENDAR}</span>
          <span className="text-[11px] font-bold">{dateRange}</span>
          <span className="material-symbols-outlined text-[15px]">{ICONS.EXPAND_MORE}</span>
        </button>
      </div>

      {/* Chart */}
      <div className="relative h-56 sm:h-64 flex items-end gap-3 sm:gap-4 px-8 pt-8 pb-6">
        {/* Grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none px-8 pt-8 pb-6">
          {[maxValue, Math.round(maxValue * 0.75), Math.round(maxValue * 0.5), Math.round(maxValue * 0.25), 0].map((v) => (
            <div key={v} className="flex items-center gap-2 w-full">
              <span className="text-[9px] font-bold w-7 text-right flex-shrink-0" style={{ color: '#CBD5E1' }}>
                {v}
              </span>
              <div className="flex-1 border-t" style={{ borderColor: 'rgba(203,213,225,0.4)', borderStyle: 'dashed' }} />
            </div>
          ))}
        </div>

        {/* Bars */}
        <div className="flex-1 flex items-end justify-around relative z-10 h-full pb-1">
          {data.map((item, index) => {
            const height = Math.max(item.value * scale, 2);
            const gradient = item.gradient || { from: '#3B82F6', to: '#1E40AF' };

            return (
              <div
                key={`${item.label}-${index}`}
                className="flex flex-col items-center gap-1.5 w-full group/bar cursor-pointer h-full justify-end"
              >
                {/* Value label */}
                <span
                  className="text-[10px] font-bold opacity-0 group-hover/bar:opacity-100 transition-opacity duration-150"
                  style={{ color: '#1E40AF', fontFamily: "'Fira Code', monospace" }}
                >
                  {item.value}
                </span>
                {/* Bar */}
                <div
                  className="w-9 sm:w-11 rounded-t-lg transition-all duration-300 group-hover/bar:-translate-y-1 relative overflow-hidden"
                  style={{
                    height: `${height}%`,
                    background: `linear-gradient(180deg, ${gradient.from} 0%, ${gradient.to} 100%)`,
                    boxShadow: `0 4px 12px ${gradient.to}40`,
                  }}
                >
                  {/* Shine */}
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 50%, transparent 100%)' }}
                  />
                </div>
                {/* X label */}
                <span className="text-[9px] font-semibold text-center leading-tight" style={{ color: '#94A3B8' }}>
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      {data.some((d) => d.gradient) && (
        <div
          className="flex flex-wrap justify-center gap-4 mt-4 pt-4"
          style={{ borderTop: '1px solid rgba(203,213,225,0.4)' }}
        >
          {data.map((item, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-sm"
                style={{ background: `linear-gradient(135deg, ${item.gradient?.from || '#3B82F6'} 0%, ${item.gradient?.to || '#1E40AF'} 100%)` }}
              />
              <span className="text-[10px] font-semibold" style={{ color: '#475569' }}>{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BarChart;
