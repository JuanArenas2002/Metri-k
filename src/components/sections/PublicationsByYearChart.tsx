import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from 'recharts';

interface PublicationByYear {
  year: number;
  count: number;
  percentage: number;
  citations: number;
  avg_citations_per_publication: number;
}

interface PublicationsByYearChartProps {
  data: PublicationByYear[];
}

/**
 * Custom Tooltip for Publications Line Chart
 */
const CustomTooltip = (props: any) => {
  const { active, payload } = props;

  if (active && payload && payload.length) {
    const data = payload[0]?.payload;

    return (
      <div className="bg-slate-900 text-white px-4 py-3 rounded-lg shadow-xl border border-slate-700 text-xs">
        <p className="font-bold text-blue-300 mb-2">{data?.year}</p>
        <div className="space-y-1">
          <p className="text-slate-200">
            <span className="font-semibold">Publicaciones:</span>{' '}
            <span className="text-blue-400 font-bold">{data?.count}</span>
          </p>
          <p className="text-slate-200">
            <span className="font-semibold">Porcentaje:</span> {data?.percentage.toFixed(1)}%
          </p>
          <p className="text-slate-200">
            <span className="font-semibold">Citaciones:</span>{' '}
            <span className="text-red-400">{data?.citations}</span>
          </p>
          <p className="text-slate-200">
            <span className="font-semibold">CPP:</span>{' '}
            <span className="text-gray-400">{data?.avg_citations_per_publication.toFixed(2)}</span>
          </p>
        </div>
      </div>
    );
  }

  return null;
};

/**
 * PublicationsByYearChart Component
 * Displays line chart showing publication trend over years
 */
const PublicationsByYearChart: React.FC<PublicationsByYearChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h4 className="font-bold text-lg text-slate-800 mb-4">Publicaciones por Año</h4>
        <div className="h-64 flex items-center justify-center text-slate-400 rounded-lg bg-slate-50">
          No hay datos para mostrar
        </div>
      </div>
    );
  }

  // Ordenar datos por año ascendente
  const sortedData = [...data].sort((a, b) => a.year - b.year);
  const maxCount = Math.max(...sortedData.map((d) => d.count));
  const avgCount = sortedData.reduce((sum, d) => sum + d.count, 0) / sortedData.length;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-blue-50">
        <h4 className="font-bold text-lg text-slate-800">Producción por Año</h4>
        <p className="text-sm text-slate-500 mt-1">
          Evolución de la productividad investigativa
        </p>
      </div>

      {/* Chart Container */}
      <div className="p-4 bg-gradient-to-b from-white via-white to-blue-50">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart
            data={sortedData}
            margin={{ top: 10, right: 20, bottom: 50, left: 50 }}
          >
            <CartesianGrid
              strokeDasharray="4 4"
              stroke="#e5e7eb"
              opacity={0.5}
            />

            <XAxis
              dataKey="year"
              stroke="#9ca3af"
              tick={{ fontSize: 11, fill: '#6b7280' }}
              label={{
                value: 'Año',
                position: 'insideBottomRight',
                offset: -10,
                style: { fill: '#4b5563' },
              }}
            />

            <YAxis
              stroke="#6b7280"
              tick={{ fontSize: 11, fill: '#6b7280' }}
              label={{
                value: 'Publicaciones',
                angle: -90,
                position: 'insideLeft',
                style: { fill: '#3B82F6', fontWeight: 'bold' },
              }}
            />

            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '5 5' }} />

            <Legend wrapperStyle={{ paddingTop: '20px' }} />

            <Line
              type="monotone"
              dataKey="count"
              stroke="#3B82F6"
              strokeWidth={3}
              dot={{
                fill: '#3B82F6',
                r: 5,
                strokeWidth: 2,
                stroke: '#ffffff',
              }}
              activeDot={{
                r: 7,
                fill: '#3B82F6',
                strokeWidth: 3,
                stroke: '#ffffff',
              }}
              animationDuration={800}
              name="Publicaciones"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Footer */}
      <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-white border-t border-slate-100 flex flex-wrap gap-6 text-xs">
        <div>
          <p className="text-slate-600">
            <span className="font-semibold">Máximo:</span>{' '}
            <span className="text-blue-600 font-bold">{maxCount} publicaciones</span>
          </p>
        </div>
        <div>
          <p className="text-slate-600">
            <span className="font-semibold">Promedio:</span>{' '}
            <span className="text-blue-600 font-bold">{avgCount.toFixed(1)} publicaciones/año</span>
          </p>
        </div>
        <div>
          <p className="text-slate-600">
            <span className="font-semibold">Rango:</span> {data.length > 0 && `${data[0].year} - ${data[data.length - 1].year}`}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PublicationsByYearChart;
