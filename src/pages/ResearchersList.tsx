import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useResearchers, { type Author } from '../hooks/useResearchers';
import { useUnifiedSync } from '../hooks';
import { platformUrl } from '../config/externalLinks';
import ModalOverlay from '../components/ui/ModalOverlay';
import Drawer from '../components/ui/Drawer';
import AuthorIdsCoverageWidget from '../components/sections/AuthorIdsCoverageWidget';
import { FiUserPlus, FiCheckCircle, FiAlertCircle, FiExternalLink, FiBarChart2 } from 'react-icons/fi';

// ── Avatar palette (cycles through chart tokens — theme-aware) ──────────────────
const AVATAR_TOKENS = [
  'var(--chart-1)',
  'var(--chart-6)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
];
function avatarColor(id: number) {
  return AVATAR_TOKENS[id % AVATAR_TOKENS.length];
}
function getInitials(name: string) {
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

// ── Platform link pill (subtle, tokenised) ──────────────────────────────────────
const PlatformLink: React.FC<{ href: string; label: string }> = ({ href, label }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    onClick={(e) => e.stopPropagation()}
    className="text-2xs font-medium bg-bg-soft text-text-soft border border-border px-2 py-0.5 rounded-full hover:border-border-strong hover:text-text transition-colors"
  >
    {label}
  </a>
);

function PlatformLinks({ author }: { author: Author }) {
  return (
    <>
      {author.orcid && <PlatformLink href={platformUrl.orcid(author.orcid)!} label="ORCID" />}
      {author.scopus_id && <PlatformLink href={platformUrl.scopus(author.scopus_id)!} label="Scopus" />}
      {author.wos_id && <PlatformLink href={platformUrl.wos(author.wos_id)!} label="WoS" />}
      {author.cvlac_id && <PlatformLink href={platformUrl.cvlac(author.cvlac_id)!} label="CvLAC" />}
      {author.openalex_id && <PlatformLink href={platformUrl.openalex(author.openalex_id)!} label="OpenAlex" />}
      {author.google_scholar_id && <PlatformLink href={platformUrl.googleScholar(author.google_scholar_id)!} label="Scholar" />}
    </>
  );
}

// ── Skeletons ───────────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="card p-6 flex flex-col items-center">
      <div className="w-20 h-20 rounded-2xl shimmer mb-4" />
      <div className="h-4 w-3/4 rounded shimmer mb-2" />
      <div className="h-3 w-1/2 rounded shimmer mb-4" />
      <div className="w-full pt-3 border-t border-border grid grid-cols-2 gap-2">
        <div className="h-8 rounded-lg shimmer" />
        <div className="h-8 rounded-lg shimmer" />
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <tr className="border-b border-border">
      <td className="px-6 py-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl shimmer flex-shrink-0" />
          <div className="space-y-2">
            <div className="h-4 w-44 rounded shimmer" />
            <div className="h-3 w-20 rounded shimmer" />
          </div>
        </div>
      </td>
      <td className="px-6 py-4"><div className="h-4 w-10 rounded shimmer" /></td>
      <td className="px-6 py-4"><div className="h-4 w-32 rounded shimmer" /></td>
      <td className="px-6 py-4"><div className="h-5 w-24 rounded-full shimmer" /></td>
      <td className="px-6 py-4" />
    </tr>
  );
}

