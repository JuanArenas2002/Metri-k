import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { PublicationDetailRead, EstadoCatalog, ExternalRecord, PublicationAuthor } from '../types';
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
} from 'react-icons/fi';

// ── Constants ──────────────────────────────────────────────────────────────────

const SOURCE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  openalex:       { bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200' },
  scopus:         { bg: 'bg-orange-50',  text: 'text-orange-700',  border: 'border-orange-200' },
  wos:            { bg: 'bg-sky-50',     text: 'text-sky-700',     border: 'border-sky-200' },
  cvlac:          { bg: 'bg-red-50',     text: 'text-red-700',     border: 'border-red-200' },
  datos_abiertos: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
};

const EXTERNAL_RECORD_STATUS: Record<string, { label: string; bg: string; text: string; border: string; icon: React.ReactNode }> = {
  matched:       { label: 'Vinculado',      bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', icon: <FiCheckCircle size={11} /> },
  new_canonical: { label: 'Nuevo canónico', bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200',    icon: <FiCheckCircle size={11} /> },
  manual_review: { label: 'Revisión manual',bg: 'bg-red-50',     text: 'text-red-700',     border: 'border-red-200',     icon: <FiAlertCircle size={11} /> },
  pending:       { label: 'Pendiente',      bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   icon: <FiAlertTriangle size={11} /> },
  rejected:      { label: 'Rechazado',      bg: 'bg-slate-100',  text: 'text-slate-500',   border: 'border-slate-200',   icon: <FiXCircle size={11} /> },
};

interface EstadoMeta { bg: string; text: string; border: string; icon: React.ReactNode }

const ESTADO_CONFIG: Record<string, EstadoMeta> = {
  avalado:   { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', icon: <FiCheckCircle size={13} /> },
  revision:  { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   icon: <FiEye size={13} /> },
  rechazado: { bg: 'bg-red-50',     text: 'text-red-700',     border: 'border-red-200',     icon: <FiXCircle size={13} /> },
};

function normalizeKey(val: string) {
  return val.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function getEstadoMeta(nombre?: string | null): EstadoMeta | null {
  if (!nombre || nombre === 'Desconocido') return null;
  const key = normalizeKey(nombre);
  return ESTADO_CONFIG[key] ?? ESTADO_CONFIG[Object.keys(ESTADO_CONFIG).find(k => key.includes(k)) ?? ''] ?? null;
}

// ── Source chip ────────────────────────────────────────────────────────────────

const SourceChip: React.FC<{ source: string; url?: string }> = ({ source, url }) => {
  const cfg = SOURCE_COLORS[source] ?? { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200' };
  const cls = `inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold border ${cfg.bg} ${cfg.text} ${cfg.border}`;
  if (url) return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`${cls} hover:shadow-sm transition-shadow`}>
      {source} <FiExternalLink size={9} />
    </a>
  );
  return <span className={cls}>{source}</span>;
};

// ── ExternalRecord status badge ────────────────────────────────────────────────

const RecordStatusBadge: React.FC<{ status: ExternalRecord['status'] }> = ({ status }) => {
  const cfg = EXTERNAL_RECORD_STATUS[status] ?? {
    label: status, bg: 'bg-slate-100', text: 'text-slate-500', border: 'border-slate-200', icon: <FiCircle size={11} />,
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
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
      <button ref={btnRef} onClick={handleOpen} disabled={busy}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors focus:outline-none ${
          busy ? 'bg-slate-100 text-slate-400 border-slate-200' :
          meta ? `${meta.bg} ${meta.text} ${meta.border} hover:opacity-80` :
          'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
        }`}
      >
        {busy ? <FiLoader size={13} className="animate-spin" /> : meta?.icon ?? <FiCircle size={13} />}
        <span>{busy ? 'Guardando...' : (currentNombre ?? 'Sin estado')}</span>
        {!busy && <FiChevronDown size={12} className="opacity-50" />}
      </button>

      {open && (
        <div
          onMouseDown={e => e.stopPropagation()}
          style={{ position: 'fixed', top: pos.top, left: pos.left, zIndex: 9999 }}
          className="w-48 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
        >
          <p className="px-3 pt-2.5 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Cambiar estado
          </p>
          {estados.map(e => {
            const m = getEstadoMeta(e.nombre);
            const isActive = normalizeKey(e.nombre) === normalizeKey(currentNombre ?? '');
            return (
              <button key={e.id} onClick={() => { setOpen(false); onSelect(e); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors text-left ${isActive ? 'bg-slate-50' : 'hover:bg-slate-50'}`}
              >
                <span className={m?.text ?? 'text-slate-400'}>{m?.icon ?? <FiCircle size={14} />}</span>
                <span className="font-semibold text-slate-700 flex-1">{e.nombre}</span>
                {isActive && <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
};

// ── Author row ─────────────────────────────────────────────────────────────────

const AuthorRow: React.FC<{ author: PublicationAuthor; pos: number }> = ({ author, pos }) => (
  <tr className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
    <td className="px-4 py-3 text-sm text-slate-400 font-mono w-8">{pos + 1}</td>
    <td className="px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-slate-800">{author.author_name}</span>
        {author.is_institutional && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <FiUser size={8} /> Institucional
          </span>
        )}
      </div>
    </td>
    <td className="px-4 py-3 text-xs text-slate-500 font-mono">
      {author.orcid ? (
        <a href={author.profile_links?.orcid ?? `https://orcid.org/${author.orcid}`} target="_blank" rel="noopener noreferrer"
          className="text-emerald-600 hover:underline">
          {author.orcid}
        </a>
      ) : '—'}
    </td>
    <td className="px-4 py-3">
      <div className="flex flex-wrap gap-1">
        {author.scopus_id && (
          <a href={author.profile_links?.scopus ?? `https://www.scopus.com/authid/detail.uri?authorId=${author.scopus_id}`}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border bg-orange-50 text-orange-700 border-orange-200 hover:shadow-sm">
            Scopus <FiExternalLink size={8} />
          </a>
        )}
        {author.openalex_id && (
          <a href={author.profile_links?.openalex ?? `https://openalex.org/authors/${author.openalex_id}`}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border bg-blue-50 text-blue-700 border-blue-200 hover:shadow-sm">
            OpenAlex <FiExternalLink size={8} />
          </a>
        )}
      </div>
    </td>
  </tr>
);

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
          <div className="w-20 h-8 bg-slate-200 rounded-lg animate-pulse" />
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4 animate-pulse">
          <div className="h-7 bg-slate-200 rounded w-3/4" />
          <div className="h-4 bg-slate-200 rounded w-1/3" />
          <div className="grid grid-cols-3 gap-4 mt-4">
            {[1, 2, 3].map(i => <div key={i} className="h-12 bg-slate-100 rounded-lg" />)}
          </div>
        </div>
        {[1, 2].map(i => (
          <div key={i} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 animate-pulse">
            <div className="h-5 bg-slate-200 rounded w-40 mb-4" />
            <div className="space-y-3">
              {[1, 2, 3].map(j => <div key={j} className="h-10 bg-slate-100 rounded" />)}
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
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 mb-5 transition-colors">
          <FiArrowLeft size={16} /> Volver
        </button>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-3">
          <FiAlertCircle className="text-red-500 mt-0.5 flex-shrink-0" size={20} />
          <div>
            <p className="font-semibold text-red-700">No se pudo cargar la publicación</p>
            <p className="text-sm text-red-500 mt-1 font-mono">{error ?? 'Publicación no encontrada'}</p>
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
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg border text-sm font-semibold transition-all ${
          toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {toast.type === 'success' ? <FiCheckCircle size={15} className="text-emerald-500" /> : <FiAlertCircle size={15} className="text-red-500" />}
          {toast.msg}
        </div>
      )}

      {/* Back */}
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors">
        <FiArrowLeft size={16} /> Volver
      </button>

      {/* Header card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {pub.publication_type && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider border border-slate-200">
                  {pub.publication_type}
                </span>
              )}
              {pub.publication_year && (
                <span className="text-sm font-semibold text-slate-500">{pub.publication_year}</span>
              )}
              {pub.is_open_access === true && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                  <FiUnlock size={9} /> Open Access {pub.oa_status && `· ${pub.oa_status}`}
                </span>
              )}
              {pub.is_open_access === false && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px] font-bold border border-slate-200">
                  <FiLock size={9} /> Restringido
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-slate-900 leading-snug">{pub.title}</h1>
          </div>

          {/* Estado */}
          <div className="flex-shrink-0">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Estado académico</p>
            <EstadoDropdown
              currentNombre={estadoNombre}
              estados={estados}
              busy={updatingEstado}
              onSelect={handleEstadoChange}
            />
          </div>
        </div>

        {/* Meta grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-100">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">DOI</p>
            {pub.doi ? (
              <a href={`https://doi.org/${pub.doi}`} target="_blank" rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:underline font-mono flex items-center gap-1">
                {pub.doi} <FiExternalLink size={11} />
              </a>
            ) : <span className="text-sm text-slate-400">—</span>}
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Revista</p>
            <p className="text-sm text-slate-700">{pub.source_journal ?? '—'}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">ISSN</p>
            <p className="text-sm text-slate-700 font-mono">{pub.issn ?? '—'}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Idioma</p>
            <p className="text-sm text-slate-700">{pub.language ?? '—'}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Primer autor</p>
            <p className="text-sm text-slate-700">{pub.first_author ?? '—'}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Citas</p>
            <p className="text-sm font-bold text-red-500">{pub.citation_count > 0 ? pub.citation_count.toLocaleString() : '—'}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Autores institucionales</p>
            <p className="text-sm text-slate-700">{pub.institutional_authors_count ?? '—'}</p>
          </div>
          {pub.citations_by_source && Object.keys(pub.citations_by_source).length > 0 && (
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Citas por fuente</p>
              <div className="flex flex-wrap gap-1">
                {Object.entries(pub.citations_by_source).map(([src, count]) => (
                  <span key={src} className="text-xs text-slate-600">
                    {src}: <strong>{count}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Keywords */}
        {pub.keywords && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Palabras clave</p>
            <p className="text-sm text-slate-600">{pub.keywords}</p>
          </div>
        )}

        {/* Abstract */}
        {pub.abstract && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Resumen</p>
            <p className="text-sm text-slate-600 leading-relaxed">{pub.abstract}</p>
          </div>
        )}
      </div>

      {/* Two-column layout: external records + authors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* External Records */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-800">Fuentes vinculadas</h2>
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full font-semibold">
              {pub.external_records?.length ?? 0} registros
            </span>
          </div>

          {needsAttention ? (
            <div className="p-6 text-center">
              <FiAlertTriangle className="text-amber-400 mx-auto mb-2" size={28} />
              <p className="text-sm font-semibold text-slate-600 mb-1">Sin registros de fuente</p>
              <p className="text-xs text-slate-400 mb-3">
                Esta publicación no tiene source records vinculados.
              </p>
              <button
                onClick={() => navigate('/procedimientos')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100 transition-colors"
              >
                <FiExternalLink size={11} /> Ir a la cola de revisión
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Fuente</th>
                    <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">ID externo</th>
                    <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Estado</th>
                    <th className="px-4 py-2.5 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pub.external_records!.map((rec) => (
                    <tr key={rec.id} className={`hover:bg-slate-50/50 transition-colors ${
                      rec.status === 'manual_review' || rec.status === 'pending' ? 'bg-amber-50/30' : ''
                    }`}>
                      <td className="px-4 py-3">
                        <SourceChip source={rec.source_name} />
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 font-mono">{rec.source_id}</td>
                      <td className="px-4 py-3">
                        <RecordStatusBadge status={rec.status} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        {rec.match_score != null ? (
                          <span className={`text-xs font-bold ${rec.match_score >= 90 ? 'text-emerald-600' : rec.match_score >= 70 ? 'text-amber-600' : 'text-red-500'}`}>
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
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-800">Autores</h2>
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full font-semibold">
              {pub.authors?.length ?? 0}
            </span>
          </div>

          {(!pub.authors || pub.authors.length === 0) ? (
            <div className="p-6 text-center text-slate-400 text-sm">Sin autores registrados</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider w-8">#</th>
                    <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nombre</th>
                    <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">ORCID</th>
                    <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Perfiles</th>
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
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800">Procedencia de campos</h2>
            {conflictCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 border border-amber-200 text-amber-700">
                <FiAlertTriangle size={11} /> {conflictCount} conflicto{conflictCount > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(pub.field_provenance).map(([field, source]) => {
              const hasConflict = pub.field_conflicts && field in pub.field_conflicts;
              const srcCfg = SOURCE_COLORS[source];
              return (
                <div key={field}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs ${
                    hasConflict ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <span className={`font-semibold ${hasConflict ? 'text-amber-700' : 'text-slate-600'}`}>{field}</span>
                  <span className="text-slate-300">→</span>
                  <span className={`font-bold px-1.5 py-0.5 rounded text-[10px] border ${
                    srcCfg ? `${srcCfg.bg} ${srcCfg.text} ${srcCfg.border}` : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}>
                    {source}
                  </span>
                  {hasConflict && <FiAlertTriangle size={10} className="text-amber-500" />}
                </div>
              );
            })}
          </div>

          {/* Conflicts detail */}
          {conflictCount > 0 && pub.field_conflicts && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Detalle de conflictos</p>
              <div className="space-y-2">
                {Object.entries(pub.field_conflicts).map(([field, values]) => (
                  <div key={field} className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
                    <p className="text-xs font-bold text-amber-700 mb-1">{field}</p>
                    <pre className="text-[11px] text-amber-800 whitespace-pre-wrap font-mono">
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
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-4 flex items-center gap-3">
          <FiCircle className="text-slate-400 flex-shrink-0" size={16} />
          <div className="flex-1">
            <p className="text-sm font-semibold text-slate-600">Sin estado académico asignado</p>
            <p className="text-xs text-slate-400 mt-0.5">Usa el selector del encabezado para asignar uno.</p>
          </div>
        </div>
      )}
    </div>
  );
}
