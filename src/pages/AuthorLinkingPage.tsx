import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Card,
  Badge,
  Button,
  Spinner,
  EmptyState,
  Separator,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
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
import type { AuthorRead, DuplicateGroup, SimilarAuthor } from '../types/authors';

/** Candidato uniforme que se puede mover a la bandeja de vinculación. */
interface Candidate {
  id: number;
  name: string;
  orcid?: string | null;
  is_institutional?: boolean;
  primary_author_id?: number | null;
  meta?: string;
}

function toCandidate(a: AuthorRead | SimilarAuthor | AuthorHit, meta?: string): Candidate {
  return {
    id: a.id,
    name: a.name,
    orcid: a.orcid ?? null,
    is_institutional: a.is_institutional,
    primary_author_id: (a as AuthorRead).primary_author_id ?? null,
    meta,
  };
}

interface CandidateRowProps {
  c: Candidate;
  inTray: boolean;
  isPrincipal: boolean;
  onSetPrincipal: (c: Candidate) => void;
  onAddSecondary: (c: Candidate) => void;
}

/* ── candidate row ── */
function CandidateRow({
  c,
  inTray,
  isPrincipal,
  onSetPrincipal,
  onAddSecondary,
}: CandidateRowProps) {
  const isSecondaryProfile = c.primary_author_id != null;
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5 bg-surface">
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="material-symbols-outlined text-[15px] text-fg-subtle">
            {c.is_institutional ? 'verified_user' : 'person'}
          </span>
          <span className="text-[13px] font-medium text-fg truncate">{c.name}</span>
          <span className="text-[11px] font-mono text-fg-subtle">#{c.id}</span>
          {isSecondaryProfile && <Badge tone="warning" size="sm">ya vinculado</Badge>}
        </div>
        <p className="mt-0.5 ml-6 text-[11px] text-fg-subtle truncate">
          {c.orcid ? `ORCID ${c.orcid}` : 'sin ORCID'}{c.meta ? `  ·  ${c.meta}` : ''}
        </p>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <Button
          type="button"
          variant={isPrincipal ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => onSetPrincipal(c)}
          title="Marcar como principal"
        >
          Principal
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={inTray && !isPrincipal}
          onClick={() => onAddSecondary(c)}
          title="Añadir como secundario"
        >
          + Secundario
        </Button>
      </div>
    </div>
  );
}

function normalizeDuplicates(res: unknown): DuplicateGroup[] {
  if (Array.isArray(res)) return res as DuplicateGroup[];
  if (res && typeof res === 'object') {
    const r = res as Record<string, unknown>;
    for (const k of ['items', 'groups', 'data', 'results']) {
      if (Array.isArray(r[k])) return r[k] as DuplicateGroup[];
    }
  }
  return [];
}

