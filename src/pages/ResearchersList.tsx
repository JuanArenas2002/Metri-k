import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useResearchers, { type Author } from '../hooks/useResearchers';
import { useUnifiedSync } from '../hooks';
import { platformUrl } from '../config/externalLinks';
import ModalOverlay from '../components/ui/ModalOverlay';
import Drawer from '../components/ui/Drawer';
import AuthorIdsCoverageWidget from '../components/sections/AuthorIdsCoverageWidget';
import { FiUserPlus, FiCheckCircle, FiAlertCircle, FiExternalLink, FiBarChart2 } from 'react-icons/fi';

// ── Keyframe styles injected once ─────────────────────────────────────────────
const ANIM_STYLE = `
@keyframes cardIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
.card-in {
  animation: cardIn 0.28s ease both;
}
`;

// ── Avatar ────────────────────────────────────────────────────────────────────
const AVATAR_GRADIENTS = [
  ['#0056b3', '#0099ff'],
  ['#7c3aed', '#a78bfa'],
  ['#0f766e', '#2dd4bf'],
  ['#b45309', '#fbbf24'],
  ['#be123c', '#fb7185'],
  ['#0369a1', '#38bdf8'],
];
function getGradient(id: number) {
  return AVATAR_GRADIENTS[id % AVATAR_GRADIENTS.length];
}

// ── Skeleton card ─────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="rounded-2xl p-6 flex flex-col items-center animate-pulse"
      style={{ background: 'rgba(255,255,255,0.85)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 8px rgba(15,23,42,0.04)' }}>
      <div className="w-20 h-20 rounded-full bg-slate-200 mb-4" />
      <div className="h-4 bg-slate-200 rounded-lg w-3/4 mb-2" />
      <div className="h-3 bg-slate-100 rounded-lg w-1/2 mb-4" />
      <div className="w-full border-t border-slate-100 pt-3 grid grid-cols-2 gap-2">
        <div className="h-8 bg-slate-100 rounded-xl" />
        <div className="h-8 bg-slate-100 rounded-xl" />
      </div>
      <div className="w-full mt-3 flex gap-1.5 justify-center">
        <div className="h-5 w-12 bg-slate-100 rounded-full" />
        <div className="h-5 w-16 bg-slate-100 rounded-full" />
      </div>
    </div>
  );
}

// ── Skeleton row ──────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr className="animate-pulse" style={{ borderBottom: '1px solid rgba(203,213,225,0.35)' }}>
      <td className="px-6 py-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-slate-200 flex-shrink-0" />
          <div className="space-y-2">
            <div className="h-4 bg-slate-200 rounded-lg w-44" />
            <div className="h-3 bg-slate-100 rounded-lg w-20" />
          </div>
        </div>
      </td>
      <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded-lg w-10" /></td>
      <td className="px-6 py-4"><div className="h-4 bg-slate-100 rounded-lg w-32" /></td>
      <td className="px-6 py-4">
        <div className="flex gap-1.5">
          <div className="h-5 w-12 bg-slate-100 rounded-full" />
          <div className="h-5 w-14 bg-slate-100 rounded-full" />
        </div>
      </td>
      <td className="px-6 py-4" />
    </tr>
  );
}

