import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Button,
  Input,
  Switch,
  Skeleton,
  EmptyState,
  Alert,
  AlertTitle,
  AlertDescription,
  ToggleGroup,
  ToggleGroupItem,
} from '@juanarenas31/metrik-ui';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@juanarenas31/metrik-ui/table';
import useResearchers, { type Author } from '../hooks/useResearchers';
import { useUnifiedSync } from '../hooks/useUnifiedSync';
import { platformUrl } from '../config/externalLinks';
import ModalOverlay from '../components/ui/ModalOverlay';
import Drawer from '../components/ui/Drawer';
import AuthorIdsCoverageWidget from '../components/sections/AuthorIdsCoverageWidget';

/** Icono Material Symbols (reemplaza react-icons en esta vista). */
const MS: React.FC<{ name: string; size?: number; className?: string; fill?: boolean }> = ({
  name, size = 16, className, fill,
}) => (
  <span
    className={`material-symbols-outlined ${className ?? ''}`}
    style={fill ? { fontSize: size, fontVariationSettings: "'FILL' 1" } : { fontSize: size }}
  >
    {name}
  </span>
);

// ── Avatar palette (cycles through Metrik brand ramps) ──────────────────────────
const AVATAR_CLASS = [
  'bg-teal-500',
  'bg-coral-500',
  'bg-teal-600',
  'bg-coral-400',
  'bg-teal-400',
  'bg-coral-600',
];
function avatarClass(id: number) {
  return AVATAR_CLASS[id % AVATAR_CLASS.length];
}
function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

// ── Platform link pill ──────────────────────────────────────────────────────────
const PlatformLink: React.FC<{ href: string; label: string }> = ({ href, label }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    onClick={(e) => e.stopPropagation()}
    className="text-[11px] font-medium bg-surface-muted text-fg-muted border border-border px-2 py-0.5 rounded-full hover:border-border-strong hover:text-fg transition-colors"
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
      {author.google_scholar_id && (
        <PlatformLink href={platformUrl.googleScholar(author.google_scholar_id)!} label="Scholar" />
      )}
    </>
  );
}

// ── Skeletons ───────────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <Card className="p-6 flex flex-col items-center">
      <Skeleton className="w-20 h-20 rounded-2xl mb-4" />
      <Skeleton className="h-4 w-3/4 mb-2" />
      <Skeleton className="h-3 w-1/2 mb-4" />
      <div className="w-full pt-3 border-t border-border grid grid-cols-2 gap-2">
        <Skeleton className="h-8 rounded-lg" />
        <Skeleton className="h-8 rounded-lg" />
      </div>
    </Card>
  );
}

function SkeletonRow() {
  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-4">
          <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-10" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-32" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-5 w-24 rounded-full" />
      </TableCell>
      <TableCell />
    </TableRow>
  );
}

// ── Researcher card ───────────────────────────────────────────────────────────
function ResearcherCard({ author, onClick }: { author: Author; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left w-full"
    >
      <Card className="flex flex-col items-center text-center cursor-pointer transition-transform duration-base ease-metrik group p-6 hover:-translate-y-0.5 h-full">
        <span
          className={`w-20 h-20 rounded-2xl flex items-center justify-center text-white font-semibold text-2xl mb-4 flex-shrink-0 ${avatarClass(author.id)}`}
        >
          {getInitials(author.name)}
        </span>

        <h3 className="text-sm font-medium leading-snug mb-1 line-clamp-2 text-fg group-hover:text-primary transition-colors">
          {author.name}
        </h3>

        {author.is_institutional && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wide mb-3 bg-primary-soft text-primary">
            <span className="w-1.5 h-1.5 rounded-full pulse-dot bg-primary" />
            Institucional
          </span>
        )}

        <div className="w-full mt-3 pt-3 grid grid-cols-2 gap-2 border-t border-border">
          <div className="rounded-lg p-2.5 text-center bg-surface-muted">
            <p className="text-[11px] font-medium uppercase tracking-widest mb-0.5 text-fg-muted">
              Productos
            </p>
            <p className="text-base font-semibold tabular-nums text-fg">{author.pub_count}</p>
          </div>
          <div className="rounded-lg p-2.5 text-center bg-surface-muted">
            <p className="text-[11px] font-medium uppercase tracking-widest mb-0.5 text-fg-muted">
              ORCID
            </p>
            <p className="text-xs font-medium truncate font-mono text-fg-muted">
              {author.orcid ? author.orcid.replace('https://orcid.org/', '') : '—'}
            </p>
          </div>
        </div>

        <div className="w-full mt-3 flex flex-wrap justify-center gap-1.5">
          <PlatformLinks author={author} />
        </div>
      </Card>
    </button>
  );
}

