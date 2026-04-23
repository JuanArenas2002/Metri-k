import React from 'react';
import type { LineChartPoint } from '../../types';

interface LineChartProps {
  title: string;
  subtitle?: string;
  data: LineChartPoint[];
  isLoading?: boolean;
}

const CATEGORY_LABELS = ['A1', 'A', 'B', 'C', 'D'];
const LINE_COLOR = '#3B82F6';

const LineChart: React.FC<LineChartProps> = ({ title, subtitle, data, isLoading = false }) => {
  const uniqueYears = [...new Set(data.map((d) => d.year))];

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
        <div className="h-4 bg-slate-100 rounded w-2/3 mb-7" />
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
      <div className="mb-6">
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

      {/* Chart area */}
      <div className="relative">
        <svg
          className="w-full"
          style={{ height: '220px' }}
          viewBox="0 0 500 200"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="lineAreaGrad" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={LINE_COLOR} stopOpacity="0.18" />
              <stop offset="100%" stopColor={LINE_COLOR} stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="lineStrokeGrad" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#1E40AF" />
              <stop offset="100%" stopColor="#60A5FA" />
            </linearGradient>
            <filter id="dotGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Grid lines — horizontal */}
          {[20, 55, 90, 125, 160].map((y) => (
            <line
              key={y}
              x1="40" x2="490" y1={y} y2={y}
              stroke="rgba(203,213,225,0.5)"
              strokeWidth="1"
              strokeDasharray="5,4"
            />
          ))}

          {/* Area fill */}
          <path
            d="M 40 160 Q 80 160 120 160 T 200 160 T 280 125 T 360 90 T 490 20 L 490 185 L 40 185 Z"
            fill="url(#lineAreaGrad)"
          />

          {/* Line */}
          <path
            d="M 40 160 Q 80 160 120 160 T 200 160 T 280 125 T 360 90 T 490 20"
            fill="none"
            stroke="url(#lineStrokeGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data dots */}
          {[
            [40, 160], [120, 160], [200, 160], [280, 125], [360, 90],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="3.5" fill="white" stroke={LINE_COLOR} strokeWidth="2" />
          ))}

          {/* Last dot — glowing */}
          <circle cx="490" cy="20" r="5" fill={LINE_COLOR} filter="url(#dotGlow)" />
          <circle cx="490" cy="20" r="2.5" fill="white" />
        </svg>

        {/* Y-axis labels */}
        <div
          className="absolute left-0 top-0 flex flex-col justify-between h-full py-1"
          style={{ paddingBottom: '12px' }}
        >
          {CATEGORY_LABELS.map((label) => (
            <span
              key={label}
              className="text-[9px] font-bold w-8 text-right pr-1"
              style={{ color: '#CBD5E1', fontFamily: "'Fira Code', monospace" }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* X-axis year labels */}
      <div className="flex justify-between pl-8 pr-1 mt-1">
        {uniqueYears.map((year) => (
          <span
            key={year}
            className="text-[10px] font-semibold"
            style={{ color: '#94A3B8', fontFamily: "'Fira Code', monospace" }}
          >
            {year}
          </span>
        ))}
      </div>
    </div>
  );
};

export default LineChart;
