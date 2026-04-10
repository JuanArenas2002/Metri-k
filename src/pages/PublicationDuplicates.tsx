import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { DuplicatesResponse, DuplicatePair } from '../types';
import { usePublicationDuplicatesCache } from '../hooks/usePublicationDuplicatesCache';
import {
  FiArrowLeft,
  FiSearch,
  FiAlertCircle,
  FiCheckCircle,
  FiEye,
  FiMinus,
  FiLoader,
  FiExternalLink,
  FiAlertTriangle,
  FiSliders,
  FiX,
} from 'react-icons/fi';

// ── Constants ──────────────────────────────────────────────────────────────────

const RECOMMENDATION_CONFIG = {
  merge: {
    label: 'Fusionar',
    bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200',
    icon: <FiAlertCircle size={11} />,
    btnBg: 'bg-red-600 hover:bg-red-700 text-white',
  },
  review: {
    label: 'Revisar',
    bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200',
    icon: <FiEye size={11} />,
    btnBg: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
  keep_both: {
    label: 'Mantener ambos',
    bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200',
    icon: <FiCheckCircle size={11} />,
    btnBg: 'bg-slate-200 hover:bg-slate-300 text-slate-700',
  },
};

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: currentYear - 1989 }, (_, i) => currentYear - i);

// ── Similarity bar ─────────────────────────────────────────────────────────────

const SimilarityBar: React.FC<{ score: number }> = ({ score }) => {
  const pct = Math.round(score * 100);
  const color = pct >= 90 ? 'bg-red-500' : pct >= 80 ? 'bg-amber-500' : 'bg-blue-400';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`text-xs font-bold w-9 text-right ${pct >= 90 ? 'text-red-600' : pct >= 80 ? 'text-amber-600' : 'text-blue-600'}`}>
        {pct}%
      </span>
    </div>
  );
};

// ── Stat card ──────────────────────────────────────────────────────────────────

const StatCard: React.FC<{
  value: number; label: string; sub?: string;
  bg: string; text: string; border: string;
}> = ({ value, label, sub, bg, text, border }) => (
  <div className={`${bg} ${border} border rounded-xl px-4 py-3`}>
    <p className={`text-2xl font-extrabold ${text}`}>{value}</p>
    <p className="text-xs font-semibold text-slate-600 mt-0.5">{label}</p>
    {sub && <p className="text-[10px] text-slate-400 mt-0.5">{sub}</p>}
  </div>
);

// ── Pair card ──────────────────────────────────────────────────────────────────

