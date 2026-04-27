import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { PublicationDetailRead, FieldConflictsMap } from '../types';
import ModalOverlay from '../components/ui/ModalOverlay';
import {
  FiArrowLeft,
  FiAlertTriangle,
  FiSearch,
  FiLoader,
  FiCheckCircle,
  FiAlertCircle,
  FiExternalLink,
  FiX,
} from 'react-icons/fi';

// ── Constants ──────────────────────────────────────────────────────────────────

const ESTADO_CONFIG: Record<string, { bg: string; text: string; border: string }> = {
  Avalado:   { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  Revisión:  { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200' },
  Rechazado: { bg: 'bg-red-50',     text: 'text-red-700',     border: 'border-red-200' },
};

const MAX_SCAN = 300;

// ── Types ─────────────────────────────────────────────────────────────────────

interface ConflictResult {
  id: number;
  title: string;
  doi?: string | null;
  year?: number | null;
  estado?: string | null;
  field_conflicts: FieldConflictsMap;
}

// ── Sub-components ────────────────────────────────────────────────────────────

const EstadoBadge: React.FC<{ estado?: string | null }> = ({ estado }) => {
  const cfg = estado ? (ESTADO_CONFIG[estado] ?? ESTADO_CONFIG['Revisión']) : null;
  if (!cfg || !estado) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500 border border-slate-200">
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

const ConflictFieldRow: React.FC<{ fieldName: string; sources: Record<string, string> }> = ({
  fieldName, sources,
}) => {
  const entries = Object.entries(sources);
  return (
    <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-xs">
      <p className="font-bold text-amber-800 mb-2 uppercase tracking-wide text-[10px]">
        Campo: {fieldName}
      </p>
      <div className="space-y-1">
        {entries.map(([source, value]) => (
          <div key={source} className="flex items-start gap-2">
            <span className="flex-shrink-0 px-1.5 py-0.5 rounded bg-amber-200 text-amber-800 font-mono text-[10px] font-bold">
              {source}
            </span>
            <span className="text-slate-700 font-mono break-all">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Detail Modal ──────────────────────────────────────────────────────────────

const DetailModal: React.FC<{
  pub: ConflictResult | null;
  isOpen: boolean;
  onClose: () => void;
  onMarkRevision: (id: number) => Promise<void>;
  marking: boolean;
}> = ({ pub, isOpen, onClose, onMarkRevision, marking }) => {
  if (!pub) return null;
  const conflictEntries = Object.entries(pub.field_conflicts);

  return (
    <ModalOverlay
      isOpen={isOpen}
      onClose={onClose}
      title={`Conflictos — ID ${pub.id}`}
      subtitle={pub.title}
      maxWidth="min(700px, 95vw)"
      locked={marking}
    >
      <div className="space-y-4">
        {/* Meta */}
        <div className="flex items-center gap-3 flex-wrap">
          <EstadoBadge estado={pub.estado} />
          {pub.doi && (
            <a
              href={`https://doi.org/${pub.doi}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-500 hover:underline font-mono flex items-center gap-1"
            >
              {pub.doi} <FiExternalLink size={10} />
            </a>
          )}
          {pub.year && <span className="text-xs text-slate-500">{pub.year}</span>}
        </div>

        {/* Conflict fields */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {conflictEntries.length} campo(s) en conflicto
          </p>
          {conflictEntries.map(([field, sources]) => (
            <ConflictFieldRow key={field} fieldName={field} sources={sources} />
          ))}
        </div>

        {/* Action */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <p className="text-xs text-slate-400">
            El valor actual del canónico corresponde a la primera fuente ingestada.
          </p>
          <div className="flex items-center gap-2">
            {pub.estado !== 'Revisión' && (
              <button
                onClick={() => onMarkRevision(pub.id)}
                disabled={marking}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white transition-colors disabled:opacity-50"
              >
                {marking ? <FiLoader size={11} className="animate-spin" /> : <FiAlertTriangle size={11} />}
                Marcar en Revisión
              </button>
            )}
            <a
              href={`/productos/${pub.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              <FiExternalLink size={11} /> Ver detalle
            </a>
          </div>
        </div>
      </div>
    </ModalOverlay>
  );
};

// ── Row ───────────────────────────────────────────────────────────────────────

const ConflictRow: React.FC<{
  item: ConflictResult;
  onSelect: () => void;
}> = ({ item, onSelect }) => {
  const conflictFields = Object.keys(item.field_conflicts);

  return (
    <tr
      className="hover:bg-amber-50/40 transition-colors cursor-pointer border-b border-slate-100"
      onClick={onSelect}
    >
      <td className="px-4 py-3">
        <p className="text-sm font-semibold text-slate-800 line-clamp-2 leading-snug">
          {item.title}
        </p>
        {item.doi && (
          <p className="text-[11px] text-blue-500 font-mono mt-0.5">{item.doi}</p>
        )}
      </td>
      <td className="px-4 py-3 text-sm text-slate-500 whitespace-nowrap">
        {item.year ?? '—'}
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1">
          {conflictFields.map((f) => (
            <span
              key={f}
              className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200"
            >
              {f}
            </span>
          ))}
        </div>
      </td>
      <td className="px-4 py-3">
        <EstadoBadge estado={item.estado} />
      </td>
      <td className="px-4 py-3 text-right">
        <button
          onClick={(e) => { e.stopPropagation(); onSelect(); }}
          className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
          title="Ver conflictos"
        >
          <FiExternalLink size={13} />
        </button>
      </td>
    </tr>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────

export default function FieldConflictsPage() {
  const navigate = useNavigate();

  const [scanning, setScanning] = useState(false);
  const [scanDone, setScanDone] = useState(false);
  const [progress, setProgress] = useState({ scanned: 0, total: 0 });
  const [results, setResults] = useState<ConflictResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef(false);

  const [selectedPub, setSelectedPub] = useState<ConflictResult | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [marking, setMarking] = useState(false);

  const [toasts, setToasts] = useState<Array<{ id: number; type: 'success' | 'error'; msg: string }>>([]);
  const addToast = (type: 'success' | 'error', msg: string) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, type, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  };

  const startScan = async () => {
    abortRef.current = false;
    setScanning(true);
    setScanDone(false);
    setResults([]);
    setError(null);

    try {
      // First, get total count
      const firstPage = await api.getPublications({ page: 1, page_size: 1 });
      const total = Math.min(firstPage.total, MAX_SCAN);
      const pageSize = 20;
      const pages = Math.ceil(total / pageSize);
      setProgress({ scanned: 0, total });

      let scanned = 0;
      const found: ConflictResult[] = [];

      for (let p = 1; p <= pages; p++) {
        if (abortRef.current) break;

        // Fetch a page of publications
        const listPage = await api.getPublications({ page: p, page_size: pageSize });
        const items: Array<{ id: number }> = listPage.items;

        // Fetch each detail concurrently (batches of 5)
        const CONCURRENCY = 5;
        for (let i = 0; i < items.length; i += CONCURRENCY) {
          if (abortRef.current) break;
          const batch = items.slice(i, i + CONCURRENCY);
          const details = await Promise.allSettled(
            batch.map((item) => api.getPublicationById(item.id))
          );
          details.forEach((res) => {
            if (res.status === 'fulfilled') {
              const d = res.value as PublicationDetailRead;
              if (
                d.field_conflicts &&
                typeof d.field_conflicts === 'object' &&
                Object.keys(d.field_conflicts).length > 0
              ) {
                found.push({
                  id: d.id,
                  title: d.title,
                  doi: d.doi,
                  year: d.publication_year,
                  estado: (d.estado as { nombre?: string } | null)?.nombre ?? null,
                  field_conflicts: d.field_conflicts as FieldConflictsMap,
                });
              }
              scanned++;
            }
          });
          setProgress({ scanned, total });
          setResults([...found]);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error durante el escaneo');
    } finally {
      setScanning(false);
      setScanDone(true);
    }
  };

  const stopScan = () => {
    abortRef.current = true;
  };

  const handleMarkRevision = async (id: number) => {
    setMarking(true);
    try {
      await api.updatePublicationEstadoStr(id, 'Revisión');
      setResults((prev) =>
        prev.map((r) => (r.id === id ? { ...r, estado: 'Revisión' } : r))
      );
      if (selectedPub?.id === id) {
        setSelectedPub((p) => (p ? { ...p, estado: 'Revisión' } : p));
      }
      addToast('success', `Publicación ${id} marcada en Revisión`);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'No se pudo actualizar');
    } finally {
      setMarking(false);
    }
  };

  const pct = progress.total > 0 ? Math.round((progress.scanned / progress.total) * 100) : 0;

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

      {/* Detail modal */}
      <DetailModal
        pub={selectedPub}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onMarkRevision={handleMarkRevision}
        marking={marking}
      />

      {/* Back */}
      <button
        onClick={() => navigate('/calidad')}
        className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <FiArrowLeft size={16} /> Calidad de Datos
      </button>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Conflictos de campos
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Publicaciones canónicas con valores contradictorios entre fuentes (DOI, open access)
        </p>
      </div>

      {/* Scan panel */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-700 mb-1">
              Análisis de conflictos
            </p>
            <p className="text-xs text-slate-500">
              Escanea hasta {MAX_SCAN} publicaciones obteniendo el detalle de cada una para
              detectar el campo <code className="font-mono bg-slate-100 px-1 rounded">field_conflicts</code>.
              El proceso puede tomar 30–90 segundos.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {scanning ? (
              <button
                onClick={stopScan}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-slate-200 hover:bg-slate-300 text-slate-700 transition-colors"
              >
                <FiX size={14} /> Detener
              </button>
            ) : (
              <button
                onClick={startScan}
                className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-bold bg-amber-500 hover:bg-amber-600 text-white transition-colors"
              >
                <FiSearch size={14} /> Iniciar escaneo
              </button>
            )}
          </div>
        </div>

        {/* Progress bar */}
        {(scanning || (scanDone && progress.total > 0)) && (
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                {scanning ? 'Escaneando...' : 'Completado'} {progress.scanned}/{progress.total} publicaciones
              </span>
              <span className="font-bold text-amber-600">{pct}%</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-500 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            {results.length > 0 && (
              <p className="text-xs text-amber-700 font-semibold">
                {results.length} conflicto(s) encontrado(s)
              </p>
            )}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <FiAlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={16} />
          <div>
            <p className="text-sm font-semibold text-red-700">Error durante el escaneo</p>
            <p className="text-xs text-red-500 mt-0.5 font-mono">{error}</p>
          </div>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiAlertTriangle size={14} className="text-amber-500" />
              <span className="text-sm font-bold text-slate-700">
                {results.length} publicación(es) con conflictos
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Haz clic en una fila para ver el detalle
            </p>
          </div>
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
                    Campos en conflicto
                  </th>
                  <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {results.map((item) => (
                  <ConflictRow
                    key={item.id}
                    item={item}
                    onSelect={() => {
                      setSelectedPub(item);
                      setModalOpen(true);
                    }}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty state after scan */}
      {scanDone && results.length === 0 && !error && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm py-16 text-center">
          <FiCheckCircle className="text-emerald-400 mx-auto mb-3" size={32} />
          <p className="font-semibold text-slate-600">
            No se detectaron conflictos de campos
          </p>
          <p className="text-sm text-slate-400 mt-1">
            En las {progress.scanned} publicaciones escaneadas
          </p>
        </div>
      )}

      {/* Initial state */}
      {!scanning && !scanDone && results.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-8 text-center">
          <FiAlertTriangle className="text-amber-400 mx-auto mb-3" size={28} />
          <p className="text-sm font-semibold text-amber-700">
            Inicia el escaneo para detectar conflictos
          </p>
          <p className="text-xs text-amber-600 mt-1">
            Se compararán los valores de <strong>doi</strong> e <strong>is_open_access</strong> entre fuentes
          </p>
        </div>
      )}
    </div>
  );
}