// ── Researcher card ───────────────────────────────────────────────────────────
function ResearcherCard({ author, onClick }: { author: Author; onClick: () => void }) {
  const color = avatarColor(author.id);
  return (
    <button
      type="button"
      onClick={onClick}
      className="card flex flex-col items-center text-center cursor-pointer transition-transform duration-base ease-out-soft group p-6 hover:-translate-y-0.5"
    >
      <div
        className="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-semibold text-2xl mb-4 flex-shrink-0"
        style={{ background: color, fontFamily: 'var(--font-display)' }}
      >
        {getInitials(author.name)}
      </div>

      <h3 className="text-sm font-medium leading-snug mb-1 line-clamp-2 text-text group-hover:text-accent transition-colors">
        {author.name}
      </h3>

      {author.is_institutional && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-2xs font-medium uppercase tracking-wide mb-3 bg-accent-soft text-accent">
          <span className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: 'var(--color-accent)' }} />
          Institucional
        </span>
      )}

      <div className="w-full mt-3 pt-3 grid grid-cols-2 gap-2 border-t border-border">
        <div className="rounded-lg p-2.5 text-center bg-bg-soft">
          <p className="text-2xs font-medium uppercase tracking-uppercase mb-0.5 text-text-muted">Productos</p>
          <p className="text-base font-semibold tabular-nums text-text" style={{ fontFamily: 'var(--font-display)' }}>{author.pub_count}</p>
        </div>
        <div className="rounded-lg p-2.5 text-center bg-bg-soft">
          <p className="text-2xs font-medium uppercase tracking-uppercase mb-0.5 text-text-muted">ORCID</p>
          <p className="text-xs font-medium truncate font-mono text-text-soft">
            {author.orcid ? author.orcid.replace('https://orcid.org/', '') : '—'}
          </p>
        </div>
      </div>

      <div className="w-full mt-3 flex flex-wrap justify-center gap-1.5">
        <PlatformLinks author={author} />
      </div>
    </button>
  );
}

