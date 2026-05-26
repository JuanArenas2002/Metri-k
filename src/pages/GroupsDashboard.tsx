import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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

// ── Group selector dropdown ───────────────────────────────────────────────────
interface GroupSelectorProps {
  groups: { id: string; name: string; code: string; category?: string }[];
  currentCod: string;
  onSelect: (cod: string) => void;
}

function GroupSelector({ groups, currentCod, onSelect }: GroupSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = groups.find(g => g.code === currentCod || g.id === currentCod);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (groups.length <= 1) return null;

  const [q, setQ] = useState('');
  const visible = q.trim()
    ? groups.filter(g => g.name.toLowerCase().includes(q.toLowerCase()))
    : groups;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => { setOpen(o => !o); setQ(''); }}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold transition-all hover:opacity-80"
        style={{ background: 'rgba(30,64,175,0.07)', border: '1px solid rgba(30,64,175,0.15)', color: '#1E40AF' }}
      >
        <span className="material-symbols-outlined text-[15px]">swap_horiz</span>
        <span className="max-w-[140px] truncate">{current?.name ?? 'Cambiar grupo'}</span>
        <span className="material-symbols-outlined text-[15px]">{open ? 'expand_less' : 'expand_more'}</span>
      </button>

      {open && (
        <div
          className="absolute top-full right-0 mt-1 z-50 rounded-xl overflow-hidden w-72"
          style={{ background: 'white', border: '1px solid rgba(203,213,225,0.7)', boxShadow: '0 8px 24px rgba(15,23,42,0.14)' }}
        >
          {/* Search */}
          <div className="p-2 border-b" style={{ borderColor: 'rgba(203,213,225,0.4)' }}>
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg" style={{ background: 'rgba(241,245,249,0.9)' }}>
              <span className="material-symbols-outlined text-[14px]" style={{ color: '#94A3B8' }}>search</span>
              <input
                autoFocus
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder="Buscar grupo..."
                className="flex-1 bg-transparent text-[12px] outline-none"
                style={{ color: '#0F172A' }}
              />
            </div>
          </div>

          {/* List */}
          <div className="overflow-y-auto" style={{ maxHeight: 280 }}>
            {visible.length === 0 ? (
              <p className="text-[12px] text-center py-6" style={{ color: '#94A3B8' }}>Sin resultados</p>
            ) : visible.map(g => {
              const isActive = g.code === currentCod || g.id === currentCod;
              return (
                <button
                  key={g.id}
                  onClick={() => { onSelect(g.code || g.id); setOpen(false); setQ(''); }}
                  className="w-full text-left px-3 py-2 flex items-center gap-2 transition-colors hover:bg-blue-50"
                  style={{ borderBottom: '1px solid rgba(203,213,225,0.25)', background: isActive ? 'rgba(59,130,246,0.05)' : 'transparent' }}
                >
                  {g.category && (
                    <span
                      className="text-[9px] font-bold px-1.5 py-0.5 rounded flex-shrink-0"
                      style={{ background: 'rgba(30,64,175,0.1)', color: '#1E40AF', minWidth: 22, textAlign: 'center' }}
                    >
                      {g.category}
                    </span>
                  )}
                  <span
                    className="flex-1 text-[12px] truncate"
                    style={{ color: isActive ? '#1E40AF' : '#1E3A8A', fontWeight: isActive ? 700 : 500 }}
                  >
                    {g.name}
                  </span>
                  {isActive && <span className="material-symbols-outlined text-[14px] flex-shrink-0" style={{ color: '#3B82F6' }}>check</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ── GroupsDashboard ───────────────────────────────────────────────────────────
const GroupsDashboard: React.FC = () => {
  const { cod } = useParams<{ cod: string }>();
  const navigate = useNavigate(); // usado en GroupSelector
  const {
    group, researchers, kpiMetrics, secondaryMetrics,
    productionData, trajectoryData, odsData, groupsList,
    isLoading, error,
    produccion, isFetchingProduccion,
    fetchDashboardData, fetchGroupsList,
  } = useDashboardData();

  const [search, setSearch] = useState('');

  // Load group data and group list (for selector) when cod changes
  useEffect(() => {
    if (cod) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      fetchDashboardData(cod);
      fetchGroupsList();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cod]);

  const handleGroupSelect = (groupCod: string) => {
    navigate(`/grupos/${groupCod}`);
  };

  const PAGE_SIZE = 10;
  const [prodPage, setProdPage] = useState(1);
  const filteredProd = search.trim()
    ? produccion.filter(p => p['Titulo'].toLowerCase().includes(search.toLowerCase()))
    : produccion;
  const prodTotalPages = Math.ceil(filteredProd.length / PAGE_SIZE);
  const prodPageItems = filteredProd.slice((prodPage - 1) * PAGE_SIZE, prodPage * PAGE_SIZE);

  return (
    <>
      {/* Error banner */}
      {error && !isLoading && (
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-[12px] font-medium mb-2"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#DC2626' }}
        >
          <span className="material-symbols-outlined text-[16px]">warning</span>
          {error}
        </div>
      )}

      {/* Top bar: back + group selector */}
      <div className="flex items-center justify-between mb-1">
        <button
          onClick={() => navigate('/grupos')}
          className="flex items-center gap-1.5 text-[12px] font-medium transition-opacity duration-150 hover:opacity-70"
          style={{ color: '#64748B' }}
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
        </button>

        {groupsList.length > 1 && (
          <GroupSelector
            groups={groupsList}
            currentCod={cod ?? ''}
            onSelect={handleGroupSelect}
          />
        )}
      </div>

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
              {isFetchingProduccion ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(203,213,225,0.3)' }}>
                    {[1, 2, 3, 4].map(c => (
                      <td key={c} className="px-4 md:px-6 py-4">
                        <div className="h-3.5 bg-slate-100 rounded animate-pulse" style={{ width: c === 2 ? '70%' : '40%' }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : prodPageItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-[13px]" style={{ color: '#94A3B8' }}>
                    {produccion.length === 0 ? 'Producción pendiente de integración con el backend' : 'Sin resultados para la búsqueda'}
                  </td>
                </tr>
              ) : (
                prodPageItems.map((prod, i) => (
                  <tr
                    key={i}
                    className="transition-colors duration-100 group"
                    style={{ borderBottom: '1px solid rgba(203,213,225,0.3)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(240,245,255,0.6)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td className="px-4 md:px-6 py-4 w-16">
                      <span className="font-bold text-[13px]" style={{ fontFamily: "'Fira Code', monospace", color: '#3B82F6' }}>
                        {prod['Año'] || '—'}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4 max-w-xs">
                      <span className="text-[13px] font-medium line-clamp-2" style={{ color: '#1E3A8A' }}>
                        {prod['Titulo']}
                      </span>
                      {prod['Revista'] && (
                        <span className="text-[11px] block mt-0.5 truncate" style={{ color: '#94A3B8' }}>
                          {prod['Revista']}
                        </span>
                      )}
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <TypeBadge type={prod['Tipología'] ?? ''} />
                    </td>
                    <td className="px-4 md:px-6 py-4 hidden md:table-cell">
                      <span className="text-[12px]" style={{ color: '#64748B' }}>
                        {prod['Columna'] || prod['Subtipo'] || '—'}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-right">
                      {prod['DOI'] && (
                        <a
                          href={`https://doi.org/${prod['DOI']}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] font-semibold hover:underline"
                          style={{ color: '#3B82F6' }}
                        >
                          DOI ↗
                        </a>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div
            className="px-4 md:px-6 py-3.5 flex flex-col sm:flex-row justify-between items-center gap-3"
            style={{ background: 'rgba(240,245,255,0.5)', borderTop: '1px solid rgba(203,213,225,0.4)' }}
          >
            <p className="text-[11px] font-medium" style={{ color: '#94A3B8' }}>
              {filteredProd.length > 0
                ? `Mostrando ${(prodPage - 1) * PAGE_SIZE + 1}–${Math.min(prodPage * PAGE_SIZE, filteredProd.length)} de ${filteredProd.length} resultados`
                : 'Sin producciones'}
            </p>
            {prodTotalPages > 1 && (
              <nav className="flex items-center gap-1">
                <button
                  onClick={() => setProdPage(p => Math.max(1, p - 1))}
                  disabled={prodPage <= 1}
                  className="w-7 h-7 flex items-center justify-center rounded-lg transition-colors disabled:opacity-30"
                  style={{ color: '#94A3B8' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(30,64,175,0.08)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                >
                  <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                </button>
                {Array.from({ length: Math.min(prodTotalPages, 5) }, (_, i) => {
                  const p = prodTotalPages <= 5 ? i + 1 : Math.max(1, prodPage - 2) + i;
                  if (p > prodTotalPages) return null;
                  return (
                    <button
                      key={p}
                      onClick={() => setProdPage(p)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg text-[11px] font-bold transition-all duration-150"
                      style={{
                        background: prodPage === p ? 'linear-gradient(135deg,#1E40AF 0%,#3B82F6 100%)' : 'transparent',
                        color: prodPage === p ? 'white' : '#94A3B8',
                        boxShadow: prodPage === p ? '0 2px 8px rgba(30,64,175,0.3)' : 'none',
                        fontFamily: "'Fira Code', monospace",
                      }}
                    >
                      {p}
                    </button>
                  );
                })}
                <button
                  onClick={() => setProdPage(p => Math.min(prodTotalPages, p + 1))}
                  disabled={prodPage >= prodTotalPages}
                  className="w-7 h-7 flex items-center justify-center rounded-lg transition-colors disabled:opacity-30"
                  style={{ color: '#94A3B8' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(30,64,175,0.08)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                >
                  <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                </button>
              </nav>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default GroupsDashboard;
