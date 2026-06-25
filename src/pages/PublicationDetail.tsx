import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useCan } from '../auth/AuthProvider';
import type { PublicationDetailRead, EstadoCatalog, ExternalRecord, PublicationAuthor } from '../types';
import CitationsBadge from '../components/common/CitationsBadge';
import { useEnrichByDoi } from '../hooks/useEnrichByDoi';
import {
  Card,
  Button,
  Badge,
  Alert,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Skeleton,
  EmptyState,
  Separator,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
  toast,
  type BadgeProps,
} from '@juanarenas31/metrik-ui';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@juanarenas31/metrik-ui/table';
import {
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

type Tone = NonNullable<BadgeProps['tone']>;

// ExternalRecord status → tono semántico oficial.
const EXTERNAL_RECORD_STATUS: Record<string, { label: string; tone: Tone; icon: React.ReactNode }> = {
  matched: { label: 'Vinculado', tone: 'success', icon: <FiCheckCircle size={11} /> },
  new_canonical: { label: 'Nuevo canónico', tone: 'primary', icon: <FiCheckCircle size={11} /> },
  manual_review: { label: 'Revisión manual', tone: 'danger', icon: <FiAlertCircle size={11} /> },
  pending: { label: 'Pendiente', tone: 'warning', icon: <FiAlertTriangle size={11} /> },
  rejected: { label: 'Rechazado', tone: 'neutral', icon: <FiXCircle size={11} /> },
};

interface EstadoMeta {
  tone: Tone;
  icon: React.ReactNode;
}

const ESTADO_CONFIG: Record<string, EstadoMeta> = {
  avalado: { tone: 'success', icon: <FiCheckCircle size={13} /> },
  revision: { tone: 'warning', icon: <FiEye size={13} /> },
  rechazado: { tone: 'danger', icon: <FiXCircle size={13} /> },
};

function normalizeKey(val: string) {
  return val.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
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
    const numId = sourceId.replace(/\D/g, '');
    if (numId)
      return `https://scienti.minciencias.gov.co/cvlac/visualizador/generarCurriculoCv.do?cod_rh=${numId}`;
  }
  if (doi) return `https://doi.org/${doi}`;
  return undefined;
}

function getEstadoMeta(nombre?: string | null): EstadoMeta | null {
  if (!nombre || nombre === 'Desconocido') return null;
  const key = normalizeKey(nombre);
  return (
    ESTADO_CONFIG[key] ??
    ESTADO_CONFIG[Object.keys(ESTADO_CONFIG).find((k) => key.includes(k)) ?? ''] ??
    null
  );
}

// ── Source chip ────────────────────────────────────────────────────────────────

const SourceChip: React.FC<{ source: string; url?: string }> = ({ source, url }) => {
  if (url)
    return (
      <a href={url} target="_blank" rel="noopener noreferrer">
        <Badge tone="info" className="gap-1 transition-shadow hover:shadow-sm">
          {source} <FiExternalLink size={9} />
        </Badge>
      </a>
    );
  return <Badge tone="info">{source}</Badge>;
};

// ── ExternalRecord status badge ────────────────────────────────────────────────

const RecordStatusBadge: React.FC<{ status: ExternalRecord['status'] }> = ({ status }) => {
  const cfg = EXTERNAL_RECORD_STATUS[status] ?? {
    label: status,
    tone: 'neutral' as Tone,
    icon: <FiCircle size={11} />,
  };
  return (
    <Badge tone={cfg.tone} size="sm" className="gap-1">
      {cfg.icon} {cfg.label}
    </Badge>
  );
};

// ── Estado selector dropdown ───────────────────────────────────────────────────

