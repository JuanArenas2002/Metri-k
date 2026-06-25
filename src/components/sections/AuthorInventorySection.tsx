import React, { useEffect, useReducer, useState, useMemo } from 'react';
import { Button } from '@juanarenas31/metrik-ui';
import { useAuthorInventory } from '../../hooks/useAuthorInventory';
import type { InventoryProduct, InventorySummaryData } from '../../types';

// ── Constants ──────────────────────────────────────────────────────────────────

/** Per-source brand dot colour preserved; chrome flows from tokens. */
const SOURCE_CONFIG: Record<string, { label: string; dot: string }> = {
  openalex: { label: 'OpenAlex', dot: '#3b82f6' },
  scopus: { label: 'Scopus', dot: '#e9711c' },
  wos: { label: 'WoS', dot: '#0ea5e9' },
  cvlac: { label: 'CvLAC', dot: '#ef4444' },
  datos_abiertos: { label: 'Datos Ab.', dot: '#10b981' },
};

function getExternalSourceUrl(rawUrl?: string, doi?: string): string | undefined {
  if (rawUrl && /^https?:\/\//i.test(rawUrl)) return rawUrl;
  if (doi) return `https://doi.org/${doi}`;
  return undefined;
}

const PAGE_SIZE = 15;

// ── Sub-components ─────────────────────────────────────────────────────────────

const SourceBadge: React.FC<{ source: string; url?: string }> = ({ source, url }) => {
  const cfg = SOURCE_CONFIG[source] ?? { label: source, dot: 'var(--color-text-muted)' };
  const baseClass =
    'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-2xs font-medium bg-surface text-fg-muted border border-border transition-colors';

  const content = (
    <>
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: cfg.dot }} />
      {cfg.label}
    </>
  );

  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={`${baseClass} hover:border-border-strong hover:bg-surface-muted`}
        title={`Ver en ${cfg.label}`}
      >
        {content}
        <span className="material-symbols-outlined text-[12px] text-fg-subtle">open_in_new</span>
      </a>
    );
  }
  return <span className={baseClass}>{content}</span>;
};

const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
}> = ({ icon, label, value, color }) => (
  <div className="flex items-center gap-3 px-5 py-4 flex-1 min-w-0">
    <div
      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-white"
      style={{ backgroundColor: color }}
    >
      {icon}
    </div>
    <div className="min-w-0">
      <div
        className="text-2xl font-semibold leading-none tracking-tight tabular-nums text-fg font-display"
      >
        {value}
      </div>
      <p className="text-2xs font-medium uppercase tracking-uppercase text-fg-muted mt-0.5">
        {label}
      </p>
    </div>
  </div>
);

const SkeletonRow = () => (
  <tr>
    {[40, 300, 100, 140, 60, 80, 120].map((w) => (
      <td key={w} className="px-4 py-3" aria-label="Cargando">
        <div className="h-3 rounded shimmer" style={{ width: w }} />
      </td>
    ))}
  </tr>
);

// ── Main component ─────────────────────────────────────────────────────────────

interface AuthorInventorySectionProps {
  authorId: string | number;
}

/** Filtros del inventario (campos conceptualmente relacionados, agrupados en un reducer). */
type InvFilters = { year: number | ''; type: string; source: string; institutionalOnly: boolean };
type InvFiltersAction = { type: 'patch'; patch: Partial<InvFilters> } | { type: 'reset' };
const invFiltersInitial: InvFilters = { year: '', type: '', source: '', institutionalOnly: false };

function invFiltersReducer(state: InvFilters, action: InvFiltersAction): InvFilters {
  switch (action.type) {
    case 'patch':
      return { ...state, ...action.patch };
    case 'reset':
      return invFiltersInitial;
    default:
      return state;
  }
}

