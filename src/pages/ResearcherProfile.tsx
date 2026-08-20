import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Spinner } from '@juanarenas31/metrik-ui';
import ResearcherHeader from '../components/sections/ResearcherHeader';
import OdsContributionsSection from '../components/sections/OdsContributionsSection';
import BreakdownCard from '../components/sections/BreakdownCard';
import AuthorInventorySection from '../components/sections/AuthorInventorySection';
import AuthorMetricsSection from '../components/sections/AuthorMetricsSection';
import AuthorEditDialog from '../components/sections/AuthorEditDialog';
import AuthorGruposSection from '../components/sections/AuthorGruposSection';
import Drawer from '../components/ui/Drawer';
import { Can } from '../auth/AuthProvider';
import { useResearcherProfile } from '../hooks/useResearcherProfile';
import { useAuthorGroup } from '../hooks/useAuthorGroup';
import { useUnifiedSync } from '../hooks/useUnifiedSync';

// ── Page ─────────────────────────────────────────────────────────────────────

const ResearcherProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [yearRange] = useState('2018 – 2025');
  const [showMetrics, setShowMetrics] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { status: syncStatus, result: syncResult, error: syncError, sync, reset: resetSync } = useUnifiedSync();

  const {
    profile,
    produccion,
    produccionAnios,
    odsContributions,
    isLoading,
    fetchFullProfile,
  } = useResearcherProfile(id);

  // Tras vincular identidades, los IDs externos suelen quedar en los perfiles
  // SECUNDARIOS. El grupo los trae agregados; sin él los chips salen vacíos.
  // `refreshKey` lo revalida tras sincronizar.
  const { group } = useAuthorGroup(id, refreshKey);

  useEffect(() => {
    if (syncStatus === 'success' && id) {
      fetchFullProfile(id);
      setRefreshKey((k) => k + 1);
    }
  }, [syncStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  // Si este perfil es secundario, redirigir al principal del grupo: el perfil
  // canónico de la persona es el principal (sus métricas/pubs ya van sumadas).
  useEffect(() => {
    const primary = profile?.primaryAuthorId;
    if (primary != null && String(primary) !== id) {
      navigate(`/investigador/${primary}`, { replace: true });
    }
  }, [profile?.primaryAuthorId, id, navigate]);

  // KPI de la extracción de GrupLAC. "Avalado" es el chulo de la última
  // convocatoria; "en nuestra base" son los que emparejaron con una canónica.
  const kpiCards = [
    { label: 'Productos en GrupLAC', icon: 'inventory_2', value: produccion?.total_productos },
    { label: 'Avalados', icon: 'verified', value: produccion?.avalados },
    { label: 'Sin avalar', icon: 'pending', value: produccion?.no_avalados },
    { label: 'En nuestra base', icon: 'database', value: produccion?.cruzados_en_bd },
    { label: 'Grupos', icon: 'diversity_3', value: produccion?.grupos?.length },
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
      <ResearcherHeader researcher={profile} group={group} isLoading={isLoading} />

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
            <Can permission="authors:write">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowEdit(true)}
                leftIcon={<span className="material-symbols-outlined text-[16px]">edit</span>}
                title="Editar perfil e identificadores"
              >
                Editar
              </Button>
            </Can>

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

      {/* Production KPIs — el resumen numérico va antes que los gráficos */}
      <section className="mb-6">
        <div className="flex items-baseline justify-between mb-4">
          <h3 className="text-lg font-semibold tracking-tight text-fg font-display">
            Producción Investigativa
          </h3>
          {produccionAnios && (
            <span className="text-xs tabular-nums font-mono text-fg-muted">{produccionAnios}</span>
          )}
        </div>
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

      {/*
        Cuerpo en dos carriles: los gráficos piden ancho, el contexto de grupos
        no. Sin `items-start` las columnas se estiran a la misma altura, y el
        grafo crece con `flex-1` hasta igualar la suma de las dos tarjetas de
        la izquierda. Por eso tampoco hay `sticky`: no queda hueco que fijar.
      */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="lg:col-span-2 flex flex-col gap-5">
          <BreakdownCard
            title="Producción por Tipología"
            subtitle="Tipo de producto declarado en GrupLAC"
            meta={produccionAnios ?? yearRange}
            isLoading={isLoading}
            emptyText="Sin producción declarada en GrupLAC."
            items={(produccion?.tipos ?? []).map((t) => ({
              label: t.tipo,
              value: t.n_productos,
              hint: t.avalados === t.n_productos ? 'todos avalados' : `${t.avalados} avalados`,
            }))}
          />
          <BreakdownCard
            title="Categorías Minciencias"
            subtitle="Categoría obtenida en convocatoria — solo lo que cruzó con el CSV oficial"
            isLoading={isLoading}
            emptyText="Ninguna de sus publicaciones aparece en el CSV de Minciencias."
            items={(produccion?.categorias ?? []).map((c) => ({
              label: c.categoria,
              value: c.n_pubs,
            }))}
          />
        </div>

        <aside className="flex flex-col gap-5 min-h-0">
          {id && (
            <AuthorGruposSection
              key={`grupos-${refreshKey}`}
              authorId={id}
              authorName={profile?.name}
              grupos={produccion?.grupos ?? []}
              className="card p-5 flex-1 flex flex-col min-h-0"
              grafoClassName="flex-1 min-h-[16rem] w-full"
            />
          )}

          {/* Group card */}
          {(profile?.groupName || isLoading) && (
            <section className="card overflow-hidden">
              <div className="p-5">
                {isLoading ? (
                  <div className="space-y-3">
                    <div className="h-6 w-3/4 rounded shimmer" />
                    <div className="h-4 w-full rounded shimmer" />
                  </div>
                ) : (
                  <>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 bg-accent-soft">
                        <span className="material-symbols-outlined text-[16px] text-accent">groups</span>
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-base font-semibold tracking-tight text-fg font-display leading-snug">
                          {profile!.groupName}
                        </h2>
                        {profile!.groupId && (
                          <span className="text-xs text-fg-muted font-mono">{profile!.groupId}</span>
                        )}
                      </div>
                    </div>
                    {/* Una columna: en el carril lateral no cabe la rejilla de dos. */}
                    {profile!.researchLines && profile!.researchLines.length > 0 && (
                      <div className="mt-4 flex flex-col gap-4 pt-4 border-t border-border">
                        {profile!.researchLines.slice(0, 1).map((line) => (
                          <div key={line}>
                            <p className="text-2xs uppercase font-medium tracking-uppercase mb-2 text-fg-muted">Línea Principal</p>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-accent-soft text-accent">
                              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: 'var(--color-accent)' }} />
                              {line}
                            </span>
                          </div>
                        ))}
                        {profile!.researchLines.slice(1, 2).map((line) => (
                          <div key={line}>
                            <p className="text-2xs uppercase font-medium tracking-uppercase mb-2 text-fg-muted">Línea Secundaria</p>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-surface-muted text-fg-muted border border-border">
                              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: 'var(--chart-6)' }} />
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
        </aside>
      </div>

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

      {/* Edit dialog */}
      <AuthorEditDialog
        open={showEdit}
        onOpenChange={setShowEdit}
        profile={profile}
        onSaved={() => {
          if (id) fetchFullProfile(id);
          setRefreshKey((k) => k + 1); // re-monta la sección de grupos
        }}
      />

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
