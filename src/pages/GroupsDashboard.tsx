import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Card,
  Stack,
  Skeleton,
} from '@juanarenas31/metrik-ui';
import { historial } from '../services/historial';
import TrayectoriaChart from '../components/sections/TrayectoriaChart';
import ChartDownloadButton from '../components/sections/ChartDownloadButton';
import type { TrayectoriaPunto } from '../types/historial';
import GroupHeaderSection from '../components/sections/GroupHeaderSection';
import MetricsSection from '../components/sections/MetricsSection';
import BarChart from '../components/sections/BarChart';
import ODSSection from '../components/sections/ODSSection';
import Badge from '../components/common/Badge';
import { useDashboardData } from '../hooks/useDashboardData';
import { ODS_ITEMS } from '../constants';

/* ── Publication type badge (4 typologies + fallback) ────────────────── */

const TYPE_VARIANTS: Record<string, 'accent' | 'success' | 'warning' | 'info' | 'neutral'> = {
  GNC: 'accent',
  DTI: 'warning',
  DPC: 'info',
  FRH: 'success',
};

function TypeBadge({ type }: { type: string }) {
  return <Badge text={type} variant={TYPE_VARIANTS[type] ?? 'neutral'} size="sm" />;
}

/* ── Group selector dropdown ─────────────────────────────────────────── */

interface GroupSelectorProps {
  groups: { id: string; name: string; code: string; category?: string }[];
  currentCod: string;
  onSelect: (cod: string) => void;
}

