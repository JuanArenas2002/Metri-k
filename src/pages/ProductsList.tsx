import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { usePublications } from '../hooks';
import { api } from '../services/api';
import type { PublicationRead, EstadoCatalog } from '../types';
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
  FiFilter,
  FiBookOpen,
  FiCalendar,
} from 'react-icons/fi';

import AuthorsDrawer, { Author } from '../components/sections/AuthorsDrawer';

// ── Constants ──────────────────────────────────────────────────────────────────

const SOURCE_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  openalex:       { label: 'OpenAlex',  color: 'text-blue-700',    bg: 'bg-blue-50',    border: 'border-blue-200' },
  scopus:         { label: 'Scopus',    color: 'text-orange-700',  bg: 'bg-orange-50',  border: 'border-orange-200' },
  wos:            { label: 'WoS',       color: 'text-sky-700',     bg: 'bg-sky-50',     border: 'border-sky-200' },
  cvlac:          { label: 'CvLAC',     color: 'text-red-700',     bg: 'bg-red-50',     border: 'border-red-200' },
  datos_abiertos: { label: 'Datos Ab.', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
};

interface EstadoMeta {
  bg: string; text: string; border: string; dot: string;
  icon: React.ReactNode; iconSm: React.ReactNode;
}

const ESTADO_CONFIG: Record<string, EstadoMeta> = {
  avalado:   {
    bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500',
    icon: <FiCheckCircle size={14} />, iconSm: <FiCheckCircle size={12} />,
  },
  revision:  {
    bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   dot: 'bg-amber-400',
    icon: <FiEye size={14} />,        iconSm: <FiEye size={12} />,
  },
  rechazado: {
    bg: 'bg-red-50',     text: 'text-red-700',     border: 'border-red-200',     dot: 'bg-red-500',
    icon: <FiXCircle size={14} />,    iconSm: <FiXCircle size={12} />,
  },
};

function normalizeKey(val: string | number) {
  return String(val).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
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

const DISPLAY_PAGE_SIZE = 50;
const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: currentYear - 1989 }, (_, i) => currentYear - i);

// ── Toast ──────────────────────────────────────────────────────────────────────

interface Toast { id: number; type: 'success' | 'error'; msg: string }

// ── Source badge ───────────────────────────────────────────────────────────────

const SourceBadge: React.FC<{ source: string; url?: string }> = ({ source, url }) => {
  const cfg = SOURCE_CONFIG[source] ?? { label: source, color: 'text-slate-600', bg: 'bg-slate-100', border: 'border-slate-200' };
  const cls = `inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${cfg.bg} ${cfg.color} ${cfg.border}`;
  if (url) return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`${cls} hover:shadow-sm transition-shadow`} title={`Ver en ${cfg.label}`}>
      {cfg.label} <FiExternalLink size={9} />
    </a>
  );
  return <span className={cls}>{cfg.label}</span>;
};

// ── Estado selector ────────────────────────────────────────────────────────────

