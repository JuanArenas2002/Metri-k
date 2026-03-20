import React, { useState } from 'react';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { PublicationByYear, CitationByYear } from '../../types';
import { FiMousePointer } from 'react-icons/fi';

interface PublicationsAndCitationsChartProps {
  publicationData: PublicationByYear[];
  citationData: CitationByYear[];
  title: string;
  subtitle?: string;
  isLoading?: boolean;
}

/**
 * Custom Tooltip Component
 * Displays detailed information on hover
 */
const CustomTooltip = (props: any) => {
  const { active, payload } = props;

  if (active && payload && payload.length) {
    const data = payload[0]?.payload;

    return (
      <div className="bg-gradient-to-b from-slate-900 to-slate-800 text-white px-5 py-4 rounded-xl shadow-2xl border border-slate-700 text-xs space-y-2">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-700">
          <span className="text-lg font-bold text-blue-300">{data?.year}</span>
          <span className="text-[10px] text-slate-400">Scopus</span>
        </div>
        <div className="space-y-2">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-slate-200 font-medium">{entry.name}</span>
              </div>
              <span className="font-bold" style={{ color: entry.color }}>
                {typeof entry.value === 'number' 
                  ? entry.name === 'CPP/año' 
                    ? entry.value.toFixed(2)
                    : entry.value
                  : entry.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
};

/**
 * PublicationsAndCitationsChart Component
 * Professional interactive chart combining publications (bars), citations (line), and CPP/year (dashed line)
 */
const PublicationsAndCitationsChart: React.FC<PublicationsAndCitationsChartProps> = ({
  publicationData,
  citationData,
  title,
  subtitle,
  isLoading = false,
}) => {
  const [activeLines, setActiveLines] = useState({
    Publicaciones: true,
    Citaciones: true,
    'CPP/año': true,
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="space-y-4">
          <div className="h-8 bg-slate-200 rounded w-48 animate-pulse" />
          <div className="h-80 bg-gradient-to-b from-slate-100 to-slate-50 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (!publicationData || publicationData.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h4 className="font-bold text-lg text-slate-800 mb-4">{title}</h4>
        <div className="h-64 flex items-center justify-center text-slate-400 rounded-lg bg-slate-50">
          No hay datos disponibles
        </div>
      </div>
    );
  }

  // Merge data by year
  const chartData = publicationData.map((pub) => {
    const citData = citationData.find((c) => c.year === pub.year);
    return {
      year: pub.year,
      Publicaciones: pub.count,
      Citaciones: citData?.citations || 0,
      'CPP/año': Number(pub.avg_citations_per_publication.toFixed(2)),
    };
  });

  const handleLegendClick = (data: any) => {
    setActiveLines({
      ...activeLines,
      [data.dataKey]: !activeLines[data.dataKey as keyof typeof activeLines],
    });
  };

  // Calculate totals and averages
  const totalPublications = chartData.reduce((sum, d) => sum + d.Publicaciones, 0);
  const totalCitations = chartData.reduce((sum, d) => sum + d.Citaciones, 0);
  const avgCpp = chartData.length > 0 ? chartData.reduce((sum, d) => sum + d['CPP/año'], 0) / chartData.length : 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow duration-300">
      {/* Header with gradient background */}
      <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-slate-50">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-lg text-slate-800">{title}</h4>
            {subtitle && (
              <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
            )}
          </div>
          <div className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1.5 rounded-full font-semibold flex items-center gap-1.5 whitespace-nowrap">
            <FiMousePointer size={14} />
            Interactivo
          </div>
        </div>
      </div>

      {/* Chart Container */}
      <div className="p-6 bg-gradient-to-b from-white via-white to-slate-50">
        <ResponsiveContainer width="100%" height={350}>
          <ComposedChart
            data={chartData}
            margin={{ top: 15, right: 60, bottom: 80, left: 50 }}
          >
            {/* Grid with custom styling */}
            <CartesianGrid
              strokeDasharray="4 4"
              stroke="#e5e7eb"
              vertical={true}
              opacity={0.5}
            />

            {/* X-Axis */}
            <XAxis
              dataKey="year"
              stroke="#9ca3af"
              tick={{ fontSize: 12, fill: '#6b7280', fontWeight: 500 }}
              axisLine={{ stroke: '#d1d5db', strokeWidth: 2 }}
              tickLine={{ stroke: '#d1d5db' }}
              angle={-45}
              textAnchor="end"
              height={100}
            />

            {/* Left Y-Axis (Publications) */}
            <YAxis
              yAxisId="left"
              stroke="#3b82f6"
              tick={{ fontSize: 11, fill: '#3b82f6', fontWeight: 500 }}
              axisLine={{ stroke: '#3b82f6', strokeWidth: 2 }}
              tickLine={{ stroke: '#3b82f6' }}
              label={{
                value: 'Publicaciones',
                angle: -90,
                position: 'insideLeft',
                offset: 10,
                style: {
                  fill: '#3b82f6',
                  fontWeight: 'bold',
                  fontSize: 13,
                  textAnchor: 'middle',
                },
              }}
            />

            {/* Right Y-Axis (Citations & CPP) */}
            <YAxis
              yAxisId="right"
              orientation="right"
              stroke="#ef4444"
              tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 500 }}
              axisLine={{ stroke: '#ef4444', strokeWidth: 2 }}
              tickLine={{ stroke: '#ef4444' }}
              label={{
                value: 'Citaciones & CPP',
                angle: 90,
                position: 'insideRight',
                offset: 10,
                style: {
                  fill: '#ef4444',
                  fontWeight: 'bold',
                  fontSize: 13,
                  textAnchor: 'middle',
                },
              }}
            />

            {/* Custom Interactive Tooltip */}
            <Tooltip
              content={<CustomTooltip />}
              cursor={{
                fill: 'rgba(59, 130, 246, 0.08)',
                radius: 4,
              }}
              wrapperStyle={{ outline: 'none' }}
            />

            {/* Interactive Legend */}
            <Legend
              onClick={handleLegendClick}
              wrapperStyle={{
                paddingTop: '20px',
                cursor: 'pointer',
              }}
              iconType="line"
              height={30}
              verticalAlign="top"
            />

            {/* Bar Chart: Publications */}
            {activeLines['Publicaciones'] && (
              <Bar
                yAxisId="left"
                dataKey="Publicaciones"
                fill="#3b82f6"
                radius={[8, 8, 0, 0]}
                animationDuration={800}
                animationEasing="ease-in-out"
                isAnimationActive={true}
                name="Publicaciones"
              >
                {chartData.map((entry, index) => {
                  const maxPub = Math.max(...chartData.map((d) => d.Publicaciones));
                  const intensity = (entry.Publicaciones / maxPub) * 0.4 + 0.5;
                  return (
                    <Cell
                      key={`cell-${index}`}
                      fill={`rgba(59, 130, 246, ${intensity})`}
                    />
                  );
                })}
              </Bar>
            )}

            {/* Line Chart: Citations */}
            {activeLines['Citaciones'] && (
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="Citaciones"
                stroke="#ef4444"
                strokeWidth={3}
                dot={{
                  fill: '#ef4444',
                  r: 5,
                  strokeWidth: 2,
                  stroke: '#ffffff',
                }}
                activeDot={{
                  r: 7,
                  fill: '#ef4444',
                  strokeWidth: 3,
                  stroke: '#ffffff',
                }}
                animationDuration={800}
                animationEasing="ease-in-out"
                isAnimationActive={true}
                name="Citaciones"
              />
            )}

            {/* Line Chart: CPP/año (Dashed) */}
            {activeLines['CPP/año'] && (
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="CPP/año"
                stroke="#a855f7"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                dot={{
                  fill: '#a855f7',
                  r: 4,
                  strokeWidth: 2,
                  stroke: '#ffffff',
                }}
                activeDot={{
                  r: 6,
                  fill: '#a855f7',
                  strokeWidth: 3,
                  stroke: '#ffffff',
                }}
                animationDuration={800}
                animationEasing="ease-in-out"
                isAnimationActive={true}
                name="CPP/año"
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Data Table Section */}
      <div className="border-t border-slate-100 px-6 py-6 bg-gradient-to-b from-slate-50 to-white">
        <h5 className="font-semibold text-sm text-slate-800 mb-4">Datos Detallados por Año</h5>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-gradient-to-r from-blue-50 via-slate-50 to-slate-50 border-b-2 border-slate-200">
                <th className="px-4 py-3 text-left font-bold text-slate-700">Año</th>
                <th className="px-4 py-3 text-center font-bold text-blue-600">Publicaciones</th>
                <th className="px-4 py-3 text-center font-bold text-red-600">Citaciones</th>
                <th className="px-4 py-3 text-center font-bold text-purple-600">CPP/año</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((row, idx) => (
                <tr
                  key={`row-${idx}`}
                  className={`border-b border-slate-100 transition-colors duration-200 ${
                    idx % 2 === 0
                      ? 'bg-white hover:bg-blue-50'
                      : 'bg-slate-50 hover:bg-blue-50'
                  }`}
                >
                  <td className="px-4 py-3 font-semibold text-slate-800">{row.year}</td>
                  <td className="px-4 py-3 text-center text-blue-600 font-bold">
                    {row.Publicaciones}
                  </td>
                  <td className="px-4 py-3 text-center text-red-600 font-bold">
                    {row.Citaciones}
                  </td>
                  <td className="px-4 py-3 text-center text-purple-600 font-bold">
                    {row['CPP/año'].toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Stats Summary */}
      <div className="px-6 py-5 bg-gradient-to-r from-blue-50 via-white to-purple-50 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-white border border-blue-200">
          <div className="w-4 h-4 rounded-full bg-blue-500"></div>
          <div>
            <p className="text-xs font-semibold text-slate-600">Total Publicaciones</p>
            <p className="text-lg font-bold text-blue-600">{totalPublications}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-lg bg-white border border-red-200">
          <div className="w-4 h-4 rounded-full bg-red-500"></div>
          <div>
            <p className="text-xs font-semibold text-slate-600">Total Citaciones</p>
            <p className="text-lg font-bold text-red-600">{totalCitations}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-lg bg-white border border-purple-200">
          <div className="w-4 h-4 rounded-full bg-purple-500"></div>
          <div>
            <p className="text-xs font-semibold text-slate-600">CPP Promedio</p>
            <p className="text-lg font-bold text-purple-600">{avgCpp.toFixed(2)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicationsAndCitationsChart;
