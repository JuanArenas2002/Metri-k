import React, { useState } from 'react';
import GroupHeaderSection from '../components/sections/GroupHeaderSection';
import MetricsSection from '../components/sections/MetricsSection';
import BarChart from '../components/sections/BarChart';
import LineChart from '../components/sections/LineChart';
import ODSSection from '../components/sections/ODSSection';
import { useDashboardData } from '../hooks/useDashboardData';
import { ODS_ITEMS } from '../constants';

// ── Type badge color map ──────────────────────────────────────────────────────
const TYPE_COLORS: Record<string, { bg: string; color: string }> = {
  GNC: { bg: '#8B5CF6', color: 'white' },
  DTI: { bg: '#F87171', color: 'white' },
  DPC: { bg: '#2DD4BF', color: 'white' },
  FRH: { bg: '#FBBF24', color: 'white' },
};

function TypeBadge({ type }: { type: string }) {
  const style = TYPE_COLORS[type] || { bg: '#94A3B8', color: 'white' };
  return (
    <span
      className="text-[10px] font-bold px-2 py-0.5 rounded"
      style={{ background: style.bg, color: style.color }}
    >
      {type}
    </span>
  );
}

// ── Sample data ───────────────────────────────────────────────────────────────
const SAMPLE_ROWS = [
  { year: 2023, title: 'Impacto de la inmunoterapia en Nefropatía IgA',          type: 'GNC', subtype: 'Artículo de investigación' },
  { year: 2022, title: 'Sistema de Monitoreo Remoto para Diálisis',               type: 'DTI', subtype: 'Registrador de software'   },
  { year: 2022, title: 'Guía Práctica de Cuidados en Enfermedad Renal Crónica',   type: 'DPC', subtype: 'Manual de divulgación'     },
  { year: 2021, title: 'Taller de Especialización en Trasplante Renal',            type: 'FRH', subtype: 'Curso de posgrado'         },
  { year: 2020, title: 'Estudio Genómico en Población del Caribe Colombiano',      type: 'GNC', subtype: 'Capítulo de libro'         },
];

