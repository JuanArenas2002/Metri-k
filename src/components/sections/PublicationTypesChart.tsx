import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

interface PublicationTypesChartProps {
  distribution: Record<string, number>;
}

/**
 * Custom Tooltip for Pie Chart
 */
const CustomTooltip = (props: any) => {
  const { active, payload } = props;

  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-slate-900 text-white px-3 py-2 rounded-lg shadow-xl border border-slate-700 text-xs">
        <p className="font-bold text-blue-300">{data.name}</p>
        <p className="text-slate-200">
          Publicaciones: <span className="font-bold">{data.value}</span>
        </p>
      </div>
    );
  }

  return null;
};

/**
 * PublicationTypesChart Component
 * Displays pie chart of publication types distribution
 */
const PublicationTypesChart: React.FC<PublicationTypesChartProps> = ({ distribution }) => {
  if (!distribution || Object.keys(distribution).length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h4 className="font-bold text-lg text-slate-800 mb-4">Tipos de Publicación</h4>
        <div className="h-64 flex items-center justify-center text-slate-400 rounded-lg bg-slate-50">
          No hay datos de tipos de publicación
        </div>
      </div>
    );
  }

  // Convert to chart data format
  const chartData = Object.entries(distribution).map(([type, count]) => ({
    name: type,
    value: count,
  }));

  // Professional color palette
  const COLORS = [
    '#3B82F6', // Blue
    '#F87171', // Red
    '#34D399', // Green
    '#FBBF24', // Amber
    '#A78BFA', // Purple
    '#06B6D4', // Cyan
    '#FB923C', // Orange
  ];

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-blue-50">
        <h4 className="font-bold text-lg text-slate-800">Tipos de Publicación</h4>
        <p className="text-sm text-slate-500 mt-1">
          Distribución de publicaciones por categoría
        </p>
      </div>

      {/* Chart Container */}
      <div className="p-4 bg-gradient-to-b from-white via-white to-blue-50">
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value }) => {
                const percentage = ((value / total) * 100).toFixed(1);
                return `${name}: ${percentage}%`;
              }}
              outerRadius={90}
              fill="#3B82F6"
              dataKey="value"
              animationDuration={800}
            >
              {chartData.map((_entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend with counts */}
      <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-white border-t border-slate-100">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          {chartData.map((item, index) => (
            <div key={item.name} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              />
              <div>
                <p className="text-slate-700 font-semibold">{item.name}</p>
                <p className="text-slate-500">
                  {item.value}{' '}
                  <span className="text-slate-400">
                    ({((item.value / total) * 100).toFixed(1)}%)
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PublicationTypesChart;
