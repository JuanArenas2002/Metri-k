import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { FiRefreshCw, FiCheckCircle, FiXCircle, FiEye, FiAlertCircle, FiAlertTriangle, FiLoader, FiLink, FiX } from 'react-icons/fi';
import { api } from '../services/api';
import type { ActionItem, ActionGroup, BulkResolveResult } from '../types';
import ComparisonModal from '../components/sections/ComparisonModal';

// ── Score normalisation ────────────────────────────────────────────────────────
// API may return 0-1 or 0-100; normalise to 0-1 before display

function normaliseScore(raw: number | null): number | null {
  if (raw === null) return null;
  return raw > 1 ? raw / 100 : raw;
}

function renderScore(raw: number | null): { pct: number; color: string; label: string } | null {
  const score = normaliseScore(raw);
  if (score === null) return null;
  const pct = Math.round(score * 100);
  if (score >= 0.92) return { pct, color: '#16a34a', label: 'Alta'   };
  if (score >= 0.80) return { pct, color: '#d97706', label: 'Media'  };
  return                   { pct, color: '#dc2626', label: 'Baja'   };
}

// ── Source labels ──────────────────────────────────────────────────────────────

const SOURCE_LABEL: Record<string, string> = {
  scopus: 'Scopus', openalex: 'OpenAlex', wos: 'WoS',
  cvlac: 'CvLAC', datos_abiertos: 'Datos Ab.',
};

const SOURCE_DOT: Record<string, string> = {
  scopus: '#3b82f6', openalex: '#10b981', wos: '#f59e0b',
  cvlac: '#8b5cf6', datos_abiertos: '#94a3b8',
};

function srcLabel(s: string) { return SOURCE_LABEL[s?.toLowerCase()] ?? s; }
function srcDot(s: string)   { return SOURCE_DOT[s?.toLowerCase()] ?? '#94a3b8'; }

// ── Toast ──────────────────────────────────────────────────────────────────────

interface Toast { id: number; type: 'success' | 'error'; msg: string }

// ── Sub-components ─────────────────────────────────────────────────────────────

type TabStatus = 'manual_review' | 'pending' | 'rejected';

const TAB_LABELS: Record<TabStatus, string> = {
  manual_review: 'Por revisar',
  pending:       'Pendientes',
  rejected:      'Rechazados',
};

