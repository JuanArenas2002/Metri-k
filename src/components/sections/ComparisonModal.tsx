import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FiX, FiExternalLink, FiLoader, FiCheck, FiMinus, FiArrowRight } from 'react-icons/fi';
import { api } from '../../services/api';
import type { ActionItem, PublicationDetailRead } from '../../types';

// ── Score normalisation (API returns 0-1 OR 0-100) ────────────────────────────

function normaliseScore(raw: number | null): number | null {
  if (raw === null) return null;
  return raw > 1 ? raw / 100 : raw;
}

function scoreLabel(pct: number): { text: string; color: string } {
  if (pct >= 92) return { text: 'Alta confianza', color: '#16a34a' };
  if (pct >= 80) return { text: 'Revisar',        color: '#d97706' };
  return              { text: 'Baja confianza',  color: '#dc2626' };
}

// ── Field comparison ──────────────────────────────────────────────────────────

type Match = 'exact' | 'close' | 'differ' | 'missing';

function compareStrings(a: string | number | null | undefined, b: string | number | null | undefined): Match {
  if (a == null || a === '' || b == null || b === '') return 'missing';
  const norm = (v: string | number) => String(v).toLowerCase().trim().replace(/\s+/g, ' ');
  const na = norm(a), nb = norm(b);
  if (na === nb) return 'exact';
  if (na.slice(0, 40) === nb.slice(0, 40)) return 'close';
  return 'differ';
}

const MatchIcon: React.FC<{ match: Match }> = ({ match }) => {
  if (match === 'exact') return <FiCheck size={11} color="#16a34a" title="Coincide exactamente" />;
  if (match === 'close') return <FiMinus size={11} color="#d97706" title="Similar" />;
  if (match === 'differ') return <FiArrowRight size={11} color="#dc2626" title="Difiere" />;
  return <span className="text-slate-300 text-[10px]">—</span>;
};

// ── Field row ─────────────────────────────────────────────────────────────────

const FieldPair: React.FC<{
  label: string;
  external: React.ReactNode;
  canonical: React.ReactNode;
  match?: Match;
}> = ({ label, external, canonical, match }) => (
  <div className="grid grid-cols-[1fr_1fr] gap-x-6 py-2.5 border-b border-slate-100 last:border-0">
    <div>
      <div className="text-[10px] text-slate-400 mb-0.5">{label}</div>
      <div className="text-[13px] text-slate-700 leading-snug">{external}</div>
    </div>
    <div>
      <div className="text-[10px] text-slate-400 mb-0.5 flex items-center gap-1">
        Canónico {match && <MatchIcon match={match} />}
      </div>
      <div className="text-[13px] text-slate-700 leading-snug">{canonical}</div>
    </div>
  </div>
);

// ── Source label map ──────────────────────────────────────────────────────────

const SOURCE_LABEL: Record<string, string> = {
  scopus: 'Scopus', openalex: 'OpenAlex', wos: 'WoS',
  cvlac: 'CvLAC', datos_abiertos: 'Datos Ab.',
};

// ── Props ─────────────────────────────────────────────────────────────────────

export interface ComparisonModalProps {
  item: ActionItem | null;
  isOpen: boolean;
  onClose: () => void;
  resolving: boolean;
  onResolve: (item: ActionItem, action: 'link' | 'reject' | 'reset_pending', canonicalId?: number) => void;
  onNavigate: (id: number) => void;
}

// ── Component ─────────────────────────────────────────────────────────────────

