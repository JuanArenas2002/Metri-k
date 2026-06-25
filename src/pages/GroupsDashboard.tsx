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
  Badge,
  Alert,
  Input,
  Button,
  toast,
  type BadgeProps,
} from '@juanarenas31/metrik-ui';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@juanarenas31/metrik-ui/table';
import { api } from '../services/api';
import { Can } from '../auth/AuthProvider';
import { historial } from '../services/historial';
import TrayectoriaChart from '../components/sections/TrayectoriaChart';
import ChartDownloadButton from '../components/sections/ChartDownloadButton';
import type { TrayectoriaPunto } from '../types/historial';
import GroupHeaderSection from '../components/sections/GroupHeaderSection';
import MetricsSection from '../components/sections/MetricsSection';
import BarChart from '../components/sections/BarChart';
import ODSSection from '../components/sections/ODSSection';
import { useDashboardData } from '../hooks/useDashboardData';
import { ODS_ITEMS } from '../constants';

/* ── Publication type badge (4 typologies + fallback) ────────────────── */

type Tone = NonNullable<BadgeProps['tone']>;

const TYPE_VARIANTS: Record<string, Tone> = {
  GNC: 'accent',
  DTI: 'warning',
  DPC: 'primary',
  FRH: 'success',
};

function TypeBadge({ type }: { type: string }) {
  return (
    <Badge tone={TYPE_VARIANTS[type] ?? 'neutral'} size="sm">
      {type}
    </Badge>
  );
}

/* ── Group selector dropdown ─────────────────────────────────────────── */

interface GroupSelectorProps {
  groups: { id: string; name: string; code: string; category?: string }[];
  currentCod: string;
  onSelect: (cod: string) => void;
  className?: string;
}

