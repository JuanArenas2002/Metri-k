import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Card,
  Badge,
  Button,
  Switch,
  Spinner,
  EmptyState,
  Separator,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  toast,
} from '@juanarenas31/metrik-ui';
import { api } from '../services/api';
import { Can } from '../auth/AuthProvider';
import AuthorSearchInput, { type AuthorHit } from '../components/sections/authors/AuthorSearchInput';
import ExternalIdsChips from '../components/sections/authors/ExternalIdsChips';
import type { AuthorGroup, AuthorPublication, AuthorRead } from '../types/authors';

/* ── helpers ──────────────────────────────────────────────────────────── */

function verificationTone(status?: string): 'success' | 'warning' | 'neutral' {
  if (status === 'verified') return 'success';
  if (status === 'pending') return 'warning';
  return 'neutral';
}

function profileSources(a: AuthorRead): string[] {
  const out: string[] = [];
  if (a.scopus_id) out.push(`Scopus ${a.scopus_id}`);
  if (a.openalex_id) out.push(`OpenAlex ${a.openalex_id}`);
  if (a.wos_id) out.push(`WoS ${a.wos_id}`);
  if (a.cvlac_id) out.push(`CvLAC ${a.cvlac_id}`);
  if (a.google_scholar_id) out.push(`Scholar ${a.google_scholar_id}`);
  if (a.orcid) out.push(`ORCID ${a.orcid}`);
  return out;
}

/* ── page ─────────────────────────────────────────────────────────────── */