const PairCard: React.FC<{
  pair: DuplicatePair;
  merging: boolean;
  onMerge: (keepId: number, mergeId: number) => void;
  onView: (id: number) => void;
}> = ({ pair, merging, onMerge, onView }) => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [keepId, setKeepId] = useState<number>(pair.canonical_id_1);
  const mergeId = keepId === pair.canonical_id_1 ? pair.canonical_id_2 : pair.canonical_id_1;

  const rec = RECOMMENDATION_CONFIG[pair.recommendation] ?? RECOMMENDATION_CONFIG.review;
  const authorSim = Math.round(pair.author_similarity * 100);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${rec.bg} ${rec.text} ${rec.border}`}>
            {rec.icon} {rec.label}
          </span>
          {pair.same_doi && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
              Mismo DOI
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>Similitud título:</span>
          <div className="w-32">
            <SimilarityBar score={pair.similarity_score} />
          </div>
          <span className="text-slate-400">|</span>
          <span>Autores: <strong className={authorSim >= 80 ? 'text-emerald-600' : 'text-slate-700'}>{authorSim}%</strong></span>
        </div>
      </div>

      {/* Publications side by side */}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100">
        {[
          { id: pair.canonical_id_1, title: pair.title_1, doi: pair.doi_1, year: pair.year_1 },
          { id: pair.canonical_id_2, title: pair.title_2, doi: pair.doi_2, year: pair.year_2 },
        ].map((pub, idx) => {
          const isKeep = keepId === pub.id;
          return (
            <div key={pub.id} className={`px-4 py-3 ${isKeep && confirmOpen ? 'bg-emerald-50/40' : ''}`}>
              <div className="flex items-start justify-between gap-2 mb-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Pub #{idx + 1} — ID {pub.id}
                </span>
                <div className="flex items-center gap-1">
                  {confirmOpen && (
                    <button
                      onClick={() => setKeepId(pub.id)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border transition-colors ${
                        isKeep
                          ? 'bg-emerald-100 text-emerald-700 border-emerald-300'
                          : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {isKeep ? '✓ Conservar' : 'Conservar'}
                    </button>
                  )}
                  <button
                    onClick={() => onView(pub.id)}
                    className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    title="Ver detalle"
                  >
                    <FiExternalLink size={12} />
                  </button>
                </div>
              </div>
              <p className="text-sm font-semibold text-slate-800 leading-snug line-clamp-3">{pub.title}</p>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                {pub.year && (
                  <span className="text-xs text-slate-500">{pub.year}</span>
                )}
                {pub.doi && (
                  <a href={`https://doi.org/${pub.doi}`} target="_blank" rel="noopener noreferrer"
                    className="text-[11px] text-blue-500 hover:underline font-mono flex items-center gap-0.5">
                    {pub.doi} <FiExternalLink size={9} />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center gap-2 flex-wrap">
        {!confirmOpen ? (
          <>
            {pair.recommendation !== 'keep_both' && (
              <button
                onClick={() => setConfirmOpen(true)}
                disabled={merging}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50"
              >
                {merging ? <FiLoader size={11} className="animate-spin" /> : null}
                Fusionar
              </button>
            )}
            <button onClick={() => onView(pair.canonical_id_1)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
              <FiExternalLink size={11} /> Ver Pub #1
            </button>
            <button onClick={() => onView(pair.canonical_id_2)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
              <FiExternalLink size={11} /> Ver Pub #2
            </button>
          </>
        ) : (
          <>
            <div className="flex-1 text-xs text-slate-600">
              <strong className="text-emerald-700">ID {keepId}</strong> absorbe a <strong className="text-red-600">ID {mergeId}</strong>
              {' '}· hereda sus campos vacíos, autores y source records.
            </div>
            <button
              onClick={() => onMerge(keepId, mergeId)}
              disabled={merging}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50"
            >
              {merging ? <FiLoader size={11} className="animate-spin" /> : <FiAlertCircle size={11} />}
              Confirmar fusión
            </button>
            <button onClick={() => setConfirmOpen(false)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
              <FiX size={11} /> Cancelar
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────


export default function PublicationDuplicates() {
  const navigate = useNavigate();
  const { saveCache, loadCache, clearCache } = usePublicationDuplicatesCache();

  // Leer caché una sola vez
  const cache = loadCache();

  // Filters
  const [minSimilarity, setMinSimilarity] = useState<number>(cache?.filters?.minSimilarity ?? 0.8);
  const [year, setYear]                   = useState<number | ''>(cache?.filters?.year ?? '');
  const [pubType, setPubType]             = useState<string>(cache?.filters?.pubType ?? '');
  const [limit, setLimit]                 = useState<number>(cache?.filters?.limit ?? 100);

  // Data
  const [result, setResult]   = useState<DuplicatesResponse | null>(cache?.result ?? null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  // Tab filter
  const [activeRec, setActiveRecState] = useState<DuplicatePair['recommendation'] | 'all'>(cache?.activeRec ?? 'all');
  // Guardar pestaña activa en caché
  const setActiveRec = (rec: DuplicatePair['recommendation'] | 'all') => {
    setActiveRecState(rec);
    saveCache({ minSimilarity, year, pubType, limit }, result, rec);
  };

  // Si quieres limpiar el caché, hazlo solo manualmente (por ejemplo, tras cerrar sesión o cambiar de usuario)

  // Merging state: which pair is being merged
  const [mergingPairs, setMergingPairs] = useState<Set<string>>(new Set());

  // Toast
  const [toasts, setToasts] = useState<Array<{ id: number; type: 'success' | 'error'; msg: string }>>([]);
  const addToast = (type: 'success' | 'error', msg: string) => {
    const id = Date.now();
    setToasts(t => [...t, { id, type, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  };

  const handleSearch = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setActiveRec('all');
    try {
      const filters = { minSimilarity, year, pubType, limit };
      const data = await api.getPublicationDuplicates({
        min_similarity: minSimilarity,
        year: year !== '' ? year : undefined,
        publication_type: pubType || undefined,
        limit,
      });
      setResult(data);
      saveCache(filters, data, 'all');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al buscar duplicados');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMerge = async (pairKey: string, keepId: number, mergeId: number) => {
    setMergingPairs(s => new Set([...s, pairKey]));
    try {
      await api.mergePublications(keepId, mergeId);
      addToast('success', `Publicación ${mergeId} fusionada en ${keepId}`);
      // Remove merged pair from results
      setResult(prev => prev ? {
        ...prev,
        pairs: prev.pairs.filter(p =>
          !(p.canonical_id_1 === keepId && p.canonical_id_2 === mergeId) &&
          !(p.canonical_id_1 === mergeId && p.canonical_id_2 === keepId)
        ),
        total_pairs: prev.total_pairs - 1,
      } : null);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'No se pudo fusionar');
    } finally {
      setMergingPairs(s => { const n = new Set(s); n.delete(pairKey); return n; });
    }
  };

  const pairKey = (p: DuplicatePair) =>
    `${Math.min(p.canonical_id_1, p.canonical_id_2)}-${Math.max(p.canonical_id_1, p.canonical_id_2)}`;

  const filteredPairs = result?.pairs.filter(p =>
    activeRec === 'all' || p.recommendation === activeRec
  ) ?? [];

  const tabCounts = result ? {
    all:       result.pairs.length,
    merge:     result.high_confidence,
    review:    result.medium_confidence,
    keep_both: result.low_confidence,
  } : null;

  return (
    <div className="space-y-5">
      {/* Toasts */}
      <div className="fixed bottom-5 right-5 z-50 space-y-2 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg border text-sm font-semibold pointer-events-auto ${
            t.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            {t.type === 'success' ? <FiCheckCircle size={15} className="text-emerald-500" /> : <FiAlertCircle size={15} className="text-red-500" />}
            {t.msg}
          </div>
        ))}
      </div>

      {/* Back */}
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors">
        <FiArrowLeft size={16} /> Volver
      </button>

      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Duplicados</h1>
          <p className="text-sm text-slate-500 mt-1">
            Detección de publicaciones canónicas posiblemente duplicadas por similitud de título
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <FiSliders size={14} className="text-slate-400" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Parámetros de detección</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end">
          {/* Similarity slider */}
          <div className="col-span-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Similitud mínima</span>
              <span className="text-sm font-bold text-blue-600">{Math.round(minSimilarity * 100)}%</span>
            </div>
            <input
              type="range"
              min={50} max={100} step={5}
              value={Math.round(minSimilarity * 100)}
              onChange={e => setMinSimilarity(parseInt(e.target.value) / 100)}
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-[9px] text-slate-400 mt-0.5">
              <span>50% (muchos)</span>
              <span>80% (recomendado)</span>
              <span>100% (exactos)</span>
            </div>
          </div>

          {/* Año */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Año</span>
            <select value={year} onChange={e => setYear(e.target.value === '' ? '' : parseInt(e.target.value))}
              className="w-full px-2 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
              <option value="">Todos</option>
              {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          {/* Tipo */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Tipo</span>
            <input
              type="text"
              value={pubType}
              onChange={e => setPubType(e.target.value)}
              placeholder="ej. article"
              className="w-full px-2 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Máx. pares:</span>
            {[50, 100, 250, 500].map(l => (
              <button key={l} onClick={() => setLimit(l)}
                className={`w-12 h-7 rounded-lg text-xs font-semibold transition-colors ${limit === l ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                {l}
              </button>
            ))}
          </div>
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-60"
          >
            {isLoading ? <FiLoader size={14} className="animate-spin" /> : <FiSearch size={14} />}
            {isLoading ? 'Buscando...' : 'Buscar duplicados'}
          </button>
        </div>
      </div>

      {/* Warning: slow operation */}
      {!result && !isLoading && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-3">
          <FiAlertTriangle className="text-amber-500 flex-shrink-0 mt-0.5" size={16} />
          <p className="text-sm text-amber-700">
            La detección de duplicados usa fuzzy matching y puede tardar varios segundos con grandes volúmenes.
            Se ejecuta solo al presionar "Buscar duplicados".
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <FiAlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={18} />
          <div>
            <p className="text-sm font-semibold text-red-700">Error al buscar duplicados</p>
            <p className="text-xs text-red-500 mt-0.5 font-mono">{error}</p>
          </div>
        </div>
      )}

      {/* Results */}
      {result && (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <StatCard value={result.total_pairs}       label="Pares detectados"   bg="bg-slate-50"    text="text-slate-800" border="border-slate-200" />
            <StatCard value={result.high_confidence}   label="Fusionar"           sub="alta confianza" bg="bg-red-50"       text="text-red-700"   border="border-red-200" />
            <StatCard value={result.medium_confidence} label="Revisar"            sub="media confianza" bg="bg-amber-50"    text="text-amber-700" border="border-amber-200" />
            <StatCard value={result.low_confidence}    label="Mantener ambos"     sub="baja confianza"  bg="bg-emerald-50"  text="text-emerald-700" border="border-emerald-200" />
            <StatCard value={result.same_doi_different_id} label="Mismo DOI"      sub="ID diferente"   bg="bg-rose-50"     text="text-rose-700"  border="border-rose-200" />
          </div>

          {result.total_pairs === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm py-16 text-center">
              <FiCheckCircle className="text-emerald-400 mx-auto mb-3" size={32} />
              <p className="font-semibold text-slate-600">No se detectaron duplicados</p>
              <p className="text-sm text-slate-400 mt-1">Prueba reduciendo el umbral de similitud</p>
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-fit">
                {([['all', 'Todos'], ['merge', 'Fusionar'], ['review', 'Revisar'], ['keep_both', 'Mantener']] as const).map(([rec, label]) => (
                  <button
                    key={rec}
                    onClick={() => setActiveRec(rec)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      activeRec === rec ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {label}
                    {tabCounts && (
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        activeRec === rec ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {tabCounts[rec]}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Pairs */}
              <div className="space-y-4">
                {filteredPairs.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm py-10 text-center">
                    <FiMinus className="text-slate-300 mx-auto mb-2" size={24} />
                    <p className="text-sm text-slate-400">Sin pares en esta categoría</p>
                  </div>
                ) : (
                  filteredPairs.map(pair => (
                    <PairCard
                      key={pairKey(pair)}
                      pair={pair}
                      merging={mergingPairs.has(pairKey(pair))}
                      onMerge={(keepId, mergeId) => handleMerge(pairKey(pair), keepId, mergeId)}
                      onView={(id) => navigate(`/productos/${id}`)}
                    />
                  ))
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
