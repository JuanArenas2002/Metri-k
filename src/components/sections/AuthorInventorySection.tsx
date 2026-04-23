import React, { useEffect, useState, useMemo } from 'react';
import { useAuthorInventory } from '../../hooks';
import type { InventoryProduct } from '../../types';
import {
  FiPackage,
  FiLoader,
  FiAlertCircle,
  FiExternalLink,
  FiFilter,
  FiRefreshCw,
  FiChevronLeft,
  FiChevronRight,
  FiUnlock,
  FiLock,
  FiBarChart2,
  FiDatabase,
} from 'react-icons/fi';

// ── Constants ──────────────────────────────────────────────────────────────────

const SOURCE_CONFIG: Record<string, { label: string; textColor: string; bgColor: string; borderColor: string }> = {
  openalex:       { label: 'OpenAlex',  textColor: '#1D4ED8', bgColor: 'rgba(59,130,246,0.08)',  borderColor: 'rgba(59,130,246,0.25)' },
  scopus:         { label: 'Scopus',    textColor: '#C2410C', bgColor: 'rgba(249,115,22,0.08)',  borderColor: 'rgba(249,115,22,0.25)' },
  wos:            { label: 'WoS',       textColor: '#0369A1', bgColor: 'rgba(14,165,233,0.08)',  borderColor: 'rgba(14,165,233,0.25)' },
  cvlac:          { label: 'CvLAC',     textColor: '#B91C1C', bgColor: 'rgba(239,68,68,0.08)',   borderColor: 'rgba(239,68,68,0.25)' },
  datos_abiertos: { label: 'Datos Ab.', textColor: '#065F46', bgColor: 'rgba(16,185,129,0.08)',  borderColor: 'rgba(16,185,129,0.25)' },
};

// Validate that source URL is truly external; fall back to DOI
function getExternalSourceUrl(rawUrl?: string, doi?: string): string | undefined {
  if (rawUrl && /^https?:\/\//i.test(rawUrl)) return rawUrl;
  if (doi) return `https://doi.org/${doi}`;
  return undefined;
}

const PAGE_SIZE = 15;

// ── Sub-components ─────────────────────────────────────────────────────────────

const SourceBadge: React.FC<{ source: string; url?: string }> = ({ source, url }) => {
  const cfg = SOURCE_CONFIG[source] ?? {
    label: source,
    textColor: '#475569',
    bgColor: 'rgba(203,213,225,0.3)',
    borderColor: 'rgba(203,213,225,0.5)',
  };
  const style = { color: cfg.textColor, background: cfg.bgColor, border: `1px solid ${cfg.borderColor}` };
  const baseClass = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold transition-all';

  if (url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={`${baseClass} hover:shadow-sm`} style={style} title={`Ver en ${cfg.label}`}>
        {cfg.label}
        <FiExternalLink size={9} />
      </a>
    );
  }
  return <span className={baseClass} style={style}>{cfg.label}</span>;
};

const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
}> = ({ icon, label, value, color }) => (
  <div className="flex items-center gap-3 px-5 py-4 flex-1 min-w-0">
    <div
      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white shadow-sm"
      style={{ backgroundColor: color }}
    >
      {icon}
    </div>
    <div className="min-w-0">
      <div className="text-2xl font-black leading-none tracking-tight" style={{ color }}>
        {value}
      </div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">
        {label}
      </p>
    </div>
  </div>
);

const SkeletonRow = () => (
  <tr className="animate-pulse">
    {[40, 300, 100, 140, 60, 80, 120].map((w, i) => (
      <td key={i} className="px-4 py-3">
        <div className="h-3 bg-slate-200 rounded" style={{ width: w }} />
      </td>
    ))}
  </tr>
);

// ── Main component ─────────────────────────────────────────────────────────────

interface AuthorInventorySectionProps {
  authorId: string | number;
}

