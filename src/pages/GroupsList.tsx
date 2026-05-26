import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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

// ── Category badge ────────────────────────────────────────────────────────────
const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  A1: { bg: 'linear-gradient(135deg,#1E40AF 0%,#3B82F6 100%)', text: 'white' },
  A:  { bg: 'linear-gradient(135deg,#0369A1 0%,#38BDF8 100%)', text: 'white' },
  B:  { bg: 'linear-gradient(135deg,#0F766E 0%,#2DD4BF 100%)', text: 'white' },
  C:  { bg: 'linear-gradient(135deg,#7C3AED 0%,#A78BFA 100%)', text: 'white' },
  D:  { bg: 'linear-gradient(135deg,#94A3B8 0%,#CBD5E1 100%)', text: 'white' },
};

function CategoryBadge({ cat }: { cat: string | null }) {
  if (!cat) return <span className="w-8" />;
  const style = CATEGORY_COLORS[cat] ?? { bg: 'rgba(30,64,175,0.1)', text: '#1E40AF' };
  return (
    <span
      className="text-[10px] font-bold px-2 py-0.5 rounded-md w-8 text-center flex-shrink-0"
      style={{ background: style.bg, color: style.text }}
    >
      {cat}
    </span>
  );
}

// ── Skeleton row ──────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <div
      className="flex items-center gap-4 px-5 py-3.5 animate-pulse"
      style={{ borderBottom: '1px solid rgba(203,213,225,0.4)' }}
    >
      <div className="w-8 h-5 rounded bg-slate-200 flex-shrink-0" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3.5 bg-slate-200 rounded w-1/2" />
        <div className="h-3 bg-slate-100 rounded w-1/3" />
      </div>
      <div className="hidden sm:block w-36 h-3 bg-slate-100 rounded" />
      <div className="hidden md:block w-24 h-3 bg-slate-100 rounded" />
      <div className="w-4 h-4 bg-slate-100 rounded flex-shrink-0" />
    </div>
  );
}

// ── Group row ─────────────────────────────────────────────────────────────────
function GroupRow({ grupo, onClick }: { grupo: GrupoItem; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="flex items-center gap-4 px-5 py-3.5 cursor-pointer group transition-all duration-150"
      style={{ borderBottom: '1px solid rgba(203,213,225,0.4)' }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.background = 'rgba(59,130,246,0.04)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.background = 'transparent';
      }}
    >
      {/* Categoría */}
      <CategoryBadge cat={grupo.clasificacion} />

      {/* Nombre + código + líder en móvil */}
      <div className="flex-1 min-w-0">
        <p
          className="text-[13px] font-semibold leading-tight truncate"
          style={{ color: '#1E3A8A' }}
        >
          {grupo.nombre}
        </p>
        <p className="text-[10px] font-mono mt-0.5" style={{ color: '#94A3B8' }}>
          {grupo.cod_minciencias ?? grupo.nro_gruplac}
        </p>
        {grupo.lider && (
          <p className="text-[11px] truncate mt-0.5 sm:hidden" style={{ color: '#64748B' }}>
            {grupo.lider}
          </p>
        )}
      </div>

      {/* Líder */}
      <div className="hidden sm:flex items-center gap-1.5 w-48 flex-shrink-0">
        {grupo.lider && (
          <>
            <span className="material-symbols-outlined text-[13px] flex-shrink-0" style={{ color: '#CBD5E1' }}>
              person
            </span>
            <span className="text-[12px] truncate" style={{ color: '#64748B' }}>
              {grupo.lider}
            </span>
          </>
        )}
      </div>

      {/* Ciudad */}
      <div className="hidden md:flex items-center gap-1.5 w-32 flex-shrink-0">
        {grupo.ciudad && (
          <>
            <span className="material-symbols-outlined text-[13px] flex-shrink-0" style={{ color: '#CBD5E1' }}>
              location_on
            </span>
            <span className="text-[12px]" style={{ color: '#64748B' }}>
              {grupo.ciudad}
            </span>
          </>
        )}
      </div>

      {/* Arrow */}
      <span
        className="material-symbols-outlined text-[16px] flex-shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
        style={{ color: '#CBD5E1' }}
      >
        chevron_right
      </span>
    </div>
  );
}

// ── GroupsList page ───────────────────────────────────────────────────────────
const SCROLL_KEY = 'grupos-list-scroll';