const AuthorInventorySection: React.FC<AuthorInventorySectionProps> = ({ authorId }) => {
  const { data, isLoading, error, fetchInventory } = useAuthorInventory();

  const [filters, dispatchFilters] = useReducer(invFiltersReducer, invFiltersInitial);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchInventory(authorId);
  }, [authorId, fetchInventory]);

  const handleApplyFilters = () => {
    setPage(1);
    fetchInventory(authorId, {
      year: filters.year !== '' ? filters.year : undefined,
      publication_type: filters.type || undefined,
      source: filters.source || undefined,
      institutional_only: filters.institutionalOnly || undefined,
    });
  };

  const handleResetFilters = () => {
    dispatchFilters({ type: 'reset' });
    setSearch('');
    setPage(1);
    fetchInventory(authorId);
  };

  const filteredProducts = useMemo(() => {
    if (!data?.products) return [];
    if (!search.trim()) return data.products;
    const q = search.toLowerCase();
    return data.products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.source_journal?.toLowerCase().includes(q) ||
        p.doi?.toLowerCase().includes(q),
    );
  }, [data?.products, search]);

  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);
  const paged = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const availableTypes = useMemo(() => {
    if (!data?.summary.by_type) return [];
    return data.summary.by_type.map((t) => t.publication_type);
  }, [data]);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1989 }, (_, i) => currentYear - i);

  const selectClass =
    'px-3 py-2 border border-border rounded-md text-sm bg-surface text-fg focus:border-accent focus:shadow-focus outline-none transition-colors';
  const labelClass = 'block text-2xs font-medium text-fg-muted uppercase tracking-uppercase mb-1.5';

  // ── Loading ──
  if (isLoading && !data) {
    return (
      <section className="card overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-border flex items-center gap-3">
          <span className="material-symbols-outlined animate-spin text-accent text-[18px]">progress_activity</span>
          <span className="font-medium text-fg-muted">Cargando inventario…</span>
        </div>
        <table className="w-full">
          <tbody>
            {Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}
          </tbody>
        </table>
      </section>
    );
  }

  // ── Error ──
  if (error) {
    return (
      <section className="card p-6 mb-6">
        <div className="flex items-start gap-3">
          <span className="material-symbols-outlined text-[20px] text-danger flex-shrink-0 mt-0.5">error</span>
          <div>
            <p className="font-semibold text-fg mb-1">Error al cargar el inventario</p>
            <p className="text-sm text-fg-muted font-mono">{error}</p>
            <Button variant="danger" size="sm" onClick={() => fetchInventory(authorId)} className="mt-3" leftIcon={<span className="material-symbols-outlined text-[14px]">refresh</span>}>
              Reintentar
            </Button>
          </div>
        </div>
      </section>
    );
  }

  if (!data) return null;

  const { summary } = data;
  const openAccessCount = data.products.filter((p) => p.is_open_access).length;

  return (
    <section className="mb-6 space-y-4">
      {/* Header + Stats */}
      <InventoryStatsHeader
        summary={summary}
        openAccessCount={openAccessCount}
        isLoading={isLoading}
        onRefresh={() => fetchInventory(authorId)}
      />

      {/* Filters */}
      <div className="card px-4 py-3">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="ai-search" className={labelClass}>Buscar</label>
            <input
              id="ai-search"
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Título, revista, DOI…"
              className={`w-full ${selectClass}`}
            />
          </div>

          <div>
            <label htmlFor="ai-year" className={labelClass}>Año</label>
            <select id="ai-year" value={filters.year} onChange={(e) => dispatchFilters({ type: 'patch', patch: { year: e.target.value === '' ? '' : parseInt(e.target.value) } })} className={selectClass}>
              <option value="">Todos</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="ai-type" className={labelClass}>Tipo</label>
            <select id="ai-type" value={filters.type} onChange={(e) => dispatchFilters({ type: 'patch', patch: { type: e.target.value } })} className={selectClass}>
              <option value="">Todos</option>
              {availableTypes.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="ai-source" className={labelClass}>Fuente</label>
            <select id="ai-source" value={filters.source} onChange={(e) => dispatchFilters({ type: 'patch', patch: { source: e.target.value } })} className={selectClass}>
              <option value="">Todas</option>
              {Object.entries(SOURCE_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>

          {/* Institutional toggle */}
          <div>
            <label htmlFor="ai-institucional" className={labelClass}>Solo institucional</label>
            <button type="button"
              id="ai-institucional"
              onClick={() => dispatchFilters({ type: 'patch', patch: { institutionalOnly: !filters.institutionalOnly } })}
              aria-pressed={filters.institutionalOnly}
              aria-label="Solo institucional"
              className="flex items-center gap-2.5 py-2 cursor-pointer select-none group"
            >
              <span
                className={`relative flex-shrink-0 w-11 h-6 rounded-full transition-colors duration-base ${
                  filters.institutionalOnly ? 'bg-accent' : 'bg-surface-muted border border-border group-hover:border-border-strong'
                }`}
              >
                <span
                  className={`absolute top-[3px] w-[18px] h-[18px] bg-surface rounded-full shadow-sm transition-transform duration-base ${
                    filters.institutionalOnly ? 'translate-x-[23px]' : 'translate-x-[3px]'
                  }`}
                />
              </span>
              <span className={`text-xs font-medium whitespace-nowrap transition-colors ${filters.institutionalOnly ? 'text-accent' : 'text-fg-muted'}`}>
                {filters.institutionalOnly ? 'Activado' : 'Desactivado'}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="primary" size="sm" onClick={handleApplyFilters} disabled={isLoading} leftIcon={<span className="material-symbols-outlined text-[12px]">filter_alt</span>}>
              Aplicar
            </Button>
            <Button variant="secondary" size="sm" onClick={handleResetFilters}>
              Limpiar
            </Button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <span className="material-symbols-outlined text-[32px] text-fg-subtle mx-auto mb-3 block w-fit">inventory_2</span>
            <p className="font-medium text-fg-muted">Sin productos para los filtros aplicados</p>
            <button type="button" onClick={handleResetFilters} className="mt-3 text-xs text-accent hover:text-accent-hover font-medium transition-colors">
              Limpiar filtros
            </button>
          </div>
        ) : (
          <InventoryResultsTable
            products={paged}
            isLoading={isLoading}
            page={page}
            totalPages={totalPages}
            totalCount={filteredProducts.length}
            onPageChange={setPage}
          />
        )}
      </div>
    </section>
  );
};

