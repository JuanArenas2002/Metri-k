import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { usePublications } from '../hooks/usePublications';
import { useCan } from '../auth/AuthProvider';
import { api } from '../services/api';
import type { PublicationRead, EstadoCatalog } from '../types';
import {
  Button,
  Input,
  Badge,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Skeleton,
  EmptyState,
  Alert,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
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
import {
  FiPackage,
  FiExternalLink,
  FiRefreshCw,
  FiChevronLeft,
  FiChevronRight,
  FiUnlock,
  FiLock,
  FiAlertCircle,
  FiSearch,
  FiX,
  FiCheckCircle,
  FiLoader,
  FiEye,
  FiXCircle,
  FiCircle,
  FiChevronDown,
  FiUsers,
  FiBookOpen,
  FiCalendar,
  FiAlertTriangle,
  FiTag,
  FiCopy,
} from 'react-icons/fi';

import AuthorsDrawer, { Author } from '../components/sections/AuthorsDrawer';
import CitationsBadge from '../components/common/CitationsBadge';

// ── Constants ──────────────────────────────────────────────────────────────────

const ALL = '__all__'; // sentinel para Radix Select (no admite value="")

// Etiquetas de fuentes. Migración: SourceBadge usa tone="neutral" oficial; los
// colores de marca legacy se eliminaron por decisión del proyecto.
const SOURCE_LABELS: Record<string, string> = {
  openalex: 'OpenAlex',
  scopus: 'Scopus',
  wos: 'WoS',
  cvlac: 'CvLAC',
  datos_abiertos: 'Datos Ab.',
};

// Build external URL for a source name + raw URL from API
function getExternalSourceUrl(rawUrl?: string, doi?: string): string | undefined {
  if (rawUrl && /^https?:\/\//i.test(rawUrl)) return rawUrl;
  if (doi) return `https://doi.org/${doi}`;
  return undefined;
}

type EstadoTone = NonNullable<BadgeProps['tone']>;

interface EstadoMeta {
  tone: EstadoTone;
  icon: React.ReactNode;
}

const ESTADO_CONFIG: Record<string, EstadoMeta> = {
  avalado: { tone: 'success', icon: <FiCheckCircle size={12} /> },
  revision: { tone: 'warning', icon: <FiEye size={12} /> },
  rechazado: { tone: 'danger', icon: <FiXCircle size={12} /> },
};

function normalizeKey(val: string | number) {
  return String(val).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function getEstadoMeta(id?: string | number | null): EstadoMeta | null {
  if (!id) return null;
  const key = normalizeKey(id);
  return (
    ESTADO_CONFIG[key] ??
    ESTADO_CONFIG[Object.keys(ESTADO_CONFIG).find((k) => key.includes(k)) ?? ''] ??
    null
  );
}

const PAGE_SIZE_OPTIONS = [25, 50, 100, 200];
const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: currentYear - 1989 }, (_, i) => currentYear - i);
/** Referencia estable para el fallback vacío (evita recálculo de useMemo([allItems])). */
const EMPTY_ITEMS: never[] = [];

// ── Source badge ───────────────────────────────────────────────────────────────

const SourceBadge: React.FC<{ source: string; url?: string }> = ({ source, url }) => {
  const label = SOURCE_LABELS[source] ?? source;
  if (url)
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" title={`Ver en ${label}`}>
        <Badge tone="info" size="sm" className="gap-1 transition-shadow hover:shadow-sm">
          {label} <FiExternalLink size={9} />
        </Badge>
      </a>
    );
  return (
    <Badge tone="info" size="sm">
      {label}
    </Badge>
  );
};

// ── Estado selector ────────────────────────────────────────────────────────────