// ── List row ──────────────────────────────────────────────────────────────────
function ResearcherRow({ author, onClick }: { author: Author; onClick: () => void }) {
  const color = avatarColor(author.id);
  return (
    <tr
      onClick={onClick}
      className="cursor-pointer group transition-colors border-b border-border last:border-b-0 hover:bg-bg-soft"
    >
      <td className="px-6 py-4">
        <div className="flex items-center gap-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-semibold text-sm flex-shrink-0"
            style={{ background: color, fontFamily: 'var(--font-display)' }}
          >
            {getInitials(author.name)}
          </div>
          <div>
            <p className="text-sm font-medium text-text group-hover:text-accent transition-colors">{author.name}</p>
            {author.is_institutional && (
              <span className="inline-flex items-center gap-1 text-2xs font-medium uppercase tracking-wide text-accent">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--color-accent)' }} />
                Institucional
              </span>
            )}
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className="text-sm font-medium font-mono tabular-nums text-text">{author.pub_count}</span>
      </td>
      <td className="px-6 py-4 text-xs font-mono text-text-muted">
        {author.orcid ? author.orcid.replace('https://orcid.org/', '') : '—'}
      </td>
      <td className="px-6 py-4">
        <div className="flex flex-wrap gap-1.5">
          <PlatformLinks author={author} />
        </div>
      </td>
      <td className="px-6 py-4 text-right">
        <span className="material-symbols-outlined text-text-faint group-hover:text-accent transition-colors text-[20px]">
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

// ── Page ─────────────────────────────────────────────────────────────────────
type ViewMode = 'grid' | 'list';

const SKELETON_COUNT = { grid: 10, list: 8 };

export default function ResearchersList() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const { researchers, isLoading, error, query, search } = useResearchers({ limit: 50 });

  const [showAdd, setShowAdd] = useState(false);
  const [orcidInput, setOrcidInput] = useState('');
  const [reconcile, setReconcile] = useState(true);
  const { status: addStatus, result: addResult, error: addError, syncByOrcid, reset: resetAdd } = useUnifiedSync();

  const [showCoverageDrawer, setShowCoverageDrawer] = useState(false);

  const orcidNorm = normalizeOrcid(orcidInput);
  const orcidValid = ORCID_RE.test(orcidNorm);

  function handleCloseAdd() {
    setShowAdd(false);
    setOrcidInput('');
    resetAdd();
  }

  function handleAdd() {
    if (!orcidValid) return;
    syncByOrcid(orcidNorm, reconcile);
  }

  const prevRef = useRef<Author[]>([]);
  useEffect(() => {
    if (!isLoading && researchers.length > 0) {
      prevRef.current = researchers;
    }
  }, [isLoading, researchers]);

  const handleClick = (id: number) => navigate(`/investigador/${id}`);

  const isFirstLoad = isLoading && prevRef.current.length === 0;
  const isRefreshing = isLoading && prevRef.current.length > 0;
  const displayed = isRefreshing ? prevRef.current : researchers;
  const gridKey = isLoading ? 'loading' : `results-${researchers.map((a) => a.id).join('-')}`;

  const viewToggleBtn = (mode: ViewMode, icon: string, label: string) => (
    <button
      onClick={() => setViewMode(mode)}
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
        viewMode === mode ? 'bg-accent text-accent-fg' : 'text-text-muted hover:text-text'
      }`}
    >
      <span className="material-symbols-outlined text-[16px]">{icon}</span>
      {label}
    </button>
  );

  return (
    <>
      <div className="space-y-5">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-active) 100%)' }}
            >
              <span className="material-symbols-outlined text-white text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                person_search
              </span>
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-text" style={{ fontFamily: 'var(--font-display)' }}>
                Investigadores
              </h1>
              <p className="text-sm mt-0.5 text-text-muted">
                {isLoading
                  ? 'Buscando…'
                  : query
                  ? `${researchers.length} resultado${researchers.length !== 1 ? 's' : ''} para "${query}"`
                  : `${researchers.length} investigador${researchers.length !== 1 ? 'es' : ''} disponible${researchers.length !== 1 ? 's' : ''}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            {researchers.length > 0 && (
              <button onClick={() => setShowCoverageDrawer(true)} className="btn btn-secondary text-sm">
                <FiBarChart2 size={15} />
                Cobertura
              </button>
            )}

            <button onClick={() => setShowAdd(true)} className="btn btn-primary text-sm">
              <FiUserPlus size={15} />
              Agregar investigador
            </button>

            {/* View toggle */}
            <div className="flex items-center gap-0.5 p-1 rounded-lg bg-surface border border-border">
              {viewToggleBtn('grid', 'grid_view', 'Tarjetas')}
              {viewToggleBtn('list', 'view_list', 'Lista')}
            </div>
          </div>
        </div>

        {/* Search bar */}
        <div className="card p-4">
          <div className="relative max-w-lg">
            {isLoading ? (
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5">
                <span className="block w-5 h-5 rounded-full border-2 border-border border-t-accent animate-spin-soft" />
              </span>
            ) : (
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-text-faint">
                search
              </span>
            )}
            <input
              type="text"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder="Buscar por nombre u ORCID exacto…"
              className="w-full pl-10 pr-10 py-2.5 text-sm rounded-md outline-none bg-bg-soft text-text placeholder:text-text-faint border border-border focus:border-accent focus:bg-surface focus:shadow-focus transition-colors"
            />
            {query && !isLoading && (
              <button onClick={() => search('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-faint hover:text-text transition-colors">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>
          <p className="text-xs mt-2 ml-1 text-text-faint">
            Búsqueda flexible por nombre · ORCID exacto también funciona
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="card p-4 flex items-center gap-3" style={{ boxShadow: 'inset 0 0 0 1px var(--color-danger)' }}>
            <span className="material-symbols-outlined text-danger">error</span>
            <div>
              <p className="text-sm font-medium text-text">Error al cargar investigadores</p>
              <p className="text-xs mt-0.5 text-text-muted">{error}</p>
            </div>
          </div>
        )}

        {/* Grid view */}
        {viewMode === 'grid' && !error && (
          <div
            key={gridKey}
            className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 transition-opacity duration-base ${
              isRefreshing ? 'opacity-40 pointer-events-none select-none' : 'opacity-100'
            }`}
          >
            {isFirstLoad
              ? Array.from({ length: SKELETON_COUNT.grid }).map((_, i) => <SkeletonCard key={i} />)
              : displayed.map((author) => (
                  <ResearcherCard key={author.id} author={author} onClick={() => handleClick(author.id)} />
                ))}
          </div>
        )}

        {/* List view */}
        {viewMode === 'list' && !error && (
          <div
            className={`card overflow-hidden transition-opacity duration-base ${
              isRefreshing ? 'opacity-40 pointer-events-none select-none' : 'opacity-100'
            }`}
          >
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[560px]">
                <thead>
                  <tr className="bg-bg-soft border-b border-border">
                    <th className="text-left px-6 py-3 text-2xs font-semibold uppercase tracking-uppercase text-text-muted">Investigador</th>
                    <th className="text-left px-6 py-3 text-2xs font-semibold uppercase tracking-uppercase text-text-muted">Productos</th>
                    <th className="text-left px-6 py-3 text-2xs font-semibold uppercase tracking-uppercase text-text-muted">ORCID</th>
                    <th className="text-left px-6 py-3 text-2xs font-semibold uppercase tracking-uppercase text-text-muted">Identificadores</th>
                    <th />
                  </tr>
                </thead>
                <tbody key={gridKey}>
                  {isFirstLoad
                    ? Array.from({ length: SKELETON_COUNT.list }).map((_, i) => <SkeletonRow key={i} />)
                    : displayed.map((author) => (
                        <ResearcherRow key={author.id} author={author} onClick={() => handleClick(author.id)} />
                      ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !error && researchers.length === 0 && (
          <div className="card py-20 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 bg-accent-soft">
              <span className="material-symbols-outlined text-[32px] text-accent">person_search</span>
            </div>
            <h2 className="text-lg font-semibold mb-1 text-text" style={{ fontFamily: 'var(--font-display)' }}>
              {query ? 'Sin resultados' : 'No hay investigadores'}
            </h2>
            <p className="text-sm max-w-xs text-text-muted">
              {query
                ? `No se encontraron investigadores con "${query}". Intenta con otro término.`
                : 'No hay investigadores disponibles en este momento.'}
            </p>
            {query && (
              <button onClick={() => search('')} className="btn btn-primary mt-5 text-sm">
                Limpiar búsqueda
              </button>
            )}
          </div>
        )}
      </div>

      {/* Add researcher modal */}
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
            <div>
              <label className="block text-2xs font-medium text-text-muted uppercase tracking-uppercase mb-1.5">
                ORCID del investigador
              </label>
              <input
                type="text"
                value={orcidInput}
                onChange={(e) => setOrcidInput(e.target.value)}
                placeholder="0000-0001-8757-3778"
                disabled={addStatus === 'loading'}
                className="w-full border rounded-md px-3 py-2.5 text-sm font-mono outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-surface text-text"
                style={{
                  borderColor:
                    orcidInput && !orcidValid
                      ? 'var(--color-danger)'
                      : orcidValid
                      ? 'var(--color-success)'
                      : 'var(--color-border)',
                }}
              />
              {orcidInput && !orcidValid && (
                <p className="text-2xs text-danger mt-1">Formato inválido. Ejemplo: 0000-0001-8757-3778</p>
              )}
              {orcidValid && (
                <p className="text-2xs text-success mt-1 flex items-center gap-1">
                  <FiCheckCircle size={11} /> ORCID válido
                </p>
              )}
            </div>

            <div className="flex items-center justify-between p-3 bg-bg-soft rounded-md border border-border">
              <div>
                <p className="text-xs font-medium text-text">Guardar publicaciones en BD</p>
                <p className="text-2xs text-text-muted mt-0.5">Reconcilia y crea publicaciones canónicas (recomendado)</p>
              </div>
              <button
                onClick={() => setReconcile((v) => !v)}
                disabled={addStatus === 'loading'}
                aria-pressed={reconcile}
                className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 disabled:opacity-50 ${
                  reconcile ? 'bg-accent' : 'bg-border'
                }`}
              >
                <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-surface shadow-sm transition-transform ${reconcile ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
              </button>
            </div>

            {addStatus === 'error' && addError && (
              <div className="flex items-start gap-2.5 p-3 bg-danger-soft rounded-md">
                <FiAlertCircle size={15} className="text-danger flex-shrink-0 mt-0.5" />
                <p className="text-xs text-danger-fg font-medium">{addError}</p>
              </div>
            )}

            <button onClick={handleAdd} disabled={!orcidValid || addStatus === 'loading'} className="btn btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed">
              {addStatus === 'loading' ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin-soft" />
                  Extrayendo información… (puede tardar unos segundos)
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
                <div className="w-full bg-bg-soft rounded-full h-1.5 overflow-hidden">
                  <div className="h-full rounded-full shimmer" style={{ background: 'var(--color-accent)' }} />
                </div>
                <p className="text-2xs text-text-muted text-center">
                  Extrayendo de Scopus · OpenAlex · WoS · CVLac · Datos Abiertos…
                  <br />
                  <span className="text-text-faint">Este proceso puede tardar hasta 2 minutos</span>
                </p>
              </div>
            )}
          </div>
        ) : (
          addResult && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-success-soft rounded-lg">
                <FiCheckCircle size={22} className="text-success flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-success-fg truncate">{addResult.authorName}</p>
                  <p className="text-2xs text-success-fg opacity-80">
                    {addResult.isInstitutional ? '✓ Autor institucional' : 'Autor registrado'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="card p-3 text-center">
                  <p className="text-2xl font-semibold tabular-nums" style={{ color: 'var(--chart-1)', fontFamily: 'var(--font-display)' }}>
                    {addResult.totalPublications}
                  </p>
                  <p className="text-2xs font-medium text-text-muted uppercase tracking-uppercase mt-0.5">Publicaciones</p>
                </div>
                <div className="card p-3 text-center">
                  <p className="text-2xl font-semibold tabular-nums" style={{ color: 'var(--chart-4)', fontFamily: 'var(--font-display)' }}>
                    {addResult.totalCitations.toLocaleString()}
                  </p>
                  <p className="text-2xs font-medium text-text-muted uppercase tracking-uppercase mt-0.5">Citas</p>
                </div>
              </div>

              {addResult.platformsWithData.length > 0 && (
                <div>
                  <p className="text-2xs font-medium text-text-muted uppercase tracking-uppercase mb-2">Plataformas extraídas</p>
                  <div className="flex flex-wrap gap-1.5">
                    {addResult.platformsWithData.map((p) => (
                      <span key={p} className="text-2xs font-medium px-2.5 py-1 rounded-full bg-bg-soft text-text-soft border border-border">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="card divide-y divide-border">
                {Object.entries(addResult.extractionSummary).map(([platform, info]) => (
                  <div key={platform} className="flex items-center justify-between px-3 py-2">
                    <span className="text-xs font-medium text-text-soft capitalize">{platform}</span>
                    <span className={`text-2xs font-medium ${info.success ? 'text-success' : 'text-danger'}`}>
                      {info.success ? `${info.records_count} registros` : info.error ?? 'Error'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-1">
                {addResult.authorId && (
                  <button
                    onClick={() => {
                      handleCloseAdd();
                      navigate(`/investigador/${addResult.authorId}`);
                    }}
                    className="btn btn-primary flex-1 text-sm"
                  >
                    <FiExternalLink size={14} />
                    Ver perfil del investigador
                  </button>
                )}
                <button onClick={handleCloseAdd} className="btn btn-secondary text-sm">
                  Cerrar
                </button>
              </div>
            </div>
          )
        )}
      </ModalOverlay>

      {/* Coverage drawer */}
      <Drawer
        isOpen={showCoverageDrawer}
        onClose={() => setShowCoverageDrawer(false)}
        title="Cobertura de Identificadores"
        subtitle="Distribución de plataformas académicas entre investigadores"
        icon="insights"
        width="min(800px, 100vw)"
      >
        <AuthorIdsCoverageWidget authors={researchers} loading={isLoading} />
      </Drawer>
    </>
  );
}
