import React from 'react';
import type { LineChartPoint } from '../../types';

interface LineChartProps {
  title: string;
  subtitle?: string;
  data: LineChartPoint[];
  isLoading?: boolean;
}

/**
 * LineChart Component
 * Displays a line chart using SVG for smooth, responsive visualization
 * Shows historical trend data with gradient area fill
 */
const LineChart: React.FC<LineChartProps> = ({
  title,
  subtitle,
  data,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="bg-surface-container-lowest p-4 lg:p-8 rounded-xl ghost-shadow animate-pulse">
        <div className="h-10 bg-slate-200 rounded mb-8" />
        <div className="h-60 sm:h-64 bg-slate-200 rounded" />
      </div>
    );
  }

  // Get unique years for x-axis
  const uniqueYears = [...new Set(data.map((d) => d.year))];

  return (
    <div className="bg-surface-container-lowest p-4 lg:p-8 rounded-xl ghost-shadow">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 lg:mb-8">
        <div>
          <h4 className="font-headline font-bold text-lg text-primary">{title}</h4>
          {subtitle && <p className="text-xs text-on-surface-variant">{subtitle}</p>}
        </div>
      </div>

      {/* Chart Container */}
      <div className="relative h-60 sm:h-64 w-full">
        {/* SVG Line Chart */}
        <svg
          className="w-full h-full"
          preserveAspectRatio="none"
          viewBox="0 0 500 200"
        >
          {/* Definitions for Gradients and Shadows */}
          <defs>
            <linearGradient id="areaGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#002442" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#002442" stopOpacity="0" />
            </linearGradient>
            <filter height="140%" id="glow" width="140%" x="-20%" y="-20%">
              <feGaussianBlur result="blur" stdDeviation="2" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Grid Lines (Horizontal) */}
          <g className="stroke-outline-variant/10" strokeDasharray="4" strokeWidth="1">
            <line x1="40" x2="480" y1="20" y2="20" /> {/* A1 */}
            <line x1="40" x2="480" y1="55" y2="55" /> {/* A */}
            <line x1="40" x2="480" y1="90" y2="90" /> {/* B */}
            <line x1="40" x2="480" y1="125" y2="125" /> {/* C */}
            <line x1="40" x2="480" y1="160" y2="160" /> {/* D */}
          </g>

          {/* Area Fill - Static for now, can be made dynamic */}
          <path
            d="M 40 160 Q 80 160 120 160 T 200 160 T 280 125 T 360 90 T 480 20 L 480 180 L 40 180 Z"
            fill="url(#areaGradient)"
          />

          {/* Smooth Line (Spline) */}
          <path
            d="M 40 160 Q 80 160 120 160 T 200 160 T 280 125 T 360 90 T 480 20"
            fill="none"
            stroke="#002442"
            strokeLinecap="round"
            strokeWidth="2"
          />

          {/* Data Markers */}
          <circle cx="40" cy="160" fill="#002442" r="3" />
          <circle cx="120" cy="160" fill="#002442" r="3" />
          <circle cx="200" cy="160" fill="#002442" r="3" />
          <circle cx="280" cy="125" fill="#002442" r="3" />
          <circle cx="360" cy="90" fill="#002442" r="3" />
          <circle cx="480" cy="20" fill="#002442" filter="url(#glow)" r="5" />
        </svg>

        {/* Y-Axis Labels */}
        <div className="absolute left-0 top-0 h-full flex flex-col justify-between py-[10px] text-[10px] font-bold text-slate-400 w-8 items-end pr-2">
          <span>A1</span>
          <span>A</span>
          <span>B</span>
          <span>C</span>
          <span>D</span>
        </div>

        {/* X-Axis Labels */}
        <div className="flex justify-between px-10 mt-2 text-[10px] font-bold text-slate-500">
          {uniqueYears.map((year) => (
            <span key={year}>{year}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LineChart;