function GroupSelector({ groups, currentCod, onSelect }: GroupSelectorProps) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const current = groups.find((g) => g.code === currentCod || g.id === currentCod);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  if (groups.length <= 1) return null;

  const visible = q.trim()
    ? groups.filter((g) => g.name.toLowerCase().includes(q.toLowerCase()))
    : groups;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => {
          setOpen((o) => !o);
          setQ('');
        }}
        className="btn btn-secondary text-xs"
        aria-expanded={open}
      >
        <span className="material-symbols-outlined text-[15px] text-text-muted">swap_horiz</span>
        <span className="max-w-[160px] truncate">{current?.name ?? 'Cambiar grupo'}</span>
        <span className="material-symbols-outlined text-[15px] text-text-faint">
          {open ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-1 z-overlay w-72 card overflow-hidden shadow-lg animate-fade-in">
          {/* Search */}
          <div className="p-2 border-b border-border">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-[14px] text-text-faint pointer-events-none">
                search
              </span>
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar grupo…"
                className="w-full pl-7 pr-2 py-1.5 text-xs bg-bg-soft border border-border rounded-md outline-none text-text placeholder:text-text-faint focus:border-accent focus:shadow-focus transition-colors duration-fast"
              />
            </div>
          </div>

          {/* List */}
          <div className="overflow-y-auto" style={{ maxHeight: 280 }}>
            {visible.length === 0 ? (
              <p className="text-xs text-center py-6 text-text-muted">Sin resultados</p>
            ) : (
              visible.map((g) => {
                const isActive = g.code === currentCod || g.id === currentCod;
                return (
                  <button
                    key={g.id}
                    onClick={() => {
                      onSelect(g.code || g.id);
                      setOpen(false);
                      setQ('');
                    }}
                    className={[
                      'w-full text-left px-3 py-2 flex items-center gap-2 border-b border-border last:border-b-0 transition-colors duration-fast',
                      isActive
                        ? 'bg-accent-soft text-accent'
                        : 'text-text hover:bg-bg-soft',
                    ].join(' ')}
                  >
                    {g.category && (
                      <span
                        className="text-2xs font-semibold px-1.5 py-0.5 rounded flex-shrink-0 tabular-nums bg-bg-soft text-text-soft"
                        style={{ minWidth: 22, textAlign: 'center' }}
                      >
                        {g.category}
                      </span>
                    )}
                    <span className="flex-1 text-xs truncate">{g.name}</span>
                    {isActive && (
                      <span className="material-symbols-outlined text-[14px] flex-shrink-0">
                        check
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── GroupsDashboard ─────────────────────────────────────────────────── */

const GroupsDashboard: React.FC = () => {
  const { cod } = useParams<{ cod: string }>();
  const navigate = useNavigate();
  const {
    group,
    researchers,
    kpiMetrics,
    secondaryMetrics,
    productionData,
    odsData,
    groupsList,
    isLoading,
    error,
    publications,
    pubTotal,
    pubPage,
    pubPageSize,
    isFetchingPubs,
    fetchDashboardData,
    fetchGroupsList,
    fetchGroupPublications,
  } = useDashboardData();

  const [search, setSearch] = useState('');

  // Trayectoria histórica del grupo (Minciencias)
  const [trayectoria, setTrayectoria] = useState<TrayectoriaPunto[]>([]);
  const [isLoadingTray, setIsLoadingTray] = useState(false);
  const trayectoriaChartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cod) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      fetchDashboardData(cod);
      fetchGroupsList();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cod]);

  useEffect(() => {
    if (!cod) return;
    setIsLoadingTray(true);
    let cancelled = false;
    (async () => {
      let data: TrayectoriaPunto[] = [];
      // El URL param puede ser cod_minciencias o nro_gruplac; pruebo en ese orden.
      try {
        data = await historial.getTrayectoriaByCod(cod);
      } catch {
        try {
          data = await historial.getTrayectoriaByNroGruplac(cod);
        } catch {
          data = [];
        }
      }
      if (!cancelled) {
        setTrayectoria(data);
        setIsLoadingTray(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cod]);

  const handleGroupSelect = (groupCod: string) => {
    navigate(`/grupos/${groupCod}`);
  };

  const totalPages = Math.ceil(pubTotal / pubPageSize);

  const handlePubPage = (p: number) => {
    if (!group?.code) return;
    fetchGroupPublications(group.code, p);
  };

  const filteredPubs = search.trim()
    ? publications.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()))
    : publications;

  return (
    <>
      {/* Error banner */}
      {error && !isLoading && (
        <div
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-md text-sm font-medium bg-danger-soft text-danger-fg"
          style={{ boxShadow: 'inset 0 0 0 1px var(--color-danger)' }}
        >
          <span className="material-symbols-outlined text-[16px]">warning</span>
          {error}
        </div>
      )}

      {/* Top bar: breadcrumb + group selector */}
      <div className="flex items-center justify-between gap-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/grupos">Panorama</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/grupos/lista">Grupos</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="max-w-[40ch] truncate">
                {group?.name ?? 'Detalle del grupo'}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {groupsList.length > 1 && (
          <GroupSelector
            groups={groupsList}
            currentCod={cod ?? ''}
            onSelect={handleGroupSelect}
          />
        )}
      </div>

      <GroupHeaderSection group={group} researchers={researchers} isLoading={isLoading} />

      <MetricsSection
        kpiMetrics={kpiMetrics}
        secondaryMetrics={secondaryMetrics}
        isLoading={isLoading}
      />

      {/* Charts row */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <BarChart
          title="Producción por Tipología"
          subtitle="Producción científica"
          data={productionData}
          isLoading={isLoading}
        />
        <Card className="p-5">
          <Stack direction="row" align="center" justify="between" className="mb-4">
            <div>
              <h3 className="text-sm font-semibold text-fg">Historial por grupo</h3>
              <p className="text-xs text-fg-muted mt-0.5">
                Trayectoria de clasificación a lo largo de las convocatorias
              </p>
            </div>
            <ChartDownloadButton
              targetRef={trayectoriaChartRef}
              filename={`trayectoria-grupo-${cod ?? 'detalle'}`}
            />
          </Stack>
          {isLoadingTray ? (
            <Skeleton className="h-[280px] w-full" />
          ) : (
            <div ref={trayectoriaChartRef}>
              <TrayectoriaChart points={trayectoria} />
            </div>
          )}
        </Card>
      </section>

      <ODSSection
        odsItems={odsData.length > 0 ? odsData : [...ODS_ITEMS]}
        isLoading={isLoading}
      />

      {/* Publications table */}
      <section className="space-y-4">
        {/* Section header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
              style={{
                background:
                  'linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-active) 100%)',
              }}
            >
              <span
                className="material-symbols-outlined text-white text-[16px]"
                style={{ fontVariationSettings: "'FILL' 1, 'wght' 500" }}
              >
                table_chart
              </span>
            </div>
            <h4
              className="text-lg font-semibold tracking-tight text-text"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Detalles de producción
            </h4>
            <Badge text="Vista pública" variant="neutral" size="sm" />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-text-faint pointer-events-none">
                search
              </span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-sm bg-bg-soft text-text placeholder:text-text-faint border border-border rounded-md outline-none focus:border-accent focus:shadow-focus transition-colors duration-fast"
                placeholder="Buscar por título…"
              />
            </div>
            <button className="btn btn-secondary text-xs flex-shrink-0">
              <span className="material-symbols-outlined text-[15px]">filter_list</span>
              <span className="hidden sm:inline">Filtrar</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-soft border-b border-border">
                  {['Año', 'Título', 'Tipo', 'Subtipo', ''].map((h) => (
                    <th
                      key={h}
                      className={[
                        'px-4 md:px-5 py-3 text-2xs font-semibold uppercase tracking-uppercase text-text-muted',
                        h === 'Subtipo' ? 'hidden md:table-cell' : '',
                        h === '' ? 'text-right' : '',
                      ].join(' ')}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isFetchingPubs ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-border last:border-b-0">
                      {[1, 2, 3, 4, 5].map((c) => (
                        <td key={c} className="px-4 md:px-5 py-3">
                          <div className="h-3.5 rounded shimmer" style={{ width: c === 2 ? '70%' : '40%' }} />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filteredPubs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-sm text-text-muted">
                      {pubTotal === 0
                        ? 'No se encontraron publicaciones para este grupo'
                        : 'Sin resultados para la búsqueda'}
                    </td>
                  </tr>
                ) : (
                  filteredPubs.map((pub) => {
                    const tipo = pub.categoria_minciencias?.nme_clase_pd ?? '';
                    const subtipo =
                      pub.categoria_minciencias?.nme_tipologia_pd ??
                      pub.publication_type ??
                      '';
                    return (
                      <tr
                        key={pub.id}
                        className="border-b border-border last:border-b-0 transition-colors duration-fast hover:bg-bg-soft group"
                      >
                        <td className="px-4 md:px-5 py-3 w-16">
                          <span className="font-mono font-medium text-sm text-accent tabular-nums">
                            {pub.publication_year ?? '—'}
                          </span>
                        </td>
                        <td className="px-4 md:px-5 py-3 max-w-md">
                          <p className="text-sm font-medium text-text line-clamp-2">
                            {pub.title}
                          </p>
                          {pub.source_journal && (
                            <p className="text-xs text-text-muted mt-0.5 truncate">
                              {pub.source_journal}
                            </p>
                          )}
                        </td>
                        <td className="px-4 md:px-5 py-3">
                          {tipo ? (
                            <TypeBadge type={tipo} />
                          ) : (
                            <span className="text-xs text-text-faint">—</span>
                          )}
                        </td>
                        <td className="px-4 md:px-5 py-3 hidden md:table-cell">
                          <span className="text-xs text-text-soft">{subtipo || '—'}</span>
                        </td>
                        <td className="px-4 md:px-5 py-3 text-right">
                          {pub.citation_count > 0 && (
                            <span className="text-xs font-medium text-text-soft tabular-nums">
                              {pub.citation_count} cit.
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 md:px-5 py-3 flex flex-col sm:flex-row justify-between items-center gap-3 bg-bg-soft border-t border-border">
            <p className="text-xs text-text-muted tabular-nums">
              {pubTotal > 0
                ? `Mostrando ${(pubPage - 1) * pubPageSize + 1}–${Math.min(
                    pubPage * pubPageSize,
                    pubTotal,
                  )} de ${pubTotal}`
                : 'Sin publicaciones'}
            </p>
            {totalPages > 1 && (
              <Pagination
                page={pubPage}
                totalPages={totalPages}
                onPage={handlePubPage}
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
};

/* ── Pagination ──────────────────────────────────────────────────────── */

const Pagination: React.FC<{
  page: number;
  totalPages: number;
  onPage: (p: number) => void;
}> = ({ page, totalPages, onPage }) => {
  const visiblePages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
    return totalPages <= 5 ? i + 1 : Math.max(1, page - 2) + i;
  }).filter((p) => p > 0 && p <= totalPages);

  return (
    <nav className="flex items-center gap-1" aria-label="Paginación">
      <button
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-text hover:bg-surface disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-fast"
        aria-label="Página anterior"
      >
        <span className="material-symbols-outlined text-[18px]">chevron_left</span>
      </button>
      {visiblePages.map((p) => {
        const isActive = page === p;
        return (
          <button
            key={p}
            onClick={() => onPage(p)}
            className={[
              'w-7 h-7 flex items-center justify-center rounded-md text-xs font-medium tabular-nums transition-colors duration-fast',
              isActive
                ? 'bg-accent text-accent-fg'
                : 'text-text-muted hover:text-text hover:bg-surface',
            ].join(' ')}
            aria-current={isActive ? 'page' : undefined}
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            {p}
          </button>
        );
      })}
      <button
        onClick={() => onPage(page + 1)}
        disabled={page >= totalPages}
        className="w-7 h-7 flex items-center justify-center rounded-md text-text-muted hover:text-text hover:bg-surface disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-fast"
        aria-label="Página siguiente"
      >
        <span className="material-symbols-outlined text-[18px]">chevron_right</span>
      </button>
    </nav>
  );
};

export default GroupsDashboard;