export default function AuthorLinkingPage() {
  const [searchParams] = useSearchParams();
  const presetPrimary = searchParams.get('primary');

  /* ── selection tray ── */
  const [principal, setPrincipal] = useState<Candidate | null>(null);
  const [secondaries, setSecondaries] = useState<Candidate[]>([]);
  const [linking, setLinking] = useState(false);

  /* ── duplicates ── */
  const [dupGroups, setDupGroups] = useState<DuplicateGroup[]>([]);
  const [loadingDups, setLoadingDups] = useState(false);
  const [dupError, setDupError] = useState<string | null>(null);

  /* ── similar ── */
  const [base, setBase] = useState<Candidate | null>(null);
  const [similar, setSimilar] = useState<SimilarAuthor[]>([]);
  const [loadingSim, setLoadingSim] = useState(false);

  /* preset principal from URL (?primary=ID) */
  useEffect(() => {
    if (!presetPrimary) return;
    const id = Number(presetPrimary);
    if (Number.isNaN(id)) return;
    api
      .getAuthorById(id)
      .then((a) => setPrincipal(toCandidate({ id, name: a?.name ?? `Autor #${id}`, ...a })))
      .catch(() => setPrincipal({ id, name: `Autor #${id}` }));
  }, [presetPrimary]);

  /* load duplicates */
  const loadDuplicates = useCallback(async () => {
    setLoadingDups(true);
    setDupError(null);
    try {
      const res = await api.getAuthorDuplicates({ min_group_size: 2, page: 1, page_size: 25 });
      setDupGroups(normalizeDuplicates(res));
    } catch (e) {
      setDupError(e instanceof Error ? e.message : 'No se pudieron cargar los duplicados');
      setDupGroups([]);
    } finally {
      setLoadingDups(false);
    }
  }, []);

  useEffect(() => { loadDuplicates(); }, [loadDuplicates]);

  /* load similar for base author */
  const loadSimilar = useCallback(async (a: Candidate) => {
    setLoadingSim(true);
    try {
      const res = await api.getSimilarAuthors(a.id, { threshold: 0.6, limit: 25 });
      setSimilar(Array.isArray(res) ? res : []);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudieron cargar autores similares');
      setSimilar([]);
    } finally {
      setLoadingSim(false);
    }
  }, []);

  /* ── tray operations ── */
  const setAsPrincipal = (c: Candidate) => {
    setSecondaries((p) => p.filter((s) => s.id !== c.id));
    setPrincipal(c);
  };
  const addSecondary = (c: Candidate) => {
    if (principal?.id === c.id) {
      toast.warning('Ese perfil ya es el principal seleccionado.');
      return;
    }
    setSecondaries((p) => (p.some((s) => s.id === c.id) ? p : [...p, c]));
  };
  const removeSecondary = (id: number) =>
    setSecondaries((p) => p.filter((s) => s.id !== id));

  const trayIds = [principal?.id, ...secondaries.map((s) => s.id)].filter(Boolean) as number[];

  /* ── validation + submit ── */
  const validationError = (() => {
    if (!principal) return 'Selecciona un perfil principal.';
    if (secondaries.length < 1) return 'Añade al menos un perfil secundario.';
    if (secondaries.some((s) => s.id === principal.id)) return 'El principal no puede estar en la lista de secundarios.';
    return null;
  })();

  const handleLink = async () => {
    if (validationError || !principal) return;
    setLinking(true);
    try {
      const res = await api.linkAuthors(principal.id, secondaries.map((s) => s.id));
      toast.success(
        res.message ?? `${res.linked_count} perfil(es) vinculado(s) a ${res.primary_author_name}`,
        { duration: 6000 },
      );
      // limpiar bandeja y refrescar candidatos
      setPrincipal(null);
      setSecondaries([]);
      loadDuplicates();
      if (base) loadSimilar(base);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo vincular');
    } finally {
      setLinking(false);
    }
  };

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link to="/procedimientos/autores">Autores</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>Vinculación</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* ── candidates ── */}
        <div className="lg:col-span-3 space-y-4">
          <Tabs defaultValue="duplicados">
            <TabsList>
              <TabsTrigger value="duplicados">Duplicados</TabsTrigger>
              <TabsTrigger value="similares">Similares</TabsTrigger>
            </TabsList>

            {/* duplicates */}
            <TabsContent value="duplicados">
              <Card className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[13px] text-fg-muted">Grupos de posibles duplicados detectados.</p>
                  <Button variant="ghost" size="sm" onClick={loadDuplicates} disabled={loadingDups}
                    leftIcon={<span className="material-symbols-outlined text-[15px]">refresh</span>}>
                    Recargar
                  </Button>
                </div>

                {loadingDups ? (
                  <div className="flex justify-center py-10"><Spinner size="md" /></div>
                ) : dupError ? (
                  <EmptyState
                    icon={<span className="material-symbols-outlined text-[24px] text-danger">error</span>}
                    title="Error" description={dupError}
                  />
                ) : dupGroups.length === 0 ? (
                  <EmptyState
                    icon={<span className="material-symbols-outlined text-[24px]">done_all</span>}
                    title="Sin duplicados" description="No se detectaron grupos de duplicados."
                  />
                ) : (
                  <div className="space-y-4">
                    {dupGroups.map((g, i) => (
                      <div key={g.group_key ?? i} className="rounded-lg border border-border bg-surface-muted/30 p-3">
                        <p className="text-[11px] uppercase tracking-wide text-fg-subtle mb-2">
                          Grupo {i + 1} · {g.authors?.length ?? 0} perfiles
                        </p>
                        <div className="space-y-2">
                          {(g.authors ?? []).map((a) => {
                            const c = toCandidate(a);
                            return (
                              <CandidateRow
                                key={c.id}
                                c={c}
                                inTray={trayIds.includes(c.id)}
                                isPrincipal={principal?.id === c.id}
                                onSetPrincipal={setAsPrincipal}
                                onAddSecondary={addSecondary}
                              />
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </TabsContent>

            {/* similar */}
            <TabsContent value="similares">
              <Card className="p-4 space-y-4">
                <div>
                  <label htmlFor="alp-autor-base" className="block text-[11px] uppercase tracking-widest font-medium text-fg-subtle mb-2">
                    Autor base
                  </label>
                  <AuthorSearchInput
                    inputId="alp-autor-base"
                    placeholder="Busca un autor para encontrar similares…"
                    onSelect={(a) => { const c = toCandidate(a); setBase(c); loadSimilar(c); }}
                  />
                </div>

                {base && (
                  <>
                    <div className="flex items-center gap-2 text-[13px] text-fg-muted">
                      <span className="material-symbols-outlined text-[16px]">person_search</span>
                      Similares a <span className="font-medium text-fg">{base.name}</span>
                    </div>
                    {loadingSim ? (
                      <div className="flex justify-center py-8"><Spinner size="md" /></div>
                    ) : similar.length === 0 ? (
                      <p className="text-[13px] text-fg-muted py-3 text-center">Sin candidatos similares.</p>
                    ) : (
                      <div className="space-y-2">
                        {similar.map((s) => {
                          const score = s.similarity ?? s.score;
                          const meta = score != null ? `similitud ${(score <= 1 ? score * 100 : score).toFixed(0)}%` : undefined;
                          const c = toCandidate(s, meta);
                          return (
                            <CandidateRow
                              key={c.id}
                              c={c}
                              inTray={trayIds.includes(c.id)}
                              isPrincipal={principal?.id === c.id}
                              onSetPrincipal={setAsPrincipal}
                              onAddSecondary={addSecondary}
                            />
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* ── selection tray ── */}
        <div className="lg:col-span-2">
          <Card className="p-5 lg:sticky lg:top-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="material-symbols-outlined text-[18px] text-fg-muted">call_merge</span>
              <h2 className="text-sm font-semibold text-fg">Bandeja de vinculación</h2>
            </div>
            <p className="text-[12px] text-fg-subtle mb-4">
              Elige un principal y uno o más secundarios. Es reversible.
            </p>

            {/* manual add */}
            <div className="mb-4">
              <AuthorSearchInput
                placeholder="Añadir autor por nombre/ORCID…"
                excludeIds={trayIds}
                onSelect={(a) => (principal ? addSecondary(toCandidate(a)) : setPrincipal(toCandidate(a)))}
              />
            </div>

            {/* principal slot */}
            <p className="text-[11px] uppercase tracking-widest font-medium text-fg-subtle mb-1.5">Principal</p>
            {principal ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-primary/40 bg-primary-soft/50 px-3 py-2.5 mb-4">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-fg truncate">{principal.name}</p>
                  <p className="text-[11px] font-mono text-fg-subtle">#{principal.id}</p>
                </div>
                <Button variant="ghost" size="icon" aria-label="Quitar principal" onClick={() => setPrincipal(null)}>
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </Button>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border px-3 py-3 mb-4 text-center text-[12px] text-fg-subtle">
                Marca un candidato como <span className="font-medium">Principal</span>.
              </div>
            )}

            {/* secondaries */}
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[11px] uppercase tracking-widest font-medium text-fg-subtle">
                Secundarios
              </p>
              <Badge tone="neutral" size="sm">{secondaries.length}</Badge>
            </div>
            {secondaries.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border px-3 py-3 mb-4 text-center text-[12px] text-fg-subtle">
                Añade al menos un perfil secundario.
              </div>
            ) : (
              <div className="space-y-2 mb-4">
                {secondaries.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-fg truncate">{s.name}</p>
                      <p className="text-[11px] font-mono text-fg-subtle">#{s.id}</p>
                    </div>
                    <Button variant="ghost" size="icon" aria-label="Quitar" onClick={() => removeSecondary(s.id)}>
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <Separator className="my-4" />

            {validationError && (
              <p className="flex items-center gap-1.5 text-[12px] text-fg-muted mb-3">
                <span className="material-symbols-outlined text-[15px] text-warning">info</span>
                {validationError}
              </p>
            )}

            <Can permission="authors:merge">
              <Button
                variant="primary"
                fullWidth
                loading={linking}
                disabled={!!validationError || linking}
                onClick={handleLink}
                leftIcon={<span className="material-symbols-outlined text-[16px]">link</span>}
              >
                Vincular {secondaries.length > 0 ? `${secondaries.length} perfil(es)` : ''}
              </Button>
            </Can>
          </Card>
        </div>
      </div>
    </div>
  );
}
