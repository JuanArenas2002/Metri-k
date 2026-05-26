import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

interface GrupoItem {
  id: number;
  nro_gruplac: string;
  cod_minciencias: string | null;
  nombre: string;
  clasificacion: string | null;
  ciudad: string | null;
  lider: string | null;
}

type SortCol = 'nombre' | 'clasificacion' | 'ciudad' | 'lider' | null;
type SortDir = 'asc' | 'desc';

/* ── Category palette (semantic tier → tokens) ───────────────────────────
   A1 (top) → accent · A → success · B → info · C → warning · D → neutral
   Falls through to the chart palette if unknown.                          */

const CATEGORY_COLORS: Record<string, { bg: string; fg: string }> = {
  A1: { bg: 'var(--color-accent)',  fg: 'var(--color-accent-fg)' },
  A:  { bg: 'var(--color-success)', fg: '#ffffff' },
  B:  { bg: 'var(--color-info)',    fg: '#ffffff' },
  C:  { bg: 'var(--color-warning)', fg: '#ffffff' },
  D:  { bg: 'var(--color-text-muted)', fg: '#ffffff' },
};

function categoryColor(cat: string | null) {
  if (!cat) return null;
  return CATEGORY_COLORS[cat] ?? {
    bg: 'var(--color-bg-soft)',
    fg: 'var(--color-text-soft)',
  };
}

/* ── Category badge ──────────────────────────────────────────────────── */

function CategoryBadge({ cat }: { cat: string | null }) {
  if (!cat) return <span className="w-8" />;
  const c = categoryColor(cat)!;
  return (
    <span
      className="inline-flex items-center justify-center text-2xs font-semibold px-2 py-0.5 rounded-md w-8 text-center flex-shrink-0 tabular-nums"
      style={{ background: c.bg, color: c.fg }}
    >
      {cat}
    </span>
  );
}

/* ── Skeleton row ────────────────────────────────────────────────────── */

function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 px-5 py-3.5 border-b border-border last:border-b-0">
      <div className="w-8 h-5 rounded shimmer flex-shrink-0" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3.5 rounded shimmer w-1/2" />
        <div className="h-3 rounded shimmer w-1/3" />
      </div>
      <div className="hidden sm:block w-36 h-3 rounded shimmer" />
      <div className="hidden md:block w-24 h-3 rounded shimmer" />
      <div className="w-4 h-4 rounded shimmer flex-shrink-0" />
    </div>
  );
}

/* ── Group row ───────────────────────────────────────────────────────── */

function GroupRow({ grupo, onClick }: { grupo: GrupoItem; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-4 px-5 py-3 text-left cursor-pointer group transition-colors duration-fast border-b border-border last:border-b-0 hover:bg-bg-soft"
    >
      <CategoryBadge cat={grupo.clasificacion} />

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium leading-tight truncate text-text">{grupo.nombre}</p>
        <p className="text-2xs font-mono tabular-nums mt-0.5 text-text-faint">
          {grupo.cod_minciencias ?? grupo.nro_gruplac}
        </p>
        {grupo.lider && (
          <p className="text-xs truncate mt-0.5 sm:hidden text-text-muted">{grupo.lider}</p>
        )}
      </div>

      {/* Líder — sm+ */}
      <div className="hidden sm:flex items-center gap-1.5 w-48 flex-shrink-0">
        {grupo.lider && (
          <>
            <span className="material-symbols-outlined text-[14px] flex-shrink-0 text-text-faint">
              person
            </span>
            <span className="text-xs truncate text-text-soft">{grupo.lider}</span>
          </>
        )}
      </div>

      {/* Ciudad — md+ */}
      <div className="hidden md:flex items-center gap-1.5 w-32 flex-shrink-0">
        {grupo.ciudad && (
          <>
            <span className="material-symbols-outlined text-[14px] flex-shrink-0 text-text-faint">
              location_on
            </span>
            <span className="text-xs text-text-soft">{grupo.ciudad}</span>
          </>
        )}
      </div>

      <span className="material-symbols-outlined text-[16px] flex-shrink-0 text-text-faint transition-transform duration-fast group-hover:translate-x-0.5 group-hover:text-accent">
        chevron_right
      </span>
    </button>
  );
}

