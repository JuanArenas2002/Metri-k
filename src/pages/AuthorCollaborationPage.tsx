import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  Badge,
  Button,
  Spinner,
  EmptyState,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  ToggleGroup,
  ToggleGroupItem,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  toast,
} from '@juanarenas31/metrik-ui';
import { api } from '../services/api';
import AuthorSearchInput, { type AuthorHit } from '../components/sections/authors/AuthorSearchInput';
import ExternalIdsChips from '../components/sections/authors/ExternalIdsChips';
import type { Coauthor, SharedPublicationsResponse } from '../types/authors';

export default function AuthorCollaborationPage() {
  /* ── coauthors ── */
  const [base, setBase] = useState<AuthorHit | null>(null);
  const [coauthors, setCoauthors] = useState<Coauthor[]>([]);
  const [loadingCo, setLoadingCo] = useState(false);
  const [includeLinked, setIncludeLinked] = useState(true);

  const loadCoauthors = useCallback(async (id: number, linked: boolean) => {
    setLoadingCo(true);
    try {
      const res = await api.getAuthorCoauthors(id, { include_linked: linked, limit: 100 });
      const list = Array.isArray(res) ? res : [];
      list.sort((a, b) => (b.shared_pubs ?? 0) - (a.shared_pubs ?? 0));
      setCoauthors(list);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudieron cargar los coautores');
      setCoauthors([]);
    } finally {
      setLoadingCo(false);
    }
  }, []);

  const handleBaseSelect = (a: AuthorHit) => {
    setBase(a);
    loadCoauthors(a.id, includeLinked);
  };
  const handleToggleLinked = (linked: boolean) => {
    setIncludeLinked(linked);
    if (base) loadCoauthors(base.id, linked);
  };

  /* ── shared publications ── */
  const [people, setPeople] = useState<AuthorHit[]>([]);
  const [matchType, setMatchType] = useState<'all' | 'any'>('all');
  const [shared, setShared] = useState<SharedPublicationsResponse | null>(null);
  const [loadingShared, setLoadingShared] = useState(false);

  const addPerson = (a: AuthorHit) =>
    setPeople((p) => (p.some((x) => x.id === a.id) ? p : [...p, a]));
  const removePerson = (id: number) => setPeople((p) => p.filter((x) => x.id !== id));

  const loadShared = useCallback(async (ids: number[], match: 'all' | 'any') => {
    setLoadingShared(true);
    try {
      const res = await api.getSharedPublications({
        author_ids: ids,
        match_type: match,
        page: 1,
        page_size: 50,
      });
      setShared(res);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudieron cargar las publicaciones compartidas');
      setShared(null);
    } finally {
      setLoadingShared(false);
    }
  }, []);

  const peopleIds = people.map((p) => p.id);

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link to="/procedimientos/autores">Autores</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>Colaboración</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <Tabs defaultValue="coautores">
        <TabsList>
          <TabsTrigger value="coautores">Coautores</TabsTrigger>
          <TabsTrigger value="compartidas">Publicaciones compartidas</TabsTrigger>
        </TabsList>

        {/* ── coautores ── */}
        <TabsContent value="coautores">
          <Card className="p-4 mb-4">
            <label htmlFor="acp-investigador" className="block text-[11px] uppercase tracking-widest font-medium text-fg-subtle mb-2">
              Investigador
            </label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1"><AuthorSearchInput inputId="acp-investigador" onSelect={handleBaseSelect} /></div>
              <label className="flex items-center gap-2 text-[12px] text-fg-muted whitespace-nowrap">
                <input
                  type="checkbox"
                  className="accent-[var(--metrik-primary)]"
                  checked={includeLinked}
                  onChange={(e) => handleToggleLinked(e.target.checked)}
                />
                Ampliar con perfiles vinculados
              </label>
            </div>
          </Card>

          {!base ? (
            <EmptyState
              icon={<span className="material-symbols-outlined text-[28px]">hub</span>}
              title="Red de colaboración"
              description="Busca un investigador para ver sus coautores consolidados, ordenados por publicaciones compartidas."
            />
          ) : loadingCo ? (
            <div className="flex justify-center py-16"><Spinner size="lg" /></div>
          ) : coauthors.length === 0 ? (
            <EmptyState
              icon={<span className="material-symbols-outlined text-[28px]">person_off</span>}
              title="Sin coautores" description={`No se hallaron coautores para ${base.name}.`}
            />
          ) : (
            <>
              <p className="text-[13px] text-fg-muted mb-3">
                <span className="font-medium text-fg">{coauthors.length}</span> coautores de{' '}
                <span className="font-medium text-fg">{base.name}</span> · cada persona aparece una sola vez.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {coauthors.map((c) => (
                  <Card key={c.id} className="p-4 flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/procedimientos/autores/identidad?author=${c.id}`}
                        className="flex items-center gap-2 min-w-0 group"
                      >
                        <span className="material-symbols-outlined text-[16px] text-fg-subtle">
                          {c.is_institutional ? 'verified_user' : 'person'}
                        </span>
                        <span className="text-[13px] font-medium text-fg truncate group-hover:text-primary transition-colors">
                          {c.name}
                        </span>
                      </Link>
                      <span className="flex flex-col items-end flex-shrink-0">
                        <span className="text-lg font-bold tabular-nums text-primary leading-none">{c.shared_pubs}</span>
                        <span className="text-[10px] text-fg-subtle uppercase">compartidas</span>
                      </span>
                    </div>
                    {c.external_ids && Object.keys(c.external_ids).length > 0 && (
                      <ExternalIdsChips externalIds={c.external_ids} />
                    )}
                  </Card>
                ))}
              </div>
            </>
          )}
        </TabsContent>

        {/* ── shared publications ── */}
        <TabsContent value="compartidas">
          <Card className="p-4 mb-4 space-y-4">
            <div>
              <label htmlFor="acp-personas" className="block text-[11px] uppercase tracking-widest font-medium text-fg-subtle mb-2">
                Personas a comparar
              </label>
              <AuthorSearchInput
                inputId="acp-personas"
                placeholder="Añade investigadores (acepta perfiles secundarios)…"
                excludeIds={peopleIds}
                onSelect={addPerson}
              />
            </div>

            {people.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {people.map((p) => (
                  <span key={p.id} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-2.5 py-1 text-[12px] text-fg">
                    {p.name}
                    <button type="button" onClick={() => removePerson(p.id)} aria-label="Quitar" className="text-fg-subtle hover:text-danger">
                      <span className="material-symbols-outlined text-[14px] align-middle">close</span>
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[12px] text-fg-muted">Coincidencia:</span>
                <ToggleGroup
                  type="single"
                  value={matchType}
                  onValueChange={(v) => v && setMatchType(v as 'all' | 'any')}
                >
                  <ToggleGroupItem value="all">Todas las personas</ToggleGroupItem>
                  <ToggleGroupItem value="any">Al menos una</ToggleGroupItem>
                </ToggleGroup>
              </div>
              <Button
                variant="primary"
                disabled={people.length < 2 || loadingShared}
                loading={loadingShared}
                onClick={() => loadShared(peopleIds, matchType)}
                leftIcon={<span className="material-symbols-outlined text-[16px]">search</span>}
              >
                Buscar
              </Button>
            </div>
            {people.length < 2 && (
              <p className="text-[12px] text-fg-subtle">Añade al menos dos personas para comparar.</p>
            )}
          </Card>

          {loadingShared ? (
            <div className="flex justify-center py-16"><Spinner size="lg" /></div>
          ) : shared ? (
            <SharedResults data={shared} />
          ) : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ── shared publications results ───────────────────────────────────────── */

function SharedResults({ data }: { data: SharedPublicationsResponse }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px]">
        <span className="text-fg">
          <span className="font-bold tabular-nums">{data.total_shared_publications}</span> publicaciones compartidas
        </span>
        <Badge tone="neutral" size="sm">
          coincidencia: {data.match_type === 'all' ? 'todas' : 'al menos una'}
        </Badge>
        {data.authors_not_found?.length > 0 && (
          <span className="text-warning text-[12px]">
            no encontrados: {data.authors_not_found.join(', ')}
          </span>
        )}
      </div>

      {data.shared_publications.length === 0 ? (
        <EmptyState
          icon={<span className="material-symbols-outlined text-[28px]">search_off</span>}
          title="Sin coincidencias" description="No hay publicaciones que cumplan el criterio."
        />
      ) : (
        <Card className="p-2 divide-y divide-border">
          {data.shared_publications.map((pub) => (
            <div key={pub.id} className="px-3 py-3">
              <div className="flex items-start justify-between gap-3">
                <Link to={`/productos/${pub.id}`} className="text-[13px] font-medium text-fg hover:text-primary transition-colors leading-snug">
                  {pub.title}
                </Link>
                {pub.is_open_access && <Badge tone="success" size="sm">OA</Badge>}
              </div>
              <div className="mt-1 flex items-center flex-wrap gap-x-3 gap-y-1 text-[11px] text-fg-subtle">
                {pub.publication_year && <span>{pub.publication_year}</span>}
                {pub.publication_type && <span className="capitalize">{pub.publication_type}</span>}
                {pub.source_journal && <span className="truncate max-w-[240px]">{pub.source_journal}</span>}
                {pub.citation_count != null && (
                  <span className="inline-flex items-center gap-0.5">
                    <span className="material-symbols-outlined text-[12px]">format_quote</span>{pub.citation_count}
                  </span>
                )}
                {pub.other_coauthors_count != null && pub.other_coauthors_count > 0 && (
                  <span>+{pub.other_coauthors_count} coautores</span>
                )}
              </div>
              {pub.shared_authors?.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {pub.shared_authors.map((a) => (
                    <Link
                      key={a.id}
                      to={`/procedimientos/autores/identidad?author=${a.id}`}
                      className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] text-primary hover:underline"
                    >
                      <span className="material-symbols-outlined text-[11px]">person</span>{a.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