// ── Researcher card ───────────────────────────────────────────────────────────
function ResearcherCard({
  author,
  onClick,
  index,
}: {
  author: Author;
  onClick: () => void;
  index: number;
}) {
  const [from, to] = getGradient(author.id);
  const initials = author.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <div
      onClick={onClick}
      className="card-in flex flex-col items-center text-center cursor-pointer transition-all duration-200 group rounded-2xl p-6 hover:-translate-y-1"
      style={{
        animationDelay: `${Math.min(index * 35, 280)}ms`,
        background: 'rgba(255,255,255,0.88)',
        border: '1px solid rgba(203,213,225,0.6)',
        boxShadow: '0 2px 8px rgba(15,23,42,0.05)',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(30,64,175,0.12)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(15,23,42,0.05)'; }}
    >
      <div
        className="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-extrabold text-2xl mb-4 flex-shrink-0"
        style={{ background: `linear-gradient(135deg, ${from}, ${to})`, boxShadow: `0 4px 14px ${from}60` }}
      >
        {initials}
      </div>

      <h3 className="text-sm font-bold leading-snug mb-1 line-clamp-2 transition-colors"
        style={{ color: '#1E3A8A', fontFamily: "'Fira Sans', sans-serif" }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#3B82F6'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#1E3A8A'; }}
      >
        {author.name}
      </h3>

      {author.is_institutional && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-3"
          style={{ background: 'rgba(30,64,175,0.08)', color: '#1E40AF', border: '1px solid rgba(30,64,175,0.12)' }}>
          <span className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: '#3B82F6' }} />
          Institucional
        </span>
      )}

      <div className="w-full mt-3 pt-3 grid grid-cols-2 gap-2" style={{ borderTop: '1px solid rgba(203,213,225,0.4)' }}>
        <div className="rounded-xl p-2.5 text-center" style={{ background: 'rgba(30,64,175,0.05)' }}>
          <p className="text-[9px] font-bold uppercase tracking-wider mb-0.5" style={{ color: '#94A3B8' }}>Productos</p>
          <p className="text-base font-extrabold" style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A' }}>{author.pub_count}</p>
        </div>
        <div className="rounded-xl p-2.5 text-center" style={{ background: 'rgba(240,245,255,0.8)' }}>
          <p className="text-[9px] font-bold uppercase tracking-wider mb-0.5" style={{ color: '#94A3B8' }}>ORCID</p>
          <p className="text-xs font-semibold truncate" style={{ fontFamily: "'Fira Code', monospace", color: '#475569' }}>
            {author.orcid ? author.orcid.replace('https://orcid.org/', '') : '—'}
          </p>
        </div>
      </div>

      <div className="w-full mt-3 flex flex-wrap justify-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        {author.orcid && (
          <a href={platformUrl.orcid(author.orcid)!} target="_blank" rel="noopener noreferrer"
            className="text-[10px] font-semibold bg-green-50 text-green-700 border border-green-100 px-2 py-0.5 rounded-full hover:bg-green-100 transition-colors">
            ORCID
          </a>
        )}
        {author.scopus_id && (
          <a href={platformUrl.scopus(author.scopus_id)!} target="_blank" rel="noopener noreferrer"
            className="text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded-full hover:bg-amber-100 transition-colors">
            Scopus
          </a>
        )}
        {author.wos_id && (
          <a href={platformUrl.wos(author.wos_id)!} target="_blank" rel="noopener noreferrer"
            className="text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-100 px-2 py-0.5 rounded-full hover:bg-teal-100 transition-colors">
            WoS
          </a>
        )}
        {author.cvlac_id && (
          <a href={platformUrl.cvlac(author.cvlac_id)!} target="_blank" rel="noopener noreferrer"
            className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-full hover:bg-indigo-100 transition-colors">
            CvLAC
          </a>
        )}
        {author.openalex_id && (
          <a href={platformUrl.openalex(author.openalex_id)!} target="_blank" rel="noopener noreferrer"
            className="text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full hover:bg-slate-200 transition-colors">
            OpenAlex
          </a>
        )}
        {author.google_scholar_id && (
          <a href={platformUrl.googleScholar(author.google_scholar_id)!} target="_blank" rel="noopener noreferrer"
            className="text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full hover:bg-blue-100 transition-colors">
            Scholar
          </a>
        )}
      </div>
    </div>
  );
}