// ── Product Row ────────────────────────────────────────────────────────────────

const ProductRow: React.FC<{ product: InventoryProduct }> = ({ product }) => {
  const firstExternalLink =
    Object.values(product.source_links).find((url) => /^https?:\/\//i.test(url)) ??
    (product.doi ? `https://doi.org/${product.doi}` : undefined);

  return (
    <tr className="border-b border-border last:border-b-0 hover:bg-surface-muted transition-colors group">
      <td className="px-4 py-3 text-sm text-fg-muted whitespace-nowrap font-medium tabular-nums font-mono">
        {product.publication_year ?? '—'}
      </td>

      <td className="px-4 py-3 max-w-xs">
        <div className="flex items-start gap-2">
          <div className="min-w-0">
            <p className="text-sm font-medium text-fg group-hover:text-accent line-clamp-2 leading-snug transition-colors">
              {product.title}
            </p>
            {product.doi && (
              <a
                href={`https://doi.org/${product.doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-2xs text-fg-subtle hover:text-accent transition-colors font-mono"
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
              className="flex-shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity text-fg-subtle hover:text-accent"
              title="Ver publicación"
            >
              <span className="material-symbols-outlined text-[14px]">open_in_new</span>
            </a>
          )}
        </div>
      </td>

      <td className="px-4 py-3">
        {product.publication_type ? (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-surface-muted text-fg-muted text-2xs font-medium uppercase tracking-wide border border-border">
            {product.publication_type}
          </span>
        ) : (
          <span className="text-fg-subtle text-xs">—</span>
        )}
      </td>

      <td className="px-4 py-3 hidden lg:table-cell">
        <span className="text-xs text-fg-muted line-clamp-2 leading-snug">
          {product.source_journal ?? '—'}
        </span>
      </td>

      <td className="px-4 py-3 text-center">
        <span className={`text-sm font-medium tabular-nums ${product.citation_count > 0 ? 'text-fg' : 'text-fg-subtle'}`}>
          {product.citation_count > 0 ? product.citation_count.toLocaleString() : '—'}
        </span>
      </td>

      <td className="px-4 py-3 text-center hidden md:table-cell">
        {product.is_open_access === true ? (
          <span className="material-symbols-outlined text-[14px] text-success mx-auto block w-fit">lock_open</span>
        ) : product.is_open_access === false ? (
          <span className="material-symbols-outlined text-[14px] text-fg-subtle mx-auto block w-fit">lock</span>
        ) : (
          <span className="text-fg-subtle text-xs mx-auto block text-center">—</span>
        )}
      </td>

      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1">
          {product.sources.map((src) => (
            <SourceBadge key={src} source={src} url={getExternalSourceUrl(product.source_links[src], product.doi)} />
          ))}
        </div>
      </td>
    </tr>
  );
};

export default AuthorInventorySection;


function InventoryStatsHeader({
  summary,
  openAccessCount,
  isLoading,
  onRefresh,
}: {
  summary: InventorySummaryData;
  openAccessCount: number;
  isLoading: boolean;
  onRefresh: () => void;
}) {
  return (
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md flex items-center justify-center" style={{ background: 'var(--color-accent)' }}>
              <span className="material-symbols-outlined text-[15px] text-white">inventory_2</span>
            </div>
            <div>
              <h3 className="font-semibold text-fg leading-tight font-display">
                Inventario de Productos
              </h3>
              <p className="text-2xs text-fg-muted uppercase tracking-uppercase font-medium">
                Todas las fuentes · {summary.total_products} registros
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => onRefresh()} loading={isLoading} leftIcon={<span className="material-symbols-outlined text-[12px]">refresh</span>}>
            Actualizar
          </Button>
        </div>

        {/* KPI stats */}
        <div className="flex flex-wrap divide-x divide-border">
          <StatCard icon={<span className="material-symbols-outlined text-[17px]">inventory_2</span>} label="Productos" value={summary.total_products} color="var(--chart-1)" />
          <StatCard icon={<span className="material-symbols-outlined text-[17px]">bar_chart</span>} label="Citaciones" value={summary.total_citations.toLocaleString()} color="var(--chart-4)" />
          <StatCard icon={<span className="material-symbols-outlined text-[17px]">lock_open</span>} label="Acceso Abierto" value={openAccessCount} color="var(--chart-2)" />
          <StatCard icon={<span className="material-symbols-outlined text-[17px]">database</span>} label="Fuentes" value={Object.keys(summary.sources_coverage).length} color="var(--chart-6)" />
        </div>

        {/* Breakdown */}
        {(summary.by_type.length > 0 || summary.by_source.length > 0) && (
          <div className="flex flex-wrap gap-6 px-6 py-4 border-t border-border bg-surface-muted">
            {summary.by_type.length > 0 && (
              <div>
                <p className="text-2xs font-medium text-fg-muted uppercase tracking-uppercase mb-2">Por tipo</p>
                <div className="flex flex-wrap gap-1.5">
                  {summary.by_type.slice(0, 8).map((t) => (
                    <span key={t.publication_type} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-border text-xs font-medium text-fg-muted">
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--color-accent)' }} />
                      {t.publication_type}
                      <span className="text-fg-subtle font-normal tabular-nums">({t.count})</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
            {summary.by_source.length > 0 && (
              <div>
                <p className="text-2xs font-medium text-fg-muted uppercase tracking-uppercase mb-2">Por fuente</p>
                <div className="flex flex-wrap gap-1.5">
                  {summary.by_source.map((s) => {
                    const cfg = SOURCE_CONFIG[s.source];
                    return (
                      <span key={s.source} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-surface border border-border text-fg-muted">
                        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: cfg?.dot ?? 'var(--color-text-muted)' }} />
                        {cfg?.label ?? s.source}
                        <span className="text-fg-subtle font-normal tabular-nums">({s.count})</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
  );
}

function InventoryResultsTable({
  products,
  isLoading,
  page,
  totalPages,
  totalCount,
  onPageChange,
}: {
  products: InventoryProduct[];
  isLoading: boolean;
  page: number;
  totalPages: number;
  totalCount: number;
  onPageChange: React.Dispatch<React.SetStateAction<number>>;
}) {
  return (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-surface-muted border-b border-border">
                    <th className="px-4 py-3 text-left text-2xs font-semibold text-fg-muted uppercase tracking-uppercase w-14">Año</th>
                    <th className="px-4 py-3 text-left text-2xs font-semibold text-fg-muted uppercase tracking-uppercase">Título</th>
                    <th className="px-4 py-3 text-left text-2xs font-semibold text-fg-muted uppercase tracking-uppercase w-32">Tipo</th>
                    <th className="px-4 py-3 text-left text-2xs font-semibold text-fg-muted uppercase tracking-uppercase w-40 hidden lg:table-cell">Revista</th>
                    <th className="px-4 py-3 text-center text-2xs font-semibold text-fg-muted uppercase tracking-uppercase w-16">Citas</th>
                    <th className="px-4 py-3 text-center text-2xs font-semibold text-fg-muted uppercase tracking-uppercase w-14 hidden md:table-cell">OA</th>
                    <th className="px-4 py-3 text-left text-2xs font-semibold text-fg-muted uppercase tracking-uppercase">Fuentes</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading
                    ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
                    : products.map((product) => <ProductRow key={product.id} product={product} />)}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-surface-muted">
                <span className="text-xs text-fg-muted tabular-nums">
                  Mostrando <strong className="text-fg-muted">{Math.min((page - 1) * PAGE_SIZE + 1, totalCount)}</strong>–
                  <strong className="text-fg-muted">{Math.min(page * PAGE_SIZE, totalCount)}</strong> de{' '}
                  <strong className="text-fg-muted">{totalCount}</strong>
                </span>
                <div className="flex items-center gap-1">
                  <button type="button"
                    onClick={() => onPageChange((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-1.5 rounded-md text-fg-muted hover:bg-surface disabled:opacity-30 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                  </button>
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
                      <button type="button"
                        key={pg}
                        onClick={() => onPageChange(pg)}
                        className={`w-7 h-7 rounded-md text-xs font-medium tabular-nums transition-colors ${
                          pg === page ? 'bg-accent text-accent-fg' : 'text-fg-muted hover:bg-surface'
                        }`}
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {pg}
                      </button>
                    );
                  })}
                  <button type="button"
                    onClick={() => onPageChange((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-1.5 rounded-md text-fg-muted hover:bg-surface disabled:opacity-30 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                  </button>
                </div>
              </div>
            )}
          </>
  );
}