const ComparisonModal: React.FC<ComparisonModalProps> = ({
  item, isOpen, onClose, resolving, onResolve, onNavigate,
}) => {
  const [mounted,  setMounted]  = useState(false);
  const [visible,  setVisible]  = useState(false);
  const [pub,      setPub]      = useState<PublicationDetailRead | null>(null);
  const [loading,  setLoading]  = useState(false);

  // Mount / unmount animation
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    if (isOpen) {
      setMounted(true);
      requestAnimationFrame(() => setVisible(true));
    } else if (mounted) {
      setVisible(false);
      t = setTimeout(() => { setMounted(false); setPub(null); }, 240);
    }
    return () => clearTimeout(t);
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch canonical on open
  useEffect(() => {
    if (!isOpen || !item?.suggested_canonical_id) { setPub(null); return; }
    setLoading(true);
    api.getPublicationById(item.suggested_canonical_id)
      .then(setPub)
      .catch(() => setPub(null))
      .finally(() => setLoading(false));
  }, [isOpen, item?.suggested_canonical_id]);

  // Keyboard
  useEffect(() => {
    if (!isOpen) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [isOpen, onClose]);

  // Scroll lock
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!mounted || !item) return null;

  const rawScore = normaliseScore(item.match_score);
  const pct      = rawScore !== null ? Math.round(rawScore * 100) : null;
  const { text: scoreText, color: scoreColor } = pct !== null ? scoreLabel(pct) : { text: '', color: '#94a3b8' };
  const srcLabel = SOURCE_LABEL[item.source_name?.toLowerCase()] ?? item.source_name;

  const titleMatch = compareStrings(item.title, pub?.title);
  const doiMatch   = compareStrings(item.doi,   pub?.doi ?? item.suggested_canonical_doi);
  const yearMatch  = compareStrings(item.publication_year, pub?.publication_year);

  const modal = (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 flex items-end sm:items-center justify-center"
      style={{
        zIndex: 200,
        background: `rgba(15,23,42,${visible ? 0.65 : 0})`,
        transition: 'background 240ms ease',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-white w-full flex flex-col overflow-hidden"
        style={{
          maxWidth: 'min(1020px, 100vw)',
          maxHeight: '94vh',
          borderRadius: 'clamp(0px, (100vw - 640px) * 999, 16px) clamp(0px, (100vw - 640px) * 999, 16px) 0 0',
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 240ms ease, transform 240ms ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide shrink-0">
              {srcLabel} · #{item.id}
            </span>
            {pct !== null && (
              <span className="text-[12px] font-bold" style={{ color: scoreColor }}>
                {pct}% — {scoreText}
              </span>
            )}
          </div>
          <button type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors flex-shrink-0 ml-4 cursor-pointer"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Score bar */}
        {pct !== null && (
          <div className="px-6 pb-4 flex-shrink-0">
            <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, background: scoreColor }}
              />
            </div>
          </div>
        )}

        <div className="border-t border-slate-100 flex-shrink-0" />

        {/* Body — two columns */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row min-h-0">

          {/* Left — external record */}
          <div className="flex-1 overflow-y-auto px-6 py-5 md:border-r border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-4">
              Registro externo
            </p>

            <h3 className="text-[15px] font-bold text-slate-900 leading-snug mb-5">
              {item.title}
            </h3>

            <div className="space-y-0">
              <FieldPair
                label="DOI"
                external={
                  item.doi
                    ? <a href={`https://doi.org/${item.doi}`} target="_blank" rel="noopener noreferrer"
                        className="text-blue-600 hover:underline inline-flex items-center gap-1">
                        {item.doi} <FiExternalLink size={9} />
                      </a>
                    : <span className="text-slate-300">—</span>
                }
                canonical={
                  pub?.doi
                    ? <a href={`https://doi.org/${pub.doi}`} target="_blank" rel="noopener noreferrer"
                        className="text-blue-600 hover:underline inline-flex items-center gap-1">
                        {pub.doi} <FiExternalLink size={9} />
                      </a>
                    : <span className="text-slate-300">{pub === null && !loading ? '—' : ''}</span>
                }
                match={doiMatch}
              />

              <FieldPair
                label="Año"
                external={<span>{item.publication_year ?? '—'}</span>}
                canonical={<span>{pub?.publication_year ?? (loading ? '' : '—')}</span>}
                match={yearMatch}
              />

              <FieldPair
                label="Fuente"
                external={<span className="font-medium">{srcLabel}</span>}
                canonical={
                  pub?.sources?.length
                    ? <span>{pub.sources.map(s => SOURCE_LABEL[s] ?? s).join(' · ')}</span>
                    : <span className="text-slate-300">—</span>
                }
              />
            </div>

            {item.resolve_hint && (
              <p className="mt-5 text-[11px] text-slate-400 italic leading-relaxed border-l-2 border-slate-200 pl-3">
                {item.resolve_hint}
              </p>
            )}

            {item.doi && (
              <a
                href={`https://doi.org/${item.doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-5 text-[12px] text-blue-600 hover:underline font-medium"
              >
                Ver en {srcLabel} <FiExternalLink size={10} />
              </a>
            )}
          </div>

          {/* Right — canonical */}
          <div className="flex-1 overflow-y-auto px-6 py-5 bg-slate-50/40">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                Publicación canónica{item.suggested_canonical_id ? ` #${item.suggested_canonical_id}` : ''}
              </p>
              {item.suggested_canonical_id && (
                <button type="button"
                  onClick={() => { onClose(); onNavigate(item.suggested_canonical_id!); }}
                  className="text-[11px] text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  Ver detalle <FiExternalLink size={9} />
                </button>
              )}
            </div>

            {!item.suggested_canonical_id ? (
              <div className="py-12 text-center">
                <p className="text-sm text-slate-400">Sin canónico sugerido</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  El motor no encontró un candidato. Se creará uno nuevo si se acepta.
                </p>
              </div>
            ) : loading ? (
              <div className="flex items-center gap-2 text-[12px] text-slate-400 py-4">
                <FiLoader size={13} className="animate-spin" /> Cargando publicación…
              </div>
            ) : pub ? (
              <>
                <h3 className="text-[15px] font-bold text-slate-900 leading-snug mb-1">
                  {pub.title}
                  {' '}
                  <MatchIcon match={titleMatch} />
                </h3>

                {pub.source_journal && (
                  <p className="text-[12px] text-slate-500 mb-5">{pub.source_journal}</p>
                )}

                <div className="space-y-0">
                  {pub.publication_type && (
                    <FieldPair
                      label="Tipo"
                      external={<span className="text-slate-300">—</span>}
                      canonical={<span>{pub.publication_type}</span>}
                    />
                  )}

                  <FieldPair
                    label="Citas"
                    external={<span className="text-slate-300">—</span>}
                    canonical={
                      <span className="font-semibold text-slate-800">{pub.citation_count}</span>
                    }
                  />

                  {pub.is_open_access != null && (
                    <FieldPair
                      label="Acceso"
                      external={<span className="text-slate-300">—</span>}
                      canonical={
                        <span style={{ color: pub.is_open_access ? '#16a34a' : '#64748b' }}>
                          {pub.is_open_access ? 'Abierto' : 'Restringido'}
                        </span>
                      }
                    />
                  )}
                </div>

                {pub.authors && pub.authors.length > 0 && (
                  <div className="mt-5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-2">
                      Autores ({pub.authors.length})
                    </p>
                    <div className="space-y-1">
                      {pub.authors.slice(0, 7).map((a) => (
                        <div key={a.author_id} className="flex items-center gap-2 text-[12px]">
                          <span className="text-slate-300 w-4 text-right tabular-nums text-[10px]">
                            {a.author_position}.
                          </span>
                          <span className={a.is_institutional ? 'font-semibold text-slate-800' : 'text-slate-600'}>
                            {a.author_name}
                          </span>
                          {a.is_institutional && (
                            <span className="text-[9px] font-bold text-blue-500 bg-blue-50 px-1 rounded">
                              UPC
                            </span>
                          )}
                        </div>
                      ))}
                      {pub.authors.length > 7 && (
                        <p className="text-[11px] text-slate-400 pl-6">
                          +{pub.authors.length - 7} autores más
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {pub.sources && pub.sources.length > 0 && (
                  <div className="mt-5 pt-5 border-t border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-2">
                      También indexado en
                    </p>
                    <p className="text-[12px] text-slate-600">
                      {pub.sources.map(s => SOURCE_LABEL[s] ?? s).join(' · ')}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <p className="text-[12px] text-slate-400 py-4">No se pudo cargar la publicación.</p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-white flex-shrink-0">
          <button type="button"
            onClick={() => { onResolve(item, 'reset_pending'); onClose(); }}
            disabled={resolving}
            className="text-[12px] font-medium text-slate-500 hover:text-slate-700 transition-colors disabled:opacity-40 cursor-pointer"
          >
            ↺ Re-procesar
          </button>

          <div className="flex items-center gap-2">
            <button type="button"
              onClick={() => { onResolve(item, 'reject'); onClose(); }}
              disabled={resolving}
              className="px-4 py-2 text-[13px] font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-40 cursor-pointer"
            >
              Rechazar
            </button>

            {item.suggested_canonical_id && (
              <button type="button"
                onClick={() => { onResolve(item, 'link', item.suggested_canonical_id!); onClose(); }}
                disabled={resolving}
                className="flex items-center gap-2 px-5 py-2 text-[13px] font-bold text-white rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
                style={{ background: '#1d4ed8' }}
              >
                {resolving
                  ? <FiLoader size={13} className="animate-spin" />
                  : <FiCheck size={13} />
                }
                Vincular #{item.suggested_canonical_id}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
};

export default ComparisonModal;