// ── List row ──────────────────────────────────────────────────────────────────
function ResearcherRow({
  author,
  onClick,
  index,
}: {
  author: Author;
  onClick: () => void;
  index: number;
}) {
  const [from, to] = getGradient(author.id);
  const initials = author.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <tr
      onClick={onClick}
      className="card-in cursor-pointer group transition-colors duration-100"
      style={{ animationDelay: `${Math.min(index * 25, 200)}ms`, borderBottom: '1px solid rgba(203,213,225,0.35)' }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(240,245,255,0.6)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
    >
      <td className="px-6 py-4">
        <div className="flex items-center gap-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
            style={{ background: `linear-gradient(135deg, ${from}, ${to})`, boxShadow: `0 2px 8px ${from}40` }}
          >
            {initials}
          </div>
          <div>
            <p className="text-sm font-semibold transition-colors" style={{ color: '#1E3A8A', fontFamily: "'Fira Sans', sans-serif" }}>
              {author.name}
            </p>
            {author.is_institutional && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: '#3B82F6' }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#3B82F6' }} />
                Institucional
              </span>
            )}
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className="text-sm font-bold" style={{ fontFamily: "'Fira Code', monospace", color: '#1E40AF' }}>{author.pub_count}</span>
      </td>
      <td className="px-6 py-4 text-xs font-mono" style={{ color: '#64748B' }}>
        {author.orcid ? author.orcid.replace('https://orcid.org/', '') : '—'}
      </td>
      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-wrap gap-1.5">
          {author.orcid && (
            <a href={platformUrl.orcid(author.orcid)!} target="_blank" rel="noopener noreferrer"
              className="text-[10px] font-semibold bg-green-50 text-green-700 border border-green-100 px-2 py-0.5 rounded-full hover:bg-green-100 transition-colors">ORCID</a>
          )}
          {author.scopus_id && (
            <a href={platformUrl.scopus(author.scopus_id)!} target="_blank" rel="noopener noreferrer"
              className="text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded-full hover:bg-amber-100 transition-colors">Scopus</a>
          )}
          {author.wos_id && (
            <a href={platformUrl.wos(author.wos_id)!} target="_blank" rel="noopener noreferrer"
              className="text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-100 px-2 py-0.5 rounded-full hover:bg-teal-100 transition-colors">WoS</a>
          )}
          {author.cvlac_id && (
            <a href={platformUrl.cvlac(author.cvlac_id)!} target="_blank" rel="noopener noreferrer"
              className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-full hover:bg-indigo-100 transition-colors">CvLAC</a>
          )}
          {author.openalex_id && (
            <a href={platformUrl.openalex(author.openalex_id)!} target="_blank" rel="noopener noreferrer"
              className="text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full hover:bg-slate-200 transition-colors">OpenAlex</a>
          )}
          {author.google_scholar_id && (
            <a href={platformUrl.googleScholar(author.google_scholar_id)!} target="_blank" rel="noopener noreferrer"
              className="text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full hover:bg-blue-100 transition-colors">Scholar</a>
          )}
        </div>
      </td>
      <td className="px-6 py-4 text-right">
        <span className="material-symbols-outlined text-slate-300 group-hover:text-blue-500 transition-colors text-[20px]">
          chevron_right
        </span>
      </td>
    </tr>
  );
}

// ── ORCID validation ──────────────────────────────────────────────────────────
const ORCID_RE = /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/;
function normalizeOrcid(raw: string) {
  return raw.trim().replace('https://orcid.org/', '');
}

// ── Platform badge colors ─────────────────────────────────────────────────────
const PLATFORM_COLORS: Record<string, string> = {
  scopus:        'bg-amber-50 text-amber-700 border-amber-200',
  wos:           'bg-teal-50 text-teal-700 border-teal-200',
  openalex:      'bg-slate-100 text-slate-600 border-slate-200',
  cvlac:         'bg-indigo-50 text-indigo-700 border-indigo-200',
  datos_abiertos:'bg-emerald-50 text-emerald-700 border-emerald-200',
};

// ── Page ─────────────────────────────────────────────────────────────────────
type ViewMode = 'grid' | 'list';