function GroupSelector({ groups, currentCod, onSelect, className }: GroupSelectorProps) {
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
    <div ref={ref} className={`relative ${className ?? ''}`}>
      <Button
        variant="secondary"
        size="sm"
        className="w-full sm:w-auto justify-between"
        onClick={() => {
          setOpen((o) => !o);
          setQ('');
        }}
        aria-expanded={open}
        leftIcon={<span className="material-symbols-outlined text-[15px]">swap_horiz</span>}
        rightIcon={
          <span className="material-symbols-outlined text-[15px]">
            {open ? 'expand_less' : 'expand_more'}
          </span>
        }
      >
        <span className="truncate max-w-[120px] sm:max-w-[160px]">
          {current?.name ?? 'Cambiar grupo'}
        </span>
      </Button>

      {open && (
        <div className="absolute top-full right-0 mt-1 z-dropdown w-72 max-w-[calc(100vw-2rem)] bg-surface border border-border rounded-xl overflow-hidden shadow-lg animate-fade-in">
          {/* Search */}
          <div className="p-2 border-b border-border">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-[14px] text-fg-subtle pointer-events-none z-10">
                search
              </span>
              <Input
                autoFocus
                size="sm"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar grupo…"
                className="pl-7"
              />
            </div>
          </div>

          {/* List */}
          <div className="overflow-y-auto" style={{ maxHeight: 280 }}>
            {visible.length === 0 ? (
              <p className="text-xs text-center py-6 text-fg-muted">Sin resultados</p>
            ) : (
              visible.map((g) => {
                const isActive = g.code === currentCod || g.id === currentCod;
                return (
                  <button type="button"
                    key={g.id}
                    onClick={() => {
                      onSelect(g.code || g.id);
                      setOpen(false);
                      setQ('');
                    }}
                    className={[
                      'w-full text-left px-3 py-2 flex items-center gap-2 border-b border-border last:border-b-0 transition-colors',
                      isActive ? 'bg-primary/10 text-primary' : 'text-fg hover:bg-surface-muted',
                    ].join(' ')}
                  >
                    {g.category && (
                      <span className="text-2xs font-semibold px-1.5 py-0.5 rounded flex-shrink-0 tabular-nums bg-surface-muted text-fg-muted min-w-[22px] text-center">
                        {g.category}
                      </span>
                    )}
                    <span className="flex-1 text-xs truncate">{g.name}</span>
                    {isActive && (
                      <span className="material-symbols-outlined text-[14px] flex-shrink-0">check</span>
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

  // Actualizar grupo (re-scrape GrupLAC) — operación lenta
  const [updating, setUpdating] = useState(false);

  const handleUpdateGroup = async () => {
    if (!group?.nroGruplac) return;
    setUpdating(true);
    try {
      const res = await api.updateGrupalcGrupo(group.nroGruplac);
      toast.success(
        `Grupo ${res.nombre_grupo} actualizado (${res.integrantes_totales} integrantes)`,
      );
      if (cod) fetchDashboardData(cod); // re-GET del detalle para reflejar cambios
    } catch (err) {
      const e = err as { response?: { status?: number; data?: { detail?: string } } };
      if (e.response?.status === 404) {
        toast.error('El grupo no existe, ejecútalo primero con el ETL');
      } else {
        toast.error(e.response?.data?.detail ?? 'No se pudo actualizar el grupo');
      }
    } finally {
      setUpdating(false);
    }
  };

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
        <Alert tone="danger" className="items-center gap-2.5">
          <span className="material-symbols-outlined text-[16px]">warning</span>
          {error}
        </Alert>
      )}

      {/* Top bar: breadcrumb + acciones */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Breadcrumb className="min-w-0">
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
              <BreadcrumbPage className="max-w-[50vw] sm:max-w-[40ch] truncate">
                {group?.name ?? 'Detalle del grupo'}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex items-stretch gap-2 w-full sm:w-auto">
          {groupsList.length > 1 && (
            <GroupSelector
              groups={groupsList}
              currentCod={cod ?? ''}
              onSelect={handleGroupSelect}
              className="flex-1 sm:flex-none"
            />
          )}
          <Can permission="sources:ingest">
            <Button
              variant="primary"
              size="sm"
              className="flex-1 sm:flex-none whitespace-nowrap"
              onClick={handleUpdateGroup}
              disabled={updating || !group?.nroGruplac}
              loading={updating}
              leftIcon={
                !updating ? (
                  <span className="material-symbols-outlined text-[15px]">refresh</span>
                ) : undefined
              }
              title="Re-scrapear datos del grupo desde GrupLAC"
            >
              <span className="hidden lg:inline">
                {updating ? 'Actualizando… (~1 min)' : 'Actualizar'}
              </span>
              <span className="lg:hidden">{updating ? 'Actualizando…' : 'Actualizar'}</span>
            </Button>
          </Can>
        </div>
      </div>

      <GroupHeaderSection group={group} researchers={researchers} isLoading={isLoading} />

      <MetricsSection kpiMetrics={kpiMetrics} secondaryMetrics={secondaryMetrics} isLoading={isLoading} />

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

      <ODSSection odsItems={odsData.length > 0 ? odsData : [...ODS_ITEMS]} isLoading={isLoading} />

      {/* Publications table */}
      <section className="space-y-4">
        {/* Section header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-primary to-primary-hover text-primary-fg">
              <span
                className="material-symbols-outlined text-[16px]"
                style={{ fontVariationSettings: "'FILL' 1, 'wght' 500" }}
              >
                table_chart
              </span>
            </div>
            <h4 className="text-lg font-semibold tracking-tight text-fg">Detalles de producción</h4>
            <Badge tone="neutral" size="sm">
              Vista pública
            </Badge>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-fg-subtle pointer-events-none z-10">
                search
              </span>
              <Input
                size="sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
                placeholder="Buscar por título…"
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="flex-shrink-0"
              leftIcon={<span className="material-symbols-outlined text-[15px]">filter_list</span>}
            >
              <span className="hidden sm:inline">Filtrar</span>
            </Button>
          </div>
        </div>

        {/* Table */}
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <Table stackable>
              <TableHeader>
                <TableRow>
                  <TableHead>Año</TableHead>
                  <TableHead>Título</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead className="hidden md:table-cell">Subtipo</TableHead>
                  <TableHead className="text-right" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {isFetchingPubs ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {[1, 2, 3, 4, 5].map((c) => (
                        <TableCell key={c}>
                          <Skeleton className="h-3.5" style={{ width: c === 2 ? '70%' : '40%' }} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filteredPubs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-12 text-center text-sm text-fg-muted">
                      {pubTotal === 0
                        ? 'No se encontraron publicaciones para este grupo'
                        : 'Sin resultados para la búsqueda'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPubs.map((pub, idx) => {
                    const tipo = pub.categoria_minciencias?.nme_clase_pd ?? '';
                    const subtipo =
                      pub.categoria_minciencias?.nme_tipologia_pd ?? pub.publication_type ?? '';
                    return (
                      <TableRow key={pub.id ?? `pub-${idx}`} className="group">
                        <TableCell label="Año" className="w-16">
                          <span className="font-mono font-medium text-sm text-primary tabular-nums">
                            {pub.publication_year ?? '—'}
                          </span>
                        </TableCell>
                        <TableCell label="Título" className="max-w-md">
                          <p className="text-sm font-medium text-fg line-clamp-2">{pub.title}</p>
                          {pub.source_journal && (
                            <p className="text-xs text-fg-muted mt-0.5 truncate">{pub.source_journal}</p>
                          )}
                        </TableCell>
                        <TableCell label="Tipo">
                          {tipo ? (
                            <TypeBadge type={tipo} />
                          ) : (
                            <span className="text-xs text-fg-subtle">—</span>
                          )}
                        </TableCell>
                        <TableCell label="Subtipo" className="hidden md:table-cell">
                          <span className="text-xs text-fg-muted">{subtipo || '—'}</span>
                        </TableCell>
                        <TableCell label="Citas" className="text-right">
                          {pub.citation_count > 0 && (
                            <span className="text-xs font-medium text-fg-muted tabular-nums">
                              {pub.citation_count} cit.
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="px-4 md:px-5 py-3 flex flex-col sm:flex-row justify-between items-center gap-3 bg-surface-muted/50 border-t border-border">
            <p className="text-xs text-fg-muted tabular-nums">
              {pubTotal > 0
                ? `Mostrando ${(pubPage - 1) * pubPageSize + 1}–${Math.min(
                    pubPage * pubPageSize,
                    pubTotal,
                  )} de ${pubTotal}`
                : 'Sin publicaciones'}
            </p>
            {totalPages > 1 && (
              <Pagination page={pubPage} totalPages={totalPages} onPage={handlePubPage} />
            )}
          </div>
        </Card>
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
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        aria-label="Página anterior"
      >
        <span className="material-symbols-outlined text-[18px]">chevron_left</span>
      </Button>
      {visiblePages.map((p) => (
        <Button
          key={p}
          variant={page === p ? 'primary' : 'ghost'}
          size="icon"
          className="font-mono tabular-nums"
          onClick={() => onPage(p)}
          aria-current={page === p ? 'page' : undefined}
        >
          {p}
        </Button>
      ))}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onPage(page + 1)}
        disabled={page >= totalPages}
        aria-label="Página siguiente"
      >
        <span className="material-symbols-outlined text-[18px]">chevron_right</span>
      </Button>
    </nav>
  );
};

export default GroupsDashboard;