export default function AuthorIdentityPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlAuthor = searchParams.get('author');

  const [selectedId, setSelectedId] = useState<number | null>(
    urlAuthor ? Number(urlAuthor) : null,
  );

  const [group, setGroup] = useState<AuthorGroup | null>(null);
  const [loadingGroup, setLoadingGroup] = useState(false);
  const [groupError, setGroupError] = useState<string | null>(null);

  const [consolidated, setConsolidated] = useState(false);
  const [pubs, setPubs] = useState<AuthorPublication[]>([]);
  const [loadingPubs, setLoadingPubs] = useState(false);

  const [unlinking, setUnlinking] = useState<number[]>([]);

  /* fetch group */
  const loadGroup = useCallback(async (id: number) => {
    setLoadingGroup(true);
    setGroupError(null);
    try {
      const g = await api.getAuthorGroup(id);
      setGroup(g);
    } catch (e) {
      setGroup(null);
      setGroupError(e instanceof Error ? e.message : 'No se pudo cargar la identidad');
    } finally {
      setLoadingGroup(false);
    }
  }, []);

  useEffect(() => {
    if (selectedId != null) loadGroup(selectedId);
  }, [selectedId, loadGroup]);

  /* fetch publications (depends on primary id + consolidation toggle) */
  const primaryId = group?.primary.id;
  useEffect(() => {
    if (primaryId == null) { setPubs([]); return; }
    let cancelled = false;
    const ac = new AbortController();
    setLoadingPubs(true);
    api
      .getAuthorPublications(primaryId, { include_linked: consolidated, limit: 200 }, ac.signal)
      .then((list) => { if (!cancelled) setPubs(Array.isArray(list) ? list : []); })
      .catch(() => { if (!cancelled) setPubs([]); })
      .finally(() => { if (!cancelled) setLoadingPubs(false); });
    return () => { cancelled = true; ac.abort(); };
  }, [primaryId, consolidated]);

  const handleSelect = (a: AuthorHit) => {
    setSelectedId(a.id);
    setConsolidated(false);
    setSearchParams({ author: String(a.id) }, { replace: true });
  };

  const handleUnlink = async (id: number, name: string) => {
    setUnlinking((p) => [...p, id]);
    try {
      const res = await api.unlinkAuthors([id]);
      toast.success(res.message ?? `Perfil "${name}" desvinculado`);
      if (selectedId != null) await loadGroup(selectedId);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo desvincular el perfil');
    } finally {
      setUnlinking((p) => p.filter((x) => x !== id));
    }
  };

  /* member id → name, for via_author_ids tooltips */
  const memberNames = useMemo(() => {
    const m = new Map<number, string>();
    if (group) {
      m.set(group.primary.id, group.primary.name);
      group.linked.forEach((l) => m.set(l.id, l.name));
    }
    return m;
  }, [group]);

  const searchedIsSecondary = group != null && selectedId != null && selectedId !== group.primary.id;

  return (
    <div className="space-y-6">
      {/* breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/procedimientos/autores">Autores</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Identidad</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* search */}
      <Card className="p-4">
        <label htmlFor="aip-buscar" className="block text-[11px] uppercase tracking-widest font-medium text-fg-subtle mb-2">
          Buscar persona
        </label>
        <AuthorSearchInput inputId="aip-buscar" onSelect={handleSelect} autoFocus={selectedId == null} />
      </Card>

      {/* states */}
      {selectedId == null && (
        <EmptyState
          icon={<span className="material-symbols-outlined text-[28px]">fingerprint</span>}
          title="Consulta una identidad"
          description="Busca un autor por nombre u ORCID. La ficha resuelve siempre el perfil principal, aunque consultes un perfil secundario."
        />
      )}

      {loadingGroup && (
        <div className="flex items-center justify-center py-16">
          <Spinner size="lg" />
        </div>
      )}

      {groupError && !loadingGroup && (
        <EmptyState
          icon={<span className="material-symbols-outlined text-[28px] text-danger">error</span>}
          title="No se pudo cargar la identidad"
          description={groupError}
          action={selectedId != null && <Button variant="outline" onClick={() => loadGroup(selectedId)}>Reintentar</Button>}
        />
      )}

      {group && !loadingGroup && (
        <>
          {searchedIsSecondary && (
            <div className="flex items-center gap-2.5 rounded-lg border border-warning/30 bg-warning/5 px-3.5 py-2.5">
              <span className="material-symbols-outlined text-[18px] text-warning">call_merge</span>
              <p className="text-[13px] text-fg-muted">
                El perfil <span className="font-mono">#{selectedId}</span> es{' '}
                <span className="font-medium text-fg">secundario</span>. Mostrando la identidad principal{' '}
                <span className="font-medium text-fg">{group.primary.name}</span>{' '}
                <span className="font-mono text-fg-subtle">#{group.primary.id}</span>.
              </p>
            </div>
          )}

          {/* identity header */}
          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-primary to-primary-hover text-primary-fg shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">
                    {group.primary.is_institutional ? 'verified_user' : 'person'}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-xl font-bold tracking-tight text-fg">{group.primary.name}</h1>
                    <Badge tone="primary" size="sm">principal</Badge>
                    {group.primary.is_institutional && <Badge tone="info" size="sm">institucional</Badge>}
                    {group.primary.verification_status && (
                      <Badge tone={verificationTone(group.primary.verification_status)} size="sm">
                        {group.primary.verification_status}
                      </Badge>
                    )}
                  </div>
                  <p className="text-[12px] text-fg-subtle mt-0.5 font-mono">#{group.primary.id}</p>
                </div>
              </div>

              <div className="flex items-center gap-5">
                <div className="text-right">
                  <p className="text-2xl font-bold tabular-nums text-fg">{group.total_publications}</p>
                  <p className="text-[11px] text-fg-subtle uppercase tracking-wide">publicaciones</p>
                </div>
                <Separator orientation="vertical" className="h-10" />
                <div className="text-right">
                  <p className="text-2xl font-bold tabular-nums text-fg">{group.member_ids.length}</p>
                  <p className="text-[11px] text-fg-subtle uppercase tracking-wide">perfiles</p>
                </div>
              </div>
            </div>

            <Separator className="my-4" />

            <p className="text-[11px] uppercase tracking-widest font-medium text-fg-subtle mb-2.5">
              Identificadores externos del grupo
            </p>
            <ExternalIdsChips externalIds={group.external_ids} orcids={group.orcids} />
          </Card>

          {/* linked profiles */}
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-3.5">
              <span className="material-symbols-outlined text-[18px] text-fg-muted">account_tree</span>
              <h2 className="text-sm font-semibold text-fg">Perfiles vinculados</h2>
              <Badge tone="neutral" size="sm">{group.linked.length}</Badge>
            </div>

            {group.linked.length === 0 ? (
              <p className="text-[13px] text-fg-muted">
                Esta identidad no tiene perfiles secundarios vinculados.{' '}
                <Link to={`/procedimientos/autores/vinculacion?primary=${group.primary.id}`} className="text-primary hover:underline">
                  Buscar candidatos para vincular →
                </Link>
              </p>
            ) : (
              <div className="space-y-2.5">
                {group.linked.map((p) => {
                  const busy = unlinking.includes(p.id);
                  const sources = profileSources(p);
                  return (
                    <div
                      key={p.id}
                      className="flex items-start justify-between gap-3 rounded-lg border border-border bg-surface-muted/40 px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="material-symbols-outlined text-[15px] text-fg-subtle">person</span>
                          <span className="text-sm font-medium text-fg truncate">{p.name}</span>
                          <span className="text-[11px] font-mono text-fg-subtle">#{p.id}</span>
                          {p.is_institutional && <Badge tone="info" size="sm">institucional</Badge>}
                        </div>
                        {sources.length > 0 && (
                          <p className="mt-1 ml-6 text-[11px] font-mono text-fg-muted truncate">
                            {sources.join('  ·  ')}
                          </p>
                        )}
                      </div>
                      <Can permission="authors:merge">
                        <Button
                          variant="outline"
                          size="sm"
                          loading={busy}
                          disabled={busy}
                          leftIcon={<span className="material-symbols-outlined text-[15px]">link_off</span>}
                          onClick={() => handleUnlink(p.id, p.name)}
                        >
                          Desvincular
                        </Button>
                      </Can>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* publications */}
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-fg-muted">menu_book</span>
                <h2 className="text-sm font-semibold text-fg">Producción</h2>
                {!loadingPubs && <Badge tone="neutral" size="sm">{pubs.length}</Badge>}
              </div>
              <label htmlFor="aip-consolidado" className="flex items-center gap-2.5 cursor-pointer select-none">
                <span className="text-[13px] text-fg-muted">Ver producción consolidada del grupo</span>
                <Switch
                  id="aip-consolidado"
                  checked={consolidated}
                  onCheckedChange={setConsolidated}
                  disabled={group.linked.length === 0}
                  aria-label="Consolidar producción del grupo"
                />
              </label>
            </div>

            {loadingPubs ? (
              <div className="flex items-center justify-center py-10">
                <Spinner size="md" />
              </div>
            ) : pubs.length === 0 ? (
              <p className="text-[13px] text-fg-muted py-4 text-center">Sin publicaciones registradas.</p>
            ) : (
              <div className="divide-y divide-border">
                {pubs.map((pub) => {
                  const via = pub.via_author_ids ?? [];
                  const multi = consolidated && via.length > 1;
                  return (
                    <div key={pub.id} className="py-3 flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-2">
                          <Link
                            to={`/productos/${pub.id}`}
                            className="text-[13px] font-medium text-fg hover:text-primary transition-colors leading-snug"
                          >
                            {pub.title}
                          </Link>
                          {multi && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="inline-flex items-center gap-0.5 flex-shrink-0 rounded-full bg-primary-soft text-primary px-1.5 py-0.5 text-[10px] font-medium cursor-help">
                                  <span className="material-symbols-outlined text-[12px]">call_merge</span>
                                  {via.length}
                                </span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="text-[11px] font-medium mb-0.5">Aportada por {via.length} perfiles:</p>
                                <ul className="text-[11px] space-y-0.5">
                                  {via.map((vid) => (
                                    <li key={vid}>{memberNames.get(vid) ?? `Perfil #${vid}`}</li>
                                  ))}
                                </ul>
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                        <div className="mt-1 flex items-center flex-wrap gap-x-3 gap-y-1 text-[11px] text-fg-subtle">
                          {pub.publication_year && <span>{pub.publication_year}</span>}
                          {pub.publication_type && <span className="capitalize">{pub.publication_type}</span>}
                          {pub.source_journal && <span className="truncate max-w-[260px]">{pub.source_journal}</span>}
                          {pub.citation_count != null && (
                            <span className="inline-flex items-center gap-0.5">
                              <span className="material-symbols-outlined text-[12px]">format_quote</span>
                              {pub.citation_count}
                            </span>
                          )}
                          {pub.is_open_access && <Badge tone="success" size="sm">OA</Badge>}
                          {pub.sources?.map((s) => (
                            <span key={s} className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-fg-muted">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