// ── List row ──────────────────────────────────────────────────────────────────
function ResearcherRow({ author, onClick }: { author: Author; onClick: () => void }) {
  return (
    <TableRow onClick={onClick} className="cursor-pointer group">
      <TableCell label="Investigador">
        <div className="flex items-center gap-4">
          <span
            className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-semibold text-sm flex-shrink-0 ${avatarClass(author.id)}`}
          >
            {getInitials(author.name)}
          </span>
          <div>
            <p className="text-sm font-medium text-fg group-hover:text-primary transition-colors">
              {author.name}
            </p>
            {author.is_institutional && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-primary">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Institucional
              </span>
            )}
          </div>
        </div>
      </TableCell>
      <TableCell label="Productos">
        <span className="text-sm font-medium font-mono tabular-nums text-fg">{author.pub_count}</span>
      </TableCell>
      <TableCell label="ORCID" className="text-xs font-mono text-fg-muted">
        {author.orcid ? author.orcid.replace('https://orcid.org/', '') : '—'}
      </TableCell>
      <TableCell label="Identificadores">
        <div className="flex flex-wrap gap-1.5">
          <PlatformLinks author={author} />
        </div>
      </TableCell>
      <TableCell className="text-right">
        <span className="material-symbols-outlined text-fg-subtle group-hover:text-primary transition-colors text-[20px]">
          chevron_right
        </span>
      </TableCell>
    </TableRow>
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
  const [showCoverageDrawer, setShowCoverageDrawer] = useState(false);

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

  return (
    <>
      <div className="space-y-5">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-primary to-primary-hover">
              <span
                className="material-symbols-outlined text-primary-fg text-[20px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                person_search
              </span>
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-fg">Investigadores</h1>
              <p className="text-sm mt-0.5 text-fg-muted">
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
              <Button
                variant="secondary"
                onClick={() => setShowCoverageDrawer(true)}
                leftIcon={<MS name="bar_chart" />}
              >
                Cobertura
              </Button>
            )}

            <Button
              variant="primary"
              onClick={() => setShowAdd(true)}
              leftIcon={<MS name="person_add" />}
            >
              Agregar investigador
            </Button>

            {/* View toggle */}
            <ToggleGroup
              type="single"
              value={viewMode}
              onValueChange={(v) => v && setViewMode(v as ViewMode)}
              variant="outline"
            >
              <ToggleGroupItem value="grid" aria-label="Tarjetas">
                <span className="material-symbols-outlined text-[16px]">grid_view</span>
              </ToggleGroupItem>
              <ToggleGroupItem value="list" aria-label="Lista">
                <span className="material-symbols-outlined text-[16px]">view_list</span>
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>

        {/* Search bar */}
        <Card className="p-4">
          <div className="relative max-w-lg">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-fg-subtle z-10 pointer-events-none">
              search
            </span>
            <Input
              type="text"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder="Buscar por nombre u ORCID exacto…"
              className="w-full pl-10 pr-10"
            />
            {query && !isLoading && (
              <button
                type="button"
                onClick={() => search('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-subtle hover:text-fg transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>
          <p className="text-xs mt-2 ml-1 text-fg-subtle">
            Búsqueda flexible por nombre · ORCID exacto también funciona
          </p>
        </Card>

        {/* Error */}
        {error && (
          <Alert tone="danger">
            <AlertTitle>Error al cargar investigadores</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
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
          <Card
            className={`overflow-hidden p-0 transition-opacity duration-base ${
              isRefreshing ? 'opacity-40 pointer-events-none select-none' : 'opacity-100'
            }`}
          >
            <div className="overflow-x-auto">
              <Table stackable className="sm:min-w-[560px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Investigador</TableHead>
                    <TableHead>Productos</TableHead>
                    <TableHead>ORCID</TableHead>
                    <TableHead>Identificadores</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody key={gridKey}>
                  {isFirstLoad
                    ? Array.from({ length: SKELETON_COUNT.list }).map((_, i) => <SkeletonRow key={i} />)
                    : displayed.map((author) => (
                        <ResearcherRow key={author.id} author={author} onClick={() => handleClick(author.id)} />
                      ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {/* Empty state */}
        {!isLoading && !error && researchers.length === 0 && (
          <Card>
            <EmptyState
              className="py-20"
              icon={<span className="material-symbols-outlined text-[32px]">person_search</span>}
              title={query ? 'Sin resultados' : 'No hay investigadores'}
              description={
                query
                  ? `No se encontraron investigadores con "${query}". Intenta con otro término.`
                  : 'No hay investigadores disponibles en este momento.'
              }
              action={
                query ? (
                  <Button variant="primary" size="sm" onClick={() => search('')}>
                    Limpiar búsqueda
                  </Button>
                ) : undefined
              }
            />
          </Card>
        )}
      </div>

      {/* Alta de investigador por ORCID */}
      <AddResearcherByOrcidModal isOpen={showAdd} onClose={() => setShowAdd(false)} />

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


function AddResearcherByOrcidModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const [orcidInput, setOrcidInput] = useState('');
  const [reconcile, setReconcile] = useState(true);
  const {
    status: addStatus,
    result: addResult,
    error: addError,
    syncByOrcid,
    reset: resetAdd,
  } = useUnifiedSync();

  const orcidNorm = normalizeOrcid(orcidInput);
  const orcidValid = ORCID_RE.test(orcidNorm);

  function handleClose() {
    setOrcidInput('');
    resetAdd();
    onClose();
  }

  function handleAdd() {
    if (!orcidValid) return;
    syncByOrcid(orcidNorm, reconcile);
  }

  return (
      <ModalOverlay
        isOpen={isOpen}
        onClose={handleClose}
        title="Agregar investigador por ORCID"
        subtitle="Detecta si es institucional, crea el registro y extrae información de todas las plataformas"
        maxWidth="min(520px, 95vw)"
        locked={addStatus === 'loading'}
      >
        {addStatus !== 'success' ? (
          <div className="space-y-5">
            <div>
              <label htmlFor="rl-orcid" className="block text-[11px] font-medium text-fg-muted uppercase tracking-widest mb-1.5">
                ORCID del investigador
              </label>
              <Input
                id="rl-orcid"
                type="text"
                value={orcidInput}
                onChange={(e) => setOrcidInput(e.target.value)}
                placeholder="0000-0001-8757-3778"
                disabled={addStatus === 'loading'}
                className="font-mono"
                state={orcidInput && !orcidValid ? 'error' : orcidValid ? 'success' : 'default'}
              />
              {orcidInput && !orcidValid && (
                <p className="text-[11px] text-danger mt-1">
                  Formato inválido. Ejemplo: 0000-0001-8757-3778
                </p>
              )}
              {orcidValid && (
                <p className="text-[11px] text-success mt-1 flex items-center gap-1">
                  <MS name="check_circle" size={12} /> ORCID válido
                </p>
              )}
            </div>

            <div className="flex items-center justify-between p-3 bg-surface-muted rounded-md border border-border">
              <div>
                <p className="text-xs font-medium text-fg">Guardar publicaciones en BD</p>
                <p className="text-[11px] text-fg-muted mt-0.5">
                  Reconcilia y crea publicaciones canónicas (recomendado)
                </p>
              </div>
              <Switch
                checked={reconcile}
                onCheckedChange={setReconcile}
                disabled={addStatus === 'loading'}
              />
            </div>

            {addStatus === 'error' && addError && (
              <Alert tone="danger">
                <AlertDescription>{addError}</AlertDescription>
              </Alert>
            )}

            <Button
              variant="primary"
              fullWidth
              onClick={handleAdd}
              disabled={!orcidValid || addStatus === 'loading'}
              loading={addStatus === 'loading'}
              leftIcon={addStatus !== 'loading' ? <MS name="person_add" /> : undefined}
            >
              {addStatus === 'loading'
                ? 'Extrayendo información…'
                : 'Buscar y crear investigador'}
            </Button>

            {addStatus === 'loading' && (
              <div className="space-y-2">
                <div className="w-full bg-surface-muted rounded-full h-1.5 overflow-hidden">
                  <div className="h-full w-1/3 rounded-full bg-primary animate-pulse" />
                </div>
                <p className="text-[11px] text-fg-muted text-center">
                  Extrayendo de Scopus · OpenAlex · WoS · CVLac · Datos Abiertos…
                  <br />
                  <span className="text-fg-subtle">Este proceso puede tardar hasta 2 minutos</span>
                </p>
              </div>
            )}
          </div>
        ) : (
          addResult && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-success-soft rounded-lg">
                <MS name="check_circle" size={22} className="text-success flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-fg truncate">{addResult.authorName}</p>
                  <p className="text-[11px] text-fg-muted">
                    {addResult.isInstitutional ? '✓ Autor institucional' : 'Autor registrado'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Card className="p-3 text-center">
                  <p className="text-2xl font-semibold tabular-nums text-primary">
                    {addResult.totalPublications}
                  </p>
                  <p className="text-[11px] font-medium text-fg-muted uppercase tracking-widest mt-0.5">
                    Publicaciones
                  </p>
                </Card>
                <Card className="p-3 text-center">
                  <p className="text-2xl font-semibold tabular-nums text-accent">
                    {addResult.totalCitations.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-medium text-fg-muted uppercase tracking-widest mt-0.5">
                    Citas
                  </p>
                </Card>
              </div>

              {addResult.platformsWithData.length > 0 && (
                <div>
                  <p className="text-[11px] font-medium text-fg-muted uppercase tracking-widest mb-2">
                    Plataformas extraídas
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {addResult.platformsWithData.map((p) => (
                      <span
                        key={p}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-surface-muted text-fg-muted border border-border"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <Card className="divide-y divide-border p-0">
                {Object.entries(addResult.extractionSummary).map(([platform, info]) => (
                  <div key={platform} className="flex items-center justify-between px-3 py-2">
                    <span className="text-xs font-medium text-fg-muted capitalize">{platform}</span>
                    <span
                      className={`text-[11px] font-medium ${info.success ? 'text-success' : 'text-danger'}`}
                    >
                      {info.success ? `${info.records_count} registros` : (info.error ?? 'Error')}
                    </span>
                  </div>
                ))}
              </Card>

              <div className="flex gap-2 pt-1">
                {addResult.authorId && (
                  <Button
                    variant="primary"
                    className="flex-1"
                    onClick={() => {
                      handleClose();
                      navigate(`/investigador/${addResult.authorId}`);
                    }}
                    leftIcon={<MS name="open_in_new" />}
                  >
                    Ver perfil del investigador
                  </Button>
                )}
                <Button variant="secondary" onClick={handleClose}>
                  Cerrar
                </Button>
              </div>
            </div>
          )
        )}
      </ModalOverlay>
  );
}
