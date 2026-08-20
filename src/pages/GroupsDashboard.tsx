import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  Input,
  Badge,
  Alert,
  Button,
  toast,
  type BadgeProps,
} from '@juanarenas31/metrik-ui';
import {
} from '@juanarenas31/metrik-ui/table';
import { DataTable, type ColumnDef } from '@juanarenas31/metrik-ui/table';
import { api } from '../services/api';
import type { PublicationRead } from '../types';
import { etiquetaTipoDocumento } from '../utils/tipoDocumento';
import PublicacionesFiltroAvanzado from '../components/sections/PublicacionesFiltroAvanzado';
import {
  aplicarFiltro,
  FILTRO_VACIO,
  type FiltroPublicaciones,
} from '../utils/filtrarPublicaciones';
import type { GrupoProduccionGruplac } from '../types/authors';
import { Can } from '../auth/AuthProvider';
import { historial } from '../services/historial';
import TrayectoriaChart from '../components/sections/TrayectoriaChart';
import ChartDownloadButton from '../components/sections/ChartDownloadButton';
import type { TrayectoriaPunto } from '../types/historial';
import GroupHeaderSection from '../components/sections/GroupHeaderSection';
import MetricsSection from '../components/sections/MetricsSection';
import BreakdownCard from '../components/sections/BreakdownCard';
import ODSSection from '../components/sections/ODSSection';
import { useDashboardData } from '../hooks/useDashboardData';
import { ODS_ITEMS } from '../constants';

import { errorStatus, errorDetail } from '../services/apiError';
/* ── Badge de categoría Minciencias ──────────────────────────────────── */

type Tone = NonNullable<BadgeProps['tone']>;

/** Tono por código de calidad. A1 es lo más alto; D, lo más bajo. */
const CALIDAD_TONE: Record<string, Tone> = {
  A1: 'success',
  A: 'success',
  A2: 'accent',
  B: 'primary',
  C: 'warning',
  D: 'neutral',
};

/**
 * "Artículos de investigación Con Calidad A1" → badge `A1` + el texto completo.
 * Sin código de calidad (p. ej. "Artículos de Generación de Contenido") va solo
 * el texto: inventarle una letra sería mentir.
 */
function CategoriaBadge({ categoria }: { categoria: string }) {
  const m = categoria.match(/Con Calidad\s+(A1|A2|A|B|C|D)\s*$/i);
  const codigo = m ? m[1].toUpperCase() : null;
  return (
    <span className="inline-flex items-center gap-1.5 min-w-0">
      {codigo && (
        <Badge tone={CALIDAD_TONE[codigo] ?? 'neutral'} size="sm" className="flex-shrink-0">
          {codigo}
        </Badge>
      )}
      <span className="text-xs text-fg-muted truncate max-w-[12rem]" title={categoria}>
        {categoria}
      </span>
    </span>
  );
}

/* ── Columnas de la tabla de publicaciones ───────────────────────────── */

