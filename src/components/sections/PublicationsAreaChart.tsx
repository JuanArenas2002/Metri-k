import React from 'react';
import type { PublicationByYear } from '../../types';

interface PublicationsAreaChartProps {
  data: PublicationByYear[];
  title: string;
  subtitle?: string;
  isLoading?: boolean;
}

/**
 * PublicationsAreaChart Component
 * Displays publications by year as a line chart with area fill
 * Shows author productivity trends over time
 */
const PublicationsAreaChart: React.FC<PublicationsAreaChartProps> = ({
  data,
  title,
  subtitle,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm animate-pulse p-6">
        <div className="h-8 bg-slate-200 rounded mb-8 w-48" />
        <div className="h-64 bg-slate-200 rounded" />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h4 className="font-bold text-lg text-slate-800 mb-4">{title}</h4>
        <div className="h-64 flex items-center justify-center text-slate-400">
          No hay datos disponibles
        </div>
      </div>
    );
  }

  // Find min and max values for scaling
  const maxCount = Math.max(...data.map((d) => d.count), 10);
  const minYear = Math.min(...data.map((d) => d.year));
  const maxYear = Math.max(...data.map((d) => d.year));
  const yearRange = maxYear - minYear;

  // Create SVG path for area
  const width = 500;
  const height = 200;
  const padding = 40;
  const chartWidth = width - 2 * padding;
  const chartHeight = height - 2 * padding;

  // Generate points
  const points = data.map((d) => {
    const x = padding + ((d.year - minYear) / yearRange) * chartWidth;
    const y = height - padding - (d.count / maxCount) * chartHeight;
    return { x, y, data: d };
  });

  // Create SVG path for the line
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  // Create SVG path for the area
  const areaPath = [
    'M',
    points[0].x,
    points[0].y,
    points.map((p, i) => `${i === 0 ? '' : 'L'} ${p.x} ${p.y}`).join(' '),
    `L ${points[points.length - 1].x} ${height - padding}`,
    `L ${points[0].x} ${height - padding}`,
    'Z',
  ].join(' ');

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      {/* Header */}
      <div className="mb-6">
        <h4 className="font-bold text-lg text-slate-800">{title}</h4>
        {subtitle && <p className="text-xs font-medium text-slate-400 mt-1">{subtitle}</p>}
      </div>

      {/* Chart Container */}
      <div className="relative w-full overflow-x-auto">
        <svg
          className="w-full h-auto"
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          style={{ minHeight: '300px' }}
        >
          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map((i) => {
            const y = height - padding - (i / 4) * chartHeight;
            return (
              <line
                key={`grid-${i}`}
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                stroke="#e0e0e0"
                strokeWidth="1"
              />
            );
          })}

          {/* Y-axis labels */}
          {[0, 1, 2, 3, 4].map((i) => {
            const value = Math.round((i / 4) * maxCount);
            const y = height - padding - (i / 4) * chartHeight;
            return (
              <text
                key={`label-${i}`}
                x={padding - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="12"
                fill="#666"
              >
                {value}
              </text>
            );
          })}

          {/* X-axis */}
          <line
            x1={padding}
            y1={height - padding}
            x2={width - padding}
            y2={height - padding}
            stroke="#1f2937"
            strokeWidth="2"
          />

          {/* Y-axis */}
          <line
            x1={padding}
            y1={padding}
            x2={padding}
            y2={height - padding}
            stroke="#1f2937"
            strokeWidth="2"
          />

          {/* Area */}
          <path d={areaPath} fill="#3b82f6" fillOpacity="0.2" />

          {/* Line */}
          <path d={linePath} stroke="#3b82f6" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />

          {/* Points */}
          {points.map((p, i) => (
            <circle
              key={`point-${i}`}
              cx={p.x}
              cy={p.y}
              r="4"
              fill="#3b82f6"
              className="hover:r-6 transition-all cursor-pointer"
            >
              <title>{`${p.data.year}: ${p.data.count} publicaciones`}</title>
            </circle>
          ))}

          {/* X-axis labels */}
          {points.map((p, i) => {
            // Show every nth label to avoid crowding
            const step = Math.ceil(points.length / 6);
            if (i % step !== 0 && i !== points.length - 1) return null;
            return (
              <text
                key={`x-label-${i}`}
                x={p.x}
                y={height - padding + 20}
                textAnchor="middle"
                fontSize="12"
                fill="#666"
              >
                {p.data.year}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Legend and Stats */}
      <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap gap-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500" />
          <span className="text-xs text-slate-500">Publicaciones</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">
            Total: <strong className="text-slate-800">{data.reduce((sum, d) => sum + d.count, 0)}</strong>
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">
            Promedio/año: <strong className="text-slate-800">{(data.reduce((sum, d) => sum + d.count, 0) / data.length).toFixed(1)}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};

export default PublicationsAreaChart;