const GroupsList: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [grupos, setGrupos] = useState<GrupoItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filtros y sort desde URL params
  const search = searchParams.get('q') ?? '';
  const catFilter = searchParams.getAll('cat');
  const sortCol = (searchParams.get('sort') as 'nombre' | 'clasificacion' | 'ciudad' | 'lider' | null) ?? null;
  const sortDir = (searchParams.get('dir') as 'asc' | 'desc') ?? 'asc';

  const setSearch = (q: string) => setSearchParams(p => { const n = new URLSearchParams(p); q ? n.set('q', q) : n.delete('q'); return n; }, { replace: true });
  const setCatFilter = (fn: (prev: string[]) => string[]) => setSearchParams(p => { const n = new URLSearchParams(p); const next = fn(p.getAll('cat')); n.delete('cat'); next.forEach(c => n.append('cat', c)); return n; }, { replace: true });
  const handleSort = (col: typeof sortCol) => setSearchParams(p => { const n = new URLSearchParams(p); if (p.get('sort') === col) { n.set('dir', p.get('dir') === 'asc' ? 'desc' : 'asc'); } else { n.set('sort', col!); n.set('dir', 'asc'); } return n; }, { replace: true });

  // Restaurar scroll después de que los datos carguen
  useEffect(() => {
    if (isLoading) return;
    const saved = sessionStorage.getItem(SCROLL_KEY);
    if (saved) {
      sessionStorage.removeItem(SCROLL_KEY);
      requestAnimationFrame(() => window.scrollTo(0, parseInt(saved)));
    }
  }, [isLoading]);

  useEffect(() => {
    api.getGrupalcGrupos()
      .then((data: GrupoItem[]) => setGrupos(Array.isArray(data) ? data : []))
      .catch(() => setError('No se pudo cargar la lista de grupos'))
      .finally(() => setIsLoading(false));
  }, []);

  const CAT_ORDER = ['A1', 'A', 'B', 'C', 'D'];
  const CATS = [
    ...CAT_ORDER.filter(c => grupos.some(g => g.clasificacion === c)),
    ...grupos
      .map(g => g.clasificacion)
      .filter((c): c is string => !!c && !CAT_ORDER.includes(c))
      .filter((c, i, arr) => arr.indexOf(c) === i),
  ];

  const catCounts = grupos.reduce<Record<string, number>>((acc, g) => {
    if (g.clasificacion) acc[g.clasificacion] = (acc[g.clasificacion] ?? 0) + 1;
    return acc;
  }, {});

  const downloadCSV = () => {
    const headers = ['Categoría', 'Nombre', 'Código', 'Líder', 'Ciudad'];
    const rows = filtered.map(g => [
      g.clasificacion ?? '',
      g.nombre,
      g.cod_minciencias ?? g.nro_gruplac,
      g.lider ?? '',
      g.ciudad ?? '',
    ]);
    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'grupos_investigacion.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = grupos
    .filter(g => {
      const q = search.toLowerCase();
      const matchesSearch = !q ||
        g.nombre.toLowerCase().includes(q) ||
        (g.lider ?? '').toLowerCase().includes(q) ||
        (g.ciudad ?? '').toLowerCase().includes(q);
      const matchesCat = catFilter.length === 0 || (!!g.clasificacion && catFilter.includes(g.clasificacion));
      return matchesSearch && matchesCat;
    })
    .sort((a, b) => {
      if (!sortCol) return 0;
      const va = (a[sortCol] ?? '').toLowerCase();
      const vb = (b[sortCol] ?? '').toLowerCase();
      return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
    });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            className="text-xl font-bold"
            style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A' }}
          >
            Grupos de Investigación
          </h2>
          <p className="text-[13px] mt-0.5" style={{ color: '#94A3B8' }}>
            {isLoading ? 'Cargando...' : `${filtered.length} grupo${filtered.length !== 1 ? 's' : ''} encontrado${filtered.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button
          onClick={downloadCSV}
          disabled={isLoading || filtered.length === 0}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold transition-all hover:opacity-80 disabled:opacity-40 flex-shrink-0"
          style={{
            background: 'rgba(30,64,175,0.07)',
            border: '1px solid rgba(30,64,175,0.15)',
            color: '#1E40AF',
          }}
        >
          <span className="material-symbols-outlined text-[16px]">download</span>
          <span className="hidden sm:inline">Exportar CSV</span>
        </button>
      </div>

      {/* Error */}
      {error && (
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-[12px] font-medium"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#DC2626' }}
        >
          <span className="material-symbols-outlined text-[16px]">warning</span>
          {error}
        </div>
      )}

      {/* Table container */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: 'rgba(255,255,255,0.92)',
          border: '1px solid rgba(203,213,225,0.6)',
          boxShadow: '0 2px 8px rgba(15,23,42,0.05)',
        }}
      >
        {/* Search + column headers */}
        <div className="px-5 pt-3 pb-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
            <div className="relative w-full sm:w-64">
              <span
                className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[15px] pointer-events-none"
                style={{ color: '#CBD5E1' }}
              >
                search
              </span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar..."
                className="w-full pl-8 pr-3 py-1.5 text-[12px] rounded-lg outline-none transition-all duration-200"
                style={{
                  background: 'rgba(248,250,252,1)',
                  border: '1.5px solid rgba(203,213,225,0.7)',
                  color: '#0F172A',
                }}
                onFocus={e => { e.currentTarget.style.border = '1.5px solid rgba(59,130,246,0.5)'; }}
                onBlur={e => { e.currentTarget.style.border = '1.5px solid rgba(203,213,225,0.7)'; }}
              />
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {CATS.map(cat => {
                const isSelected = catFilter.includes(cat);
                const colors = CATEGORY_COLORS[cat];
                return (
                  <button
                    key={cat}
                    onClick={() => setCatFilter(prev => isSelected ? prev.filter(c => c !== cat) : [...prev, cat])}
                    className="text-[10px] font-bold px-2.5 py-1 rounded-md transition-all"
                    style={{
                      background: isSelected ? colors.bg : 'rgba(248,250,252,1)',
                      color: isSelected ? colors.text : '#94A3B8',
                      border: `1.5px solid ${isSelected ? 'transparent' : 'rgba(203,213,225,0.7)'}`,
                    }}
                  >
                    {cat} <span style={{ opacity: 0.65 }}>({catCounts[cat] ?? 0})</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div
            className="flex items-center gap-4 py-2"
            style={{ borderBottom: '1.5px solid rgba(30,64,175,0.08)' }}
          >
            {/* Cat. — no sortable */}
            <span className="w-8 text-[10px] font-bold uppercase tracking-wider flex-shrink-0" style={{ color: '#94A3B8' }}>Cat.</span>

            {/* Nombre */}
            <button
              onClick={() => handleSort('nombre')}
              className="flex-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-left"
              style={{ color: sortCol === 'nombre' ? '#1E40AF' : '#94A3B8' }}
            >
              Nombre
              <span className="material-symbols-outlined text-[12px]">
                {sortCol === 'nombre' ? (sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
              </span>
            </button>

            {/* Líder */}
            <button
              onClick={() => handleSort('lider')}
              className="hidden sm:flex items-center gap-1 w-48 flex-shrink-0 text-[10px] font-bold uppercase tracking-wider"
              style={{ color: sortCol === 'lider' ? '#1E40AF' : '#94A3B8' }}
            >
              Líder
              <span className="material-symbols-outlined text-[12px]">
                {sortCol === 'lider' ? (sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
              </span>
            </button>

            {/* Ciudad */}
            <button
              onClick={() => handleSort('ciudad')}
              className="hidden md:flex items-center gap-1 w-32 flex-shrink-0 text-[10px] font-bold uppercase tracking-wider"
              style={{ color: sortCol === 'ciudad' ? '#1E40AF' : '#94A3B8' }}
            >
              Ciudad
              <span className="material-symbols-outlined text-[12px]">
                {sortCol === 'ciudad' ? (sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
              </span>
            </button>

            <span className="w-4 flex-shrink-0" />
          </div>
        </div>

        {/* Rows */}
        {isLoading
          ? Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />)
          : filtered.length > 0
            ? filtered.map(g => (
                <GroupRow
                  key={g.nro_gruplac}
                  grupo={g}
                  onClick={() => { sessionStorage.setItem(SCROLL_KEY, String(window.scrollY)); navigate(`/grupos/${g.cod_minciencias ?? g.nro_gruplac}`); }}
                />
              ))
            : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <span className="material-symbols-outlined text-5xl mb-3" style={{ color: '#CBD5E1' }}>
                    group_off
                  </span>
                  <p className="text-sm font-medium" style={{ color: '#94A3B8' }}>
                    No se encontraron grupos
                  </p>
                </div>
              )
        }
      </div>
    </div>
  );
};

export default GroupsList;
