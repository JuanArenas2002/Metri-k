import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface JournalsDistributionChartProps {
  distribution: Record<string, number>;
  limit?: number;
}

/**
 * Custom Tooltip for Journals Chart
 */
const CustomTooltip = (props: any) => {
  const { active, payload } = props;

  if (active && payload && payload.length) {
    const data = payload[0]?.payload;

    return (
      <div className="bg-slate-900 text-white px-4 py-3 rounded-lg shadow-xl border border-slate-700 text-xs">
        <p className="font-bold text-green-300 mb-1">{data?.journal}</p>
        <p className="text-slate-200">
          Publicaciones: <span className="text-green-400 font-bold">{data?.count}</span>
        </p>
      </div>
    );
  }

  return null;
};

/**
 * JournalsDistributionChart Component
 * Displays horizontal bar chart of top journals
 */
const JournalsDistributionChart: React.FC<JournalsDistributionChartProps> = ({
  distribution,
  limit = 15,
}) => {
  if (!distribution || Object.keys(distribution).length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h4 className="font-bold text-lg text-slate-800 mb-4">Top Revistas Científicas</h4>
        <div className="h-64 flex items-center justify-center text-slate-400 rounded-lg bg-slate-50">
          No hay datos de revistas
        </div>
      </div>
    );
  }

  // Prepare data: top N journals sorted by count descending
  const chartData = Object.entries(distribution)
    .map(([journal, count]) => ({
      journal: journal.length > 40 ? journal.substring(0, 40) + '...' : journal,
      fullJournal: journal,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .reverse(); // Reverse for bottom-to-top display

  const maxCount = Math.max(...chartData.map((d) => d.count));

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow col-span-1 lg:col-span-2">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-green-50">
        <h4 className="font-bold text-lg text-slate-800">Top Revistas Científicas</h4>
        <p className="text-sm text-slate-500 mt-1">
          Publicaciones por revista de mayor afinidad {`(máximo ${limit})`}
        </p>
      </div>

      {/* Chart Container */}
      <div className="p-4 bg-gradient-to-b from-white via-white to-green-50">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 20, bottom: 10, left: 200 }}
            layout="vertical"
          >
            <XAxis
              type="number"
              stroke="#9ca3af"
              tick={{ fontSize: 11, fill: '#6b7280' }}
            />

            <YAxis
              dataKey="journal"
              width={240}
              type="category"
              stroke="#9ca3af"
              tick={{ fontSize: 11, fill: '#6b7280' }}
            />

            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(34, 197, 94, 0.08)' }} />

            <Bar
              dataKey="count"
              fill="#34D399"
              radius={[0, 8, 8, 0]}
              animationDuration={800}
              name="Publicaciones"
            >
              {chartData.map((entry, index) => {
                const intensity = (entry.count / maxCount) * 0.5 + 0.4;
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={`rgba(52, 211, 153, ${intensity})`}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Footer */}
      <div className="px-6 py-4 bg-gradient-to-r from-green-50 to-white border-t border-slate-100 flex flex-wrap gap-6 text-xs">
        <div>
          <p className="text-slate-600">
            <span className="font-semibold">Total Revistas:</span>{' '}
            <span className="text-green-600 font-bold">{Object.keys(distribution).length}</span>
          </p>
        </div>
        <div>
          <p className="text-slate-600">
            <span className="font-semibold">Mayor Frecuencia:</span>{' '}
            <span className="text-green-600 font-bold">
              {Math.max(...chartData.map((d) => d.count))} publicaciones
            </span>
          </p>
        </div>
        <div>
          <p className="text-slate-600">
            <span className="font-semibold">Promedio (Top {limit}):</span>{' '}
            <span className="text-green-600 font-bold">
              {(chartData.reduce((sum, d) => sum + d.count, 0) / chartData.length).toFixed(1)}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default JournalsDistributionChart;
