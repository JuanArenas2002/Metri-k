import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Spinner } from '@juanarenas31/metrik-ui';
import ResearcherHeader from '../components/sections/ResearcherHeader';
import OdsContributionsSection from '../components/sections/OdsContributionsSection';
import AuthorAnalysisCharts from '../components/sections/AuthorAnalysisCharts';
import AuthorInventorySection from '../components/sections/AuthorInventorySection';
import AuthorMetricsSection from '../components/sections/AuthorMetricsSection';
import ProductionByTypologyChart from '../components/sections/ProductionByTypologyChart';
import Drawer from '../components/ui/Drawer';
import { useResearcherProfile } from '../hooks/useResearcherProfile';
import { useUnifiedSync } from '../hooks/useUnifiedSync';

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
        <span className="text-fg-subtle">›</span>
        <span className="text-xs font-medium text-fg">{profile?.name || 'Cargando…'}</span>
      </nav>

      {/* Researcher header */}
      <ResearcherHeader researcher={profile} isLoading={isLoading} />

      {/* Action bar */}
      {id && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 -mt-2">
          <div className="flex items-center gap-2 min-h-[32px]">
            {syncStatus === 'success' && syncResult && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium rounded-md px-3 py-1.5 bg-success-soft text-success">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                Sincronizado — {syncResult.totalPublications} pubs · {syncResult.totalCitations.toLocaleString()} citas
                <button type="button" onClick={resetSync} className="ml-1 opacity-60 hover:opacity-100 cursor-pointer">✕</button>
              </span>
            )}
            {syncStatus === 'error' && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium rounded-md px-3 py-1.5 bg-danger-soft text-danger">
                <span className="material-symbols-outlined text-[16px]">error</span>
                {syncError}
                <button type="button" onClick={resetSync} className="ml-1 opacity-60 hover:opacity-100 cursor-pointer">✕</button>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => sync(id)}
              loading={syncStatus === 'loading'}
              leftIcon={<span className="material-symbols-outlined text-[16px]">refresh</span>}
              title="Sincroniza todas las plataformas"
            >
              {syncStatus === 'loading' ? 'Sincronizando…' : 'Sincronizar'}
            </Button>

            <Button variant="primary" size="sm" onClick={() => setShowMetrics(true)} leftIcon={<span className="material-symbols-outlined text-[16px]">bar_chart</span>}>
              Ver métricas
            </Button>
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
                  <h2 className="text-lg font-semibold tracking-tight text-fg font-display">
                    {profile!.groupName}
                    {profile!.groupId && (
                      <span className="text-sm font-normal ml-2 text-fg-muted font-mono">— {profile!.groupId}</span>
                    )}
                  </h2>
                </div>
                {profile!.researchLines && profile!.researchLines.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border">
                    {profile!.researchLines.slice(0, 1).map((line) => (
                      <div key={line}>
                        <p className="text-2xs uppercase font-medium tracking-uppercase mb-2 text-fg-muted">Línea Principal</p>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-accent-soft text-accent">
                          <span className="w-2 h-2 rounded-full" style={{ background: 'var(--color-accent)' }} />
                          {line}
                        </span>
                      </div>
                    ))}
                    {profile!.researchLines.slice(1, 2).map((line) => (
                      <div key={line}>
                        <p className="text-2xs uppercase font-medium tracking-uppercase mb-2 text-fg-muted">Línea Secundaria</p>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-surface-muted text-fg-muted border border-border">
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
        <ProductionByTypologyChart metrics={productionMetrics} yearRange={yearRange} />

        {/* Analysis charts */}
        {id && <AuthorAnalysisCharts key={`analysis-${refreshKey}`} authorId={id} />}
      </div>

      {/* Production KPIs */}
      <section className="mb-6">
        <h3 className="text-lg font-semibold mb-5 tracking-tight text-fg font-display">
          Producción Investigativa
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4">
          {kpiCards.map((card) => (
            <div key={card.label} className="card p-5">
              <div className="flex justify-between items-start mb-2">
                <span className="text-2xs font-medium uppercase tracking-uppercase leading-tight text-fg-muted">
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
                  <span className="text-4xl font-semibold tabular-nums text-fg font-display">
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
          <div
            className="fixed inset-0 flex items-center justify-center p-4"
            style={{ zIndex: 'var(--z-toast)', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
          >
            <div className="w-full max-w-xs flex flex-col items-center gap-5 rounded-xl bg-surface border border-border shadow-lg p-8 text-center">
              <Spinner size="xl" className="text-primary" label="Sincronizando perfil" />
              <div>
                <p className="text-fg font-semibold text-base">Sincronizando perfil</p>
                <p className="text-fg-muted text-sm mt-1">{profile?.name}</p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {['Scopus', 'OpenAlex', 'WoS', 'CVLac', 'Datos Abiertos'].map((p) => (
                  <span key={p} className="text-2xs font-medium text-fg-muted bg-surface-muted rounded-full px-2.5 py-1">
                    {p}
                  </span>
                ))}
              </div>
              <p className="text-fg-subtle text-xs">Este proceso puede tardar hasta 2 minutos</p>
            </div>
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
