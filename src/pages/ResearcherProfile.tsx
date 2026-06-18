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
import { useUnifiedSync } from '../hooks/useUnifiedSync';
import type { ProductionMetrics } from '../types';

// ── Production bars ──────────────────────────────────────────────────────────

interface BarData {
  label: string;
  shortLabel: string;
  value: number;
  color: string;
}

const BAR_DEFS: BarData[] = [
  { label: 'Nuevo Conocimiento', shortLabel: 'GNC', value: 0, color: 'var(--chart-1)' },
  { label: 'Desarrollo Tecnológico', shortLabel: 'DTI', value: 0, color: 'var(--chart-4)' },
  { label: 'Apropiación / Divulgación', shortLabel: 'ASC', value: 0, color: 'var(--chart-7)' },
  { label: 'Formación Rec. Humano', shortLabel: 'FRH', value: 0, color: 'var(--chart-3)' },
];

function buildBars(metrics?: ProductionMetrics): BarData[] {
  if (!metrics) return BAR_DEFS;
  return [
    { ...BAR_DEFS[0], value: metrics.gnc },
    { ...BAR_DEFS[1], value: metrics.dti },
    { ...BAR_DEFS[2], value: metrics.asc },
    { ...BAR_DEFS[3], value: metrics.frh },
  ];
}

// ── Page ─────────────────────────────────────────────────────────────────────

const ResearcherProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [yearRange] = useState('2018 – 2025');
  const [showMetrics, setShowMetrics] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { status: syncStatus, result: syncResult, error: syncError, sync, reset: resetSync } = useUnifiedSync();

  const {
    profile,
    productionMetrics,
    odsContributions,
    isLoading,
    fetchFullProfile,
  } = useResearcherProfile(id);

  useEffect(() => {
    if (syncStatus === 'success' && id) {
      fetchFullProfile(id);
      setRefreshKey((k) => k + 1);
    }
  }, [syncStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  const bars = buildBars(productionMetrics);
  const maxVal = Math.max(...bars.map((b) => b.value), 1);

  const kpiCards = [
    { label: 'Nuevo Conocimiento', icon: 'description', value: productionMetrics?.gnc },
    { label: 'Desarrollo Tecnológico', icon: 'settings', value: productionMetrics?.dti },
    { label: 'Apropiación, Divulgación', icon: 'group', value: productionMetrics?.asc },
    { label: 'Formación de Recurso Humano', icon: 'school', value: productionMetrics?.frh },
    { label: 'Proyectos', icon: 'folder_shared', value: productionMetrics?.projects },
  ];

  return (
    <>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 mb-6">
        <button type="button"
          onClick={() => navigate('/investigadores')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:text-accent-hover transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[14px]">group</span>
          Investigadores
        </button>
        <span className="text-text-faint">›</span>
        <span className="text-xs font-medium text-text">{profile?.name || 'Cargando…'}</span>
      </nav>

      {/* Researcher header */}
      <ResearcherHeader researcher={profile} isLoading={isLoading} />

      {/* Action bar */}
      {id && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 -mt-2">
          <div className="flex items-center gap-2 min-h-[32px]">
            {syncStatus === 'success' && syncResult && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium rounded-md px-3 py-1.5 bg-success-soft text-success-fg">
                <FiCheckCircle size={13} />
                Sincronizado — {syncResult.totalPublications} pubs · {syncResult.totalCitations.toLocaleString()} citas
                <button type="button" onClick={resetSync} className="ml-1 opacity-60 hover:opacity-100 cursor-pointer">✕</button>
              </span>
            )}
            {syncStatus === 'error' && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium rounded-md px-3 py-1.5 bg-danger-soft text-danger-fg">
                <FiAlertCircle size={13} />
                {syncError}
                <button type="button" onClick={resetSync} className="ml-1 opacity-60 hover:opacity-100 cursor-pointer">✕</button>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button type="button" onClick={() => sync(id)} disabled={syncStatus === 'loading'} className="btn btn-secondary text-sm" title="Sincroniza todas las plataformas">
              <FiRefreshCw size={15} className={syncStatus === 'loading' ? 'animate-spin' : ''} />
              {syncStatus === 'loading' ? 'Sincronizando…' : 'Sincronizar'}
            </button>

            <button type="button" onClick={() => setShowMetrics(true)} className="btn btn-primary text-sm">
              <FiBarChart2 size={15} />
              Ver métricas
            </button>
          </div>
        </div>
      )}

      {/* Group card */}
      {(profile?.groupName || isLoading) && (
        <section className="card overflow-hidden mb-6">
          <div className="p-6">
            {isLoading ? (
              <div className="space-y-3">
                <div className="h-6 w-64 rounded shimmer" />
                <div className="h-4 w-80 rounded shimmer" />
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 bg-accent-soft">
                    <span className="material-symbols-outlined text-[16px] text-accent">groups</span>
                  </div>
                  <h2 className="text-lg font-semibold tracking-tight text-text" style={{ fontFamily: 'var(--font-display)' }}>
                    {profile!.groupName}
                    {profile!.groupId && (
                      <span className="text-sm font-normal ml-2 text-text-muted font-mono">— {profile!.groupId}</span>
                    )}
                  </h2>
                </div>
                {profile!.researchLines && profile!.researchLines.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border">
                    {profile!.researchLines.slice(0, 1).map((line) => (
                      <div key={line}>
                        <p className="text-2xs uppercase font-medium tracking-uppercase mb-2 text-text-muted">Línea Principal</p>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-accent-soft text-accent">
                          <span className="w-2 h-2 rounded-full" style={{ background: 'var(--color-accent)' }} />
                          {line}
                        </span>
                      </div>
                    ))}
                    {profile!.researchLines.slice(1, 2).map((line) => (
                      <div key={line}>
                        <p className="text-2xs uppercase font-medium tracking-uppercase mb-2 text-text-muted">Línea Secundaria</p>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-bg-soft text-text-soft border border-border">
                          <span className="w-2 h-2 rounded-full" style={{ background: 'var(--chart-6)' }} />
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

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        {/* Production by typology bar chart */}
        <div className="card p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="font-semibold text-base text-text tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>Producción por Tipología</h3>
              <p className="text-xs text-text-muted mt-0.5">Producción científica</p>
            </div>
            <span className="pill tabular-nums font-mono">{yearRange}</span>
          </div>

          <div className="relative h-52">
            {[100, 75, 50, 25, 0].map((pct) => (
              <div key={pct} className="absolute w-full flex items-center gap-2" style={{ bottom: `${pct}%` }}>
                <span className="text-2xs w-8 text-right flex-shrink-0 text-text-faint font-mono tabular-nums">
                  {Math.round((maxVal * pct) / 100)}
                </span>
                <div className="flex-1 border-t border-dashed" style={{ borderColor: 'var(--chart-grid)' }} />
              </div>
            ))}

            <div className="absolute inset-0 pl-10 flex items-end justify-around gap-4">
              {bars.map((bar) => (
                <div key={bar.shortLabel} className="flex flex-col items-center gap-2 flex-1 h-full justify-end group">
                  <div className="relative w-full flex items-end justify-center h-full">
                    <div
                      className="w-10 rounded-t-md transition-all duration-slow ease-out-soft"
                      style={{
                        height: bar.value > 0 ? `${(bar.value / maxVal) * 100}%` : '4px',
                        background: bar.color,
                        minHeight: '4px',
                      }}
                      title={`${bar.label}: ${bar.value}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2">
            {bars.map((bar) => (
              <div key={bar.shortLabel} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: bar.color }} />
                <span className="text-xs truncate text-text-soft">{bar.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Analysis charts */}
        {id && <AuthorAnalysisCharts key={`analysis-${refreshKey}`} authorId={id} />}
      </div>

      {/* Production KPIs */}
      <section className="mb-6">
        <h3 className="text-lg font-semibold mb-5 tracking-tight text-text" style={{ fontFamily: 'var(--font-display)' }}>
          Producción Investigativa
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4">
          {kpiCards.map((card) => (
            <div key={card.label} className="card p-5">
              <div className="flex justify-between items-start mb-2">
                <span className="text-2xs font-medium uppercase tracking-uppercase leading-tight text-text-muted">
                  {card.label}
                </span>
                <span className="material-symbols-outlined text-2xl text-accent" style={{ opacity: 0.25 }}>
                  {card.icon}
                </span>
              </div>
              <div className="text-center py-4">
                {isLoading ? (
                  <div className="h-10 rounded shimmer" />
                ) : (
                  <span className="text-4xl font-semibold tabular-nums text-text" style={{ fontFamily: 'var(--font-display)' }}>
                    {card.value ?? '—'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ODS */}
      <OdsContributionsSection odsContributions={odsContributions} isLoading={isLoading} />

      {/* Inventory */}
      {id && <AuthorInventorySection key={`inventory-${refreshKey}`} authorId={id} />}

      {/* Sync loading overlay */}
      {syncStatus === 'loading' &&
        createPortal(
          <div className="fixed inset-0 flex flex-col items-center justify-center gap-5" style={{ zIndex: 'var(--z-toast)', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-white/10" />
              <div className="absolute inset-0 rounded-full border-4 border-t-accent border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              <div className="absolute inset-2 rounded-full bg-white/5 flex items-center justify-center">
                <FiRefreshCw size={20} className="text-accent" />
              </div>
            </div>
            <div className="text-center">
              <p className="text-white font-semibold text-base">Sincronizando perfil</p>
              <p className="text-white/70 text-sm mt-1">{profile?.name}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 max-w-xs">
              {['Scopus', 'OpenAlex', 'WoS', 'CVLac', 'Datos Abiertos'].map((p) => (
                <span key={p} className="text-2xs font-medium text-white/60 bg-white/10 rounded-full px-2.5 py-1">
                  {p}
                </span>
              ))}
            </div>
            <p className="text-white/50 text-xs">Este proceso puede tardar hasta 2 minutos</p>
          </div>,
          document.body,
        )}

      {/* Metrics drawer */}
      {id && (
        <Drawer
          isOpen={showMetrics}
          onClose={() => setShowMetrics(false)}
          title="Métricas Bibliométricas"
          subtitle={profile?.name}
          icon="bar_chart"
          width="min(900px, 100vw)"
        >
          <AuthorMetricsSection key={`metrics-${refreshKey}`} authorId={id} />
        </Drawer>
      )}
    </>
  );
};

export default ResearcherProfile;