const EstadoDropdown: React.FC<{
  currentNombre?: string | null;
  estados: EstadoCatalog[];
  busy: boolean;
  onSelect: (estado: EstadoCatalog) => void;
}> = ({ currentNombre, estados, busy, onSelect }) => {
  const meta = getEstadoMeta(currentNombre);
  const canState = useCan('publications:state');

  // Sin permiso de estado: badge de solo lectura.
  if (!canState) {
    return (
      <Badge tone={meta?.tone ?? 'neutral'} className="gap-2 px-3 py-1.5 text-sm">
        {meta?.icon ?? <FiCircle size={13} />}
        {currentNombre ?? 'Sin estado'}
      </Badge>
    );
  }

  const trigger = busy ? (
    <Badge tone="neutral" className="gap-2 px-3 py-1.5 text-sm">
      <FiLoader size={13} className="animate-spin" /> Guardando...
    </Badge>
  ) : (
    <Badge tone={meta?.tone ?? 'neutral'} className="gap-2 px-3 py-1.5 text-sm">
      {meta?.icon ?? <FiCircle size={13} />}
      {currentNombre ?? 'Sin estado'}
      <FiChevronDown size={12} className="opacity-60" />
    </Badge>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={busy}>
        <button type="button" className="focus:outline-none disabled:cursor-default">{trigger}</button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Cambiar estado</DropdownMenuLabel>
        {estados.map((e) => {
          const m = getEstadoMeta(e.nombre);
          const isActive = normalizeKey(e.nombre) === normalizeKey(currentNombre ?? '');
          return (
            <DropdownMenuItem key={e.id} onSelect={() => onSelect(e)} className="gap-2.5">
              <span className="text-fg-muted">{m?.icon ?? <FiCircle size={14} />}</span>
              <span className="flex-1 font-medium text-fg">{e.nombre}</span>
              {isActive && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// ── Author row ─────────────────────────────────────────────────────────────────

const AuthorRow: React.FC<{ author: PublicationAuthor; pos: number }> = ({ author, pos }) => {
  const navigate = useNavigate();

  return (
    <TableRow>
      <TableCell label="#" className="w-8 text-sm text-fg-subtle font-mono">{pos + 1}</TableCell>
      <TableCell label="Nombre">
        <div className="flex items-center gap-2">
          {author.is_institutional ? (
            <button type="button"
              onClick={() => navigate(`/investigador/${author.author_id}`)}
              className="text-sm font-semibold text-left text-primary transition-colors cursor-pointer hover:underline"
              title={`Ver perfil de ${author.author_name}`}
            >
              {author.author_name}
            </button>
          ) : (
            <span className="text-sm font-semibold text-fg">{author.author_name}</span>
          )}
          {author.is_institutional && (
            <Badge tone="primary" size="sm" className="gap-1 flex-shrink-0">
              <FiUser size={8} /> Institucional
            </Badge>
          )}
        </div>
      </TableCell>
      <TableCell label="ORCID" className="text-xs font-mono text-fg-muted">
        {author.orcid ? (
          <a
            href={author.profile_links?.orcid ?? `https://orcid.org/${author.orcid}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-success hover:underline"
          >
            {author.orcid}
          </a>
        ) : (
          '—'
        )}
      </TableCell>
      <TableCell label="Perfiles">
        <div className="flex flex-wrap gap-1">
          {author.scopus_id && (
            <a
              href={
                author.profile_links?.scopus ??
                `https://www.scopus.com/authid/detail.uri?authorId=${author.scopus_id}`
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              <Badge tone="neutral" size="sm" className="gap-1 transition-shadow hover:shadow-sm">
                Scopus <FiExternalLink size={8} />
              </Badge>
            </a>
          )}
          {author.openalex_id && (
            <a
              href={
                author.profile_links?.openalex ??
                `https://openalex.org/authors/${author.openalex_id}`
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              <Badge tone="neutral" size="sm" className="gap-1 transition-shadow hover:shadow-sm">
                OpenAlex <FiExternalLink size={8} />
              </Badge>
            </a>
          )}
        </div>
      </TableCell>
    </TableRow>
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
  const canWrite = useCan('publications:write');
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

  // Enriquecer requiere publications:write; sin permiso no se muestra la sección.
  if (!canWrite) return null;

  return (
    <div className="mt-4 pt-4 border-t border-border">
      <div className="flex items-center gap-3 flex-wrap">
        <Button
          variant={done ? 'secondary' : 'primary'}
          size="sm"
          disabled={loading || done}
          loading={loading}
          onClick={handleClick}
          leftIcon={done ? <FiCheckCircle size={12} /> : !loading ? <FiRefreshCw size={12} /> : undefined}
        >
          {loading ? 'Consultando fuentes...' : done ? 'Actualizado' : 'Actualizar desde fuentes'}
        </Button>

        {error && (
          <span className="text-xs font-semibold flex items-center gap-1 text-danger">
            <FiAlertCircle size={12} /> {error}
          </span>
        )}

        {result && (
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto"
            onClick={() => setCollapsed((c) => !c)}
            leftIcon={collapsed ? <FiChevronDown size={12} /> : undefined}
          >
            {collapsed ? 'Ver resultados' : 'Ocultar resultados'}
          </Button>
        )}
      </div>

      {result && !collapsed && (
        <div className="mt-3 rounded-xl overflow-hidden border border-border bg-surface-muted/60">
          {/* Plataformas */}
          <div className="px-4 py-3 border-b border-border">
            <p className="text-2xs font-bold uppercase tracking-wider mb-2 text-fg-muted">
              Plataformas consultadas
            </p>
            <div className="flex flex-col gap-1.5">
              {Object.entries(result.platforms).map(([key, plat]) => {
                const label = ENRICH_SOURCE_LABELS[key] ?? key;
                if (plat.error) {
                  return (
                    <div key={key} className="flex items-center gap-2 text-xs text-warning">
                      <FiAlertTriangle size={12} />
                      <span className="font-semibold w-28">{label}</span>
                      <span>{plat.error}</span>
                    </div>
                  );
                }
                if (plat.found) {
                  return (
                    <div key={key} className="flex items-center gap-2 text-xs text-success">
                      <FiCheckCircle size={12} />
                      <span className="font-semibold w-28">{label}</span>
                      {plat.source_id && (
                        <Badge tone="success" size="sm" className="font-mono">
                          {plat.source_id}
                        </Badge>
                      )}
                      <span className="font-mono">{plat.citations} citas</span>
                    </div>
                  );
                }
                return (
                  <div key={key} className="flex items-center gap-2 text-xs text-fg-muted">
                    <FiXCircle size={12} />
                    <span className="font-semibold w-28">{label}</span>
                    <span>No encontrado</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Campos */}
          <div className={result.records_ingested > 0 ? 'px-4 py-3 border-b border-border' : 'px-4 py-3'}>
            <p className="text-2xs font-bold uppercase tracking-wider mb-2 text-fg-muted">
              Campos actualizados
            </p>
            {(() => {
              const filled = clientDiff?.filled.length
                ? clientDiff.filled
                : result.enrichment?.fields_filled ?? [];
              const updated = clientDiff?.updated.length
                ? clientDiff.updated
                : result.enrichment?.fields_updated ?? [];
              const hasChanges = filled.length > 0 || updated.length > 0;
              if (!hasChanges) {
                return (
                  <p className="text-xs text-fg-muted">Sin cambios — datos ya estaban completos</p>
                );
              }
              return (
                <div className="flex flex-col gap-1">
                  {filled.length > 0 && (
                    <p className="text-xs text-fg-muted">
                      <span className="font-semibold text-fg">Nuevos:</span> {humanFields(filled)}
                    </p>
                  )}
                  {updated.length > 0 && (
                    <p className="text-xs text-fg-muted">
                      <span className="font-semibold text-fg">Actualizados:</span> {humanFields(updated)}
                    </p>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Registros */}
          {result.records_ingested > 0 && (
            <div className="px-4 py-3">
              <p className="text-xs text-fg-muted">
                <span className="font-semibold text-fg">{result.records_ingested}</span> registro
                {result.records_ingested !== 1 ? 's' : ''} nuevo
                {result.records_ingested !== 1 ? 's' : ''} ingresado
                {result.records_ingested !== 1 ? 's' : ''}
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

  const [pub, setPub] = useState<PublicationDetailRead | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [estados, setEstados] = useState<EstadoCatalog[]>([]);
  const [estadoNombre, setEstadoNombre] = useState<string | null>(null);
  const [updatingEstado, setUpdatingEstado] = useState(false);

  const handleEnriched = (publication: Record<string, unknown>) => {
    setPub((prev) => (prev ? { ...prev, ...(publication as Partial<PublicationDetailRead>) } : prev));
    toast.success('Publicación actualizada desde fuentes');
  };

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    setError(null);

    Promise.all([api.getPublicationById(id), api.getPublicationEstados()])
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
      toast.success(`Estado actualizado a "${estado.nombre}"`);
    } catch {
      setEstadoNombre(prev);
      toast.error('No se pudo actualizar el estado');
    } finally {
      setUpdatingEstado(false);
    }
  };

  // ── Loading ──────────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="w-20 h-8 rounded-lg" />
        <Card className="p-6 space-y-4">
          <Skeleton className="h-7 w-3/4 rounded-lg" />
          <Skeleton className="h-4 w-1/3 rounded-lg" />
          <div className="grid grid-cols-3 gap-4 mt-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 rounded-xl" />
            ))}
          </div>
        </Card>
        {[1, 2].map((i) => (
          <Card key={i} className="p-6">
            <Skeleton className="h-5 w-40 mb-4 rounded-lg" />
            <div className="space-y-3">
              {[1, 2, 3].map((j) => (
                <Skeleton key={j} className="h-10 rounded-lg" />
              ))}
            </div>
          </Card>
        ))}
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────────

  if (error || !pub) {
    return (
      <div>
        <Breadcrumb className="mb-5">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/productos">Productos</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Publicación no encontrada</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Alert tone="danger" className="items-start gap-3">
          <FiAlertCircle className="mt-0.5 flex-shrink-0" size={20} />
          <div>
            <p className="font-semibold">No se pudo cargar la publicación</p>
            <p className="text-sm mt-1 font-mono">{error ?? 'Publicación no encontrada'}</p>
          </div>
        </Alert>
      </div>
    );
  }

  const statMeta = getEstadoMeta(estadoNombre);
  const needsAttention = (pub.external_records?.length ?? 0) === 0;
  const conflictCount = Object.keys(pub.field_conflicts ?? {}).length;

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/productos">Productos</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="max-w-[28rem] truncate">{pub.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header card */}
      <Card className="overflow-hidden p-0">
        {/* Accent bar */}
        <div className="h-[3px] bg-gradient-to-r from-primary via-primary to-accent" />
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {pub.publication_type && (
                  <Badge tone="neutral" size="sm" className="uppercase tracking-wider">
                    {pub.publication_type}
                  </Badge>
                )}
                {pub.publication_year && (
                  <span className="text-sm font-semibold text-fg-muted font-mono">
                    {pub.publication_year}
                  </span>
                )}
                {pub.is_open_access === true && (
                  <Badge tone="success" size="sm" className="gap-1">
                    <FiUnlock size={9} /> Open Access {pub.oa_status && `· ${pub.oa_status}`}
                  </Badge>
                )}
                {pub.is_open_access === false && (
                  <Badge tone="neutral" size="sm" className="gap-1">
                    <FiLock size={9} /> Restringido
                  </Badge>
                )}
              </div>
              <h1 className="text-xl font-bold leading-snug text-fg">{pub.title}</h1>
            </div>

            {/* Estado */}
            <div className="flex-shrink-0">
              <p className="text-2xs font-bold uppercase tracking-wider mb-1.5 text-fg-muted">
                Estado académico
              </p>
              <EstadoDropdown
                currentNombre={estadoNombre}
                estados={estados}
                busy={updatingEstado}
                onSelect={handleEstadoChange}
              />
            </div>
          </div>

          {/* Meta grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border">
            {[
              {
                label: 'DOI',
                content: pub.doi ? (
                  <a
                    href={`https://doi.org/${pub.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-mono flex items-center gap-1 text-info underline-offset-4 hover:text-blue-700 hover:underline"
                  >
                    {pub.doi} <FiExternalLink size={11} />
                  </a>
                ) : (
                  <span className="text-sm text-fg-subtle">—</span>
                ),
              },
              { label: 'Revista', content: <p className="text-sm text-fg-muted">{pub.source_journal ?? '—'}</p> },
              { label: 'ISSN', content: <p className="text-sm font-mono text-fg-muted">{pub.issn ?? '—'}</p> },
              { label: 'Idioma', content: <p className="text-sm text-fg-muted">{pub.language ?? '—'}</p> },
              { label: 'Primer autor', content: <p className="text-sm text-fg-muted">{pub.first_author ?? '—'}</p> },
              {
                label: 'Citas',
                content: (
                  <CitationsBadge
                    citation_count={pub.citation_count}
                    citations_by_source={pub.citations_by_source}
                    breakdown
                  />
                ),
              },
              {
                label: 'Autores institucionales',
                content: <p className="text-sm text-fg-muted">{pub.institutional_authors_count ?? '—'}</p>,
              },
            ].map(({ label, content }) => (
              <div key={label}>
                <p className="text-2xs font-bold uppercase tracking-wider mb-1 text-fg-muted">{label}</p>
                {content}
              </div>
            ))}
          </div>

          {/* Keywords */}
          {pub.keywords && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-2xs font-bold uppercase tracking-wider mb-2 text-fg-muted">
                Palabras clave
              </p>
              <p className="text-sm text-fg-muted">{pub.keywords}</p>
            </div>
          )}

          {/* Abstract */}
          {pub.abstract && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-2xs font-bold uppercase tracking-wider mb-2 text-fg-muted">Resumen</p>
              <p className="text-sm leading-relaxed text-fg-muted">{pub.abstract}</p>
            </div>
          )}

          {/* Minciencias / Datos Abiertos */}
          {pub.datos_abiertos && pub.datos_abiertos.length > 0 && (
            <div className="mt-4 pt-4 border-t border-success/25">
              <div className="flex items-center gap-2 mb-3">
                <Badge tone="success" size="sm" className="uppercase tracking-wider">
                  Minciencias · Datos Abiertos
                </Badge>
                {pub.datos_abiertos.length > 1 && (
                  <span className="text-2xs font-semibold text-fg-muted">
                    {pub.datos_abiertos.length} grupos
                  </span>
                )}
              </div>

              <div className="space-y-3">
                {pub.datos_abiertos.map((rec) => (
                  <div
                    key={rec.open_data_record_id}
                    className="rounded-xl px-4 py-3 space-y-2.5 bg-success/5 border border-success/20"
                  >
                    {/* Classification badges */}
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="success" size="sm">
                        {rec.nme_clase_pd}
                      </Badge>
                      <Badge tone="success" size="sm">
                        {rec.nme_tipo_medicion_pd}
                      </Badge>
                      <Badge tone="neutral" size="sm">
                        {rec.nme_tipologia_pd}
                      </Badge>
                    </div>

                    {/* Detail row */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-2">
                      <div>
                        <p className="text-2xs font-bold uppercase tracking-wider mb-0.5 text-fg-muted">
                          Grupo
                        </p>
                        <a
                          href={`https://scienti.minciencias.gov.co/gruplac/jsp/visualiza/visualizagr.jsp?nro=${rec.cod_grupo_gr}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold hover:underline flex items-center gap-1 text-primary"
                        >
                          {rec.nme_grupo_gr}
                          <span className="font-mono font-normal text-fg-muted">({rec.cod_grupo_gr})</span>
                          <FiExternalLink size={9} />
                        </a>
                      </div>
                      <div>
                        <p className="text-2xs font-bold uppercase tracking-wider mb-0.5 text-fg-muted">
                          Convocatoria
                        </p>
                        <p className="text-xs text-fg-muted">
                          {rec.nme_convocatoria}
                          {rec.ano_convo ? (
                            <span className="ml-1 font-mono text-fg-subtle">{rec.ano_convo}</span>
                          ) : null}
                        </p>
                      </div>
                      <div>
                        <p className="text-2xs font-bold uppercase tracking-wider mb-0.5 text-fg-muted">
                          Confianza
                        </p>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-xs font-bold font-mono ${
                              rec.match_score >= 0.9
                                ? 'text-success'
                                : rec.match_score >= 0.7
                                ? 'text-warning'
                                : 'text-danger'
                            }`}
                          >
                            {(rec.match_score * 100).toFixed(0)}%
                          </span>
                          <Badge tone="neutral" size="sm" className="uppercase tracking-wide">
                            {rec.match_method}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Enrich from sources */}
          {pub.doi && (
            <EnrichButton
              doi={pub.doi}
              currentPub={pub as unknown as Record<string, unknown>}
              onEnriched={handleEnriched}
            />
          )}
        </div>
      </Card>

      {/* Two-column layout: external records + authors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* External Records */}
        <Card className="overflow-hidden p-0">
          <div className="px-5 py-4 flex items-center justify-between border-b border-border">
            <h2 className="font-bold text-fg">Fuentes vinculadas</h2>
            <Badge tone="neutral" size="sm">
              {pub.external_records?.length ?? 0} registros
            </Badge>
          </div>

          {needsAttention ? (
            <EmptyState
              icon={<FiAlertTriangle size={28} className="text-warning" />}
              title="Sin registros de fuente"
              description="Esta publicación no tiene source records vinculados."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/procedimientos')}
                  leftIcon={<FiExternalLink size={11} />}
                >
                  Ir a la cola de revisión
                </Button>
              }
              className="py-6"
            />
          ) : (
            <div className="overflow-x-auto">
              <Table stackable>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-info-fg">Fuente</TableHead>
                    <TableHead className="text-info-fg">ID externo</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-center">Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pub.external_records!.map((rec) => (
                    <TableRow
                      key={rec.id}
                      className={
                        rec.status === 'manual_review' || rec.status === 'pending'
                          ? 'bg-warning/5'
                          : ''
                      }
                    >
                      <TableCell label="Fuente">
                        <SourceChip
                          source={rec.source_name}
                          url={buildExternalSourceUrl(rec.source_name, rec.source_id, rec.doi ?? pub.doi)}
                        />
                      </TableCell>
                      <TableCell label="ID externo" className="text-xs font-mono text-fg-muted">{rec.source_id}</TableCell>
                      <TableCell label="Estado">
                        <RecordStatusBadge status={rec.status} />
                      </TableCell>
                      <TableCell label="Score" className="text-center">
                        {rec.match_score != null ? (
                          <span
                            className={`text-xs font-bold font-mono ${
                              rec.match_score >= 90
                                ? 'text-success'
                                : rec.match_score >= 70
                                ? 'text-warning'
                                : 'text-danger'
                            }`}
                          >
                            {rec.match_score.toFixed(0)}%
                          </span>
                        ) : (
                          '—'
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>

        {/* Authors */}
        <Card className="overflow-hidden p-0">
          <div className="px-5 py-4 flex items-center justify-between border-b border-border">
            <h2 className="font-bold text-fg">Autores</h2>
            <Badge tone="neutral" size="sm">
              {pub.authors?.length ?? 0}
            </Badge>
          </div>

          {!pub.authors || pub.authors.length === 0 ? (
            <div className="p-6 text-center text-sm text-fg-muted">Sin autores registrados</div>
          ) : (
            <div className="overflow-x-auto">
              <Table stackable>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead className="text-info-fg">ORCID</TableHead>
                    <TableHead>Perfiles</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...pub.authors]
                    .sort((a, b) => a.author_position - b.author_position)
                    .map((author, idx) => (
                      <AuthorRow key={author.author_id} author={author} pos={idx} />
                    ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>
      </div>

      {/* Field provenance + conflicts */}
      {pub.field_provenance && Object.keys(pub.field_provenance).length > 0 && (
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-fg">Procedencia de campos</h2>
            {conflictCount > 0 && (
              <Badge tone="warning" className="gap-1">
                <FiAlertTriangle size={11} /> {conflictCount} conflicto{conflictCount > 1 ? 's' : ''}
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(pub.field_provenance).map(([field, source]) => {
              const hasConflict = pub.field_conflicts && field in pub.field_conflicts;
              return (
                <div
                  key={field}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border ${
                    hasConflict
                      ? 'bg-warning/8 border-warning/25'
                      : 'bg-surface-muted border-border'
                  }`}
                >
                  <span className={`font-semibold ${hasConflict ? 'text-warning' : 'text-fg-muted'}`}>
                    {field}
                  </span>
                  <span className="text-fg-subtle">→</span>
                  <Badge tone="neutral" size="sm">
                    {source}
                  </Badge>
                  {hasConflict && <FiAlertTriangle size={10} className="text-warning" />}
                </div>
              );
            })}
          </div>

          {/* Conflicts detail */}
          {conflictCount > 0 && pub.field_conflicts && (
            <>
              <Separator className="my-4" />
              <p className="text-2xs font-bold uppercase tracking-wider mb-3 text-fg-muted">
                Detalle de conflictos
              </p>
              <div className="space-y-2">
                {Object.entries(pub.field_conflicts).map(([field, values]) => (
                  <div key={field} className="rounded-xl px-4 py-3 bg-warning/6 border border-warning/20">
                    <p className="text-xs font-bold mb-1 text-warning">{field}</p>
                    <pre className="text-xs whitespace-pre-wrap font-mono text-warning/90">
                      {typeof values === 'object' ? JSON.stringify(values, null, 2) : String(values)}
                    </pre>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      )}

      {/* Estado visual (si no tiene) */}
      {!statMeta && !updatingEstado && (
        <Card className="px-5 py-4 flex items-center gap-3 bg-surface-muted">
          <FiCircle className="flex-shrink-0 text-fg-muted" size={16} />
          <div className="flex-1">
            <p className="text-sm font-semibold text-fg-muted">Sin estado académico asignado</p>
            <p className="text-xs mt-0.5 text-fg-subtle">
              Usa el selector del encabezado para asignar uno.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