const pubColumns: ColumnDef<PublicationRead>[] = [
  {
    accessorKey: 'publication_year',
    header: 'Año',
    cell: ({ row }) => (
      <span className="font-mono font-medium text-sm text-primary tabular-nums">
        {row.original.publication_year ?? '—'}
      </span>
    ),
  },
  {
    accessorKey: 'title',
    header: 'Título',
    cell: ({ row }) => (
      <div className="max-w-md">
        <p className="text-sm font-medium text-fg line-clamp-2">{row.original.title}</p>
        {row.original.source_journal && (
          <p className="text-xs text-fg-muted mt-0.5 truncate">{row.original.source_journal}</p>
        )}
      </div>
    ),
  },
  {
    id: 'tipo',
    header: 'Tipo',
    // Tipo de DOCUMENTO (artículo, capítulo…), no el product_type de GrupLAC,
    // que dice dónde se publicó y no qué es.
    accessorFn: (p) => etiquetaTipoDocumento(p.publication_type),
    // Sin icono de aval: esta tabla sale de clasificacion_minciencias y ahí
    // todo está avalado por definición, así que sería una marca constante.
    cell: ({ getValue }) => {
      const tipo = getValue() as string;
      return tipo ? (
        <span className="text-xs text-fg-muted">{tipo}</span>
      ) : (
        <span className="text-xs text-fg-subtle">—</span>
      );
    },
  },
  {
    id: 'categoria',
    header: 'Categoría',
    // Oficial si Minciencias la avaló; si no, la proyectada, marcada con (*).
    accessorFn: (p) => p.nme_categoria_pd ?? p.categoria_proyectada ?? '',
    cell: ({ row }) => {
      const oficial = row.original.nme_categoria_pd;
      if (oficial) return <CategoriaBadge categoria={oficial} />;

      const proyectada = row.original.categoria_proyectada;
      if (!proyectada) return <span className="text-xs text-fg-subtle">—</span>;
      return (
        <span
          className="inline-flex items-center gap-1 text-xs text-fg-muted italic"
          title="Categoría proyectada automáticamente por el sistema — no avalada por Minciencias"
        >
          {proyectada}
          <span className="text-accent font-semibold not-italic">*</span>
          {row.original.cuartil_proyectado && (
            <span className="text-fg-subtle not-italic">({row.original.cuartil_proyectado})</span>
          )}
        </span>
      );
    },
  },
  {
    accessorKey: 'citation_count',
    header: 'Citas',
    cell: ({ row }) => (
      <span className="text-xs font-medium text-fg-muted tabular-nums">
        {row.original.citation_count > 0 ? `${row.original.citation_count} cit.` : '—'}
      </span>
    ),
  },
];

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
    odsData,
    groupsList,
    isLoading,
    error,
    publications,
    pubTotal,
    isFetchingPubs,
    fetchDashboardData,
    fetchGroupsList,
  } = useDashboardData();

  // Producción declarada en GrupLAC. El endpoint acepta el nro o el código
  // COL…, que es justo lo que puede venir en el parámetro de ruta.
  const [filtro, setFiltro] = useState<FiltroPublicaciones>(FILTRO_VACIO);
  const pubsFiltradas = useMemo(() => aplicarFiltro(publications, filtro), [publications, filtro]);

  const [produccionGruplac, setProduccionGruplac] = useState<GrupoProduccionGruplac | undefined>();
  const [cargandoProduccion, setCargandoProduccion] = useState(false);

  useEffect(() => {
    if (!cod) return;
    let vivo = true;
    setCargandoProduccion(true);
    api
      .getGrupoProduccionGruplac(cod)
      .then((d) => vivo && setProduccionGruplac(d))
      .catch(() => vivo && setProduccionGruplac(undefined))
      .finally(() => vivo && setCargandoProduccion(false));
    return () => {
      vivo = false;
    };
  }, [cod]);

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
      if (errorStatus(err) === 404) {
        toast.error('El grupo no existe, ejecútalo primero con el ETL');
      } else {
        toast.error(errorDetail(err, 'No se pudo actualizar el grupo'));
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

      {/*
        Tres desgloses en una fila (antes eran 2 en rejilla de 2 y quedaba un
        hueco). El historial pasa debajo, a ancho completo: es una serie
        temporal y el eje de años agradece el ancho.
      */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <BreakdownCard
          title="Producción por Tipología"
          subtitle="Tipo de producto declarado en GrupLAC"
          meta={
            produccionGruplac
              ? `${produccionGruplac.avalados}/${produccionGruplac.total_productos} avalados`
              : undefined
          }
          isLoading={cargandoProduccion}
          emptyText="Este grupo no tiene producción extraída de GrupLAC todavía."
          items={(produccionGruplac?.tipos ?? []).map((t) => ({
            label: t.tipo,
            value: t.n_productos,
            hint: t.avalados === t.n_productos ? 'todos avalados' : `${t.avalados} avalados`,
          }))}
        />
        <BreakdownCard
          title="Categorías Minciencias"
          subtitle="Categoría obtenida por este grupo en convocatoria"
          // El meta cuenta las publicaciones listadas aquí, no los cruces con
          // GrupLAC: poner "17 de 103" junto a una lista que suma 11 confundía.
          meta={
            produccionGruplac?.categorias.length
              ? `${produccionGruplac.categorias.reduce((n, c) => n + c.n_pubs, 0)} publicaciones`
              : undefined
          }
          isLoading={cargandoProduccion}
          emptyText="Ninguna publicación de este grupo aparece en el CSV de Minciencias."
          items={(produccionGruplac?.categorias ?? []).map((c) => ({
            label: c.categoria,
            value: c.n_pubs,
          }))}
        />
        <BreakdownCard
          title="Categorías proyectadas"
          subtitle="Estimación del sistema — no avalada por Minciencias"
          meta={
            produccionGruplac?.categorias_proyectadas.length
              ? `${produccionGruplac.categorias_proyectadas.reduce((n, c) => n + c.n_pubs, 0)} publicaciones`
              : undefined
          }
          isLoading={cargandoProduccion}
          emptyText="Sin proyecciones calculadas para este grupo."
          items={(produccionGruplac?.categorias_proyectadas ?? []).map((c) => ({
            label: c.categoria,
            value: c.n_pubs,
            hint: c.clase,
          }))}
        />
      </section>

      <section>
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

          <span className="text-xs tabular-nums font-mono text-fg-muted">
            {pubTotal} publicación{pubTotal === 1 ? '' : 'es'}
          </span>
        </div>

        <Card className="p-0 overflow-hidden">
          <div className="p-4 md:p-5">
            {/* DataTable no tiene estado de carga propio. */}
            {isFetchingPubs ? (
              <div className="space-y-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : (
              <>
                <PublicacionesFiltroAvanzado
                  publicaciones={publications}
                  valor={filtro}
                  onChange={setFiltro}
                  resultados={pubsFiltradas.length}
                />
                <DataTable
                  columns={pubColumns}
                  data={pubsFiltradas}
                  filterColumn="title"
                  filterPlaceholder="Buscar por título…"
                  pageSize={10}
                />
                <p className="mt-3 text-xs text-fg-subtle">
                  <span className="text-accent font-semibold">*</span> Categoría proyectada
                  automáticamente por el sistema a partir del cuartil de la revista y del acceso
                  abierto. No está avalada por Minciencias: es una estimación, no la
                  categorización oficial.
                </p>
              </>
            )}
          </div>
        </Card>
      </section>
    </>
  );
};

export default GroupsDashboard;