const EstadoSelector: React.FC<{
  pub: PublicationRead;
  estadoOverride?: EstadoCatalog;
  estados: EstadoCatalog[];
  onUpdate: (pubId: number, estadoId: number, estadoNombre: string) => Promise<void>;
}> = ({ pub, estadoOverride, estados, onUpdate }) => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; openUp: boolean }>({ top: 0, left: 0, openUp: false });
  const btnRef = useRef<HTMLButtonElement>(null);

  // Close on outside click or scroll
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('scroll', close, true);
    };
  }, [open]);

  const handleOpen = () => {
    if (busy || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const menuH = 160; // approx height of menu
    const openUp = spaceBelow < menuH;
    setPos({
      top: openUp ? rect.top - menuH - 4 : rect.bottom + 4,
      left: rect.left,
      openUp,
    });
    setOpen((v) => !v);
  };

  const rawNombre = estadoOverride?.nombre ?? pub.estado?.nombre ?? null;
  const currentNombre = (rawNombre && rawNombre !== 'Desconocido') ? rawNombre : null;
  const meta = getEstadoMeta(currentNombre);

  const handleSelect = async (estado: EstadoCatalog) => {
    setOpen(false);
    setBusy(true);
    await onUpdate(pub.id, estado.id, estado.nombre);
    setBusy(false);
  };

  const triggerContent = busy ? (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border bg-slate-100 text-slate-500 border-slate-200">
      <FiLoader size={11} className="animate-spin" />
      <span>Guardando</span>
    </span>
  ) : !currentNombre || !meta ? (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200 transition-colors">
      <FiCircle size={11} />
      <span>Sin estado</span>
      <FiChevronDown size={10} className="opacity-50" />
    </span>
  ) : (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors hover:opacity-80 ${meta.bg} ${meta.text} ${meta.border}`}>
      {meta.iconSm}
      <span>{currentNombre}</span>
      <FiChevronDown size={10} className="opacity-50" />
    </span>
  );

  return (
    <>
      <button ref={btnRef} onClick={handleOpen} disabled={busy} className="focus:outline-none">
        {triggerContent}
      </button>

      {open && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          style={{ position: 'fixed', top: pos.top, left: pos.left, zIndex: 9999 }}
          className="w-44 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
        >
          <p className="px-3 pt-2.5 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Cambiar estado
          </p>
          {estados.map((e) => {
            const m = getEstadoMeta(e.nombre);
            const isActive = normalizeKey(e.nombre) === normalizeKey(currentNombre ?? '');
            return (
              <button
                key={e.id}
                onClick={() => handleSelect(e)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors text-left ${
                  isActive ? 'bg-slate-50' : 'hover:bg-slate-50'
                }`}
              >
                <span className={`flex-shrink-0 ${m?.text ?? 'text-slate-400'}`}>
                  {m?.icon ?? <FiCircle size={14} />}
                </span>
                <span className="font-semibold text-slate-700 flex-1">{e.nombre}</span>
                {isActive && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
};

// ── Skeleton row ───────────────────────────────────────────────────────────────

const SkeletonRow = () => (
  <tr className="animate-pulse border-b border-slate-100">
    {[56, 320, 110, 150, 60, 50, 100, 130].map((w, i) => (
      <td key={i} className="px-4 py-3">
        <div className="h-3 bg-slate-200 rounded" style={{ width: w }} />
      </td>
    ))}
  </tr>
);

// ── Publication row ────────────────────────────────────────────────────────────

const PublicationRow: React.FC<{
  pub: PublicationRead;
  estadoOverride?: EstadoCatalog;
  estados: EstadoCatalog[];
  onUpdateEstado: (pubId: number, estadoId: number, estadoNombre: string) => Promise<void>;
  onShowAuthors: (pubId: number) => void;
}> = ({ pub, estadoOverride, estados, onUpdateEstado, onShowAuthors }) => {
  // Fuentes únicas: desde sources[] si existe, si no desde field_provenance values
  const derivedSources: string[] = pub.sources?.length
    ? pub.sources
    : [...new Set(Object.values(pub.field_provenance ?? {}))];
  const firstLink = pub.source_links ? Object.values(pub.source_links)[0] : undefined;

  return (
    <tr className="hover:bg-slate-50/60 transition-colors group border-b border-slate-100 last:border-0">
      {/* Year */}
      <td className="px-4 py-3 text-sm text-slate-500 whitespace-nowrap font-medium">
        {pub.publication_year ?? '—'}
      </td>

      {/* Autores icono */}
      <td className="px-2 py-3 text-center">
        <button
          title="Ver autores"
          className="p-1.5 rounded-full hover:bg-blue-50 text-blue-600 border border-transparent hover:border-blue-200 transition-colors"
          onClick={() => onShowAuthors(pub.id)}
        >
          <FiUsers size={18} />
        </button>
      </td>

      {/* Title */}
      <td className="px-4 py-3 max-w-xs">
        <div className="flex items-start gap-2">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-700 line-clamp-2 leading-snug transition-colors">
              {pub.title}
            </p>
            {pub.doi && (
              <a
                href={`https://doi.org/${pub.doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-slate-400 hover:text-blue-600 transition-colors font-mono"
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
              className="flex-shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-blue-600"
            >
              <FiExternalLink size={13} />
            </a>
          )}
        </div>
      </td>

      {/* Type */}
      <td className="px-4 py-3 hidden md:table-cell">
        {pub.publication_type ? (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider border border-slate-200">
            {pub.publication_type}
          </span>
        ) : (
          <span className="text-slate-300 text-xs">—</span>
        )}
      </td>

      {/* Journal */}
      <td className="px-4 py-3 hidden lg:table-cell">
        <span className="text-xs text-slate-500 line-clamp-2 leading-snug">
          {pub.source_journal ?? '—'}
        </span>
      </td>

      {/* Citations */}
      <td className="px-4 py-3 text-center">
        <span className={`text-sm font-bold ${pub.citation_count > 0 ? 'text-red-500' : 'text-slate-300'}`}>
          {pub.citation_count > 0 ? pub.citation_count.toLocaleString() : '—'}
        </span>
      </td>

      {/* Open Access */}
      <td className="px-4 py-3 text-center hidden md:table-cell">
        {pub.is_open_access === true ? (
          <FiUnlock size={14} className="text-emerald-500 mx-auto" title="Acceso abierto" />
        ) : pub.is_open_access === false ? (
          <FiLock size={14} className="text-slate-300 mx-auto" title="Restringido" />
        ) : (
          <span className="text-slate-200 text-xs block text-center">—</span>
        )}
      </td>

      {/* Estado */}
      <td className="px-4 py-3">
        <EstadoSelector
          pub={pub}
          estadoOverride={estadoOverride}
          estados={estados}
          onUpdate={onUpdateEstado}
        />
      </td>

      {/* Sources */}
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1">
          {derivedSources.map((src) => (
            <SourceBadge key={src} source={src} url={pub.source_links?.[src]} />
          ))}
        </div>
      </td>
    </tr>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ProductsList() {
    // Estado para Drawer de autores
    const [authorsDrawerOpen, setAuthorsDrawerOpen] = useState(false);
    const [authorsLoading, setAuthorsLoading] = useState(false);
    const [authors, setAuthors] = useState<Author[]>([]);

    const handleShowAuthors = async (pubId: number) => {
      setAuthorsDrawerOpen(true);
      setAuthors([]);
      setAuthorsLoading(true);
      try {
        const data = await api.getPublicationAuthors(pubId);
        setAuthors(Array.isArray(data) ? data : []);
      } catch {
        setAuthors([]);
      }
      setAuthorsLoading(false);
    };
  const { data, isLoading, error, fetchPublications } = usePublications();

  // Catalog of estados
  const [estados, setEstados] = useState<EstadoCatalog[]>([]);

  // Optimistic estado overrides: pubId → EstadoCatalog
  const [estadoOverrides, setEstadoOverrides] = useState<Record<number, EstadoCatalog>>({});

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);
  const addToast = useCallback((type: Toast['type'], msg: string) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, type, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  // Filters (todos client-side, reactivos)
  const [search, setSearch]         = useState('');
  const [yearFrom, setYearFrom]     = useState<number | ''>('');
  const [yearTo, setYearTo]         = useState<number | ''>('');
  const [source, setSource]         = useState('');
  const [openAccess, setOpenAccess] = useState<'all' | 'true' | 'false'>('all');
  const [filterEstado, setFilterEstado] = useState('');
  const [institutionalOnly, setInstitutionalOnly] = useState<boolean | null>(null);
  const [page, setPage]             = useState(1);

  // Load initial data + estados catalog
  useEffect(() => {
    fetchPublications({
      search: search || undefined,
      year_from: yearFrom !== '' ? yearFrom : undefined,
      year_to: yearTo !== '' ? yearTo : undefined,
      source: source || undefined,
      is_open_access: openAccess === 'all' ? undefined : openAccess === 'true',
      institutional_only: institutionalOnly === null ? undefined : institutionalOnly,
    });
    api.getPublicationEstados()
      .then((res: EstadoCatalog[]) => setEstados(res))
      .catch(() => {
        setEstados([
          { id: 1, nombre: 'Avalado',   descripcion: 'Publicación validada y aceptada' },
          { id: 2, nombre: 'Revisión',  descripcion: 'Publicación en proceso de revisión' },
          { id: 3, nombre: 'Rechazado', descripcion: 'Publicación rechazada' },
        ]);
      });
  }, [fetchPublications, search, yearFrom, yearTo, source, openAccess, institutionalOnly]);

  const handleReset = () => {
    setSearch(''); setYearFrom(''); setYearTo('');
    setSource(''); setOpenAccess('all'); setFilterEstado('');
    setInstitutionalOnly(null);
    setPage(1); setEstadoOverrides({});
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Resetear página cuando cambia cualquier filtro
  useEffect(() => { setPage(1); }, [search, yearFrom, yearTo, source, openAccess, filterEstado]);

  // Update estado with optimistic UI
  const handleUpdateEstado = useCallback(async (pubId: number, estadoId: number, estadoNombre: string) => {
    // Optimistic
    setEstadoOverrides((prev) => ({ ...prev, [pubId]: { id: estadoId, nombre: estadoNombre } }));
    try {
      await api.updatePublicationEstado(pubId, estadoId);
      addToast('success', `Estado cambiado a "${estadoNombre}"`);
    } catch {
      // Revert
      setEstadoOverrides((prev) => {
        const next = { ...prev };
        delete next[pubId];
        return next;
      });
      addToast('error', 'No se pudo cambiar el estado');
    }
  }, [addToast]);


  const allItems = data?.items ?? [];

  // Filtrado client-side reactivo
  const filteredItems = useMemo(() => {
    let items = allItems;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(p =>
        p.title?.toLowerCase().includes(q) || p.doi?.toLowerCase().includes(q)
      );
    }
    if (yearFrom !== '') items = items.filter(p => (p.publication_year ?? 0) >= yearFrom);
    if (yearTo   !== '') items = items.filter(p => (p.publication_year ?? 0) <= yearTo);
    if (source)          items = items.filter(p => p.sources?.includes(source));
    if (openAccess !== 'all') items = items.filter(p => p.is_open_access === (openAccess === 'true'));
    if (filterEstado)    items = items.filter(p => {
      const raw = estadoOverrides[p.id]?.nombre ?? p.estado?.nombre ?? null;
      const nombre = (raw && raw !== 'Desconocido') ? raw : 'Sin estado';
      return nombre === filterEstado;
    });
    return items;
  }, [allItems, search, yearFrom, yearTo, source, openAccess, filterEstado, estadoOverrides]);

  const totalPages     = Math.ceil(filteredItems.length / DISPLAY_PAGE_SIZE);
  const displayedItems = filteredItems.slice((page - 1) * DISPLAY_PAGE_SIZE, page * DISPLAY_PAGE_SIZE);
  const hasFilters     = !!(search || yearFrom !== '' || yearTo !== '' || source || openAccess !== 'all' || filterEstado);

  // ── Stats por estado (todos los registros cargados) ──
  const estadoStats = useMemo(() => {
    if (!allItems.length) return {};
    const counts: Record<string, number> = {};
    allItems.forEach((p) => {
      const raw = estadoOverrides[p.id]?.nombre ?? p.estado?.nombre ?? null;
      const nombre = (raw && raw !== 'Desconocido') ? raw : 'Sin estado';
      counts[nombre] = (counts[nombre] ?? 0) + 1;
    });
    return counts;
  }, [data?.items, estadoOverrides]);

  return (
    <div className="space-y-5">
      {/* Drawer de autores */}
      <AuthorsDrawer
        isOpen={authorsDrawerOpen}
        onClose={() => setAuthorsDrawerOpen(false)}
        authors={authors}
        loading={authorsLoading}
      />
      {/* ── Toast stack ── */}
      <div className="fixed bottom-5 right-5 z-50 space-y-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg border text-sm font-semibold pointer-events-auto transition-all ${
              t.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {t.type === 'success'
              ? <FiCheckCircle size={15} className="text-emerald-500 flex-shrink-0" />
              : <FiAlertCircle size={15} className="text-red-500 flex-shrink-0" />}
            {t.msg}
          </div>
        ))}
      </div>

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Productos</h1>
          <p className="text-sm text-slate-500 mt-1">
            {isLoading
              ? 'Cargando...'
              : data
              ? `${allItems.length.toLocaleString()} publicaciones · página ${page} de ${totalPages}`
              : 'Listado de publicaciones canónicas'}
          </p>
        </div>
        <button
          onClick={() => { setEstadoOverrides({}); fetchPublications(); setPage(1); }}
          disabled={isLoading}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <FiRefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
          Actualizar
        </button>
      </div>

      {/* ── Chips de estado (clickeables para filtrar) ── */}
      {data && Object.keys(estadoStats).length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {Object.entries(estadoStats).map(([nombre, count]) => {
            const m      = getEstadoMeta(nombre);
            const active = filterEstado === nombre;
            return (
              <button
                key={nombre}
                onClick={() => setFilterEstado(active ? '' : nombre)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  m ? `${m.bg} ${m.text} ${m.border}` : 'bg-slate-100 text-slate-500 border-slate-200'
                } ${active ? 'ring-2 ring-offset-1 ring-current shadow-sm scale-105' : 'hover:opacity-80 hover:scale-105'}`}
              >
                {m?.iconSm ?? <FiCircle size={11} />}
                {nombre}
                <span className={`font-normal ${active ? 'opacity-100' : 'opacity-60'}`}>({count})</span>
              </button>
            );
          })}
          {filterEstado && (
            <button onClick={() => setFilterEstado('')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold text-slate-400 border border-slate-200 bg-white hover:bg-slate-50 transition-colors">
              <FiX size={10} /> quitar
            </button>
          )}
        </div>
      )}

      {/* ── Filters ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3">
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-3 items-end">
          {/* Search */}
          <div className="col-span-2 min-w-[220px] max-w-full order-1">
            <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              <FiSearch size={13} className="inline-block" /> Buscar
            </span>
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setSearch('')}
                placeholder="Título o DOI..."
                className="w-full pl-3 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          </div>
          {/* Año desde */}
          <div className="col-span-1">
            <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              <FiCalendar className="inline-block" /> Desde
            </span>
            <select
              value={yearFrom}
              onChange={(e) => {
                const val = e.target.value === '' ? '' : parseInt(e.target.value);
                if (yearTo !== '' && val !== '' && val > yearTo) return;
                setYearFrom(val);
              }}
              className="px-4 py-2 min-w-[110px] max-w-[140px] border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Año</option>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          {/* Año hasta */}
          <div className="col-span-1">
            <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              <FiCalendar className="inline-block" /> Hasta
            </span>
            <select
              value={yearTo}
              onChange={(e) => {
                const val = e.target.value === '' ? '' : parseInt(e.target.value);
                if (yearFrom !== '' && val !== '' && val < yearFrom) return;
                setYearTo(val);
              }}
              className="px-4 py-2 min-w-[110px] max-w-[140px] border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Año</option>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          {/* Mensaje de error visual si el rango es inválido */}
          {(yearFrom !== '' && yearTo !== '' && yearFrom > yearTo) && (
            <div className="w-full text-xs text-red-500 font-semibold mt-1 col-span-2">El año "Desde" no puede ser mayor que "Hasta".</div>
          )}

          {/* Source */}
          {/* Fuente */}
          <div className="col-span-1">
            <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              <FiBookOpen className="inline-block" /> Fuente
            </span>
            <select value={source} onChange={(e) => setSource(e.target.value)}
              className="px-4 py-2 min-w-[140px] max-w-[180px] border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
              <option value="">Todas</option>
              {Object.entries(SOURCE_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>

          {/* Open Access */}
          {/* Acceso */}
          <div className="col-span-1">
            <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              <FiBookOpen className="inline-block" /> Acceso
            </span>
            <select value={openAccess} onChange={(e) => setOpenAccess(e.target.value as 'all' | 'true' | 'false')}
              className="px-4 py-2 min-w-[120px] max-w-[160px] border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
              <option value="all">Todos</option>
              <option value="true">Abierto</option>
              <option value="false">Restringido</option>
            </select>
          </div>

          {/* Solo institucional */}
          {/* Institucionalidad */}
          <div className="col-span-1">
            <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              <FiUsers className="inline-block" /> Institucionalidad
            </span>
            <select
              value={institutionalOnly === null ? '' : institutionalOnly ? 'true' : 'false'}
              onChange={e => {
                const val = e.target.value;
                setInstitutionalOnly(val === '' ? null : val === 'true');
              }}
              className="px-4 py-2 min-w-[140px] max-w-[180px] border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Todos</option>
              <option value="true">Solo institucional</option>
              <option value="false">Solo externos</option>
            </select>
          </div>

          {/* Limpiar */}
          {hasFilters && (
            <div className="flex items-center">
              <button onClick={handleReset}
                className="flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-500 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
                <FiX size={12} /> Limpiar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <FiAlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={18} />
          <div>
            <p className="text-sm font-semibold text-red-700">Error al cargar publicaciones</p>
            <p className="text-xs text-red-500 mt-0.5 font-mono">{error}</p>
          </div>
        </div>
      )}

      {/* ── Table ── */}
      {!error && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {!isLoading && displayedItems.length === 0 ? (
            <div className="py-20 text-center">
              <FiPackage className="text-slate-300 mx-auto mb-3" size={36} />
              <p className="font-semibold text-slate-500">Sin publicaciones para los filtros aplicados</p>
              {hasFilters && (
                <button onClick={handleReset} className="mt-3 text-xs text-blue-600 hover:underline font-semibold">
                  Limpiar filtros
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse min-w-[900px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider w-14">Año</th>
                      <th className="px-2 py-3 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider w-10">Autores</th>
                      <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Título</th>
                      <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider w-28 hidden md:table-cell">Tipo</th>
                      <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider w-40 hidden lg:table-cell">Revista</th>
                      <th className="px-4 py-3 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider w-14">Citas</th>
                      <th className="px-4 py-3 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider w-12 hidden md:table-cell">OA</th>
                      <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider w-36">Estado</th>
                      <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Fuentes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading
                      ? Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />)
                      : displayedItems.map((pub) => (
                          <PublicationRow
                            key={pub.id}
                            pub={pub}
                            estadoOverride={estadoOverrides[pub.id]}
                            estados={estados}
                            onUpdateEstado={handleUpdateEstado}
                            onShowAuthors={handleShowAuthors}
                          />
                        ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && !isLoading && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50/50">
                  <span className="text-xs text-slate-500">
                    Página <strong>{page}</strong> de <strong>{totalPages}</strong>
                    {' · '}<strong>{data?.total.toLocaleString()}</strong> en total
                  </span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => handlePageChange(Math.max(1, page - 1))} disabled={page === 1}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 disabled:opacity-30 transition-colors">
                      <FiChevronLeft size={16} />
                    </button>
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                      const pg = totalPages <= 7 ? i + 1 : page <= 4 ? i + 1 : page >= totalPages - 3 ? totalPages - 6 + i : page - 3 + i;
                      return (
                        <button key={pg} onClick={() => handlePageChange(pg)}
                          className={`w-7 h-7 rounded-lg text-xs font-semibold transition-colors ${pg === page ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-200'}`}>
                          {pg}
                        </button>
                      );
                    })}
                    <button onClick={() => handlePageChange(Math.min(totalPages, page + 1))} disabled={page === totalPages}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 disabled:opacity-30 transition-colors">
                      <FiChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
