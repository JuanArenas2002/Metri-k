import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { PublicationDetail } from '../../types';

interface TopCitedPublicationsChartProps {
  publications: PublicationDetail[];
  limit?: number;
}

/**
 * Custom Tooltip for Top Cited Publications
 */
const CustomTooltip = (props: any) => {
  const { active, payload } = props;

  if (active && payload && payload.length) {
    const data = payload[0]?.payload;

    return (
      <div className="bg-slate-900 text-white px-4 py-3 rounded-lg shadow-xl border border-slate-700 text-xs max-w-xs">
        <p className="font-bold text-blue-300 mb-2 truncate">{data?.title || 'Publicación'}</p>
        <div className="space-y-1 text-slate-200">
          <p>
            <span className="font-semibold">Citaciones:</span>{' '}
            <span className="text-red-400 font-bold">{data?.citations}</span>
          </p>
          <p>
            <span className="font-semibold">Año:</span> {data?.year}
          </p>
          <p>
            <span className="font-semibold">Journal:</span> {data?.source_journal || 'N/A'}
          </p>
          <p>
            <span className="font-semibold">Tipo:</span> {data?.publication_type}
          </p>
          <p>
            <span className="font-semibold">Autores:</span> {data?.authors_count || 'N/A'}
          </p>
          {data?.is_open_access && (
            <p className="text-green-400 font-semibold">Acceso abierto</p>
          )}
        </div>
      </div>
    );
  }

  return null;
};

/**
 * TopCitedPublicationsChart Component
 * Displays bar chart of top cited publications with detailed tooltips
 */
const TopCitedPublicationsChart: React.FC<TopCitedPublicationsChartProps> = ({
  publications,
  limit = 10,
}) => {
  if (!publications || publications.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h4 className="font-bold text-lg text-slate-800 mb-4">Publicaciones Más Citadas</h4>
        <div className="h-64 flex items-center justify-center text-slate-400 rounded-lg bg-slate-50">
          No hay publicaciones disponibles
        </div>
      </div>
    );
  }

  // Prepare data: top N publications sorted by citations descending
  const chartData = publications
    .sort((a, b) => b.citations - a.citations)
    .slice(0, limit)
    .map((pub) => ({
      ...pub,
      displayTitle: pub.title.length > 35 ? pub.title.substring(0, 35) + '...' : pub.title,
    }));

  const maxCitations = Math.max(...chartData.map((d) => d.citations));
  const minCitations = Math.min(...chartData.map((d) => d.citations));

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-red-50">
        <h4 className="font-bold text-lg text-slate-800">Top {limit} Publicaciones Más Citadas</h4>
        <p className="text-sm text-slate-500 mt-1">
          Trabajos con mayor impacto citacional y relevancia académica
        </p>
      </div>

      {/* Chart Container */}
      <div className="p-6 bg-gradient-to-b from-white via-white to-red-50">
        <ResponsiveContainer width="100%" height={400}>
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, bottom: 100, left: 60 }}
          >
            <XAxis
              dataKey="displayTitle"
              stroke="#9ca3af"
              tick={{ fontSize: 11, fill: '#6b7280' }}
              angle={-45}
              textAnchor="end"
              height={120}
            />

            <YAxis
              stroke="#6b7280"
              tick={{ fontSize: 11, fill: '#6b7280' }}
              label={{
                value: 'Citaciones',
                angle: -90,
                position: 'insideLeft',
                style: { fill: '#ef4444', fontWeight: 'bold' },
              }}
            />

            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(239, 68, 68, 0.08)' }} />

            <Legend wrapperStyle={{ paddingTop: '20px' }} />

            <Bar
              dataKey="citations"
              fill="#ef4444"
              radius={[8, 8, 0, 0]}
              animationDuration={800}
              name="Citaciones"
            >
              {chartData.map((entry, index) => {
                const range = maxCitations - minCitations || 1;
                const intensity = ((entry.citations - minCitations) / range) * 0.5 + 0.4;
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={`rgba(239, 68, 68, ${intensity})`}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Footer */}
      <div className="px-6 py-4 bg-gradient-to-r from-red-50 to-white border-t border-slate-100 flex flex-wrap gap-6 text-xs">
        <div>
          <p className="text-slate-600">
            <span className="font-semibold">Máximo:</span>{' '}
            <span className="text-red-600 font-bold">{maxCitations} citas</span>
          </p>
        </div>
        <div>
          <p className="text-slate-600">
            <span className="font-semibold">Promedio (Top {limit}):</span>{' '}
            <span className="text-red-600 font-bold">
              {(chartData.reduce((sum, d) => sum + d.citations, 0) / chartData.length).toFixed(1)} citas
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default TopCitedPublicationsChart;