// ── GroupsDashboard ───────────────────────────────────────────────────────────
const GroupsDashboard: React.FC = () => {
  const { group, researchers, kpiMetrics, secondaryMetrics, productionData, trajectoryData, odsData, isLoading } = useDashboardData();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const totalResults = 142;

  const filtered = SAMPLE_ROWS.filter((r) =>
    r.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <GroupHeaderSection group={group} researchers={researchers} isLoading={isLoading} />
      <MetricsSection kpiMetrics={kpiMetrics} secondaryMetrics={secondaryMetrics} isLoading={isLoading} />

      {/* Charts */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <BarChart
          title="Producción por Tipología"
          subtitle="Producción científica"
          data={productionData}
          isLoading={isLoading}
        />
        <LineChart
          title="Trayectoria Histórica"
          subtitle="Evolución por categoría Colciencias"
          data={trajectoryData}
          isLoading={isLoading}
        />
      </section>

      <ODSSection odsItems={odsData.length > 0 ? odsData : [...ODS_ITEMS]} isLoading={isLoading} />

      {/* Production Table */}
      <section className="space-y-4">
        {/* Table header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)' }}
            >
              <span className="material-symbols-outlined text-white text-[16px]"
                style={{ fontVariationSettings: "'FILL' 1" }}>
                table_chart
              </span>
            </div>
            <h4
              className="font-bold text-lg"
              style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A' }}
            >
              Detalles de producción
            </h4>
            <span
              className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider"
              style={{ background: 'rgba(30,64,175,0.08)', color: '#1E40AF', border: '1px solid rgba(30,64,175,0.12)' }}
            >
              Vista pública
            </span>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            {/* Search */}
            <div className="relative flex-1 md:w-64">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[16px] pointer-events-none"
                style={{ color: '#CBD5E1' }}>
                search
              </span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-[13px] rounded-xl outline-none transition-all duration-200"
                placeholder="Buscar por título..."
                style={{
                  background: 'rgba(255,255,255,0.9)',
                  border: '1.5px solid rgba(203,213,225,0.7)',
                  color: '#0F172A',
                }}
                onFocus={(e) => { e.currentTarget.style.border = '1.5px solid rgba(59,130,246,0.5)'; }}
                onBlur={(e) => { e.currentTarget.style.border = '1.5px solid rgba(203,213,225,0.7)'; }}
              />
            </div>
            {/* Filter button */}
            <button
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13px] font-semibold cursor-pointer transition-all duration-150 hover:opacity-80 flex-shrink-0"
              style={{
                background: 'rgba(255,255,255,0.9)',
                border: '1.5px solid rgba(203,213,225,0.7)',
                color: '#475569',
              }}
            >
              <span className="material-symbols-outlined text-[16px]">filter_list</span>
              Filtrar
            </button>
          </div>
        </div>

        {/* Table card */}
        <div
          className="rounded-2xl overflow-hidden overflow-x-auto"
          style={{
            background: 'rgba(255,255,255,0.92)',
            border: '1px solid rgba(203,213,225,0.6)',
            boxShadow: '0 2px 12px rgba(15,23,42,0.06)',
          }}
        >
          <table className="w-full text-left border-collapse">
            <thead>
              <tr style={{ background: 'rgba(240,245,255,0.8)', borderBottom: '1px solid rgba(203,213,225,0.5)' }}>
                {['Año', 'Título', 'Tipo', 'Subtipo', ''].map((h) => (
                  <th
                    key={h}
                    className={`px-4 md:px-6 py-3.5 text-[9px] font-bold uppercase tracking-widest ${h === 'Subtipo' ? 'hidden md:table-cell' : ''} ${h === '' ? 'text-right' : ''}`}
                    style={{ color: '#94A3B8' }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(search ? filtered : SAMPLE_ROWS).map((row, i) => (
                <tr
                  key={i}
                  className="transition-colors duration-100 cursor-pointer group"
                  style={{ borderBottom: '1px solid rgba(203,213,225,0.3)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(240,245,255,0.6)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <td className="px-4 md:px-6 py-4">
                    <span
                      className="font-bold text-[13px]"
                      style={{ fontFamily: "'Fira Code', monospace", color: '#3B82F6' }}
                    >
                      {row.year}
                    </span>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <span className="text-[13px] font-medium" style={{ color: '#1E3A8A' }}>
                      {row.title}
                    </span>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <TypeBadge type={row.type} />
                  </td>
                  <td className="px-4 md:px-6 py-4 hidden md:table-cell">
                    <span className="text-[12px]" style={{ color: '#64748B' }}>{row.subtype}</span>
                  </td>
                  <td className="px-4 md:px-6 py-4 text-right">
                    <button
                      className="w-7 h-7 flex items-center justify-center rounded-lg cursor-pointer transition-all duration-150 ml-auto opacity-0 group-hover:opacity-100"
                      style={{ color: '#94A3B8' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(30,64,175,0.08)'; (e.currentTarget as HTMLElement).style.color = '#1E40AF'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#94A3B8'; }}
                    >
                      <span className="material-symbols-outlined text-[18px]">more_vert</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Footer / Pagination */}
          <div
            className="px-4 md:px-6 py-3.5 flex flex-col sm:flex-row justify-between items-center gap-3"
            style={{ background: 'rgba(240,245,255,0.5)', borderTop: '1px solid rgba(203,213,225,0.4)' }}
          >
            <p className="text-[11px] font-medium" style={{ color: '#94A3B8' }}>
              Mostrando {(currentPage - 1) * 5 + 1}–{Math.min(currentPage * 5, totalResults)} de {totalResults} resultados
            </p>
            <nav className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="w-7 h-7 flex items-center justify-center rounded-lg cursor-pointer transition-colors"
                style={{ color: '#94A3B8' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(30,64,175,0.08)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
              {[1, 2, 3].map((p) => (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className="w-7 h-7 flex items-center justify-center rounded-lg text-[11px] font-bold cursor-pointer transition-all duration-150"
                  style={{
                    background: currentPage === p ? 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)' : 'transparent',
                    color: currentPage === p ? 'white' : '#94A3B8',
                    boxShadow: currentPage === p ? '0 2px 8px rgba(30,64,175,0.3)' : 'none',
                    fontFamily: "'Fira Code', monospace",
                  }}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(p => Math.min(Math.ceil(totalResults / 5), p + 1))}
                className="w-7 h-7 flex items-center justify-center rounded-lg cursor-pointer transition-colors"
                style={{ color: '#94A3B8' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(30,64,175,0.08)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </nav>
          </div>
        </div>
      </section>
    </>
  );
};

export default GroupsDashboard;
