import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { PublicationDetailRead, EstadoCatalog, ExternalRecord, PublicationAuthor } from '../types';
import CitationsBadge from '../components/common/CitationsBadge';
import { useEnrichByDoi } from '../hooks';
import {
  FiArrowLeft,
  FiExternalLink,
  FiCheckCircle,
  FiEye,
  FiXCircle,
  FiCircle,
  FiAlertCircle,
  FiLoader,
  FiChevronDown,
  FiUnlock,
  FiLock,
  FiAlertTriangle,
  FiUser,
  FiRefreshCw,
} from 'react-icons/fi';

// ── Constants ──────────────────────────────────────────────────────────────────

const SOURCE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  openalex:       { bg: 'rgba(59,130,246,0.08)',  text: '#1D4ED8',  border: 'rgba(59,130,246,0.25)' },
  scopus:         { bg: 'rgba(249,115,22,0.08)',  text: '#C2410C',  border: 'rgba(249,115,22,0.25)' },
  wos:            { bg: 'rgba(14,165,233,0.08)',  text: '#0369A1',  border: 'rgba(14,165,233,0.25)' },
  cvlac:          { bg: 'rgba(239,68,68,0.08)',   text: '#B91C1C',  border: 'rgba(239,68,68,0.25)'  },
  datos_abiertos: { bg: 'rgba(16,185,129,0.08)',  text: '#065F46',  border: 'rgba(16,185,129,0.25)' },
};

const EXTERNAL_RECORD_STATUS: Record<string, { label: string; bg: string; text: string; border: string; icon: React.ReactNode }> = {
  matched:       { label: 'Vinculado',       bg: 'rgba(22,163,74,0.08)',  text: '#15803D',  border: 'rgba(22,163,74,0.25)',  icon: <FiCheckCircle size={11} /> },
  new_canonical: { label: 'Nuevo canónico',  bg: 'rgba(59,130,246,0.08)', text: '#1D4ED8',  border: 'rgba(59,130,246,0.25)', icon: <FiCheckCircle size={11} /> },
  manual_review: { label: 'Revisión manual', bg: 'rgba(220,38,38,0.08)',  text: '#B91C1C',  border: 'rgba(220,38,38,0.25)',  icon: <FiAlertCircle size={11} /> },
  pending:       { label: 'Pendiente',       bg: 'rgba(245,158,11,0.08)', text: '#B45309',  border: 'rgba(245,158,11,0.25)', icon: <FiAlertTriangle size={11} /> },
  rejected:      { label: 'Rechazado',       bg: 'rgba(203,213,225,0.3)', text: '#64748B',  border: 'rgba(203,213,225,0.5)', icon: <FiXCircle size={11} /> },
};

interface EstadoMeta { bg: string; text: string; border: string; icon: React.ReactNode }

const ESTADO_CONFIG: Record<string, EstadoMeta> = {
  avalado:   { bg: 'rgba(22,163,74,0.08)',  text: '#15803D', border: 'rgba(22,163,74,0.25)',  icon: <FiCheckCircle size={13} /> },
  revision:  { bg: 'rgba(245,158,11,0.08)', text: '#B45309', border: 'rgba(245,158,11,0.25)', icon: <FiEye size={13} /> },
  rechazado: { bg: 'rgba(220,38,38,0.08)',  text: '#B91C1C', border: 'rgba(220,38,38,0.25)',  icon: <FiXCircle size={13} /> },
};

function normalizeKey(val: string) {
  return val.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// ── External source URL builder ────────────────────────────────────────────────

function buildExternalSourceUrl(sourceName: string, sourceId: string, doi?: string): string | undefined {
  const name = sourceName.toLowerCase().replace(/[_\s]/g, '');
  if (name === 'openalex') {
    const id = sourceId.replace(/^W/i, '');
    return `https://openalex.org/W${id}`;
  }
  if (name === 'scopus') {
    return `https://www.scopus.com/record/display.uri?eid=${sourceId}`;
  }
  if (name === 'wos' || name === 'webofscience' || name === 'webscience') {
    return `https://www.webofscience.com/wos/woscc/full-record/${sourceId}`;
  }
  if (name === 'cvlac') {
    // CvLAC IDs are typically numeric
    const numId = sourceId.replace(/\D/g, '');
    if (numId) return `https://scienti.minciencias.gov.co/cvlac/visualizador/generarCurriculoCv.do?cod_rh=${numId}`;
  }
  // For otros_abiertos / datos_abiertos / unknown: fall back to DOI
  if (doi) return `https://doi.org/${doi}`;
  return undefined;
}

// ── Validate source URL (detect internal/broken links) ────────────────────────

function getValidSourceUrl(url?: string, doi?: string, fallbackFn?: () => string | undefined): string | undefined {
  if (url && /^https?:\/\//i.test(url)) return url;
  if (fallbackFn) return fallbackFn();
  if (doi) return `https://doi.org/${doi}`;
  return undefined;
}

function getEstadoMeta(nombre?: string | null): EstadoMeta | null {
  if (!nombre || nombre === 'Desconocido') return null;
  const key = normalizeKey(nombre);
  return ESTADO_CONFIG[key] ?? ESTADO_CONFIG[Object.keys(ESTADO_CONFIG).find(k => key.includes(k)) ?? ''] ?? null;
}

// ── Source chip ────────────────────────────────────────────────────────────────

const SourceChip: React.FC<{ source: string; url?: string }> = ({ source, url }) => {
  const cfg = SOURCE_COLORS[source] ?? { bg: 'rgba(203,213,225,0.3)', text: '#475569', border: 'rgba(203,213,225,0.5)' };
  const style = { background: cfg.bg, color: cfg.text, border: `1px solid ${cfg.border}` };
  const baseClass = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold';
  if (url) return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`${baseClass} transition-shadow hover:shadow-sm`} style={style}>
      {source} <FiExternalLink size={9} />
    </a>
  );
  return <span className={baseClass} style={style}>{source}</span>;
};