const SKELETON_COUNT = { grid: 10, list: 8 };

export default function ResearchersList() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const { researchers, isLoading, error, query, search } = useResearchers({ limit: 50 });

  // ── Add researcher modal ──
  const [showAdd, setShowAdd]     = useState(false);
  const [orcidInput, setOrcidInput] = useState('');
  const [reconcile, setReconcile]   = useState(true);
  const { status: addStatus, result: addResult, error: addError, syncByOrcid, reset: resetAdd } = useUnifiedSync();

  // ── Coverage drawer ──
  const [showCoverageDrawer, setShowCoverageDrawer] = useState(false);

  const orcidNorm   = normalizeOrcid(orcidInput);
  const orcidValid  = ORCID_RE.test(orcidNorm);

  function handleCloseAdd() {
    setShowAdd(false);
    setOrcidInput('');
    resetAdd();
  }

  function handleAdd() {
    if (!orcidValid) return;
    syncByOrcid(orcidNorm, reconcile);
  }

  // Keep last non-empty result to show while a new search loads
  const prevRef = useRef<Author[]>([]);
  useEffect(() => {
    if (!isLoading && researchers.length > 0) {
      prevRef.current = researchers;
    }
  }, [isLoading, researchers]);

  const handleClick = (id: number) => navigate(`/investigador/${id}`);

  const isFirstLoad = isLoading && prevRef.current.length === 0;
  const isRefreshing = isLoading && prevRef.current.length > 0;

  // What to render: if refreshing → stale data dimmed; otherwise the real list
  const displayed = isRefreshing ? prevRef.current : researchers;

  // Key to force re-mount (re-trigger animations) when results change
  const gridKey = isLoading ? 'loading' : `results-${researchers.map((a) => a.id).join('-')}`;

  return (
    <>
      {/* Inject keyframe animation */}
      <style>{ANIM_STYLE}</style>

      <div className="space-y-6">
        {/* ── Page header ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)', boxShadow: '0 4px 12px rgba(30,64,175,0.3)' }}>
              <span className="material-symbols-outlined text-white text-[20px]"
                style={{ fontVariationSettings: "'FILL' 1" }}>person_search</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight" style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A' }}>
                Investigadores
              </h1>
              <p className="text-sm mt-0.5 transition-all duration-300" style={{ color: '#94A3B8' }}>
                {isLoading
                  ? 'Buscando...'
                  : query
                  ? `${researchers.length} resultado${researchers.length !== 1 ? 's' : ''} para "${query}"`
                  : `${researchers.length} investigador${researchers.length !== 1 ? 'es' : ''} disponible${researchers.length !== 1 ? 's' : ''}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            {/* Coverage drawer button */}
            {researchers.length > 0 && (
              <button
                onClick={() => setShowCoverageDrawer(true)}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer hover:opacity-80"
                style={{ background: 'rgba(255,255,255,0.9)', border: '1.5px solid rgba(203,213,225,0.7)', color: '#475569', boxShadow: '0 1px 4px rgba(15,23,42,0.06)' }}
              >
                <FiBarChart2 size={15} />
                Cobertura
              </button>
            )}

            {/* Add researcher */}
            <button
              onClick={() => setShowAdd(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-150 hover:-translate-y-0.5"
              style={{ background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)', color: 'white', boxShadow: '0 4px 14px rgba(30,64,175,0.35)', border: 'none' }}
            >
              <FiUserPlus size={15} />
              Agregar investigador
            </button>

            {/* View toggle */}
            <div className="flex items-center gap-0.5 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.9)', border: '1.5px solid rgba(203,213,225,0.7)' }}>
              <button
                onClick={() => setViewMode('grid')}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer"
                style={{
                  background: viewMode === 'grid' ? 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)' : 'transparent',
                  color: viewMode === 'grid' ? 'white' : '#94A3B8',
                  boxShadow: viewMode === 'grid' ? '0 2px 6px rgba(30,64,175,0.3)' : 'none',
                }}
              >
                <span className="material-symbols-outlined text-[16px]">grid_view</span>
                Tarjetas
              </button>
              <button
                onClick={() => setViewMode('list')}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer"
                style={{
                  background: viewMode === 'list' ? 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)' : 'transparent',
                  color: viewMode === 'list' ? 'white' : '#94A3B8',
                  boxShadow: viewMode === 'list' ? '0 2px 6px rgba(30,64,175,0.3)' : 'none',
                }}
              >
                <span className="material-symbols-outlined text-[16px]">view_list</span>
                Lista
              </button>
            </div>
          </div>
        </div>

        {/* ── Search bar ── */}
        <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 8px rgba(15,23,42,0.04)' }}>
          <div className="relative max-w-lg">
            {isLoading ? (
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5">
                <span className="block w-5 h-5 rounded-full border-2 animate-spin" style={{ borderColor: 'rgba(59,130,246,0.3)', borderTopColor: '#3B82F6' }} />
              </span>
            ) : (
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[20px]" style={{ color: '#CBD5E1' }}>
                search
              </span>
            )}
            <input
              type="text"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder="Buscar por nombre u ORCID exacto..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl outline-none transition-all duration-200"
              style={{ background: 'rgba(240,245,255,0.7)', border: '1.5px solid rgba(203,213,225,0.6)', color: '#0F172A' }}
              onFocus={e => { e.currentTarget.style.border = '1.5px solid rgba(59,130,246,0.5)'; e.currentTarget.style.background = 'white'; }}
              onBlur={e => { e.currentTarget.style.border = '1.5px solid rgba(203,213,225,0.6)'; e.currentTarget.style.background = 'rgba(240,245,255,0.7)'; }}
            />
            {query && !isLoading && (
              <button
                onClick={() => search('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer transition-colors"
                style={{ color: '#CBD5E1' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#64748B'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#CBD5E1'; }}
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>
          <p className="text-[11px] mt-2 ml-1" style={{ color: '#CBD5E1' }}>
            Búsqueda flexible por nombre · ORCID exacto también funciona
          </p>
        </div>

        {/* ── Error ── */}
        {error && (
          <div className="rounded-xl p-4 flex items-center gap-3"
            style={{ background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)' }}>
            <span className="material-symbols-outlined" style={{ color: '#DC2626' }}>error</span>
            <div>
              <p className="text-sm font-semibold" style={{ color: '#B91C1C' }}>Error al cargar investigadores</p>
              <p className="text-xs mt-0.5" style={{ color: '#DC2626' }}>{error}</p>
            </div>
          </div>
        )}

        {/* ── Grid view ── */}
        {viewMode === 'grid' && !error && (
          <div
            key={gridKey}
            className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 transition-opacity duration-200 ${
              isRefreshing ? 'opacity-40 pointer-events-none select-none' : 'opacity-100'
            }`}
          >
            {isFirstLoad
              ? Array.from({ length: SKELETON_COUNT.grid }).map((_, i) => <SkeletonCard key={i} />)
              : displayed.map((author, i) => (
                  <ResearcherCard
                    key={author.id}
                    author={author}
                    onClick={() => handleClick(author.id)}
                    index={i}
                  />
                ))}
          </div>
        )}

        {/* ── List view ── */}
        {viewMode === 'list' && !error && (
          <div
            className={`rounded-2xl overflow-hidden transition-opacity duration-200 ${
              isRefreshing ? 'opacity-40 pointer-events-none select-none' : 'opacity-100'
            }`}
            style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 12px rgba(15,23,42,0.06)' }}
          >
            <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[560px]">
              <thead>
                <tr style={{ background: 'rgba(240,245,255,0.8)', borderBottom: '1px solid rgba(203,213,225,0.5)' }}>
                  <th className="text-left px-6 py-3.5 text-[9px] font-bold uppercase tracking-widest" style={{ color: '#94A3B8' }}>Investigador</th>
                  <th className="text-left px-6 py-3.5 text-[9px] font-bold uppercase tracking-widest" style={{ color: '#94A3B8' }}>Productos</th>
                  <th className="text-left px-6 py-3.5 text-[9px] font-bold uppercase tracking-widest" style={{ color: '#94A3B8' }}>ORCID</th>
                  <th className="text-left px-6 py-3.5 text-[9px] font-bold uppercase tracking-widest" style={{ color: '#94A3B8' }}>Identificadores</th>
                  <th />
                </tr>
              </thead>
              <tbody key={gridKey}>
                {isFirstLoad
                  ? Array.from({ length: SKELETON_COUNT.list }).map((_, i) => <SkeletonRow key={i} />)
                  : displayed.map((author, i) => (
                      <ResearcherRow
                        key={author.id}
                        author={author}
                        onClick={() => handleClick(author.id)}
                        index={i}
                      />
                    ))}
              </tbody>
            </table>
          </div>
          </div>
        )}

        {/* ── Empty state ── */}
        {!isLoading && !error && researchers.length === 0 && (
          <div className="rounded-2xl py-20 flex flex-col items-center text-center card-in"
            style={{ background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 12px rgba(15,23,42,0.06)' }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: 'rgba(30,64,175,0.06)', border: '1px solid rgba(30,64,175,0.10)' }}>
              <span className="material-symbols-outlined text-[32px]" style={{ color: '#CBD5E1' }}>person_search</span>
            </div>
            <h2 className="text-lg font-bold mb-1" style={{ color: '#1E3A8A', fontFamily: "'Fira Code', monospace" }}>
              {query ? 'Sin resultados' : 'No hay investigadores'}
            </h2>
            <p className="text-sm max-w-xs" style={{ color: '#94A3B8' }}>
              {query
                ? `No se encontraron investigadores con "${query}". Intenta con otro término.`
                : 'No hay investigadores disponibles en este momento.'}
            </p>
            {query && (
              <button
                onClick={() => search('')}
                className="mt-5 px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-150 hover:-translate-y-0.5"
                style={{ background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)', color: 'white', border: 'none', boxShadow: '0 4px 12px rgba(30,64,175,0.3)' }}
              >
                Limpiar búsqueda
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Add researcher modal ── */}
      <ModalOverlay
        isOpen={showAdd}
        onClose={handleCloseAdd}
        title="Agregar investigador por ORCID"
        subtitle="Detecta si es institucional, crea el registro y extrae información de todas las plataformas"
        maxWidth="min(520px, 95vw)"
        locked={addStatus === 'loading'}
      >
        {addStatus !== 'success' ? (
          <div className="space-y-5">
            {/* ORCID input */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                ORCID del investigador
              </label>
              <input
                type="text"
                value={orcidInput}
                onChange={(e) => setOrcidInput(e.target.value)}
                placeholder="0000-0001-8757-3778"
                disabled={addStatus === 'loading'}
                className={`w-full border rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  orcidInput && !orcidValid
                    ? 'border-red-300 focus:ring-red-300 bg-red-50'
                    : orcidValid
                    ? 'border-emerald-300 focus:ring-emerald-300 bg-emerald-50'
                    : 'border-slate-200 focus:ring-blue-300 bg-white'
                }`}
              />
              {orcidInput && !orcidValid && (
                <p className="text-[11px] text-red-500 mt-1">
                  Formato inválido. Ejemplo: 0000-0001-8757-3778
                </p>
              )}
              {orcidValid && (
                <p className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1">
                  <FiCheckCircle size={11} /> ORCID válido
                </p>
              )}
            </div>

            {/* Reconcile toggle */}
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div>
                <p className="text-xs font-bold text-slate-700">Guardar publicaciones en BD</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Reconcilia y crea publicaciones canónicas (recomendado)
                </p>
              </div>
              <button
                onClick={() => setReconcile((v) => !v)}
                disabled={addStatus === 'loading'}
                className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 disabled:opacity-50 ${reconcile ? 'bg-blue-600' : 'bg-slate-300'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${reconcile ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>

            {/* Error */}
            {addStatus === 'error' && addError && (
              <div className="flex items-start gap-2.5 p-3 bg-red-50 border border-red-200 rounded-lg">
                <FiAlertCircle size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-red-700 font-medium">{addError}</p>
              </div>
            )}

            {/* Action */}
            <button
              onClick={handleAdd}
              disabled={!orcidValid || addStatus === 'loading'}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-sm font-bold transition-colors"
            >
              {addStatus === 'loading' ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Extrayendo información... (puede tardar unos segundos)
                </>
              ) : (
                <>
                  <FiUserPlus size={15} />
                  Buscar y crear investigador
                </>
              )}
            </button>

            {addStatus === 'loading' && (
              <div className="space-y-2">
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      background: 'linear-gradient(90deg, #3b82f6 0%, #93c5fd 50%, #3b82f6 100%)',
                      backgroundSize: '200% 100%',
                      animation: 'shimmer 1.5s linear infinite',
                    }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 text-center">
                  Extrayendo de Scopus · OpenAlex · WoS · CVLac · Datos Abiertos…
                  <br />
                  <span className="text-slate-300">Este proceso puede tardar hasta 2 minutos</span>
                </p>
              </div>
            )}
          </div>
        ) : (
          /* ── Success result ── */
          addResult && (
            <div className="space-y-4">
              {/* Header result */}
              <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                <FiCheckCircle size={22} className="text-emerald-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-emerald-800 truncate">{addResult.authorName}</p>
                  <p className="text-[11px] text-emerald-600">
                    {addResult.isInstitutional ? '✓ Autor institucional' : 'Autor registrado'}
                  </p>
                </div>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3 text-center">
                  <p className="text-2xl font-extrabold text-blue-600">{addResult.totalPublications}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Publicaciones</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3 text-center">
                  <p className="text-2xl font-extrabold text-red-500">{addResult.totalCitations.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Citas</p>
                </div>
              </div>

              {/* Platforms */}
              {addResult.platformsWithData.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Plataformas extraídas</p>
                  <div className="flex flex-wrap gap-1.5">
                    {addResult.platformsWithData.map((p) => (
                      <span key={p} className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${PLATFORM_COLORS[p] ?? 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Extraction summary */}
              <div className="bg-slate-50 rounded-xl border border-slate-200 divide-y divide-slate-100">
                {Object.entries(addResult.extractionSummary).map(([platform, info]) => (
                  <div key={platform} className="flex items-center justify-between px-3 py-2">
                    <span className="text-xs font-semibold text-slate-600 capitalize">{platform}</span>
                    <span className={`text-[11px] font-bold ${info.success ? 'text-emerald-600' : 'text-red-500'}`}>
                      {info.success ? `${info.records_count} registros` : info.error ?? 'Error'}
                    </span>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-1">
                {addResult.authorId && (
                  <button
                    onClick={() => { handleCloseAdd(); navigate(`/investigador/${addResult.authorId}`); }}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-colors"
                  >
                    <FiExternalLink size={14} />
                    Ver perfil del investigador
                  </button>
                )}
                <button
                  onClick={handleCloseAdd}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-sm font-semibold transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </div>
          )
        )}
      </ModalOverlay>

      {/* ── Coverage drawer ── */}
      <Drawer
        isOpen={showCoverageDrawer}
        onClose={() => setShowCoverageDrawer(false)}
        title="Cobertura de Identificadores"
        subtitle="Distribución de plataformas académicas entre investigadores"
        icon={<FiBarChart2 size={16} className="text-white" />}
        width="min(800px, 100vw)"
      >
        <AuthorIdsCoverageWidget authors={researchers} loading={isLoading} />
      </Drawer>
    </>
  );
}