// Thin, inline confirm portal (no ModalOverlay dep to keep things flat)
const InlineConfirm: React.FC<{
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onCancel: () => void;
  onPreview?: () => void;
  onConfirm: () => void;
  danger?: boolean;
}> = ({ isOpen, title, description, confirmLabel, onCancel, onPreview, onConfirm, danger }) => {
  useEffect(() => {
    if (!isOpen) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;
  return createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{ zIndex: 210, background: 'rgba(15,23,42,0.55)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full p-6 space-y-4"
        style={{ maxWidth: 420 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[14px] font-bold text-slate-800">{title}</p>
            <p className="text-[12px] text-slate-500 mt-1">{description}</p>
          </div>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-600 cursor-pointer mt-0.5">
            <FiX size={15} />
          </button>
        </div>
        <div className="flex gap-2 justify-end pt-1">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-[12px] font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          {onPreview && (
            <button
              onClick={onPreview}
              className="px-4 py-2 text-[12px] font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Ver previa
            </button>
          )}
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-[12px] font-bold text-white rounded-lg transition-colors cursor-pointer ${
              danger ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

// Bulk preview portal
const BulkPreviewPortal: React.FC<{
  isOpen: boolean;
  result: BulkResolveResult | null;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}> = ({ isOpen, result, loading, onClose, onConfirm }) => {
  useEffect(() => {
    if (!isOpen) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [isOpen, onClose]);

  if (!isOpen || !result) return null;
  const empty = result.linked === 0 && result.rejected === 0 && result.reset === 0;

  return createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{ zIndex: 210, background: 'rgba(15,23,42,0.55)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full p-6 space-y-5"
        style={{ maxWidth: 480 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[14px] font-bold text-slate-800">Vista previa</p>
            <p className="text-[11px] text-slate-400 mt-0.5">dry_run — ningún dato modificado todavía</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <FiX size={15} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { n: result.linked,   label: 'Se vincularán',           color: '#16a34a' },
            { n: result.rejected, label: 'Se rechazarán',           color: '#dc2626' },
            { n: result.reset,    label: 'Se re-procesarán',        color: '#2563eb' },
            { n: result.skipped,  label: 'Se omitirán (score bajo)', color: '#94a3b8' },
          ].map(({ n, label, color }) => (
            <div key={label} className="border border-slate-100 rounded-xl px-4 py-3">
              <div className="text-2xl font-black" style={{ color }}>{n}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {empty && (
          <div className="flex items-center gap-2 text-[12px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5">
            <FiAlertTriangle size={13} className="shrink-0" />
            Ningún registro cumple los criterios. Ajusta score o fuente.
          </div>
        )}

        <div className="flex gap-2 justify-end pt-1">
          <button onClick={onClose} className="px-4 py-2 text-[12px] font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer">
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={loading || empty}
            className="flex items-center gap-2 px-4 py-2 text-[12px] font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-40 cursor-pointer"
          >
            {loading && <FiLoader size={12} className="animate-spin" />}
            Confirmar y ejecutar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

// ── Table row ──────────────────────────────────────────────────────────────────

const ItemRow: React.FC<{
  item: ActionItem;
  resolving: boolean;
  tab: TabStatus;
  onResolve: (item: ActionItem, action: 'link' | 'reject' | 'reset_pending', canonicalId?: number) => void;
  onCompare: (item: ActionItem) => void;
}> = ({ item, resolving, tab, onResolve, onCompare }) => {
  const score = renderScore(item.match_score);
  const isManual  = tab === 'manual_review';
  const isPending = tab === 'pending';

  return (
    <tr
      className="border-b border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer group"
      onClick={() => onCompare(item)}
    >
      {/* Source */}
      <td className="px-4 py-3 w-[90px]">
        <div className="flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: srcDot(item.source_name) }}
          />
          <span className="text-[12px] font-semibold text-slate-600">
            {srcLabel(item.source_name)}
          </span>
        </div>
      </td>

      {/* Title */}
      <td className="px-4 py-3">
        <p className="text-[13px] text-slate-800 font-medium leading-snug line-clamp-1" title={item.title}>
          {item.title}
        </p>
        {item.suggested_canonical_title && (
          <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1" title={item.suggested_canonical_title}>
            → {item.suggested_canonical_title}
          </p>
        )}
      </td>

      {/* DOI */}
      <td className="px-4 py-3 hidden lg:table-cell w-[150px]">
        {item.doi
          ? <a
              href={`https://doi.org/${item.doi}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-[11px] text-blue-600 hover:underline"
            >
              {item.doi.length > 22 ? `${item.doi.slice(0, 22)}…` : item.doi}
            </a>
          : <span className="text-slate-300 text-[11px]">—</span>
        }
      </td>

      {/* Year */}
      <td className="px-4 py-3 hidden md:table-cell w-[52px]">
        <span className="text-[12px] text-slate-500">{item.publication_year ?? '—'}</span>
      </td>

      {/* Score */}
      <td className="px-4 py-3 w-[64px]">
        {score
          ? <span className="text-[13px] font-bold tabular-nums" style={{ color: score.color }}>
              {score.pct}%
            </span>
          : <span className="text-slate-300 text-[12px]">—</span>
        }
      </td>

      {/* Actions */}
      <td className="px-4 py-3 w-[140px]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-end gap-1">
          {resolving ? (
            <FiLoader size={13} className="animate-spin text-slate-400" />
          ) : (
            <>
              <button
                onClick={() => onCompare(item)}
                title="Ver comparación"
                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
              >
                <FiEye size={13} />
              </button>

              {isManual && item.suggested_canonical_id && (
                <button
                  onClick={() => onResolve(item, 'link', item.suggested_canonical_id!)}
                  title={`Vincular con #${item.suggested_canonical_id}`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-green-600 hover:bg-green-50 transition-colors cursor-pointer"
                >
                  <FiCheckCircle size={13} />
                </button>
              )}

              {(isManual || isPending) && (
                <button
                  onClick={() => onResolve(item, 'reject')}
                  title="Rechazar"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <FiXCircle size={13} />
                </button>
              )}

              <button
                onClick={() => onResolve(item, 'reset_pending')}
                title="Re-encolar"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <FiRefreshCw size={12} />
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
};

// ── Skeleton ───────────────────────────────────────────────────────────────────

const SkeletonRow: React.FC = () => (
  <tr className="border-b border-slate-100">
    {[80, 260, 130, 44, 52, 100].map((w, i) => (
      <td key={i} className="px-4 py-3.5">
        <div className="h-2.5 rounded bg-slate-100 animate-pulse" style={{ width: w }} />
      </td>
    ))}
  </tr>
);

// ── Main ───────────────────────────────────────────────────────────────────────

const ManualReview: React.FC = () => {
  const [groups,     setGroups]     = useState<ActionGroup[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [tab,        setTab]        = useState<TabStatus>('manual_review');
  const [toasts,     setToasts]     = useState<Toast[]>([]);
  const [resolving,  setResolving]  = useState<Set<number>>(new Set());

  // Comparison modal
  const [compareItem, setCompareItem] = useState<ActionItem | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);

  // Bulk controls
  const [bulkSource,   setBulkSource]   = useState('');
  const [bulkScore,    setBulkScore]    = useState(90);
  const [bulkLoading,  setBulkLoading]  = useState(false);
  const [previewResult, setPreviewResult] = useState<BulkResolveResult | null>(null);
  const [previewOpen,  setPreviewOpen]  = useState(false);
  const [pendingAction, setPendingAction] = useState<'link_suggested' | 'reject_all' | null>(null);
  const [confirmOpen,  setConfirmOpen]  = useState(false);

  // ── Derived ────────────────────────────────────────────────────────────────

  const getGroup  = (s: TabStatus) => groups.find((g) => g.status === s);
  const items     = getGroup(tab)?.items ?? [];
  const counts    = {
    manual:   getGroup('manual_review')?.count ?? 0,
    pending:  getGroup('pending')?.count        ?? 0,
    rejected: getGroup('rejected')?.count       ?? 0,
  };

  // ── Toast ──────────────────────────────────────────────────────────────────

  const toast = useCallback((type: 'success' | 'error', msg: string) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, type, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  // ── Fetch ──────────────────────────────────────────────────────────────────

  const fetchQueue = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await api.getActionQueue({ limit: 100 });
      setGroups(Array.isArray(data?.groups) ? data.groups : []);
    } catch (e) {
      setFetchError(e instanceof Error ? e.message : 'Error de red');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchQueue(); }, [fetchQueue]);

  // ── Resolve individual ─────────────────────────────────────────────────────

  const resolveItem = useCallback(async (
    item: ActionItem,
    action: 'link' | 'reject' | 'reset_pending',
    canonicalId?: number
  ) => {
    setResolving((p) => new Set([...p, item.id]));
    setGroups((prev) =>
      prev.map((g) =>
        g.status === tab
          ? { ...g, items: g.items.filter((i) => i.id !== item.id), count: g.count - 1 }
          : g
      )
    );
    try {
      await api.resolveExternalRecord(item.source_name, item.id, { action, canonical_id: canonicalId });
      toast('success', {
        link:          'Registro vinculado',
        reject:        'Registro rechazado',
        reset_pending: 'Re-encolado para procesamiento',
      }[action] ?? 'Listo');
    } catch (e) {
      setGroups((prev) =>
        prev.map((g) =>
          g.status === tab
            ? { ...g, items: [...g.items, item], count: g.count + 1 }
            : g
        )
      );
      toast('error', e instanceof Error ? e.message : 'Error desconocido');
    } finally {
      setResolving((p) => { const n = new Set(p); n.delete(item.id); return n; });
    }
  }, [tab, toast]);

  // ── Bulk ───────────────────────────────────────────────────────────────────

  const bulkPreview = useCallback(async (action: 'link_suggested' | 'reject_all') => {
    setBulkLoading(true);
    try {
      const r: BulkResolveResult = await api.bulkResolve({
        action, min_score: bulkScore / 100, source: bulkSource || null, dry_run: true,
      });
      setPreviewResult(r);
      setPendingAction(action);
      setPreviewOpen(true);
    } catch (e) {
      toast('error', e instanceof Error ? e.message : 'Error');
    } finally {
      setBulkLoading(false);
    }
  }, [bulkScore, bulkSource, toast]);

  const bulkConfirm = useCallback(async () => {
    if (!pendingAction) return;
    setBulkLoading(true);
    setPreviewOpen(false);
    setConfirmOpen(false);
    try {
      const r: BulkResolveResult = await api.bulkResolve({
        action: pendingAction, min_score: bulkScore / 100,
        source: bulkSource || null, dry_run: false,
      });
      toast('success', {
        link_suggested: `Vinculados: ${r.linked}  ·  Omitidos: ${r.skipped}`,
        reject_all:     `Rechazados: ${r.rejected}`,
        reset_pending:  `Re-procesados: ${r.reset}`,
      }[pendingAction] ?? 'Listo');
      await fetchQueue();
    } catch (e) {
      toast('error', e instanceof Error ? e.message : 'Error');
    } finally {
      setBulkLoading(false);
      setPendingAction(null);
      setPreviewResult(null);
    }
  }, [pendingAction, bulkScore, bulkSource, toast, fetchQueue]);

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-0 max-w-full">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4 pb-6">
        <div>
          <h1 className="text-[20px] font-bold text-slate-900 tracking-tight">
            Revisión Manual
          </h1>
          <p className="text-[13px] text-slate-400 mt-1">
            Por revisar: <strong className="text-slate-700">{counts.manual}</strong>
            {' · '}Pendientes: <strong className="text-slate-600">{counts.pending}</strong>
            {' · '}Rechazados: <strong className="text-slate-500">{counts.rejected}</strong>
          </p>
        </div>
        <button
          onClick={fetchQueue}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-2 text-[12px] font-semibold text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer bg-white"
        >
          <FiRefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          Actualizar
        </button>
      </div>

      {/* ── Error ──────────────────────────────────────────────────────────── */}
      {fetchError && (
        <div className="flex items-center gap-2 px-4 py-3 mb-5 rounded-lg bg-red-50 border border-red-200 text-[13px] text-red-700">
          <FiAlertCircle size={14} className="shrink-0" />
          {fetchError}
        </div>
      )}

      {/* ── Tabs + bulk toolbar ─────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        {/* Tabs */}
        <div className="flex items-center gap-0.5">
          {(['manual_review', 'pending', 'rejected'] as TabStatus[]).map((s) => {
            const count = s === 'manual_review' ? counts.manual : s === 'pending' ? counts.pending : counts.rejected;
            const active = tab === s;
            return (
              <button
                key={s}
                onClick={() => setTab(s)}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                }`}
              >
                {TAB_LABELS[s]}
                {count > 0 && (
                  <span className={`ml-1.5 text-[11px] ${active ? 'text-white/70' : 'text-slate-400'}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bulk toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={bulkSource}
            onChange={(e) => setBulkSource(e.target.value)}
            className="text-[12px] px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-slate-600 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
          >
            <option value="">Todas las fuentes</option>
            <option value="scopus">Scopus</option>
            <option value="openalex">OpenAlex</option>
            <option value="wos">WoS</option>
            <option value="cvlac">CvLAC</option>
            <option value="datos_abiertos">Datos Ab.</option>
          </select>

          <div className="flex items-center gap-1.5 text-[12px] text-slate-500">
            <span>≥</span>
            <input
              type="number"
              min={0}
              max={100}
              value={bulkScore}
              onChange={(e) => setBulkScore(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
              className="w-14 text-center px-2 py-1.5 border border-slate-200 rounded-lg text-[12px] focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <span>%</span>
          </div>

          <button
            onClick={() => bulkPreview('link_suggested')}
            disabled={bulkLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors disabled:opacity-40 cursor-pointer"
          >
            {bulkLoading ? <FiLoader size={12} className="animate-spin" /> : <FiLink size={12} />}
            Vincular en masa
          </button>

          <button
            onClick={() => { setPendingAction('reject_all'); setConfirmOpen(true); }}
            disabled={bulkLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-40 cursor-pointer"
          >
            <FiXCircle size={12} />
            Rechazar todos
          </button>
        </div>
      </div>

      {/* ── Table ──────────────────────────────────────────────────────────── */}
      <div className="bg-white border-x border-b border-slate-200 rounded-b-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="px-4 py-2.5 text-left text-[11px] font-semibold text-slate-400">Fuente</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-semibold text-slate-400">Título</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-semibold text-slate-400 hidden lg:table-cell">DOI</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-semibold text-slate-400 hidden md:table-cell">Año</th>
              <th className="px-4 py-2.5 text-left text-[11px] font-semibold text-slate-400">Score</th>
              <th className="px-4 py-2.5 text-right text-[11px] font-semibold text-slate-400">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && items.length === 0 ? (
              Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-16 text-center">
                  <p className="text-[14px] font-semibold text-slate-400">Sin registros</p>
                  <p className="text-[12px] text-slate-300 mt-1">
                    {tab === 'manual_review'
                      ? 'No hay registros pendientes de revisión.'
                      : 'Esta sección está vacía.'}
                  </p>
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  resolving={resolving.has(item.id)}
                  tab={tab}
                  onResolve={resolveItem}
                  onCompare={(i) => { setCompareItem(i); setCompareOpen(true); }}
                />
              ))
            )}
          </tbody>
        </table>

        {!loading && items.length > 0 && (
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-slate-50/40">
            <span className="text-[11px] text-slate-400">
              {items.length} de {getGroup(tab)?.count ?? items.length} registros
            </span>
            <span className="text-[11px] text-slate-300">
              Clic en una fila para ver la comparación
            </span>
          </div>
        )}
      </div>

      {/* ── Comparison modal (standalone component) ─────────────────────────── */}
      <ComparisonModal
        item={compareItem}
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        resolving={compareItem ? resolving.has(compareItem.id) : false}
        onResolve={resolveItem}
        onNavigate={(id) => { setCompareOpen(false); window.location.href = `/productos/${id}`; }}
      />

      {/* ── Bulk preview ────────────────────────────────────────────────────── */}
      <BulkPreviewPortal
        isOpen={previewOpen}
        result={previewResult}
        loading={bulkLoading}
        onClose={() => { setPreviewOpen(false); setPreviewResult(null); }}
        onConfirm={bulkConfirm}
      />

      {/* ── Reject all confirm ───────────────────────────────────────────────── */}
      <InlineConfirm
        isOpen={confirmOpen}
        title="Rechazar todos"
        description={`Fuente: ${bulkSource || 'Todas'} · Score ≥ ${bulkScore}%. Esta acción marcará los registros como rechazados.`}
        confirmLabel="Rechazar"
        danger
        onCancel={() => setConfirmOpen(false)}
        onPreview={() => { setConfirmOpen(false); bulkPreview('reject_all'); }}
        onConfirm={() => { setConfirmOpen(false); setPendingAction('reject_all'); bulkConfirm(); }}
      />

      {/* ── Toasts ─────────────────────────────────────────────────────────── */}
      <div className="fixed bottom-5 right-5 z-[300] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg shadow-lg text-[13px] font-medium pointer-events-auto ${
              t.type === 'success' ? 'bg-slate-900 text-white' : 'bg-red-600 text-white'
            }`}
            style={{ animation: 'toastIn 0.2s ease' }}
          >
            {t.type === 'success'
              ? <FiCheckCircle size={13} className="shrink-0 text-green-400" />
              : <FiAlertCircle size={13} className="shrink-0" />
            }
            {t.msg}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default ManualReview;
