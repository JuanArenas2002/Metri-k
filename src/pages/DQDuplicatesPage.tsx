import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { DQDuplicatesSummary, DQDuplicatePair, AutoMergeResult } from '../types';
import ModalOverlay from '../components/ui/ModalOverlay';
import {
  FiArrowLeft,
  FiAlertCircle,
  FiCheckCircle,
  FiLoader,
  FiExternalLink,
  FiSliders,
  FiZap,
  FiSearch,
  FiMinus,
} from 'react-icons/fi';

// ── Helpers ───────────────────────────────────────────────────────────────────

function simColor(score: number) {
  if (score >= 0.95) return { bg: 'bg-red-100', text: 'text-red-700', bar: 'bg-red-500' };
  if (score >= 0.85) return { bg: 'bg-amber-100', text: 'text-amber-700', bar: 'bg-amber-500' };
  return { bg: 'bg-yellow-100', text: 'text-yellow-700', bar: 'bg-yellow-400' };
}

const YEARS = Array.from({ length: new Date().getFullYear() - 1989 }, (_, i) => new Date().getFullYear() - i);

// ── Sub-components ────────────────────────────────────────────────────────────

const StatCard: React.FC<{ value: number; label: string; sub?: string; bg: string; text: string; border: string }> = ({
  value, label, sub, bg, text, border,
}) => (
  <div className={`${bg} ${border} border rounded-xl px-4 py-3`}>
    <p className={`text-2xl font-extrabold ${text}`}>{value}</p>
    <p className="text-xs font-semibold text-slate-600 mt-0.5">{label}</p>
    {sub && <p className="text-[10px] text-slate-400 mt-0.5">{sub}</p>}
  </div>
);

const SimilarityBar: React.FC<{ score: number }> = ({ score }) => {
  const pct = Math.round(score * 100);
  const { bar, text } = simColor(score);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`text-xs font-bold w-9 text-right ${text}`}>{pct}%</span>
    </div>
  );
};

// ── Merge Modal ───────────────────────────────────────────────────────────────