const EstadoSelector: React.FC<{
  pub: PublicationRead;
  estadoOverride?: EstadoCatalog;
  estados: EstadoCatalog[];
  onUpdate: (pubId: number, estadoId: number, estadoNombre: string) => Promise<void>;
}> = ({ pub, estadoOverride, estados, onUpdate }) => {
  const [busy, setBusy] = useState(false);
  const canState = useCan('publications:state');

  const rawNombre = estadoOverride?.nombre ?? pub.estado?.nombre ?? null;
  const currentNombre = rawNombre && rawNombre !== 'Desconocido' ? rawNombre : null;
  const meta = getEstadoMeta(currentNombre);

  const handleSelect = async (estado: EstadoCatalog) => {
    setBusy(true);
    await onUpdate(pub.id, estado.id, estado.nombre);
    setBusy(false);
  };

  // Sin permiso de estado: badge de solo lectura, sin opción de cambiarlo.
  if (!canState) {
    return !currentNombre || !meta ? (
      <Badge tone="neutral" className="gap-1.5">
        <FiCircle size={11} />
        Sin estado
      </Badge>
    ) : (
      <Badge tone={meta.tone} className="gap-1.5">
        {meta.icon}
        {currentNombre}
      </Badge>
    );
  }

  const trigger = busy ? (
    <Badge tone="neutral" className="gap-1.5">
      <FiLoader size={11} className="animate-spin" />
      Guardando
    </Badge>
  ) : !currentNombre || !meta ? (
    <Badge tone="neutral" className="gap-1.5">
      <FiCircle size={11} />
      Sin estado
      <FiChevronDown size={10} className="opacity-60" />
    </Badge>
  ) : (
    <Badge tone={meta.tone} className="gap-1.5">
      {meta.icon}
      {currentNombre}
      <FiChevronDown size={10} className="opacity-60" />
    </Badge>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        asChild
        disabled={busy}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="focus:outline-none disabled:cursor-default">{trigger}</button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-44"
        onClick={(e) => e.stopPropagation()}
      >
        <DropdownMenuLabel>Cambiar estado</DropdownMenuLabel>
        {estados.map((e) => {
          const m = getEstadoMeta(e.nombre);
          const isActive = normalizeKey(e.nombre) === normalizeKey(currentNombre ?? '');
          return (
            <DropdownMenuItem
              key={e.id}
              onSelect={() => handleSelect(e)}
              className="gap-2.5"
            >
              <span className="flex-shrink-0 text-fg-muted">
                {m?.icon ?? <FiCircle size={14} />}
              </span>
              <span className="flex-1 font-medium text-fg">{e.nombre}</span>
              {isActive && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// ── Skeleton row ───────────────────────────────────────────────────────────────

const SkeletonRow = () => (
  <TableRow>
    {[56, 36, 320, 110, 150, 60, 50, 130, 100].map((w, i) => (
      <TableCell key={i}>
        <Skeleton className="h-3" style={{ width: w }} />
      </TableCell>
    ))}
  </TableRow>
);

// ── Publication row ────────────────────────────────────────────────────────────

const PublicationRow: React.FC<{
  pub: PublicationRead;
  estadoOverride?: EstadoCatalog;
  estados: EstadoCatalog[];
  needsReviewMode: boolean;
  onUpdateEstado: (pubId: number, estadoId: number, estadoNombre: string) => Promise<void>;
  onShowAuthors: (pubId: number) => void;
  onNavigate: (pubId: number) => void;
}> = ({ pub, estadoOverride, estados, needsReviewMode, onUpdateEstado, onShowAuthors, onNavigate }) => {
  const derivedSources: string[] = pub.sources?.length
    ? pub.sources
    : [...new Set(Object.values(pub.field_provenance ?? {}))];
  const firstLink = pub.source_links ? Object.values(pub.source_links)[0] : undefined;
  const isIncomplete = pub.sources_count === 0 || needsReviewMode;

  return (
    <TableRow
      className={`group cursor-pointer ${isIncomplete ? 'bg-warning-soft/40' : ''}`}
      onClick={() => onNavigate(pub.id)}
    >
      {/* Year */}
      <TableCell label="Año" className="text-sm text-fg-muted whitespace-nowrap font-medium">
        {pub.publication_year ?? '—'}
      </TableCell>

      {/* Autores icono */}
      <TableCell label="Autores" className="text-center">
        <Button
          variant="ghost"
          size="icon"
          title="Ver autores"
          className="text-primary"
          onClick={(e) => {
            e.stopPropagation();
            onShowAuthors(pub.id);
          }}
        >
          <FiUsers size={18} />
        </Button>
      </TableCell>

      {/* Title */}
      <TableCell label="Título" className="max-w-xs">
        <div className="flex items-start gap-2">
          <div className="min-w-0">
            {isIncomplete && (
              <Badge tone="warning" size="sm" className="mb-1 gap-1">
                <FiAlertTriangle size={8} /> Sin fuente
              </Badge>
            )}
            <p className="text-sm font-semibold text-fg group-hover:text-primary line-clamp-2 leading-snug transition-colors">
              {pub.title}
            </p>
            {pub.doi && (
              <a
                href={`https://doi.org/${pub.doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-2xs text-fg-subtle hover:text-primary transition-colors font-mono"
                onClick={(e) => e.stopPropagation()}
              >
                {pub.doi}
              </a>
            )}
          </div>
          {firstLink && (
            <a
              href={firstLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity text-fg-subtle hover:text-primary"
              onClick={(e) => e.stopPropagation()}
            >
              <FiExternalLink size={13} />
            </a>
          )}
        </div>
      </TableCell>

      {/* Type */}
      <TableCell label="Tipo" className="hidden md:table-cell">
        {pub.publication_type ? (
          <Badge tone="neutral" size="sm" className="uppercase tracking-wider">
            {pub.publication_type}
          </Badge>
        ) : (
          <span className="text-fg-subtle text-xs">—</span>
        )}
      </TableCell>

      {/* Journal */}
      <TableCell label="Revista" className="hidden lg:table-cell">
        <span className="text-xs text-fg-muted line-clamp-2 leading-snug">
          {pub.source_journal ?? '—'}
        </span>
      </TableCell>

      {/* Citations */}
      <TableCell label="Citas" className="text-center">
        <CitationsBadge
          citation_count={pub.citation_count}
          citations_by_source={pub.citations_by_source}
        />
      </TableCell>

      {/* Open Access */}
      <TableCell label="OA" className="text-center hidden md:table-cell">
        {pub.is_open_access === true ? (
          <FiUnlock size={14} className="text-success mx-auto" title="Acceso abierto" />
        ) : pub.is_open_access === false ? (
          <FiLock size={14} className="text-fg-subtle mx-auto" title="Restringido" />
        ) : (
          <span className="text-fg-subtle text-xs block text-center">—</span>
        )}
      </TableCell>

      {/* Estado */}
      <TableCell label="Estado" onClick={(e) => e.stopPropagation()}>
        <EstadoSelector
          pub={pub}
          estadoOverride={estadoOverride}
          estados={estados}
          onUpdate={onUpdateEstado}
        />
      </TableCell>

      {/* Sources */}
      <TableCell label="Fuentes">
        <div className="flex flex-wrap gap-1">
          {derivedSources.length > 0 ? (
            derivedSources.map((src) => (
              <SourceBadge
                key={src}
                source={src}
                url={getExternalSourceUrl(pub.source_links?.[src], pub.doi)}
              />
            ))
          ) : (
            <span className="text-xs text-fg-subtle">—</span>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ProductsList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // ── Leer filtros desde la URL ─────────────────────────────────────────────
  const search = searchParams.get('q') ?? '';
  const yearFrom = searchParams.get('y1') ? parseInt(searchParams.get('y1')!) : ('' as const);
  const yearTo = searchParams.get('y2') ? parseInt(searchParams.get('y2')!) : ('' as const);
  const source = searchParams.get('src') ?? '';
  const openAccess = (searchParams.get('oa') ?? 'all') as 'all' | 'true' | 'false';
  const publicationType = searchParams.get('type') ?? '';
  const needsReview = searchParams.get('nr') === '1';
  const institutionalOnly =
    searchParams.get('inst') === 'true' ? true : searchParams.get('inst') === 'false' ? false : null;
  const page = parseInt(searchParams.get('page') ?? '1');
  const pageSize = parseInt(searchParams.get('size') ?? '50');

  // Actualizar un param y no crear entradas de historial (replace)
  const setParam = useCallback(
    (key: string, value: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value) next.delete(key);
          else next.set(key, value);
          next.delete('page'); // reset página al cambiar cualquier filtro
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const handlePageChange = (newPage: number) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('page', String(newPage));
        return next;
      },
      { replace: true },
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setSearchParams({}, { replace: true });
    setFilterEstado('');
    setEstadoOverrides({});
  };

  // ── Estado local (no va a la URL) ────────────────────────────────────────
  const [filterEstado, setFilterEstado] = useState('');
  const [estadoOverrides, setEstadoOverrides] = useState<Record<number, EstadoCatalog>>({});
  const [estados, setEstados] = useState<EstadoCatalog[]>([]);
  const [pubTypes, setPubTypes] = useState<string[]>([]);

  // AuthorsDrawer
  const [authorsDrawerOpen, setAuthorsDrawerOpen] = useState(false);
  const [authorsLoading, setAuthorsLoading] = useState(false);
  const [authors, setAuthors] = useState<Author[]>([]);

  const handleShowAuthors = async (pubId: number) => {
    setAuthorsDrawerOpen(true);
    setAuthors([]);
    setAuthorsLoading(true);
    try {
      const result = await api.getPublicationAuthors(pubId);
      setAuthors(Array.isArray(result) ? result : []);
    } catch {
      setAuthors([]);
    }
    setAuthorsLoading(false);
  };

  // ── Fetch ─────────────────────────────────────────────────────────────────
  const { data, isLoading, error, fetchPublications } = usePublications();

  useEffect(() => {
    fetchPublications({
      search: search || undefined,
      year_from: yearFrom !== '' ? yearFrom : undefined,
      year_to: yearTo !== '' ? yearTo : undefined,
      source: source || undefined,
      is_open_access: openAccess === 'all' ? undefined : openAccess === 'true',
      institutional_only: institutionalOnly === null ? undefined : institutionalOnly,
      publication_type: publicationType || undefined,
      needs_review: needsReview || undefined,
      page,
      page_size: pageSize,
      include_estado: true, // ask backend to include estado in list response
    } as any);
  }, [fetchPublications, searchParams]); // searchParams como dep: se re-fetcha solo cuando cambia la URL

  // ── Catálogos (una sola vez) ──────────────────────────────────────────────
  useEffect(() => {
    api
      .getPublicationEstados()
      .then((res: EstadoCatalog[]) => setEstados(res))
      .catch(() =>
        setEstados([
          { id: 1, nombre: 'Avalado', descripcion: '' },
          { id: 2, nombre: 'Revisión', descripcion: '' },
          { id: 3, nombre: 'Rechazado', descripcion: '' },
        ]),
      );
    api.getPublicationTypes().then(setPubTypes).catch(() => setPubTypes([]));
  }, []);

  // ── Estado optimista ──────────────────────────────────────────────────────
  const handleUpdateEstado = useCallback(
    async (pubId: number, estadoId: number, estadoNombre: string) => {
      setEstadoOverrides((prev) => ({ ...prev, [pubId]: { id: estadoId, nombre: estadoNombre } }));
      try {
        await api.updatePublicationEstado(pubId, estadoId);
        toast.success(`Estado cambiado a "${estadoNombre}"`);
      } catch {
        setEstadoOverrides((prev) => {
          const n = { ...prev };
          delete n[pubId];
          return n;
        });
        toast.error('No se pudo cambiar el estado');
      }
    },
    [],
  );

  // ── Datos derivados ───────────────────────────────────────────────────────
  const allItems = data?.items ?? EMPTY_ITEMS;
  const totalPages = data?.total_pages ?? data?.pages ?? 0;
  const totalCount = data?.total ?? 0;

  const displayedItems = useMemo(() => {
    if (!filterEstado) return allItems;
    return allItems.filter((p) => {
      const raw = estadoOverrides[p.id]?.nombre ?? p.estado?.nombre ?? null;
      const nombre = raw && raw !== 'Desconocido' ? raw : 'Sin estado';
      return nombre === filterEstado;
    });
  }, [allItems, filterEstado, estadoOverrides]);

  const hasFilters = !!(
    search ||
    yearFrom !== '' ||
    yearTo !== '' ||
    source ||
    openAccess !== 'all' ||
    filterEstado ||
    publicationType ||
    needsReview ||
    institutionalOnly !== null
  );

  const estadoStats = useMemo(() => {
    const counts: Record<string, number> = {};
    allItems.forEach((p) => {
      const raw = estadoOverrides[p.id]?.nombre ?? p.estado?.nombre ?? null;
      const nombre = raw && raw !== 'Desconocido' ? raw : 'Sin estado';
      counts[nombre] = (counts[nombre] ?? 0) + 1;
    });
    return counts;
  }, [allItems, estadoOverrides]);

  return (
    <div className="space-y-5">
      {/* AuthorsDrawer */}
      <AuthorsDrawer
        isOpen={authorsDrawerOpen}
        onClose={() => setAuthorsDrawerOpen(false)}
        authors={authors}
        loading={authorsLoading}
      />

      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/">Inicio</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Productos</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-primary to-primary-hover text-primary-fg shadow-md">
            <FiBookOpen size={18} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-fg">Productos</h1>
            <p className="text-sm mt-0.5 text-fg-muted">
              {isLoading
                ? 'Cargando...'
                : data
                ? `${totalCount.toLocaleString()} publicaciones · página ${page} de ${totalPages}`
                : 'Listado de publicaciones canónicas'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/calidad/duplicados')}
            leftIcon={<FiCopy size={13} />}
          >
            Duplicados
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={isLoading}
            onClick={() => {
              setEstadoOverrides({});
              fetchPublications({ page, page_size: pageSize });
            }}
            leftIcon={<FiRefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />}
          >
            Actualizar
          </Button>
        </div>
      </div>

      {/* Estado chips (current page) */}
      {data && Object.keys(estadoStats).length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-2xs font-bold text-fg-muted uppercase tracking-wider">
            Esta página:
          </span>
          {Object.entries(estadoStats).map(([nombre, count]) => {
            const m = getEstadoMeta(nombre);
            const active = filterEstado === nombre;
            return (
              <Button
                key={nombre}
                variant={active ? 'primary' : 'outline'}
                size="sm"
                className="gap-1.5 rounded-full"
                onClick={() => setFilterEstado(active ? '' : nombre)}
              >
                {m?.icon ?? <FiCircle size={11} />}
                {nombre}
                <span className="opacity-70">({count})</span>
              </Button>
            );
          })}
          {filterEstado && (
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 rounded-full"
              onClick={() => setFilterEstado('')}
              leftIcon={<FiX size={10} />}
            >
              quitar
            </Button>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="rounded-2xl px-4 py-4 bg-surface border border-border shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 items-end">
          {/* Search */}
          <div className="col-span-2">
            <span className="flex items-center gap-1 text-2xs font-bold uppercase tracking-wider mb-1.5 text-fg-muted">
              <FiSearch size={11} /> Buscar
            </span>
            <Input
              type="text"
              size="sm"
              value={search}
              onChange={(e) => setParam('q', e.target.value || null)}
              onKeyDown={(e) => e.key === 'Escape' && setParam('q', null)}
              placeholder="Título, DOI o revista..."
            />
          </div>

          {/* Desde */}
          <div>
            <span className="flex items-center gap-1 text-2xs font-bold text-fg-muted uppercase tracking-wider mb-1.5">
              <FiCalendar size={11} /> Desde
            </span>
            <Select
              value={yearFrom === '' ? ALL : String(yearFrom)}
              onValueChange={(v) => {
                if (v === ALL) return setParam('y1', null);
                const val = parseInt(v);
                if (yearTo !== '' && val > yearTo) return;
                setParam('y1', v);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Año" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Año</SelectItem>
                {YEARS.map((y) => (
                  <SelectItem key={y} value={String(y)}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Hasta */}
          <div>
            <span className="flex items-center gap-1 text-2xs font-bold text-fg-muted uppercase tracking-wider mb-1.5">
              <FiCalendar size={11} /> Hasta
            </span>
            <Select
              value={yearTo === '' ? ALL : String(yearTo)}
              onValueChange={(v) => {
                if (v === ALL) return setParam('y2', null);
                const val = parseInt(v);
                if (yearFrom !== '' && val < yearFrom) return;
                setParam('y2', v);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Año" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Año</SelectItem>
                {YEARS.map((y) => (
                  <SelectItem key={y} value={String(y)}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tipo */}
          <div>
            <span className="flex items-center gap-1 text-2xs font-bold text-fg-muted uppercase tracking-wider mb-1.5">
              <FiTag size={11} /> Tipo
            </span>
            <Select
              value={publicationType || ALL}
              onValueChange={(v) => setParam('type', v === ALL ? null : v)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todos</SelectItem>
                {pubTypes.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Fuente */}
          <div>
            <span className="flex items-center gap-1 text-2xs font-bold text-fg-muted uppercase tracking-wider mb-1.5">
              <FiBookOpen size={11} /> Fuente
            </span>
            <Select
              value={source || ALL}
              onValueChange={(v) => setParam('src', v === ALL ? null : v)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Todas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todas</SelectItem>
                {Object.entries(SOURCE_LABELS).map(([k, label]) => (
                  <SelectItem key={k} value={k}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Acceso */}
          <div>
            <span className="flex items-center gap-1 text-2xs font-bold text-fg-muted uppercase tracking-wider mb-1.5">
              <FiUnlock size={11} /> Acceso
            </span>
            <Select
              value={openAccess}
              onValueChange={(v) => setParam('oa', v === 'all' ? null : v)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="true">Abierto</SelectItem>
                <SelectItem value="false">Restringido</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Acciones rápidas */}
          <div className="flex flex-col gap-1.5">
            <Button
              variant={needsReview ? 'primary' : 'outline'}
              size="sm"
              className="gap-1.5"
              onClick={() => setParam('nr', needsReview ? null : '1')}
              leftIcon={<FiAlertTriangle size={11} />}
            >
              Sin fuente
            </Button>
            <Button
              variant={institutionalOnly === null ? 'outline' : 'primary'}
              size="sm"
              className="gap-1.5"
              onClick={() => {
                const val = institutionalOnly === null ? 'true' : institutionalOnly ? 'false' : null;
                setParam('inst', val);
              }}
              leftIcon={<FiUsers size={11} />}
            >
              {institutionalOnly === true ? 'Solo inst.' : institutionalOnly === false ? 'Solo ext.' : 'Todos'}
            </Button>
          </div>
        </div>

        {/* Fila inferior: page_size + limpiar */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
          <div className="flex items-center gap-1.5">
            <span className="text-2xs font-bold uppercase tracking-wider text-fg-muted">
              Por página:
            </span>
            {PAGE_SIZE_OPTIONS.map((s) => (
              <Button
                key={s}
                variant={pageSize === s ? 'primary' : 'ghost'}
                size="sm"
                className="font-mono tabular-nums px-2.5"
                onClick={() => setParam('size', s === 50 ? null : String(s))}
              >
                {s}
              </Button>
            ))}
          </div>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={handleReset} leftIcon={<FiX size={12} />}>
              Limpiar filtros
            </Button>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <Alert tone="danger" className="items-start gap-3">
          <FiAlertCircle size={18} className="flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold">Error al cargar publicaciones</p>
            <p className="text-xs mt-0.5 font-mono">{error}</p>
          </div>
        </Alert>
      )}

      {/* Table */}
      {!error && (
        <div className="rounded-2xl overflow-hidden bg-surface border border-border shadow-md">
          {!isLoading && displayedItems.length === 0 ? (
            <EmptyState
              icon={<FiPackage size={28} />}
              title="Sin publicaciones para los filtros aplicados"
              description={hasFilters ? 'Prueba a limpiar los filtros aplicados.' : undefined}
              action={
                hasFilters ? (
                  <Button variant="ghost" size="sm" onClick={handleReset}>
                    Limpiar filtros
                  </Button>
                ) : undefined
              }
              className="py-20"
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table stackable className="sm:min-w-[900px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-14">Año</TableHead>
                      <TableHead className="w-10 text-center">Autores</TableHead>
                      <TableHead>Título</TableHead>
                      <TableHead className="w-28 hidden md:table-cell">Tipo</TableHead>
                      <TableHead className="w-40 hidden lg:table-cell">Revista</TableHead>
                      <TableHead className="w-14 text-center">Citas</TableHead>
                      <TableHead className="w-12 text-center hidden md:table-cell">OA</TableHead>
                      <TableHead className="w-36">Estado</TableHead>
                      <TableHead className="text-info-fg">Fuentes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading
                      ? Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />)
                      : displayedItems.map((pub) => (
                          <PublicationRow
                            key={pub.id}
                            pub={pub}
                            estadoOverride={estadoOverrides[pub.id]}
                            estados={estados}
                            needsReviewMode={needsReview}
                            onUpdateEstado={handleUpdateEstado}
                            onShowAuthors={handleShowAuthors}
                            onNavigate={(id) => navigate(`/productos/${id}`)}
                          />
                        ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && !isLoading && (
                <nav className="flex items-center justify-between px-4 py-3.5 bg-surface-muted/50 border-t border-border">
                  <span className="text-xs font-medium text-fg-muted">
                    Página <strong className="text-fg">{page}</strong> de{' '}
                    <strong className="text-fg">{totalPages}</strong>
                    {' · '}
                    <strong className="text-fg">{totalCount.toLocaleString()}</strong> en total
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={page === 1}
                      onClick={() => handlePageChange(1)}
                      title="Primera página"
                      className="font-mono"
                    >
                      «
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={page === 1}
                      onClick={() => handlePageChange(Math.max(1, page - 1))}
                      title="Anterior"
                    >
                      <FiChevronLeft size={16} />
                    </Button>
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                      const pg =
                        totalPages <= 7
                          ? i + 1
                          : page <= 4
                          ? i + 1
                          : page >= totalPages - 3
                          ? totalPages - 6 + i
                          : page - 3 + i;
                      return (
                        <Button
                          key={pg}
                          variant={pg === page ? 'primary' : 'ghost'}
                          size="icon"
                          className="font-mono tabular-nums"
                          onClick={() => handlePageChange(pg)}
                        >
                          {pg}
                        </Button>
                      );
                    })}
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={page === totalPages}
                      onClick={() => handlePageChange(Math.min(totalPages, page + 1))}
                      title="Siguiente"
                    >
                      <FiChevronRight size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={page === totalPages}
                      onClick={() => handlePageChange(totalPages)}
                      title="Última página"
                      className="font-mono"
                    >
                      »
                    </Button>
                  </div>
                </nav>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
