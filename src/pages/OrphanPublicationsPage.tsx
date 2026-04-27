import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { PublicationRead, PublicationsPaginatedResponse } from '../types';
import {
  FiArrowLeft,
  FiAlertCircle,
  FiCheckCircle,
  FiLoader,
  FiRefreshCw,
  FiLink,
  FiExternalLink,
  FiX,
  FiZap,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';

// ── Constants ──────────────────────────────────────────────────────────────────

const ESTADO_CONFIG: Record<string, { bg: string; text: string; border: string }> = {
  Avalado:   { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  Revisión:  { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200' },
  Rechazado: { bg: 'bg-red-50',     text: 'text-red-700',     border: 'border-red-200' },
};

const PAGE_SIZE = 20;

// ── Sub-components ────────────────────────────────────────────────────────────

const EstadoBadge: React.FC<{ estado?: string | null }> = ({ estado }) => {
  const cfg = estado ? (ESTADO_CONFIG[estado] ?? null) : null;
  if (!cfg || !estado) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-400 border border-slate-200">
        Sin estado
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
      {estado}
    </span>
  );
};

const DoiBadge: React.FC<{ doi?: string | null }> = ({ doi }) => {
  if (doi) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 border border-green-200">
        <FiLink size={9} /> Con DOI
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
      Sin DOI
    </span>
  );
};

// ── Row actions state ─────────────────────────────────────────────────────────

interface RowState {
  enriching: boolean;
  rejecting: boolean;
  enrichResult?: string;
  rejected?: boolean;
}

const OrphanRow: React.FC<{
  pub: PublicationRead;
  rowState: RowState;
  onEnrich: () => void;
  onReject: () => void;
}> = ({ pub, rowState, onEnrich, onReject }) => {
  const estadoNombre = (pub.estado as { nombre?: string } | null)?.nombre ?? null;

  return (
    <tr className={`border-b border-slate-100 transition-colors ${rowState.rejected ? 'opacity-40' : 'hover:bg-slate-50/60'}`}>
      {/* Título */}
      <td className="px-4 py-3">
        <p className="text-sm font-semibold text-slate-800 line-clamp-2 leading-snug">
          {pub.title}
        </p>
        {pub.doi && (
          <a
            href={`https://doi.org/${pub.doi}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-blue-500 hover:underline font-mono mt-0.5 flex items-center gap-0.5 w-fit"
          >
            {pub.doi} <FiExternalLink size={9} />
          </a>
        )}
        {rowState.enrichResult && (
          <p className="text-[11px] text-emerald-600 mt-1 font-medium">
            ✓ {rowState.enrichResult}
          </p>
        )}
      </td>

      {/* Año */}
      <td className="px-4 py-3 text-sm text-slate-500 whitespace-nowrap">
        {pub.publication_year ?? '—'}
      </td>

      {/* Tipo */}
      <td className="px-4 py-3 text-xs text-slate-500">
        {pub.publication_type ?? '—'}
      </td>

      {/* DOI badge */}
      <td className="px-4 py-3">
        <DoiBadge doi={pub.doi} />
      </td>

      {/* Estado */}
      <td className="px-4 py-3">
        <EstadoBadge estado={rowState.rejected ? 'Rechazado' : estadoNombre} />
      </td>

      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          {/* Enriquecer */}
          <button
            onClick={onEnrich}
            disabled={rowState.enriching || rowState.rejected || !!rowState.enrichResult}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors disabled:opacity-40 whitespace-nowrap"
            title={!pub.doi ? 'Sin DOI: el enriquecimiento puede no encontrar datos' : 'Enriquecer desde fuentes externas'}
          >
            {rowState.enriching ? (
              <FiLoader size={10} className="animate-spin" />
            ) : (
              <FiZap size={10} />
            )}
            Enriquecer
          </button>

          {/* Rechazar */}
          {!rowState.rejected && estadoNombre !== 'Rechazado' && (
            <button
              onClick={onReject}
              disabled={rowState.rejecting || rowState.enriching}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition-colors disabled:opacity-40"
            >
              {rowState.rejecting ? (
                <FiLoader size={10} className="animate-spin" />
              ) : (
                <FiX size={10} />
              )}
              Rechazar
            </button>
          )}

          {/* Ver detalle */}
          <a
            href={`/productos/${pub.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            title="Ver detalle"
          >
            <FiExternalLink size={12} />
          </a>
        </div>
      </td>
    </tr>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────

export default function OrphanPublicationsPage() {
  const navigate = useNavigate();

  const [pubs, setPubs] = useState<PublicationRead[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [rowStates, setRowStates] = useState<Record<number, RowState>>({});

  const [toasts, setToasts] = useState<Array<{ id: number; type: 'success' | 'error'; msg: string }>>([]);
  const addToast = (type: 'success' | 'error', msg: string) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, type, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  };

  const setRowState = (id: number, patch: Partial<RowState>) => {
    setRowStates((prev) => ({
      ...prev,
      [id]: { enriching: false, rejecting: false, ...prev[id], ...patch },
    }));
  };

  const loadPage = useCallback(async (p: number) => {
    setLoading(true);
    setError(null);
    try {
      const data: PublicationsPaginatedResponse = await api.getOrphanPublications({
        page: p,
        page_size: PAGE_SIZE,
      });
      setPubs(data.items);
      setTotal(data.total);
      setPage(p);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar publicaciones');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPage(1);
  }, [loadPage]);

  const handleEnrich = async (pub: PublicationRead) => {
    setRowState(pub.id, { enriching: true });
    try {
      const result = await api.enrichPublication(pub.id);
      const changes = result?.enrichment?.total_changes ?? 0;
      const msg = changes > 0
        ? `${changes} campo(s) actualizados`
        : 'Sin cambios nuevos';
      setRowState(pub.id, { enriching: false, enrichResult: msg });
      addToast('success', `Publicación ${pub.id} enriquecida: ${msg}`);
    } catch (err) {
      setRowState(pub.id, { enriching: false });
      addToast('error', err instanceof Error ? err.message : 'No se pudo enriquecer');
    }
  };

  const handleReject = async (pub: PublicationRead) => {
    setRowState(pub.id, { rejecting: true });
    try {
      await api.updatePublicationEstadoStr(pub.id, 'Rechazado');
      setRowState(pub.id, { rejecting: false, rejected: true });
      addToast('success', `Publicación ${pub.id} rechazada`);
    } catch (err) {
      setRowState(pub.id, { rejecting: false });
      addToast('error', err instanceof Error ? err.message : 'No se pudo rechazar');
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const hasDoi = pubs.filter((p) => p.doi).length;
  const noDoi = pubs.length - hasDoi;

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
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Canónicos huérfanos
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Publicaciones canónicas sin registros fuente vinculados
          </p>
        </div>
        <button
          onClick={() => loadPage(page)}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <FiRefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Actualizar
        </button>
      </div>

      {/* Summary bar */}
      {!loading && pubs.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-violet-50 border border-violet-200 rounded-xl px-4 py-3">
            <p className="text-2xl font-extrabold text-violet-700">{total}</p>
            <p className="text-xs font-semibold text-slate-600 mt-0.5">Total huérfanos</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3">
            <p className="text-2xl font-extrabold text-green-700">{hasDoi}</p>
            <p className="text-xs font-semibold text-slate-600 mt-0.5">Con DOI (más fácil)</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
            <p className="text-2xl font-extrabold text-slate-700">{noDoi}</p>
            <p className="text-xs font-semibold text-slate-600 mt-0.5">Sin DOI (difícil)</p>
          </div>
        </div>
      )}

      {/* Info note */}
      <div className="bg-violet-50 border border-violet-200 rounded-xl px-4 py-3 flex items-start gap-3">
        <FiLink size={14} className="text-violet-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-violet-700">
          Los canónicos con <strong>DOI</strong> pueden enriquecerse automáticamente desde OpenAlex o
          Scopus. Los que no tienen DOI requieren revisión manual o pueden rechazarse si el registro
          no es válido.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <FiAlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={16} />
          <div>
            <p className="text-sm font-semibold text-red-700">Error al cargar publicaciones</p>
            <p className="text-xs text-red-500 mt-0.5 font-mono">{error}</p>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm py-16 text-center">
          <FiLoader className="text-slate-300 mx-auto mb-3 animate-spin" size={28} />
          <p className="text-sm text-slate-400">Cargando publicaciones huérfanas...</p>
        </div>
      ) : pubs.length === 0 && !error ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm py-16 text-center">
          <FiCheckCircle className="text-emerald-400 mx-auto mb-3" size={32} />
          <p className="font-semibold text-slate-600">No hay canónicos huérfanos</p>
          <p className="text-sm text-slate-400 mt-1">Todos los canónicos tienen source records vinculados</p>
        </div>
      ) : pubs.length > 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Título / DOI
                  </th>
                  <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                    Año
                  </th>
                  <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    DOI
                  </th>
                  <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {pubs.map((pub) => (
                  <OrphanRow
                    key={pub.id}
                    pub={pub}
                    rowState={rowStates[pub.id] ?? { enriching: false, rejecting: false }}
                    onEnrich={() => handleEnrich(pub)}
                    onReject={() => handleReject(pub)}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
              <p className="text-xs text-slate-500">
                Página {page} de {totalPages} · {total} total
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => loadPage(page - 1)}
                  disabled={page === 1 || loading}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                >
                  <FiChevronLeft size={14} />
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (page <= 3) {
                    pageNum = i + 1;
                  } else if (page >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = page - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => loadPage(pageNum)}
                      disabled={loading}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${
                        pageNum === page
                          ? 'bg-blue-600 text-white'
                          : 'border border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => loadPage(page + 1)}
                  disabled={page === totalPages || loading}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                >
                  <FiChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