/* ── Sort header ─────────────────────────────────────────────────────── */

interface SortHeaderProps {
  label: string;
  col: NonNullable<SortCol>;
  sortCol: SortCol;
  sortDir: SortDir;
  onSort: (col: NonNullable<SortCol>) => void;
  className?: string;
}

const SortHeader: React.FC<SortHeaderProps> = ({
  label,
  col,
  sortCol,
  sortDir,
  onSort,
  className,
}) => {
  const active = sortCol === col;
  return (
    <button
      onClick={() => onSort(col)}
      className={[
        'flex items-center gap-1 text-2xs font-semibold uppercase tracking-uppercase transition-colors duration-fast',
        active ? 'text-text' : 'text-text-faint hover:text-text-soft',
        className ?? '',
      ].join(' ')}
    >
      {label}
      <span className="material-symbols-outlined text-[12px]">
        {active ? (sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
      </span>
    </button>
  );
};

/* ── GroupsList page ─────────────────────────────────────────────────── */

const GroupsList: React.FC = () => {
  const navigate = useNavigate();
  const [grupos, setGrupos] = useState<GrupoItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string[]>([]);
  const [sortCol, setSortCol] = useState<SortCol>(null);
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  useEffect(() => {
    api
      .getGrupalcGrupos()
      .then((data: GrupoItem[]) => setGrupos(Array.isArray(data) ? data : []))
      .catch(() => setError('No se pudo cargar la lista de grupos'))
      .finally(() => setIsLoading(false));
  }, []);

  const CAT_ORDER = ['A1', 'A', 'B', 'C', 'D'];

  const CATS = useMemo(() => {
    const present = new Set(grupos.map((g) => g.clasificacion).filter(Boolean) as string[]);
    return [
      ...CAT_ORDER.filter((c) => present.has(c)),
      ...Array.from(present).filter((c) => !CAT_ORDER.includes(c)),
    ];
  }, [grupos]);

  const catCounts = useMemo(
    () =>
      grupos.reduce<Record<string, number>>((acc, g) => {
        if (g.clasificacion) acc[g.clasificacion] = (acc[g.clasificacion] ?? 0) + 1;
        return acc;
      }, {}),
    [grupos],
  );

  const handleSort = (col: NonNullable<SortCol>) => {
    if (sortCol === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return grupos
      .filter((g) => {
        const matchesSearch =
          !q ||
          g.nombre.toLowerCase().includes(q) ||
          (g.lider ?? '').toLowerCase().includes(q) ||
          (g.ciudad ?? '').toLowerCase().includes(q);
        const matchesCat =
          catFilter.length === 0 ||
          (!!g.clasificacion && catFilter.includes(g.clasificacion));
        return matchesSearch && matchesCat;
      })
      .sort((a, b) => {
        if (!sortCol) return 0;
        const va = (a[sortCol] ?? '').toString().toLowerCase();
        const vb = (b[sortCol] ?? '').toString().toLowerCase();
        return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
      });
  }, [grupos, search, catFilter, sortCol, sortDir]);

  const downloadCSV = () => {
    const headers = ['Categoría', 'Nombre', 'Código', 'Líder', 'Ciudad'];
    const rows = filtered.map((g) => [
      g.clasificacion ?? '',
      g.nombre,
      g.cod_minciencias ?? g.nro_gruplac,
      g.lider ?? '',
      g.ciudad ?? '',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'grupos_investigacion.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2
            className="text-xl font-semibold tracking-tight text-text"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Grupos de Investigación
          </h2>
          <p className="text-sm mt-0.5 text-text-muted">
            {isLoading
              ? 'Cargando…'
              : `${filtered.length} grupo${filtered.length !== 1 ? 's' : ''}${
                  filtered.length !== grupos.length ? ` de ${grupos.length}` : ''
                }`}
          </p>
        </div>
        <button
          onClick={downloadCSV}
          disabled={isLoading || filtered.length === 0}
          className="btn btn-secondary disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined text-[16px]">download</span>
          <span className="hidden sm:inline">Exportar CSV</span>
        </button>
      </div>

      {/* Error banner */}
      {error && (
        <div
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-md text-sm font-medium bg-danger-soft text-danger-fg"
          style={{ boxShadow: 'inset 0 0 0 1px var(--color-danger)' }}
        >
          <span className="material-symbols-outlined text-[16px]">warning</span>
          {error}
        </div>
      )}

      {/* Table card */}
      <div className="card overflow-hidden">
        {/* Toolbar */}
        <div className="px-4 sm:px-5 pt-4 pb-3 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="relative w-full sm:w-72">
              <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-text-faint pointer-events-none">
                search
              </span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar grupo, líder o ciudad…"
                className="w-full pl-8 pr-3 py-1.5 text-sm bg-bg-soft text-text placeholder:text-text-faint border border-border rounded-md outline-none focus:border-accent focus:shadow-focus transition-colors duration-fast"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-text-faint hover:text-text"
                  aria-label="Limpiar búsqueda"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {CATS.map((cat) => {
                const isSelected = catFilter.includes(cat);
                const c = categoryColor(cat)!;
                return (
                  <button
                    key={cat}
                    onClick={() =>
                      setCatFilter((prev) =>
                        isSelected ? prev.filter((x) => x !== cat) : [...prev, cat],
                      )
                    }
                    className="text-2xs font-semibold px-2.5 py-1 rounded-md transition-colors duration-fast inline-flex items-center gap-1.5 tabular-nums"
                    style={
                      isSelected
                        ? { background: c.bg, color: c.fg, border: '1px solid transparent' }
                        : {
                            background: 'var(--color-surface)',
                            color: 'var(--color-text-muted)',
                            border: '1px solid var(--color-border)',
                          }
                    }
                  >
                    {cat}
                    <span className="opacity-75">({catCounts[cat] ?? 0})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Column headers */}
          <div className="flex items-center gap-4 pt-2 border-t border-border">
            <span className="w-8 text-2xs font-semibold uppercase tracking-uppercase text-text-faint flex-shrink-0">
              Cat.
            </span>
            <SortHeader
              label="Nombre"
              col="nombre"
              sortCol={sortCol}
              sortDir={sortDir}
              onSort={handleSort}
              className="flex-1 text-left"
            />
            <SortHeader
              label="Líder"
              col="lider"
              sortCol={sortCol}
              sortDir={sortDir}
              onSort={handleSort}
              className="hidden sm:flex w-48 flex-shrink-0"
            />
            <SortHeader
              label="Ciudad"
              col="ciudad"
              sortCol={sortCol}
              sortDir={sortDir}
              onSort={handleSort}
              className="hidden md:flex w-32 flex-shrink-0"
            />
            <span className="w-4 flex-shrink-0" />
          </div>
        </div>

        {/* Rows */}
        <div>
          {isLoading ? (
            Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
          ) : filtered.length > 0 ? (
            filtered.map((g) => (
              <GroupRow
                key={g.nro_gruplac}
                grupo={g}
                onClick={() =>
                  navigate(`/grupos/${g.cod_minciencias ?? g.nro_gruplac}`)
                }
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <span className="material-symbols-outlined text-4xl mb-2 text-text-faint">
                group_off
              </span>
              <p className="text-sm font-medium text-text-soft">No se encontraron grupos</p>
              {(search || catFilter.length > 0) && (
                <button
                  onClick={() => {
                    setSearch('');
                    setCatFilter([]);
                  }}
                  className="mt-3 text-xs font-medium text-accent hover:text-accent-hover transition-colors duration-fast"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GroupsList;
