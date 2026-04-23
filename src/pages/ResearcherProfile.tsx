import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { FiBarChart2, FiRefreshCw, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import ResearcherHeader from '../components/sections/ResearcherHeader';
import OdsContributionsSection from '../components/sections/OdsContributionsSection';
import AuthorAnalysisCharts from '../components/sections/AuthorAnalysisCharts';
import AuthorInventorySection from '../components/sections/AuthorInventorySection';
import AuthorMetricsSection from '../components/sections/AuthorMetricsSection';
import Drawer from '../components/ui/Drawer';
import { useResearcherProfile } from '../hooks/useResearcherProfile';
import { useUnifiedSync } from '../hooks';
import type { ProductionMetrics } from '../types';

// ── Bar chart ────────────────────────────────────────────────────────────────

interface BarData {
  label: string;
  shortLabel: string;
  value: number;
  from: string;
  to: string;
}

const BAR_COLORS: BarData[] = [
  { label: 'Nuevo Conocimiento',        shortLabel: 'GNC', value: 0, from: '#9333ea', to: '#c084fc' },
  { label: 'Desarrollo Tecnológico',    shortLabel: 'DTI', value: 0, from: '#e11d48', to: '#fb7185' },
  { label: 'Apropiación / Divulgación', shortLabel: 'ASC', value: 0, from: '#14b8a6', to: '#5eead4' },
  { label: 'Formación Rec. Humano',     shortLabel: 'FRH', value: 0, from: '#f59e0b', to: '#fcd34d' },
];

function buildBars(metrics?: ProductionMetrics): BarData[] {
  if (!metrics) return BAR_COLORS;
  return [
    { ...BAR_COLORS[0], value: metrics.gnc },
    { ...BAR_COLORS[1], value: metrics.dti },
    { ...BAR_COLORS[2], value: metrics.asc },
    { ...BAR_COLORS[3], value: metrics.frh },
  ];
}

// ── Page ─────────────────────────────────────────────────────────────────────

const ResearcherProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [yearRange] = useState('2018 - 2025');
  const [showMetrics, setShowMetrics]   = useState(false);
  const [refreshKey, setRefreshKey]     = useState(0);
  const { status: syncStatus, result: syncResult, error: syncError, sync, reset: resetSync } = useUnifiedSync();

  const {
    profile,
    publications,
    totalPublications,
    productionMetrics,
    odsContributions,
    isLoading,
    fetchFullProfile,
  } = useResearcherProfile(id);

  // Re-fetch all data silently after a successful sync
  useEffect(() => {
    if (syncStatus === 'success' && id) {
      fetchFullProfile(id);
      setRefreshKey((k) => k + 1);
    }
  }, [syncStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  const bars = buildBars(productionMetrics);
  const maxVal = Math.max(...bars.map((b) => b.value), 1);

  // KPI cards definition
  const kpiCards = [
    { label: 'Nuevo Conocimiento',          icon: 'description',   value: productionMetrics?.gnc },
    { label: 'Desarrollo Tecnológico',      icon: 'settings',      value: productionMetrics?.dti },
    { label: 'Apropiación, Divulgación',    icon: 'group',         value: productionMetrics?.asc },
    { label: 'Formación de Recurso Humano', icon: 'school',        value: productionMetrics?.frh },
    { label: 'Proyectos',                   icon: 'folder_shared', value: productionMetrics?.projects },
  ];

  return (
    <>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 mb-8">
        <button
          onClick={() => navigate('/investigadores')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold transition-colors duration-150 cursor-pointer"
          style={{ color: '#3B82F6' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#1E40AF'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#3B82F6'; }}
        >
          <span className="material-symbols-outlined text-[14px]">group</span>
          Investigadores
        </button>
        <span style={{ color: '#CBD5E1' }}>›</span>
        <span className="text-xs font-bold" style={{ color: '#1E3A8A', fontFamily: "'Fira Sans', sans-serif" }}>
          {profile?.name || 'Cargando...'}
        </span>
      </nav>

      {/* ── Researcher header card ── */}
      <ResearcherHeader researcher={profile} isLoading={isLoading} />

      {/* ── Action bar: Sync + Metrics ── */}
      {id && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 -mt-2">

          {/* Sync feedback */}
          <div className="flex items-center gap-2 min-h-[32px]">
            {syncStatus === 'success' && syncResult && (
              <span
                className="inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg px-3 py-1.5"
                style={{ background: 'rgba(22,163,74,0.08)', border: '1px solid rgba(22,163,74,0.25)', color: '#15803D' }}
              >
                <FiCheckCircle size={13} />
                Sincronizado — {syncResult.totalPublications} pubs · {syncResult.totalCitations.toLocaleString()} citas
                <button onClick={resetSync} className="ml-1 opacity-60 hover:opacity-100 cursor-pointer">✕</button>
              </span>
            )}
            {syncStatus === 'error' && (
              <span
                className="inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg px-3 py-1.5"
                style={{ background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.25)', color: '#B91C1C' }}
              >
                <FiAlertCircle size={13} />
                {syncError}
                <button onClick={resetSync} className="ml-1 opacity-60 hover:opacity-100 cursor-pointer">✕</button>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {/* Global sync button */}
            <button
              onClick={() => sync(id)}
              disabled={syncStatus === 'loading'}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              style={{
                background: 'rgba(255,255,255,0.9)',
                border: '1px solid rgba(203,213,225,0.6)',
                color: '#475569',
                boxShadow: '0 1px 4px rgba(15,23,42,0.06)',
              }}
              onMouseEnter={e => { if (syncStatus !== 'loading') (e.currentTarget as HTMLElement).style.background = 'rgba(240,245,255,0.95)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.9)'; }}
              title="Sincroniza todas las plataformas: Scopus, OpenAlex, WoS, CVLac, Datos Abiertos"
            >
              <FiRefreshCw size={15} className={syncStatus === 'loading' ? 'animate-spin' : ''} />
              {syncStatus === 'loading' ? 'Sincronizando…' : 'Sincronizar'}
            </button>

            {/* Metrics drawer button */}
            <button
              onClick={() => setShowMetrics(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all duration-200 cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
                boxShadow: '0 4px 14px rgba(30,64,175,0.35)',
                border: 'none',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 20px rgba(30,64,175,0.5)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 14px rgba(30,64,175,0.35)'; }}
            >
              <FiBarChart2 size={15} />
              Ver métricas
            </button>
          </div>
        </div>
      )}

      {/* ── Group card ── */}
      {(profile?.groupName || isLoading) && (
        <section
          className="rounded-2xl overflow-hidden mb-8"
          style={{
            background: 'rgba(255,255,255,0.92)',
            border: '1px solid rgba(203,213,225,0.6)',
            boxShadow: '0 2px 12px rgba(15,23,42,0.06)',
          }}
        >
          {/* Accent bar */}
          <div className="h-[3px]" style={{ background: 'linear-gradient(90deg, #1E40AF 0%, #3B82F6 50%, #60A5FA 100%)' }} />
          <div className="p-6">
            {isLoading ? (
              <div className="animate-pulse space-y-3">
                <div className="h-6 rounded-lg w-64" style={{ background: 'rgba(203,213,225,0.3)' }} />
                <div className="h-4 rounded-lg w-80" style={{ background: 'rgba(203,213,225,0.2)' }} />
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-1">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(30,64,175,0.08)', border: '1px solid rgba(30,64,175,0.15)' }}
                  >
                    <span className="material-symbols-outlined text-[16px]" style={{ color: '#3B82F6' }}>groups</span>
                  </div>
                  <h2 className="text-xl font-bold tracking-tight" style={{ color: '#1E3A8A', fontFamily: "'Fira Sans', sans-serif" }}>
                    {profile!.groupName}
                    {profile!.groupId && (
                      <span className="text-sm font-medium ml-2" style={{ color: '#94A3B8', fontFamily: "'Fira Code', monospace" }}>
                        — {profile!.groupId}
                      </span>
                    )}
                  </h2>
                </div>
                {profile!.researchLines && profile!.researchLines.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6 pt-4" style={{ borderTop: '1px solid rgba(203,213,225,0.4)' }}>
                    {profile!.researchLines.slice(0, 1).map((line) => (
                      <div key={line}>
                        <p className="text-[10px] uppercase font-bold tracking-wider mb-2" style={{ color: '#94A3B8' }}>
                          Línea Principal
                        </p>
                        <span
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                          style={{ background: 'rgba(59,130,246,0.08)', color: '#1E40AF', border: '1px solid rgba(59,130,246,0.2)' }}
                        >
                          <span className="w-2 h-2 rounded-full" style={{ background: '#3B82F6' }} />
                          {line}
                        </span>
                      </div>
                    ))}
                    {profile!.researchLines.slice(1, 2).map((line) => (
                      <div key={line}>
                        <p className="text-[10px] uppercase font-bold tracking-wider mb-2" style={{ color: '#94A3B8' }}>
                          Línea Secundaria
                        </p>
                        <span
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                          style={{ background: 'rgba(99,102,241,0.08)', color: '#4338ca', border: '1px solid rgba(99,102,241,0.2)' }}
                        >
                          <span className="w-2 h-2 rounded-full" style={{ background: '#6366f1' }} />
                          {line}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      )}

      {/* ── Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 mb-6">
        {/* Bar chart — Producción por Tipología */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            background: 'rgba(255,255,255,0.92)',
            border: '1px solid rgba(203,213,225,0.6)',
            boxShadow: '0 2px 12px rgba(15,23,42,0.06)',
          }}
        >
          {/* Accent bar */}
          <div className="h-[3px]" style={{ background: 'linear-gradient(90deg, #1E40AF 0%, #3B82F6 50%, #60A5FA 100%)' }} />
          <div className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="font-bold text-lg" style={{ color: '#1E3A8A', fontFamily: "'Fira Sans', sans-serif" }}>Producción por Tipología</h3>
                <p className="text-xs font-medium" style={{ color: '#94A3B8' }}>Producción científica</p>
              </div>
              <span
                className="text-xs font-semibold rounded-full px-3 py-1"
                style={{ color: '#475569', background: 'rgba(203,213,225,0.25)', border: '1px solid rgba(203,213,225,0.5)', fontFamily: "'Fira Code', monospace" }}
              >
                {yearRange}
              </span>
            </div>

            {/* Y-axis + bars */}
            <div className="relative h-52">
              {[100, 75, 50, 25, 0].map((pct) => (
                <div key={pct} className="absolute w-full flex items-center gap-2" style={{ bottom: `${pct}%` }}>
                  <span className="text-[10px] w-8 text-right flex-shrink-0" style={{ color: '#CBD5E1', fontFamily: "'Fira Code', monospace" }}>
                    {Math.round((maxVal * pct) / 100)}
                  </span>
                  <div className="flex-1" style={{ borderTop: '1px dashed rgba(203,213,225,0.5)' }} />
                </div>
              ))}

              {/* Bars */}
              <div className="absolute inset-0 pl-10 flex items-end justify-around gap-4 pb-0">
                {bars.map((bar) => (
                  <div key={bar.shortLabel} className="flex flex-col items-center gap-2 flex-1">
                    <div className="relative w-full flex items-end justify-center h-full">
                      <div
                        className="w-10 rounded-t-lg transition-all duration-500 relative overflow-hidden"
                        style={{
                          height: bar.value > 0 ? `${(bar.value / maxVal) * 100}%` : '4px',
                          background: `linear-gradient(to top, ${bar.from}, ${bar.to})`,
                          minHeight: '4px',
                          boxShadow: `0 -2px 8px ${bar.from}40`,
                        }}
                        title={`${bar.label}: ${bar.value}`}
                      >
                        {/* Shine overlay */}
                        <div className="absolute inset-0 w-1/3" style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0.2), transparent)' }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2">
              {bars.map((bar) => (
                <div key={bar.shortLabel} className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: `linear-gradient(to right, ${bar.from}, ${bar.to})` }} />
                  <span className="text-[11px] truncate" style={{ color: '#64748B' }}>{bar.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Analysis of Citations Chart */}
        {id && (
          <AuthorAnalysisCharts key={`analysis-${refreshKey}`} authorId={id} />
        )}
      </div>

      {/* ── Production KPIs ── */}
      <section className="mb-8">
        <h3 className="text-xl font-bold mb-6 tracking-tight" style={{ color: '#1E3A8A', fontFamily: "'Fira Sans', sans-serif" }}>
          Producción Investigativa
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-5">
          {kpiCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl overflow-hidden flex flex-col justify-between"
              style={{
                background: 'rgba(255,255,255,0.92)',
                border: '1px solid rgba(203,213,225,0.6)',
                boxShadow: '0 2px 12px rgba(15,23,42,0.06)',
              }}
            >
              {/* Accent bar */}
              <div className="h-[3px]" style={{ background: 'linear-gradient(90deg, #1E40AF 0%, #3B82F6 50%, #60A5FA 100%)' }} />
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider leading-tight" style={{ color: '#94A3B8' }}>
                    {card.label}
                  </span>
                  <span className="material-symbols-outlined text-3xl" style={{ color: 'rgba(30,64,175,0.12)' }}>
                    {card.icon}
                  </span>
                </div>
                <div className="text-center py-4">
                  {isLoading ? (
                    <div className="h-10 rounded-lg animate-pulse" style={{ background: 'rgba(203,213,225,0.3)' }} />
                  ) : (
                    <span className="text-4xl font-extrabold" style={{ color: '#1E3A8A', fontFamily: "'Fira Code', monospace" }}>
                      {card.value ?? '—'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── ODS ── */}
      <OdsContributionsSection odsContributions={odsContributions} isLoading={isLoading} />

      {/* ── Inventory ── */}
      {id && <AuthorInventorySection key={`inventory-${refreshKey}`} authorId={id} />}

      {/* ── Sync loading overlay (portal → always covers full screen) ── */}
      {syncStatus === 'loading' && createPortal(
        <div
          className="fixed inset-0 flex flex-col items-center justify-center gap-5"
          style={{ zIndex: 200, backgroundColor: 'rgba(15,23,42,0.75)' }}
        >
          {/* Spinner */}
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-white/10" />
            <div className="absolute inset-0 rounded-full border-4 border-t-blue-400 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
            <div className="absolute inset-2 rounded-full bg-white/5 flex items-center justify-center">
              <FiRefreshCw size={20} className="text-blue-400" />
            </div>
          </div>

          {/* Text */}
          <div className="text-center">
            <p className="text-white font-bold text-base">Sincronizando perfil</p>
            <p className="text-slate-300 text-sm mt-1">{profile?.name}</p>
          </div>

          {/* Platforms list */}
          <div className="flex flex-wrap justify-center gap-2 max-w-xs">
            {['Scopus', 'OpenAlex', 'WoS', 'CVLac', 'Datos Abiertos'].map((p) => (
              <span key={p} className="text-[11px] font-semibold text-white/60 bg-white/10 rounded-full px-2.5 py-1">
                {p}
              </span>
            ))}
          </div>

          <p className="text-slate-400 text-xs">Este proceso puede tardar hasta 2 minutos</p>
        </div>,
        document.body,
      )}

      {/* ── Metrics Drawer ── */}
      {id && (
        <Drawer
          isOpen={showMetrics}
          onClose={() => setShowMetrics(false)}
          title="Métricas Bibliométricas"
          subtitle={profile?.name}
          icon={<FiBarChart2 size={14} className="text-white" />}
        >
          <div className="p-4 sm:p-5">
            <AuthorMetricsSection key={`metrics-${refreshKey}`} authorId={id} />
          </div>
        </Drawer>
      )}
    </>
  );
};

export default ResearcherProfile;