const MergeModal: React.FC<{
  pair: DQDuplicatePair | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (keepId: number, removeId: number) => Promise<void>;
  merging: boolean;
}> = ({ pair, isOpen, onClose, onConfirm, merging }) => {
  const [keepId, setKeepId] = useState<number | null>(null);

  if (!pair) return null;
  const selectedKeep = keepId ?? pair.canonical_id_1;
  const selectedRemove = selectedKeep === pair.canonical_id_1 ? pair.canonical_id_2 : pair.canonical_id_1;

  const pubs = [
    { id: pair.canonical_id_1, title: pair.title_1, doi: pair.doi_1, year: pair.year_1, authors: pair.authors_1 },
    { id: pair.canonical_id_2, title: pair.title_2, doi: pair.doi_2, year: pair.year_2, authors: pair.authors_2 },
  ];

  return (
    <ModalOverlay
      isOpen={isOpen}
      onClose={onClose}
      title="Fusionar publicaciones"
      subtitle={`Similitud: ${Math.round(pair.similarity_score * 100)}% · Método: ${pair.match_method}`}
      maxWidth="min(780px, 95vw)"
      locked={merging}
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Elige cuál publicación canónica <strong>conservar</strong>. La otra será eliminada y sus
          source records, autores y campos vacíos serán transferidos al canónico conservado.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {pubs.map((pub) => {
            const isKeep = selectedKeep === pub.id;
            return (
              <button
                key={pub.id}
                onClick={() => setKeepId(pub.id)}
                className={`text-left p-4 rounded-xl border-2 transition-all ${
                  isKeep
                    ? 'border-emerald-400 bg-emerald-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    ID {pub.id}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isKeep ? 'bg-emerald-200 text-emerald-800' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {isKeep ? '✓ Conservar' : 'Eliminar'}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-800 leading-snug mb-2">
                  {pub.title}
                </p>
                <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                  {pub.year && <span>{pub.year}</span>}
                  {pub.doi && (
                    <span className="font-mono text-blue-500 break-all">{pub.doi}</span>
                  )}
                </div>
                {pub.authors && pub.authors.length > 0 && (
                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                    {pub.authors.slice(0, 3).join(', ')}
                    {pub.authors.length > 3 && ` +${pub.authors.length - 3} más`}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {pair.match_method === 'translated_title' && pair.translated_title_1 && (
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-700">
            <strong>Títulos traducidos detectados:</strong>
            <p className="mt-1">{pair.translated_title_1}</p>
            {pair.translated_title_2 && <p>{pair.translated_title_2}</p>}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            <strong className="text-emerald-700">ID {selectedKeep}</strong> absorbe a{' '}
            <strong className="text-red-600">ID {selectedRemove}</strong>
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              disabled={merging}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              onClick={() => onConfirm(selectedKeep, selectedRemove)}
              disabled={merging}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50"
            >
              {merging ? <FiLoader size={11} className="animate-spin" /> : <FiAlertCircle size={11} />}
              Confirmar fusión
            </button>
          </div>
        </div>
      </div>
    </ModalOverlay>
  );
};

// ── Auto-merge Modal ──────────────────────────────────────────────────────────

const AutoMergeModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  threshold: number;
  onThresholdChange: (v: number) => void;
  onDryRun: () => void;
  onConfirm: () => void;
  dryRunResult: AutoMergeResult | null;
  loading: boolean;
}> = ({ isOpen, onClose, threshold, onThresholdChange, onDryRun, onConfirm, dryRunResult, loading }) => (
  <ModalOverlay
    isOpen={isOpen}
    onClose={onClose}
    title="Auto-fusión de duplicados"
    maxWidth="min(560px, 95vw)"
    locked={loading}
  >
    <div className="space-y-4">
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
        <strong>Atención:</strong> La auto-fusión es irreversible. Se recomienda ejecutar primero
        con "Simulación" para ver qué pares serían afectados.
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Umbral de similitud mínima
          </span>
          <span className="text-sm font-bold text-blue-600">{Math.round(threshold * 100)}%</span>
        </div>
        <input
          type="range"
          min={80} max={100} step={5}
          value={Math.round(threshold * 100)}
          onChange={(e) => onThresholdChange(parseInt(e.target.value) / 100)}
          className="w-full accent-blue-600"
        />
        <div className="flex justify-between text-[9px] text-slate-400 mt-0.5">
          <span>80%</span>
          <span>90% (recomendado)</span>
          <span>100%</span>
        </div>
      </div>

      {dryRunResult && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <p className="text-xs font-bold text-slate-600 mb-2">Resultado de simulación:</p>
          <p className="text-2xl font-extrabold text-slate-800">
            {dryRunResult.would_merge ?? dryRunResult.merged_count ?? '—'}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            pares se fusionarían con umbral ≥ {Math.round(threshold * 100)}%
          </p>
        </div>
      )}

      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
        <button
          onClick={onDryRun}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors disabled:opacity-50"
        >
          {loading ? <FiLoader size={12} className="animate-spin" /> : <FiSearch size={12} />}
          Simulación (dry run)
        </button>
        <button
          onClick={onConfirm}
          disabled={loading || !dryRunResult}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50"
          title={!dryRunResult ? 'Ejecuta primero la simulación' : undefined}
        >
          {loading ? <FiLoader size={12} className="animate-spin" /> : <FiZap size={12} />}
          Fusionar ahora
        </button>
        <button onClick={onClose} disabled={loading} className="ml-auto px-3 py-2 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 transition-colors">
          Cancelar
        </button>
      </div>
    </div>
  </ModalOverlay>
);

// ── Pair Card ─────────────────────────────────────────────────────────────────

const PairCard: React.FC<{
  pair: DQDuplicatePair;
  onMergeClick: () => void;
  dismissed: boolean;
}> = ({ pair, onMergeClick, dismissed }) => {
  const { bg, text } = simColor(pair.similarity_score);
  const pubs = [
    { id: pair.canonical_id_1, title: pair.title_1, doi: pair.doi_1, year: pair.year_1, authors: pair.authors_1 },
    { id: pair.canonical_id_2, title: pair.title_2, doi: pair.doi_2, year: pair.year_2, authors: pair.authors_2 },
  ];

  return (
    <div className={`bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden ${dismissed ? 'opacity-50' : ''}`}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${bg} ${text} border-current/30`}>
            {Math.round(pair.similarity_score * 100)}% similitud
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600">
            {pair.match_method}
          </span>
          {pair.same_doi && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
              Mismo DOI
            </span>
          )}
        </div>
        <div className="w-32">
          <SimilarityBar score={pair.similarity_score} />
        </div>
      </div>

      {/* Publications side by side */}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100">
        {pubs.map((pub, idx) => (
          <div key={pub.id} className="px-4 py-3">
            <div className="flex items-start justify-between gap-2 mb-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Pub #{idx + 1} — ID {pub.id}
              </span>
              <a
                href={`/productos/${pub.id}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                title="Ver detalle"
              >
                <FiExternalLink size={12} />
              </a>
            </div>
            <p className="text-sm font-semibold text-slate-800 leading-snug line-clamp-3">
              {pub.title}
            </p>
            {pair.match_method === 'translated_title' && idx === 0 && pair.translated_title_1 && (
              <p className="text-xs text-blue-500 mt-1 italic line-clamp-2">
                ↳ {pair.translated_title_1}
              </p>
            )}
            {pair.match_method === 'translated_title' && idx === 1 && pair.translated_title_2 && (
              <p className="text-xs text-blue-500 mt-1 italic line-clamp-2">
                ↳ {pair.translated_title_2}
              </p>
            )}
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              {pub.year && <span className="text-xs text-slate-500">{pub.year}</span>}
              {pub.doi && (
                <a
                  href={`https://doi.org/${pub.doi}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-blue-500 hover:underline font-mono flex items-center gap-0.5"
                >
                  {pub.doi} <FiExternalLink size={9} />
                </a>
              )}
            </div>
            {pub.authors && pub.authors.length > 0 && (
              <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                {pub.authors.slice(0, 3).join(', ')}
                {pub.authors.length > 3 && ` +${pub.authors.length - 3}`}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center gap-2 flex-wrap">
        <button
          onClick={onMergeClick}
          disabled={dismissed}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-40"
        >
          Fusionar
        </button>
      </div>
    </div>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────

export default function DQDuplicatesPage() {
  const navigate = useNavigate();

  // Filters
  const [minSimilarity, setMinSimilarity] = useState(0.8);
  const [pubType, setPubType] = useState('');
  const [yearFrom, setYearFrom] = useState<number | ''>('');
  const [yearTo, setYearTo] = useState<number | ''>('');

  // Data
  const [result, setResult] = useState<DQDuplicatesSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Tab
  type Tab = 'all' | 'high' | 'medium' | 'low';
  const [activeTab, setActiveTab] = useState<Tab>('all');

  // Merge
  const [mergePair, setMergePair] = useState<DQDuplicatePair | null>(null);
  const [mergeOpen, setMergeOpen] = useState(false);
  const [merging, setMerging] = useState(false);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  // Auto-merge
  const [autoOpen, setAutoOpen] = useState(false);
  const [autoThreshold, setAutoThreshold] = useState(0.9);
  const [autoLoading, setAutoLoading] = useState(false);
  const [dryRunResult, setDryRunResult] = useState<AutoMergeResult | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<Array<{ id: number; type: 'success' | 'error'; msg: string }>>([]);
  const addToast = (type: 'success' | 'error', msg: string) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, type, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  };

  const pairKey = (p: DQDuplicatePair) =>
    `${Math.min(p.canonical_id_1, p.canonical_id_2)}-${Math.max(p.canonical_id_1, p.canonical_id_2)}`;

  const handleSearch = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setActiveTab('all');
    try {
      const data = await api.getDQDuplicates({
        min_similarity: minSimilarity,
        publication_type: pubType || undefined,
        year_from: yearFrom !== '' ? yearFrom : undefined,
        year_to: yearTo !== '' ? yearTo : undefined,
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al buscar duplicados');
    } finally {
      setLoading(false);
    }
  };

  const handleMerge = async (keepId: number, removeId: number) => {
    setMerging(true);
    try {
      await api.mergePublicationsV2(keepId, removeId);
      addToast('success', `Publicación ${removeId} fusionada en ${keepId}`);
      if (mergePair) {
        const key = pairKey(mergePair);
        setDismissedIds((s) => new Set([...s, key]));
        setResult((prev) =>
          prev
            ? {
                ...prev,
                total_pairs: Math.max(0, prev.total_pairs - 1),
                pairs: prev.pairs.filter((p) => pairKey(p) !== key),
              }
            : null
        );
      }
      setMergeOpen(false);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'No se pudo fusionar');
    } finally {
      setMerging(false);
    }
  };

  const handleDryRun = async () => {
    setAutoLoading(true);
    setDryRunResult(null);
    try {
      const data = await api.autoMergeDuplicates({ min_similarity: autoThreshold, dry_run: true });
      setDryRunResult(data);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Error en simulación');
    } finally {
      setAutoLoading(false);
    }
  };

  const handleAutoMerge = async () => {
    setAutoLoading(true);
    try {
      const data = await api.autoMergeDuplicates({ min_similarity: autoThreshold, dry_run: false });
      const count = data.merged_count ?? 0;
      addToast('success', `Auto-fusión completada: ${count} par(es) fusionados`);
      setAutoOpen(false);
      setDryRunResult(null);
      handleSearch();
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Error en auto-fusión');
    } finally {
      setAutoLoading(false);
    }
  };

  const filteredPairs = result?.pairs.filter((p) => {
    if (activeTab === 'high')   return p.similarity_score >= 0.95;
    if (activeTab === 'medium') return p.similarity_score >= 0.85 && p.similarity_score < 0.95;
    if (activeTab === 'low')    return p.similarity_score < 0.85;
    return true;
  }) ?? [];

  const tabs: Array<{ id: Tab; label: string; count: number }> = result
    ? [
        { id: 'all',    label: 'Todos',            count: result.total_pairs },
        { id: 'high',   label: 'Alta (≥95%)',       count: result.high_confidence },
        { id: 'medium', label: 'Media (85–95%)',    count: result.medium_confidence },
        { id: 'low',    label: 'Baja (80–85%)',     count: result.low_confidence },
      ]
    : [];

  return (
    <div className="space-y-5">
      {/* Toasts */}
      <div className="fixed bottom-5 right-5 z-50 space-y-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg border text-sm font-semibold pointer-events-auto ${
              t.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {t.type === 'success' ? (
              <FiCheckCircle size={15} className="text-emerald-500" />
            ) : (
              <FiAlertCircle size={15} className="text-red-500" />
            )}
            {t.msg}
          </div>
        ))}
      </div>

      {/* Modals */}
      <MergeModal
        pair={mergePair}
        isOpen={mergeOpen}
        onClose={() => setMergeOpen(false)}
        onConfirm={handleMerge}
        merging={merging}
      />
      <AutoMergeModal
        isOpen={autoOpen}
        onClose={() => { setAutoOpen(false); setDryRunResult(null); }}
        threshold={autoThreshold}
        onThresholdChange={setAutoThreshold}
        onDryRun={handleDryRun}
        onConfirm={handleAutoMerge}
        dryRunResult={dryRunResult}
        loading={autoLoading}
      />

      {/* Back */}
      <button
        onClick={() => navigate('/calidad')}
        className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <FiArrowLeft size={16} /> Calidad de Datos
      </button>

      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Duplicados</h1>
          <p className="text-sm text-slate-500 mt-1">
            Detección y resolución de publicaciones canónicas duplicadas
          </p>
        </div>
        {result && result.total_pairs > 0 && (
          <button
            onClick={() => setAutoOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-slate-800 hover:bg-slate-900 text-white transition-colors"
          >
            <FiZap size={14} /> Auto-fusión
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <FiSliders size={14} className="text-slate-400" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Parámetros de detección
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end">
          {/* Similarity slider */}
          <div className="col-span-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Similitud mínima
              </span>
              <span className="text-sm font-bold text-blue-600">
                {Math.round(minSimilarity * 100)}%
              </span>
            </div>
            <input
              type="range" min={50} max={100} step={5}
              value={Math.round(minSimilarity * 100)}
              onChange={(e) => setMinSimilarity(parseInt(e.target.value) / 100)}
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-[9px] text-slate-400 mt-0.5">
              <span>50%</span>
              <span>80% (rec.)</span>
              <span>100%</span>
            </div>
          </div>

          {/* Tipo */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
              Tipo
            </span>
            <input
              type="text" value={pubType}
              onChange={(e) => setPubType(e.target.value)}
              placeholder="ej. article"
              className="w-full px-2 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Año desde */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
              Año desde
            </span>
            <select
              value={yearFrom}
              onChange={(e) => setYearFrom(e.target.value === '' ? '' : parseInt(e.target.value))}
              className="w-full px-2 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Todos</option>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        <div className="flex justify-end mt-4 pt-3 border-t border-slate-100">
          <button
            onClick={handleSearch}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-60"
          >
            {loading ? <FiLoader size={14} className="animate-spin" /> : <FiSearch size={14} />}
            {loading ? 'Buscando...' : 'Buscar duplicados'}
          </button>
        </div>
      </div>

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
            <StatCard value={result.total_pairs} label="Pares detectados" bg="bg-slate-50" text="text-slate-800" border="border-slate-200" />
            <StatCard value={result.high_confidence} label="Alta confianza" sub="≥95%" bg="bg-red-50" text="text-red-700" border="border-red-200" />
            <StatCard value={result.medium_confidence} label="Media confianza" sub="85–95%" bg="bg-amber-50" text="text-amber-700" border="border-amber-200" />
            <StatCard value={result.low_confidence} label="Baja confianza" sub="80–85%" bg="bg-yellow-50" text="text-yellow-700" border="border-yellow-200" />
            <StatCard value={result.same_doi_different_id} label="Mismo DOI" sub="ID diferente" bg="bg-rose-50" text="text-rose-700" border="border-rose-200" />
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
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-fit overflow-x-auto">
                {tabs.map(({ id, label, count }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                      activeTab === id
                        ? 'bg-white shadow-sm text-slate-900'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {label}
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      activeTab === id ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'
                    }`}>
                      {count}
                    </span>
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
                  filteredPairs.map((pair) => (
                    <PairCard
                      key={pairKey(pair)}
                      pair={pair}
                      dismissed={dismissedIds.has(pairKey(pair))}
                      onMergeClick={() => {
                        setMergePair(pair);
                        setMergeOpen(true);
                      }}
                    />
                  ))
                )}
              </div>
            </>
          )}
        </>
      )}

      {/* Initial hint */}
      {!result && !loading && !error && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-4 flex items-start gap-3">
          <FiSearch className="text-blue-400 flex-shrink-0 mt-0.5" size={16} />
          <p className="text-sm text-blue-700">
            Configura los parámetros y presiona "Buscar duplicados" para detectar pares de
            publicaciones canónicas posiblemente idénticas.
          </p>
        </div>
      )}
    </div>
  );
}