// ── ExternalRecord status badge ────────────────────────────────────────────────

const RecordStatusBadge: React.FC<{ status: ExternalRecord['status'] }> = ({ status }) => {
  const cfg = EXTERNAL_RECORD_STATUS[status] ?? {
    label: status, bg: 'rgba(203,213,225,0.3)', text: '#64748B', border: 'rgba(203,213,225,0.5)', icon: <FiCircle size={11} />,
  };
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold"
      style={{ background: cfg.bg, color: cfg.text, border: `1px solid ${cfg.border}` }}
    >
      {cfg.icon} {cfg.label}
    </span>
  );
};

// ── Estado selector dropdown ───────────────────────────────────────────────────

const EstadoDropdown: React.FC<{
  currentNombre?: string | null;
  estados: EstadoCatalog[];
  busy: boolean;
  onSelect: (estado: EstadoCatalog) => void;
}> = ({ currentNombre, estados, busy, onSelect }) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const meta = getEstadoMeta(currentNombre);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('scroll', close, true);
    };
  }, [open]);

  const handleOpen = () => {
    if (busy || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setPos({ top: rect.bottom + 4, left: rect.left });
    setOpen(v => !v);
  };

  return (
    <>
      <button
        ref={btnRef}
        onClick={handleOpen}
        disabled={busy}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 focus:outline-none cursor-pointer"
        style={
          busy
            ? { background: 'rgba(203,213,225,0.3)', color: '#94A3B8', border: '1px solid rgba(203,213,225,0.5)' }
            : meta
            ? { background: meta.bg, color: meta.text, border: `1px solid ${meta.border}` }
            : { background: 'rgba(203,213,225,0.25)', color: '#64748B', border: '1px solid rgba(203,213,225,0.5)' }
        }
      >
        {busy ? <FiLoader size={13} className="animate-spin" /> : meta?.icon ?? <FiCircle size={13} />}
        <span>{busy ? 'Guardando...' : (currentNombre ?? 'Sin estado')}</span>
        {!busy && <FiChevronDown size={12} className="opacity-50" />}
      </button>

      {open && (
        <div
          onMouseDown={e => e.stopPropagation()}
          style={{
            position: 'fixed', top: pos.top, left: pos.left, zIndex: 9999,
            background: 'rgba(255,255,255,0.96)',
            border: '1px solid rgba(203,213,225,0.6)',
            borderRadius: '0.75rem',
            boxShadow: '0 8px 32px rgba(15,23,42,0.16)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            width: '12rem',
            overflow: 'hidden',
          }}
        >
          <p className="px-3 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: '#94A3B8' }}>
            Cambiar estado
          </p>
          {estados.map(e => {
            const m = getEstadoMeta(e.nombre);
            const isActive = normalizeKey(e.nombre) === normalizeKey(currentNombre ?? '');
            return (
              <button
                key={e.id}
                onClick={() => { setOpen(false); onSelect(e); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors text-left cursor-pointer"
                style={{ background: isActive ? 'rgba(240,245,255,0.8)' : 'transparent' }}
                onMouseEnter={e2 => { if (!isActive) (e2.currentTarget as HTMLElement).style.background = 'rgba(240,245,255,0.6)'; }}
                onMouseLeave={e2 => { if (!isActive) (e2.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                <span style={{ color: m?.text ?? '#94A3B8' }}>{m?.icon ?? <FiCircle size={14} />}</span>
                <span className="font-semibold flex-1" style={{ color: '#1E3A8A' }}>{e.nombre}</span>
                {isActive && <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#3B82F6' }} />}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
};

// ── Author row ─────────────────────────────────────────────────────────────────

const AuthorRow: React.FC<{ author: PublicationAuthor; pos: number }> = ({ author, pos }) => {
  const navigate = useNavigate();

  return (
    <tr
      className="transition-colors"
      style={{ borderBottom: '1px solid rgba(203,213,225,0.35)' }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(240,245,255,0.5)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
    >
      <td className="px-4 py-3 text-sm w-8" style={{ color: '#CBD5E1', fontFamily: "'Fira Code', monospace" }}>{pos + 1}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          {/* Name — clickable link to profile for institutional authors */}
          {author.is_institutional ? (
            <button
              onClick={() => navigate(`/investigador/${author.author_id}`)}
              className="text-sm font-semibold text-left transition-colors cursor-pointer hover:underline"
              style={{ color: '#1E40AF', background: 'none', border: 'none', padding: 0 }}
              title={`Ver perfil de ${author.author_name}`}
            >
              {author.author_name}
            </button>
          ) : (
            <span className="text-sm font-semibold" style={{ color: '#1E3A8A' }}>{author.author_name}</span>
          )}
          {author.is_institutional && (
            <span
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold flex-shrink-0"
              style={{ background: 'rgba(30,64,175,0.08)', color: '#1E40AF', border: '1px solid rgba(30,64,175,0.2)' }}
            >
              <FiUser size={8} /> Institucional
            </span>
          )}
        </div>
      </td>
      <td className="px-4 py-3 text-xs font-mono" style={{ color: '#64748B' }}>
        {author.orcid ? (
          <a href={author.profile_links?.orcid ?? `https://orcid.org/${author.orcid}`} target="_blank" rel="noopener noreferrer"
            style={{ color: '#16A34A' }} className="hover:underline">
            {author.orcid}
          </a>
        ) : '—'}
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1">
          {author.scopus_id && (
            <a href={author.profile_links?.scopus ?? `https://www.scopus.com/authid/detail.uri?authorId=${author.scopus_id}`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold transition-shadow hover:shadow-sm"
              style={{ background: 'rgba(249,115,22,0.08)', color: '#C2410C', border: '1px solid rgba(249,115,22,0.25)' }}>
              Scopus <FiExternalLink size={8} />
            </a>
          )}
          {author.openalex_id && (
            <a href={author.profile_links?.openalex ?? `https://openalex.org/authors/${author.openalex_id}`}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold transition-shadow hover:shadow-sm"
              style={{ background: 'rgba(59,130,246,0.08)', color: '#1D4ED8', border: '1px solid rgba(59,130,246,0.25)' }}>
              OpenAlex <FiExternalLink size={8} />
            </a>
          )}
        </div>
      </td>
    </tr>
  );
};

// ── Enrich Button ─────────────────────────────────────────────────────────────

const ENRICH_SOURCE_LABELS: Record<string, string> = {
  openalex: 'OpenAlex',
  scopus: 'Scopus',
  wos: 'Web of Science',
};

const FIELD_LABELS: Record<string, string> = {
  abstract: 'Resumen',
  keywords: 'Palabras clave',
  publisher: 'Editorial',
  page_range: 'Páginas',
  source_journal: 'Revista',
  citation_count: 'Citas',
  citations_by_source: 'Citas por fuente',
  is_open_access: 'Acceso abierto',
  language: 'Idioma',
  publication_type: 'Tipo',
  issn: 'ISSN',
};

function humanFields(keys: string[]) {
  return keys.map((k) => FIELD_LABELS[k] ?? k).join(', ');
}

const COMPARABLE_FIELDS = Object.keys(FIELD_LABELS);

function diffPublication(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
): { filled: string[]; updated: string[] } {
  const filled: string[] = [];
  const updated: string[] = [];
  for (const field of COMPARABLE_FIELDS) {
    const prev = before[field];
    const next = after[field];
    const hadValue = prev !== null && prev !== undefined && prev !== '';
    const hasValue = next !== null && next !== undefined && next !== '';
    if (!hasValue) continue;
    if (!hadValue) {
      filled.push(field);
    } else if (JSON.stringify(prev) !== JSON.stringify(next)) {
      updated.push(field);
    }
  }
  return { filled, updated };
}

function EnrichButton({
  doi,
  currentPub,
  onEnriched,
}: {
  doi: string;
  currentPub: Record<string, unknown>;
  onEnriched: (publication: Record<string, unknown>) => void;
}) {
  const { enrich, loading, result, error } = useEnrichByDoi();
  const [done, setDone] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [clientDiff, setClientDiff] = useState<{ filled: string[]; updated: string[] } | null>(null);

  async function handleClick() {
    const res = await enrich(doi);
    if (res?.publication) {
      setClientDiff(diffPublication(currentPub, res.publication));
      onEnriched(res.publication);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    }
  }

  const btnStyle: React.CSSProperties = done
    ? { background: 'rgba(22,163,74,0.08)', color: '#15803D', border: '1px solid rgba(22,163,74,0.25)', cursor: 'default' }
    : loading
    ? { background: 'rgba(203,213,225,0.3)', color: '#94A3B8', border: '1px solid rgba(203,213,225,0.5)', cursor: 'not-allowed' }
    : { background: 'rgba(59,130,246,0.08)', color: '#1D4ED8', border: '1px solid rgba(59,130,246,0.3)', cursor: 'pointer' };

  return (
    <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(203,213,225,0.4)' }}>
      <div className="flex items-center gap-3 flex-wrap">
        <button
          disabled={loading || done}
          onClick={handleClick}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
          style={btnStyle}
        >
          {loading && <><FiLoader size={12} className="animate-spin" /> Consultando fuentes...</>}
          {done && <><FiCheckCircle size={12} /> Actualizado</>}
          {!loading && !done && <><FiRefreshCw size={12} /> Actualizar desde fuentes</>}
        </button>

        {error && (
          <span className="text-xs font-semibold flex items-center gap-1" style={{ color: '#B91C1C' }}>
            <FiAlertCircle size={12} /> {error}
          </span>
        )}

        {result && !collapsed && (
          <button
            onClick={() => setCollapsed(true)}
            className="text-xs ml-auto"
            style={{ color: '#94A3B8' }}
          >
            Ocultar resultados
          </button>
        )}
        {result && collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            className="text-xs ml-auto flex items-center gap-1"
            style={{ color: '#64748B' }}
          >
            <FiChevronDown size={12} /> Ver resultados
          </button>
        )}
      </div>

      {result && !collapsed && (
        <div
          className="mt-3 rounded-xl overflow-hidden"
          style={{ border: '1px solid rgba(203,213,225,0.5)', background: 'rgba(248,250,252,0.8)' }}
        >
          {/* Plataformas */}
          <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(203,213,225,0.4)' }}>
            <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: '#94A3B8' }}>
              Plataformas consultadas
            </p>
            <div className="flex flex-col gap-1.5">
              {Object.entries(result.platforms).map(([key, plat]) => {
                const label = ENRICH_SOURCE_LABELS[key] ?? key;
                if (plat.error) {
                  return (
                    <div key={key} className="flex items-center gap-2 text-xs" style={{ color: '#B45309' }}>
                      <FiAlertTriangle size={12} />
                      <span className="font-semibold w-28">{label}</span>
                      <span>{plat.error}</span>
                    </div>
                  );
                }
                if (plat.found) {
                  return (
                    <div key={key} className="flex items-center gap-2 text-xs" style={{ color: '#15803D' }}>
                      <FiCheckCircle size={12} />
                      <span className="font-semibold w-28">{label}</span>
                      {plat.source_id && (
                        <span
                          className="px-1.5 py-0.5 rounded font-mono text-[10px]"
                          style={{ background: 'rgba(22,163,74,0.1)', color: '#15803D', border: '1px solid rgba(22,163,74,0.2)' }}
                        >
                          {plat.source_id}
                        </span>
                      )}
                      <span style={{ fontFamily: "'Fira Code', monospace" }}>{plat.citations} citas</span>
                    </div>
                  );
                }
                return (
                  <div key={key} className="flex items-center gap-2 text-xs" style={{ color: '#94A3B8' }}>
                    <FiXCircle size={12} />
                    <span className="font-semibold w-28">{label}</span>
                    <span>No encontrado</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Campos */}
          <div className="px-4 py-3" style={{ borderBottom: result.records_ingested > 0 ? '1px solid rgba(203,213,225,0.4)' : undefined }}>
            <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: '#94A3B8' }}>
              Campos actualizados
            </p>
            {(() => {
              const filled = clientDiff?.filled.length ? clientDiff.filled : (result.enrichment?.fields_filled ?? []);
              const updated = clientDiff?.updated.length ? clientDiff.updated : (result.enrichment?.fields_updated ?? []);
              const hasChanges = filled.length > 0 || updated.length > 0;
              if (!hasChanges) {
                return (
                  <p className="text-xs" style={{ color: '#94A3B8' }}>
                    Sin cambios — datos ya estaban completos
                  </p>
                );
              }
              return (
                <div className="flex flex-col gap-1">
                  {filled.length > 0 && (
                    <p className="text-xs" style={{ color: '#475569' }}>
                      <span className="font-semibold">Nuevos:</span> {humanFields(filled)}
                    </p>
                  )}
                  {updated.length > 0 && (
                    <p className="text-xs" style={{ color: '#475569' }}>
                      <span className="font-semibold">Actualizados:</span> {humanFields(updated)}
                    </p>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Registros */}
          {result.records_ingested > 0 && (
            <div className="px-4 py-3">
              <p className="text-xs" style={{ color: '#475569' }}>
                <span className="font-semibold">{result.records_ingested}</span> registro{result.records_ingested !== 1 ? 's' : ''} nuevo{result.records_ingested !== 1 ? 's' : ''} ingresado{result.records_ingested !== 1 ? 's' : ''}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function PublicationDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [pub, setPub]           = useState<PublicationDetailRead | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError]       = useState<string | null>(null);

  const [estados, setEstados]           = useState<EstadoCatalog[]>([]);
  const [estadoNombre, setEstadoNombre] = useState<string | null>(null);
  const [updatingEstado, setUpdatingEstado] = useState(false);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const handleEnriched = (publication: Record<string, unknown>) => {
    setPub((prev) => prev ? { ...prev, ...(publication as Partial<PublicationDetailRead>) } : prev);
    showToast('success', 'Publicación actualizada desde fuentes');
  };

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    setError(null);

    Promise.all([
      api.getPublicationById(id),
      api.getPublicationEstados(),
    ])
      .then(([pubData, estadosData]) => {
        setPub(pubData);
        setEstadoNombre(pubData.estado?.nombre ?? null);
        setEstados(estadosData);
      })
      .catch((err) => setError(err.message ?? 'Error al cargar publicación'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleEstadoChange = async (estado: EstadoCatalog) => {
    if (!pub) return;
    setUpdatingEstado(true);
    const prev = estadoNombre;
    setEstadoNombre(estado.nombre);
    try {
      await api.updatePublicationEstado(pub.id, estado.id);
      showToast('success', `Estado actualizado a "${estado.nombre}"`);
    } catch {
      setEstadoNombre(prev);
      showToast('error', 'No se pudo actualizar el estado');
    } finally {
      setUpdatingEstado(false);
    }
  };

  // ── Loading ──────────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-20 h-8 rounded-lg animate-pulse" style={{ background: 'rgba(203,213,225,0.3)' }} />
        </div>
        <div
          className="rounded-2xl p-6 space-y-4 animate-pulse overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 12px rgba(15,23,42,0.06)' }}
        >
          <div className="h-7 rounded-lg w-3/4" style={{ background: 'rgba(203,213,225,0.3)' }} />
          <div className="h-4 rounded-lg w-1/3" style={{ background: 'rgba(203,213,225,0.2)' }} />
          <div className="grid grid-cols-3 gap-4 mt-4">
            {[1, 2, 3].map(i => <div key={i} className="h-12 rounded-xl" style={{ background: 'rgba(203,213,225,0.15)' }} />)}
          </div>
        </div>
        {[1, 2].map(i => (
          <div key={i}
            className="rounded-2xl p-6 animate-pulse"
            style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 12px rgba(15,23,42,0.06)' }}
          >
            <div className="h-5 rounded-lg w-40 mb-4" style={{ background: 'rgba(203,213,225,0.3)' }} />
            <div className="space-y-3">
              {[1, 2, 3].map(j => <div key={j} className="h-10 rounded-lg" style={{ background: 'rgba(203,213,225,0.15)' }} />)}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────────

  if (error || !pub) {
    return (
      <div>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm font-semibold mb-5 transition-colors cursor-pointer"
          style={{ color: '#64748B' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#1E3A8A'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#64748B'; }}
        >
          <FiArrowLeft size={16} /> Volver
        </button>
        <div
          className="rounded-2xl p-6 flex items-start gap-3"
          style={{ background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)' }}
        >
          <FiAlertCircle className="mt-0.5 flex-shrink-0" style={{ color: '#DC2626' }} size={20} />
          <div>
            <p className="font-semibold" style={{ color: '#B91C1C' }}>No se pudo cargar la publicación</p>
            <p className="text-sm mt-1 font-mono" style={{ color: '#DC2626' }}>{error ?? 'Publicación no encontrada'}</p>
          </div>
        </div>
      </div>
    );
  }

  const statMeta = getEstadoMeta(estadoNombre);
  const needsAttention = (pub.external_records?.length ?? 0) === 0;
  const conflictCount = Object.keys(pub.field_conflicts ?? {}).length;

  return (
    <div className="space-y-5">
      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
          style={{
            background: toast.type === 'success' ? 'rgba(22,163,74,0.10)' : 'rgba(220,38,38,0.10)',
            border: `1px solid ${toast.type === 'success' ? 'rgba(22,163,74,0.3)' : 'rgba(220,38,38,0.3)'}`,
            color: toast.type === 'success' ? '#15803D' : '#B91C1C',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            boxShadow: '0 8px 32px rgba(15,23,42,0.14)',
          }}
        >
          {toast.type === 'success'
            ? <FiCheckCircle size={15} style={{ color: '#16A34A' }} />
            : <FiAlertCircle size={15} style={{ color: '#DC2626' }} />}
          {toast.msg}
        </div>
      )}

      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm font-semibold transition-colors cursor-pointer"
        style={{ color: '#64748B' }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#1E3A8A'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#64748B'; }}
      >
        <FiArrowLeft size={16} /> Volver
      </button>

      {/* Header card */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: 'rgba(255,255,255,0.92)',
          border: '1px solid rgba(203,213,225,0.6)',
          boxShadow: '0 2px 12px rgba(15,23,42,0.06)',
        }}
      >
        {/* Accent bar */}
        <div className="h-[3px]" style={{ background: 'linear-gradient(90deg, #1E40AF 0%, #3B82F6 50%, #60A5FA 100%)' }} />
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {pub.publication_type && (
                  <span
                    className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider"
                    style={{ background: 'rgba(203,213,225,0.3)', color: '#475569', border: '1px solid rgba(203,213,225,0.5)' }}
                  >
                    {pub.publication_type}
                  </span>
                )}
                {pub.publication_year && (
                  <span className="text-sm font-semibold" style={{ color: '#64748B', fontFamily: "'Fira Code', monospace" }}>
                    {pub.publication_year}
                  </span>
                )}
                {pub.is_open_access === true && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold"
                    style={{ background: 'rgba(22,163,74,0.08)', color: '#15803D', border: '1px solid rgba(22,163,74,0.25)' }}
                  >
                    <FiUnlock size={9} /> Open Access {pub.oa_status && `· ${pub.oa_status}`}
                  </span>
                )}
                {pub.is_open_access === false && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold"
                    style={{ background: 'rgba(203,213,225,0.3)', color: '#64748B', border: '1px solid rgba(203,213,225,0.5)' }}
                  >
                    <FiLock size={9} /> Restringido
                  </span>
                )}
              </div>
              <h1 className="text-xl font-bold leading-snug" style={{ color: '#1E3A8A', fontFamily: "'Fira Sans', sans-serif" }}>
                {pub.title}
              </h1>
            </div>

            {/* Estado */}
            <div className="flex-shrink-0">
              <p className="text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: '#94A3B8' }}>Estado académico</p>
              <EstadoDropdown
                currentNombre={estadoNombre}
                estados={estados}
                busy={updatingEstado}
                onSelect={handleEstadoChange}
              />
            </div>
          </div>

          {/* Meta grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4" style={{ borderTop: '1px solid rgba(203,213,225,0.4)' }}>
            {[
              { label: 'DOI', content: pub.doi ? (
                <a href={`https://doi.org/${pub.doi}`} target="_blank" rel="noopener noreferrer"
                  className="text-sm hover:underline font-mono flex items-center gap-1" style={{ color: '#3B82F6' }}>
                  {pub.doi} <FiExternalLink size={11} />
                </a>
              ) : <span className="text-sm" style={{ color: '#CBD5E1' }}>—</span> },
              { label: 'Revista', content: <p className="text-sm" style={{ color: '#475569' }}>{pub.source_journal ?? '—'}</p> },
              { label: 'ISSN', content: <p className="text-sm font-mono" style={{ color: '#475569' }}>{pub.issn ?? '—'}</p> },
              { label: 'Idioma', content: <p className="text-sm" style={{ color: '#475569' }}>{pub.language ?? '—'}</p> },
              { label: 'Primer autor', content: <p className="text-sm" style={{ color: '#475569' }}>{pub.first_author ?? '—'}</p> },
              { label: 'Citas', content: <CitationsBadge citation_count={pub.citation_count} citations_by_source={pub.citations_by_source} breakdown /> },
              { label: 'Autores institucionales', content: <p className="text-sm" style={{ color: '#475569' }}>{pub.institutional_authors_count ?? '—'}</p> },
            ].map(({ label, content }) => (
              <div key={label}>
                <p className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: '#94A3B8' }}>{label}</p>
                {content}
              </div>
            ))}
          </div>

          {/* Keywords */}
          {pub.keywords && (
            <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(203,213,225,0.4)' }}>
              <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: '#94A3B8' }}>Palabras clave</p>
              <p className="text-sm" style={{ color: '#475569', fontFamily: "'Fira Sans', sans-serif" }}>{pub.keywords}</p>
            </div>
          )}

          {/* Abstract */}
          {pub.abstract && (
            <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(203,213,225,0.4)' }}>
              <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: '#94A3B8' }}>Resumen</p>
              <p className="text-sm leading-relaxed" style={{ color: '#475569', fontFamily: "'Fira Sans', sans-serif" }}>{pub.abstract}</p>
            </div>
          )}

          {/* Minciencias / Datos Abiertos */}
          {pub.datos_abiertos && pub.datos_abiertos.length > 0 && (
            <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(16,185,129,0.25)' }}>
              <div className="flex items-center gap-2 mb-3">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider"
                  style={{ background: 'rgba(16,185,129,0.1)', color: '#065F46', border: '1px solid rgba(16,185,129,0.3)' }}
                >
                  Minciencias · Datos Abiertos
                </span>
                {pub.datos_abiertos.length > 1 && (
                  <span className="text-[10px] font-semibold" style={{ color: '#94A3B8' }}>
                    {pub.datos_abiertos.length} grupos
                  </span>
                )}
              </div>

              <div className="space-y-3">
                {pub.datos_abiertos.map((rec) => (
                  <div
                    key={rec.open_data_record_id}
                    className="rounded-xl px-4 py-3 space-y-2.5"
                    style={{ background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.2)' }}
                  >
                    {/* Classification badges */}
                    <div className="flex flex-wrap gap-1.5">
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold"
                        style={{ background: 'rgba(16,185,129,0.12)', color: '#065F46', border: '1px solid rgba(16,185,129,0.3)' }}
                      >
                        {rec.nme_clase_pd}
                      </span>
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold"
                        style={{ background: 'rgba(5,150,105,0.08)', color: '#047857', border: '1px solid rgba(5,150,105,0.22)' }}
                      >
                        {rec.nme_tipo_medicion_pd}
                      </span>
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-semibold"
                        style={{ background: 'rgba(203,213,225,0.25)', color: '#475569', border: '1px solid rgba(203,213,225,0.45)' }}
                      >
                        {rec.nme_tipologia_pd}
                      </span>
                    </div>

                    {/* Detail row */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-2">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-wider mb-0.5" style={{ color: '#94A3B8' }}>Grupo</p>
                        <a
                          href={`https://scienti.minciencias.gov.co/gruplac/jsp/visualiza/visualizagr.jsp?nro=${rec.cod_grupo_gr}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold hover:underline flex items-center gap-1"
                          style={{ color: '#1D4ED8' }}
                        >
                          {rec.nme_grupo_gr}
                          <span className="font-mono font-normal" style={{ color: '#94A3B8' }}>({rec.cod_grupo_gr})</span>
                          <FiExternalLink size={9} />
                        </a>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-wider mb-0.5" style={{ color: '#94A3B8' }}>Convocatoria</p>
                        <p className="text-xs" style={{ color: '#475569' }}>
                          {rec.nme_convocatoria}{rec.ano_convo ? <span className="ml-1 font-mono" style={{ color: '#94A3B8' }}>{rec.ano_convo}</span> : null}
                        </p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-wider mb-0.5" style={{ color: '#94A3B8' }}>Confianza</p>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="text-xs font-bold"
                            style={{
                              color: rec.match_score >= 0.9 ? '#15803D' : rec.match_score >= 0.7 ? '#D97706' : '#DC2626',
                              fontFamily: "'Fira Code', monospace",
                            }}
                          >
                            {(rec.match_score * 100).toFixed(0)}%
                          </span>
                          <span
                            className="text-[9px] px-1.5 py-0.5 rounded font-semibold uppercase tracking-wide"
                            style={{ background: 'rgba(203,213,225,0.3)', color: '#64748B', border: '1px solid rgba(203,213,225,0.45)' }}
                          >
                            {rec.match_method}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Enrich from sources */}
          {pub.doi && <EnrichButton doi={pub.doi} currentPub={pub as unknown as Record<string, unknown>} onEnriched={handleEnriched} />}
        </div>
      </div>

      {/* Two-column layout: external records + authors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* External Records */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 12px rgba(15,23,42,0.06)' }}
        >
          <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(203,213,225,0.4)' }}>
            <h2 className="font-bold" style={{ color: '#1E3A8A', fontFamily: "'Fira Sans', sans-serif" }}>Fuentes vinculadas</h2>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-semibold"
              style={{ color: '#94A3B8', background: 'rgba(203,213,225,0.3)', border: '1px solid rgba(203,213,225,0.5)' }}
            >
              {pub.external_records?.length ?? 0} registros
            </span>
          </div>

          {needsAttention ? (
            <div className="p-6 text-center">
              <FiAlertTriangle className="mx-auto mb-2" size={28} style={{ color: '#F59E0B' }} />
              <p className="text-sm font-semibold mb-1" style={{ color: '#475569' }}>Sin registros de fuente</p>
              <p className="text-xs mb-3" style={{ color: '#94A3B8' }}>
                Esta publicación no tiene source records vinculados.
              </p>
              <button
                onClick={() => navigate('/procedimientos')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', color: '#B45309' }}
              >
                <FiExternalLink size={11} /> Ir a la cola de revisión
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr style={{ background: 'rgba(240,245,255,0.8)', borderBottom: '1px solid rgba(203,213,225,0.4)' }}>
                    {['Fuente', 'ID externo', 'Estado', 'Score'].map((h, i) => (
                      <th key={h} className={`px-4 py-2.5 text-[9px] font-bold uppercase tracking-widest ${i === 3 ? 'text-center' : 'text-left'}`} style={{ color: '#94A3B8' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pub.external_records!.map((rec) => (
                    <tr
                      key={rec.id}
                      className="transition-colors"
                      style={{
                        borderBottom: '1px solid rgba(203,213,225,0.3)',
                        background: (rec.status === 'manual_review' || rec.status === 'pending') ? 'rgba(245,158,11,0.04)' : 'transparent',
                      }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(240,245,255,0.5)'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = (rec.status === 'manual_review' || rec.status === 'pending') ? 'rgba(245,158,11,0.04)' : 'transparent'; }}
                    >
                      <td className="px-4 py-3">
                        <SourceChip
                          source={rec.source_name}
                          url={buildExternalSourceUrl(rec.source_name, rec.source_id, rec.doi ?? pub.doi)}
                        />
                      </td>
                      <td className="px-4 py-3 text-xs font-mono" style={{ color: '#64748B' }}>{rec.source_id}</td>
                      <td className="px-4 py-3">
                        <RecordStatusBadge status={rec.status} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        {rec.match_score != null ? (
                          <span
                            className="text-xs font-bold"
                            style={{
                              color: rec.match_score >= 90 ? '#16A34A' : rec.match_score >= 70 ? '#D97706' : '#DC2626',
                              fontFamily: "'Fira Code', monospace",
                            }}
                          >
                            {rec.match_score.toFixed(0)}%
                          </span>
                        ) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Authors */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 12px rgba(15,23,42,0.06)' }}
        >
          <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(203,213,225,0.4)' }}>
            <h2 className="font-bold" style={{ color: '#1E3A8A', fontFamily: "'Fira Sans', sans-serif" }}>Autores</h2>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-semibold"
              style={{ color: '#94A3B8', background: 'rgba(203,213,225,0.3)', border: '1px solid rgba(203,213,225,0.5)' }}
            >
              {pub.authors?.length ?? 0}
            </span>
          </div>

          {(!pub.authors || pub.authors.length === 0) ? (
            <div className="p-6 text-center text-sm" style={{ color: '#94A3B8' }}>Sin autores registrados</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr style={{ background: 'rgba(240,245,255,0.8)', borderBottom: '1px solid rgba(203,213,225,0.4)' }}>
                    {['#', 'Nombre', 'ORCID', 'Perfiles'].map(h => (
                      <th key={h} className="px-4 py-2.5 text-left text-[9px] font-bold uppercase tracking-widest" style={{ color: '#94A3B8' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...pub.authors].sort((a, b) => a.author_position - b.author_position).map((author, idx) => (
                    <AuthorRow key={author.author_id} author={author} pos={idx} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Field provenance + conflicts */}
      {(pub.field_provenance && Object.keys(pub.field_provenance).length > 0) && (
        <div
          className="rounded-2xl p-5"
          style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 12px rgba(15,23,42,0.06)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold" style={{ color: '#1E3A8A', fontFamily: "'Fira Sans', sans-serif" }}>Procedencia de campos</h2>
            {conflictCount > 0 && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold"
                style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', color: '#B45309' }}
              >
                <FiAlertTriangle size={11} /> {conflictCount} conflicto{conflictCount > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(pub.field_provenance).map(([field, source]) => {
              const hasConflict = pub.field_conflicts && field in pub.field_conflicts;
              const srcCfg = SOURCE_COLORS[source];
              return (
                <div
                  key={field}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs"
                  style={{
                    background: hasConflict ? 'rgba(245,158,11,0.08)' : 'rgba(203,213,225,0.2)',
                    border: `1px solid ${hasConflict ? 'rgba(245,158,11,0.25)' : 'rgba(203,213,225,0.4)'}`,
                  }}
                >
                  <span className="font-semibold" style={{ color: hasConflict ? '#B45309' : '#475569' }}>{field}</span>
                  <span style={{ color: '#CBD5E1' }}>→</span>
                  <span
                    className="font-bold px-1.5 py-0.5 rounded text-[10px]"
                    style={srcCfg
                      ? { background: srcCfg.bg, color: srcCfg.text, border: `1px solid ${srcCfg.border}` }
                      : { background: 'rgba(203,213,225,0.3)', color: '#475569', border: '1px solid rgba(203,213,225,0.5)' }
                    }
                  >
                    {source}
                  </span>
                  {hasConflict && <FiAlertTriangle size={10} style={{ color: '#F59E0B' }} />}
                </div>
              );
            })}
          </div>

          {/* Conflicts detail */}
          {conflictCount > 0 && pub.field_conflicts && (
            <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(203,213,225,0.4)' }}>
              <p className="text-[10px] font-bold uppercase tracking-wider mb-3" style={{ color: '#94A3B8' }}>Detalle de conflictos</p>
              <div className="space-y-2">
                {Object.entries(pub.field_conflicts).map(([field, values]) => (
                  <div
                    key={field}
                    className="rounded-xl px-4 py-3"
                    style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)' }}
                  >
                    <p className="text-xs font-bold mb-1" style={{ color: '#B45309' }}>{field}</p>
                    <pre className="text-[11px] whitespace-pre-wrap font-mono" style={{ color: '#92400E' }}>
                      {typeof values === 'object' ? JSON.stringify(values, null, 2) : String(values)}
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Estado visual (si no tiene) */}
      {!statMeta && !updatingEstado && (
        <div
          className="rounded-2xl px-5 py-4 flex items-center gap-3"
          style={{ background: 'rgba(203,213,225,0.2)', border: '1px solid rgba(203,213,225,0.4)' }}
        >
          <FiCircle className="flex-shrink-0" style={{ color: '#94A3B8' }} size={16} />
          <div className="flex-1">
            <p className="text-sm font-semibold" style={{ color: '#475569' }}>Sin estado académico asignado</p>
            <p className="text-xs mt-0.5" style={{ color: '#94A3B8' }}>Usa el selector del encabezado para asignar uno.</p>
          </div>
        </div>
      )}
    </div>
  );
}