const AuthorInventorySection: React.FC<AuthorInventorySectionProps> = ({ authorId }) => {
  const { data, isLoading, error, fetchInventory } = useAuthorInventory();

  // Server-side filters
  const [filterYear, setFilterYear]   = useState<number | ''>('');
  const [filterType, setFilterType]   = useState('');
  const [filterSource, setFilterSource] = useState('');
  const [institutionalOnly, setInstitutionalOnly] = useState(false);

  // Client-side state
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  // Initial fetch
  useEffect(() => {
    fetchInventory(authorId);
  }, [authorId, fetchInventory]);

  const handleApplyFilters = () => {
    setPage(1);
    fetchInventory(authorId, {
      year: filterYear !== '' ? filterYear : undefined,
      publication_type: filterType || undefined,
      source: filterSource || undefined,
      institutional_only: institutionalOnly || undefined,
    });
  };

  const handleResetFilters = () => {
    setFilterYear('');
    setFilterType('');
    setFilterSource('');
    setInstitutionalOnly(false);
    setSearch('');
    setPage(1);
    fetchInventory(authorId);
  };

  // Client-side search filter
  const filteredProducts = useMemo(() => {
    if (!data?.products) return [];
    if (!search.trim()) return data.products;
    const q = search.toLowerCase();
    return data.products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.source_journal?.toLowerCase().includes(q) ||
        p.doi?.toLowerCase().includes(q)
    );
  }, [data?.products, search]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);
  const paged = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Available publication types from current data
  const availableTypes = useMemo(() => {
    if (!data?.summary.by_type) return [];
    return data.summary.by_type.map((t) => t.publication_type);
  }, [data]);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1989 }, (_, i) => currentYear - i);

  // ── Loading ──
  if (isLoading && !data) {
    return (
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
          <FiLoader className="animate-spin text-blue-600" size={18} />
          <span className="font-bold text-slate-700">Cargando inventario...</span>
        </div>
        <table className="w-full">
          <tbody className="divide-y divide-slate-100">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}
          </tbody>
        </table>
      </section>
    );
  }

  // ── Error ──
  if (error) {
    return (
      <section className="bg-white rounded-2xl border border-red-200 shadow-sm p-6 mb-8">
        <div className="flex items-start gap-3">
          <FiAlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <p className="font-semibold text-red-800 mb-1">Error al cargar el inventario</p>
            <p className="text-sm text-red-600 font-mono">{error}</p>
            <button
              onClick={() => fetchInventory(authorId)}
              className="mt-3 flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
            >
              <FiRefreshCw size={12} /> Reintentar
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!data) return null;

  const { summary } = data;
  const openAccessCount = data.products.filter((p) => p.is_open_access).length;

  return (
    <section className="mb-8 space-y-4">
      {/* ── Header + Stats ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Title bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <FiPackage size={15} className="text-white" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 leading-tight">Inventario de Productos</h3>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Todas las fuentes · {summary.total_products} registros
              </p>
            </div>
          </div>
          <button
            onClick={() => fetchInventory(authorId)}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50"
          >
            <FiRefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
            Actualizar
          </button>
        </div>

        {/* KPI stats bar */}
        <div className="flex flex-wrap divide-x divide-slate-100">
          <StatCard icon={<FiPackage size={17} />}   label="Productos"       value={summary.total_products}           color="#3B82F6" />
          <StatCard icon={<FiBarChart2 size={17} />} label="Citaciones"      value={summary.total_citations.toLocaleString()} color="#F87171" />
          <StatCard icon={<FiUnlock size={17} />}    label="Acceso Abierto"  value={openAccessCount}                  color="#10B981" />
          <StatCard icon={<FiDatabase size={17} />}  label="Fuentes"         value={Object.keys(summary.sources_coverage).length} color="#A78BFA" />
        </div>

        {/* Type + source breakdown */}
        {(summary.by_type.length > 0 || summary.by_source.length > 0) && (
          <div className="flex flex-wrap gap-6 px-6 py-4 border-t border-slate-100 bg-slate-50/60">
            {summary.by_type.length > 0 && (
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Por tipo</p>
                <div className="flex flex-wrap gap-1.5">
                  {summary.by_type.slice(0, 8).map((t) => (
                    <span key={t.publication_type} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-slate-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                      {t.publication_type}
                      <span className="text-slate-400 font-normal">({t.count})</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
            {summary.by_source.length > 0 && (
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Por fuente</p>
                <div className="flex flex-wrap gap-1.5">
                  {summary.by_source.map((s) => {
                    const cfg = SOURCE_CONFIG[s.source];
                    return (
                      <span
                        key={s.source}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold"
                        style={{
                          color: cfg?.textColor ?? '#475569',
                          background: cfg?.bgColor ?? 'rgba(203,213,225,0.25)',
                          border: `1px solid ${cfg?.borderColor ?? 'rgba(203,213,225,0.4)'}`,
                        }}
                      >
                        {cfg?.label ?? s.source}
                        <span className="opacity-60 font-normal">({s.count})</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Filters ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3">
        <div className="flex flex-wrap items-end gap-3">
          {/* Search */}
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Buscar</label>
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Título, revista, DOI..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          {/* Year */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Año</label>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value === '' ? '' : parseInt(e.target.value))}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Todos</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          {/* Type */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Tipo</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Todos</option>
              {availableTypes.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {/* Source */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Fuente</label>
            <select
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Todas</option>
              {Object.entries(SOURCE_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>

          {/* Institutional toggle */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Solo institucional
            </label>
            <button
              onClick={() => setInstitutionalOnly(!institutionalOnly)}
              aria-pressed={institutionalOnly}
              className="flex items-center gap-2.5 py-2 cursor-pointer select-none group"
            >
              {/* Track */}
              <span
                className={`relative flex-shrink-0 w-11 h-6 rounded-full transition-colors duration-200 ease-in-out ${
                  institutionalOnly ? 'bg-blue-500' : 'bg-slate-200 group-hover:bg-slate-300'
                }`}
              >
                {/* Thumb */}
                <span
                  className={`absolute left-0 top-[3px] w-[18px] h-[18px] bg-white rounded-full shadow-md transition-transform duration-200 ease-in-out ${
                    institutionalOnly ? 'translate-x-[23px]' : 'translate-x-[3px]'
                  }`}
                />
              </span>
              <span className={`text-xs font-semibold whitespace-nowrap transition-colors ${institutionalOnly ? 'text-blue-600' : 'text-slate-400'}`}>
                Solo institucional
              </span>
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleApplyFilters}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <FiFilter size={12} />
              Aplicar
            </button>
            <button
              onClick={handleResetFilters}
              className="px-3 py-2 text-xs font-semibold text-slate-500 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
            >
              Limpiar
            </button>
          </div>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <FiPackage className="text-slate-300 mx-auto mb-3" size={32} />
            <p className="font-semibold text-slate-500">Sin productos para los filtros aplicados</p>
            <button onClick={handleResetFilters} className="mt-3 text-xs text-blue-600 hover:underline font-semibold">
              Limpiar filtros
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider w-14">Año</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Título</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider w-32">Tipo</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider w-40 hidden lg:table-cell">Revista</th>
                    <th className="px-4 py-3 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider w-16">Citas</th>
                    <th className="px-4 py-3 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider w-14 hidden md:table-cell">OA</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Fuentes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoading
                    ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
                    : paged.map((product) => (
                        <ProductRow key={product.id} product={product} />
                      ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50/50">
                <span className="text-xs text-slate-500">
                  Mostrando{' '}
                  <strong>{Math.min((page - 1) * PAGE_SIZE + 1, filteredProducts.length)}</strong>
                  {' '}–{' '}
                  <strong>{Math.min(page * PAGE_SIZE, filteredProducts.length)}</strong>
                  {' '}de <strong>{filteredProducts.length}</strong>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 disabled:opacity-30 transition-colors"
                  >
                    <FiChevronLeft size={16} />
                  </button>
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    const pg = totalPages <= 7
                      ? i + 1
                      : page <= 4
                      ? i + 1
                      : page >= totalPages - 3
                      ? totalPages - 6 + i
                      : page - 3 + i;
                    return (
                      <button
                        key={pg}
                        onClick={() => setPage(pg)}
                        className={`w-7 h-7 rounded-lg text-xs font-semibold transition-colors ${
                          pg === page
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {pg}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 disabled:opacity-30 transition-colors"
                  >
                    <FiChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

// ── Product Row ────────────────────────────────────────────────────────────────

const ProductRow: React.FC<{ product: InventoryProduct }> = ({ product }) => {
  // Use only validated external links; fall back to DOI
  const firstExternalLink = Object.values(product.source_links)
    .find(url => /^https?:\/\//i.test(url))
    ?? (product.doi ? `https://doi.org/${product.doi}` : undefined);

  return (
    <tr className="hover:bg-slate-50/70 transition-colors group">
      {/* Year */}
      <td className="px-4 py-3 text-sm text-slate-500 whitespace-nowrap font-medium">
        {product.publication_year ?? '—'}
      </td>

      {/* Title */}
      <td className="px-4 py-3 max-w-xs">
        <div className="flex items-start gap-2">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-700 line-clamp-2 leading-snug transition-colors">
              {product.title}
            </p>
            {product.doi && (
              <a
                href={`https://doi.org/${product.doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-slate-400 hover:text-blue-600 transition-colors font-mono"
                onClick={(e) => e.stopPropagation()}
              >
                {product.doi}
              </a>
            )}
          </div>
          {firstExternalLink && (
            <a
              href={firstExternalLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-blue-600"
              title="Ver publicación"
            >
              <FiExternalLink size={13} />
            </a>
          )}
        </div>
      </td>

      {/* Type */}
      <td className="px-4 py-3">
        {product.publication_type ? (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider border border-slate-200">
            {product.publication_type}
          </span>
        ) : (
          <span className="text-slate-300 text-xs">—</span>
        )}
      </td>

      {/* Journal */}
      <td className="px-4 py-3 hidden lg:table-cell">
        <span className="text-xs text-slate-500 line-clamp-2 leading-snug">
          {product.source_journal ?? '—'}
        </span>
      </td>

      {/* Citations */}
      <td className="px-4 py-3 text-center">
        <span className={`text-sm font-bold ${product.citation_count > 0 ? 'text-red-500' : 'text-slate-300'}`}>
          {product.citation_count > 0 ? product.citation_count.toLocaleString() : '—'}
        </span>
      </td>

      {/* Open Access */}
      <td className="px-4 py-3 text-center hidden md:table-cell">
        {product.is_open_access === true ? (
          <FiUnlock size={14} className="text-emerald-500 mx-auto" title="Acceso abierto" />
        ) : product.is_open_access === false ? (
          <FiLock size={14} className="text-slate-300 mx-auto" title="Acceso restringido" />
        ) : (
          <span className="text-slate-200 text-xs mx-auto block text-center">—</span>
        )}
      </td>

      {/* Sources */}
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1">
          {product.sources.map((src) => (
            <SourceBadge
              key={src}
              source={src}
              url={getExternalSourceUrl(product.source_links[src], product.doi)}
            />
          ))}
        </div>
      </td>
    </tr>
  );
};

export default AuthorInventorySection;
