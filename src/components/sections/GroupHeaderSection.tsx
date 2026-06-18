import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, Grid, Input, Separator, Skeleton, Stack } from '@juanarenas31/metrik-ui';
import Drawer from '../ui/Drawer';
import InvestigadorHistorialModal from './InvestigadorHistorialModal';
import { toneDeCategoria, categoriaCorta } from '../../utils/categoriaMinciencias';
import { ICONS } from '../../constants';
import type { ResearchGroup, Researcher } from '../../types';

type BadgeTone = 'primary' | 'success' | 'accent' | 'warning' | 'neutral';
const CAT_TONE: Record<string, BadgeTone> = {
  A1: 'primary',
  A:  'success',
  B:  'accent',
  C:  'warning',
  D:  'neutral',
};

interface GroupHeaderSectionProps {
  group?: ResearchGroup;
  researchers?: Researcher[];
  isLoading?: boolean;
}

/* ── Sub-pieces ───────────────────────────────────────────────────────── */

function InstitutionList({ raw }: { raw: string }) {
  const [expanded, setExpanded] = useState(false);
  const items = raw.split(' · ').filter(Boolean);
  const visible = expanded ? items : items.slice(0, 4);
  return (
    <div>
      <Grid cols={1} className="sm:grid-cols-2 gap-x-6 gap-y-2">
        {visible.map((inst) => (
          <Stack key={inst} direction="row" align="center" gap="sm" className="min-w-0">
            <span className="material-symbols-outlined text-[16px] flex-shrink-0 text-fg-subtle">
              apartment
            </span>
            <span className="text-sm text-fg truncate" title={inst}>
              {inst}
            </span>
          </Stack>
        ))}
      </Grid>
      {items.length > 4 && (
        <Button
          variant="link"
          size="sm"
          className="h-auto px-0 mt-2.5"
          onClick={() => setExpanded((e) => !e)}
        >
          {expanded ? 'Ver menos' : `Ver ${items.length - 4} más`}
        </Button>
      )}
    </div>
  );
}

/* ── Layout primitives: data-sheet field + section block ──────────────── */

const Dot: React.FC = () => (
  <span aria-hidden className="w-1 h-1 rounded-full flex-shrink-0 bg-fg-subtle/60" />
);

const Field: React.FC<{ label: string; className?: string; children: React.ReactNode }> = ({
  label,
  className,
  children,
}) => (
  <Stack gap="xs" className={`min-w-0 ${className ?? ''}`}>
    <span className="text-2xs uppercase tracking-wider font-medium text-fg-subtle">{label}</span>
    <div className="text-sm text-fg">{children}</div>
  </Stack>
);

const SectionBlock: React.FC<{ label: string; count?: number; children: React.ReactNode }> = ({
  label,
  count,
  children,
}) => (
  <div>
    <Separator className="mb-4" />
    <Stack direction="row" align="center" gap="sm" className="mb-3">
      <span className="text-2xs uppercase tracking-wider font-medium text-fg-muted">{label}</span>
      {count !== undefined && (
        <Badge tone="neutral" size="sm" className="tabular-nums">
          {count}
        </Badge>
      )}
    </Stack>
    {children}
  </div>
);

const StatusDot: React.FC<{ active?: boolean }> = ({ active }) => {
  if (active === undefined) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 text-2xs font-medium px-1.5 py-0.5 rounded-full ${
        active ? 'bg-success/10 text-success' : 'bg-surface-muted text-fg-muted'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-success' : 'bg-fg-subtle'}`} />
      {active ? '✓' : '✗'}
    </span>
  );
};

const ResearcherAvatar: React.FC<{ researcher: Researcher; size?: number }> = ({
  researcher,
  size = 32,
}) => (
  <div
    className="rounded-full flex-shrink-0 flex items-center justify-center overflow-hidden ring-1 ring-border bg-gradient-to-br from-primary to-primary-hover"
    style={{ width: size, height: size }}
  >
    {researcher.profileImage ? (
      <img
        src={researcher.profileImage}
        alt={researcher.name}
        className="w-full h-full object-cover"
      />
    ) : (
      <span className="text-primary-fg font-semibold" style={{ fontSize: size * 0.4 }}>
        {researcher.name.charAt(0).toUpperCase()}
      </span>
    )}
  </div>
);

/* ── Drawer body: all researchers ─────────────────────────────────────
   Pure content — the surrounding Drawer (portal, scroll-lock, animation,
   esc handler) lives in <Drawer>.                                       */

interface InvestigadoresDrawerBodyProps {
  researchers: Researcher[];
  onSelect?: (r: Researcher) => void;
}

const InvestigadoresDrawerBody: React.FC<InvestigadoresDrawerBodyProps> = ({ researchers, onSelect }) => {
  const [query, setQuery] = useState('');

  const filtered = query.trim()
    ? researchers.filter((r) => r.name.toLowerCase().includes(query.toLowerCase()))
    : researchers;

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar — fixed at the top of the drawer body (NOT sticky inside scroll) */}
      <div className="flex-shrink-0 bg-bg border-b border-border px-4 py-3 space-y-2.5">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-fg-subtle pointer-events-none z-10">
            search
          </span>
          <Input
            autoFocus
            type="text"
            size="sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar investigador…"
            className="pl-8 pr-8"
          />
          {query && (
            <button type="button"
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-fg-subtle hover:text-fg transition-colors"
              aria-label="Limpiar búsqueda"
            >
              <span className="material-symbols-outlined text-[14px]">close</span>
            </button>
          )}
        </div>

        <p className="text-2xs text-fg-muted tabular-nums whitespace-nowrap text-right">
          {filtered.length} de {researchers.length} activos
        </p>
      </div>

      {/* List — owns its own scroll region */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3">
        {filtered.length === 0 ? (
          <p className="text-sm text-fg-muted text-center py-12">Sin resultados</p>
        ) : (
          <ul className="space-y-1">
            {filtered.map((r) => (
              <li
                key={r.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelect?.(r)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect?.(r);
                  }
                }}
                title="Ver historial de categorías"
                className="flex items-center gap-3 px-2 py-2 rounded-md hover:bg-surface-muted transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ResearcherAvatar researcher={r} size={36} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <p className="text-sm font-medium text-fg truncate">{r.name}</p>
                    {r.categoria && (
                      <Badge tone={toneDeCategoria(r.categoria)} size="sm" className="flex-shrink-0">
                        {categoriaCorta(r.categoria)}
                      </Badge>
                    )}
                    <StatusDot active={r.active} />
                  </div>
                  <p className="text-xs text-fg-muted truncate">{r.timeActive ?? r.specialty}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

/* ── GroupHeaderSection ──────────────────────────────────────────────── */

/** Referencia estable para el default de array. */
const EMPTY: never[] = [];


function GroupInfoColumn({ group }: { group: ResearchGroup }) {
  return (
            <Stack gap="lg" className="lg:col-span-2 min-w-0">
              {/* Header — identidad principal + metadatos en línea */}
              <Stack direction="row" align="start" className="gap-3.5">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-primary to-primary-hover text-primary-fg shadow-sm">
                  <span
                    className="material-symbols-outlined text-[22px]"
                    style={{ fontVariationSettings: "'FILL' 1, 'wght' 500" }}
                  >
                    {ICONS.GROUP}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <Stack direction="row" align="center" wrap className="gap-2">
                    <h1 className="text-xl lg:text-2xl font-semibold leading-tight tracking-tight text-fg">
                      {group.name}
                    </h1>
                    {group.category && (
                      <Badge
                        tone={CAT_TONE[group.category] ?? 'neutral'}
                        size="sm"
                        className="flex-shrink-0"
                      >
                        Categoría {group.category}
                      </Badge>
                    )}
                  </Stack>
                  <Stack direction="row" align="center" wrap className="gap-x-2.5 gap-y-1 mt-2 text-sm text-fg-muted">
                    <span className="inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px] text-fg-subtle">tag</span>
                      <span className="font-mono text-fg font-medium tabular-nums">{group.code}</span>
                    </span>
                    {group.location && (
                      <>
                        <Dot />
                        <span className="inline-flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px] text-fg-subtle">
                            {ICONS.LOCATION}
                          </span>
                          {group.location}
                        </span>
                      </>
                    )}
                    {group.createdDate && (
                      <>
                        <Dot />
                        <span className="inline-flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px] text-fg-subtle">
                            {ICONS.EVENT}
                          </span>
                          <span className="font-mono tabular-nums">{group.createdDate}</span>
                        </span>
                      </>
                    )}
                  </Stack>
                </div>
              </Stack>

              {/* Ficha de datos — campos etiquetados */}
              <Grid asChild cols={1} className="sm:grid-cols-2 gap-x-8 gap-y-4">
                <dl>
                  <Field label="Líder">
                    <span className="font-medium">{group.leader}</span>
                  </Field>

                  <Field label="Interinstitucional">
                    <Badge tone={group.interinstitucional ? 'primary' : 'neutral'} size="sm">
                      {group.interinstitucional ? 'Sí' : 'No'}
                    </Badge>
                  </Field>

                  {group.area && (
                    <Field label="Área de conocimiento" className="sm:col-span-2">
                      {group.area.replace(/ -- /g, ' · ')}
                    </Field>
                  )}

                  {group.center && <Field label="Centro / Sede">{group.center}</Field>}

                  {(group.email || group.website || group.groupLACUrl) && (
                    <Field label="Contacto y enlaces" className="sm:col-span-2">
                      <Stack direction="row" align="center" wrap className="gap-x-5 gap-y-1.5">
                        {group.email && (
                          <Button
                            asChild
                            variant="link"
                            size="sm"
                            className="h-auto px-0 gap-1.5"
                            leftIcon={<span className="material-symbols-outlined text-[15px]">mail</span>}
                          >
                            <a href={`mailto:${group.email}`}>{group.email}</a>
                          </Button>
                        )}
                        {group.website && (
                          <Button
                            asChild
                            variant="link"
                            size="sm"
                            className="h-auto px-0 gap-1.5 max-w-[260px]"
                            leftIcon={<span className="material-symbols-outlined text-[15px]">language</span>}
                            rightIcon={<span className="material-symbols-outlined text-[12px]">north_east</span>}
                          >
                            <a
                              href={group.website.startsWith('http') ? group.website : `https://${group.website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <span className="truncate">{group.website.replace(/^https?:\/\//, '')}</span>
                            </a>
                          </Button>
                        )}
                        {group.groupLACUrl && (
                          <Button
                            asChild
                            variant="link"
                            size="sm"
                            className="h-auto px-0 gap-1.5"
                            leftIcon={
                              <span className="material-symbols-outlined text-[15px]">{ICONS.OPEN_IN_NEW}</span>
                            }
                            rightIcon={<span className="material-symbols-outlined text-[12px]">north_east</span>}
                          >
                            <a href={group.groupLACUrl} target="_blank" rel="noopener noreferrer">
                              Ver en GrupLAC
                            </a>
                          </Button>
                        )}
                      </Stack>
                    </Field>
                  )}
                </dl>
              </Grid>

              {/* Instituciones vinculadas */}
              {group.institution && (
                <SectionBlock
                  label="Instituciones vinculadas"
                  count={group.institution.split(' · ').filter(Boolean).length}
                >
                  <InstitutionList raw={group.institution} />
                </SectionBlock>
              )}

              {/* Centros a los que pertenece */}
              {group.centros && group.centros.length > 0 && (
                <SectionBlock label="Centros a los que pertenece" count={group.centros.length}>
                  <Stack direction="row" wrap className="gap-1.5">
                    {group.centros.map((c) => (
                      <Link key={c.id} to={`/grupos/centros/${c.id}`} title={c.nombre} className="max-w-full">
                        <Badge
                          tone="neutral"
                          size="sm"
                          className="gap-1.5 border border-border cursor-pointer transition-colors hover:border-primary hover:text-primary max-w-full"
                        >
                          <span className="material-symbols-outlined text-[14px] flex-shrink-0">domain</span>
                          <span className="truncate">{c.siglas || c.nombre}</span>
                        </Badge>
                      </Link>
                    ))}
                  </Stack>
                </SectionBlock>
              )}

              {/* Líneas de investigación */}
              {group.researchLines && group.researchLines.length > 0 && (
                <SectionBlock label="Líneas de investigación" count={group.researchLines.length}>
                  <Stack direction="row" wrap className="gap-1.5">
                    {group.researchLines.map((line) => (
                      <Badge key={line} tone="success" size="sm">
                        {line}
                      </Badge>
                    ))}
                  </Stack>
                </SectionBlock>
              )}
            </Stack>
  );
}

function GroupResearchersPanel({
  researchers,
  onSelectResearcher,
  onViewAll,
}: {
  researchers: Researcher[];
  onSelectResearcher: (r: Researcher) => void;
  onViewAll: () => void;
}) {
  return (
            <div className="rounded-xl p-4 self-start bg-surface-muted border border-border">
              <div className="flex justify-between items-center mb-3">
                <p className="text-2xs uppercase tracking-wider font-medium text-fg-muted inline-flex items-center gap-2">
                  Investigadores activos
                  {researchers.length > 0 && (
                    <span className="text-2xs font-semibold text-fg-subtle tabular-nums px-1.5 py-0.5 rounded bg-surface">
                      {researchers.length}
                    </span>
                  )}
                </p>
                <Button
                  variant="link"
                  size="sm"
                  className="h-auto px-0 gap-0.5 text-2xs"
                  onClick={() => onViewAll()}
                  rightIcon={<span className="material-symbols-outlined text-[14px]">arrow_forward</span>}
                >
                  Ver todos
                </Button>
              </div>

              <ul className="space-y-1 max-h-80 overflow-y-auto pr-1">
                {researchers.length > 0 ? (
                  researchers.slice(0, 12).map((r) => (
                    <li
                      key={r.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectResearcher(r)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectResearcher(r);
                        }
                      }}
                      title="Ver historial de categorías"
                      className="flex items-center gap-2.5 p-2 rounded-md hover:bg-surface transition-colors cursor-pointer border border-transparent hover:border-border outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ResearcherAvatar researcher={r} size={32} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <p className="text-sm font-medium text-fg truncate">{r.name}</p>
                          {r.categoria && (
                            <Badge
                              tone={toneDeCategoria(r.categoria)}
                              size="sm"
                              className="flex-shrink-0"
                            >
                              {categoriaCorta(r.categoria)}
                            </Badge>
                          )}
                          <StatusDot active={r.active} />
                        </div>
                        <p className="text-2xs text-fg-muted truncate">{r.timeActive ?? r.specialty}</p>
                      </div>
                    </li>
                  ))
                ) : (
                  <p className="text-xs text-fg-muted text-center py-6">No hay investigadores</p>
                )}
              </ul>

              {researchers.length > 12 && (
                <Button
                  variant="ghost"
                  size="sm"
                  fullWidth
                  className="mt-2 text-xs font-medium text-fg-muted"
                  onClick={() => onViewAll()}
                >
                  + {researchers.length - 12} más
                </Button>
              )}
            </div>
  );
}

const GroupHeaderSection: React.FC<GroupHeaderSectionProps> = ({
  group,
  researchers = EMPTY,
  isLoading = false,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [histResearcher, setHistResearcher] = useState<Researcher | null>(null);

  // Solo investigadores activos — se ocultan los inactivos
  const activeResearchers = researchers.filter((r) => r.active !== false);

  if (isLoading) {
    return (
      <Card className="p-6 lg:p-7">
        <Skeleton className="h-7 w-2/3 mb-5" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-5" />
          ))}
        </div>
        <Skeleton className="h-32 rounded-lg" />
      </Card>
    );
  }

  if (!group) {
    return (
      <Card className="p-12 flex flex-col items-center justify-center text-center">
        <span className="material-symbols-outlined text-4xl text-fg-subtle mb-2">{ICONS.GROUP}</span>
        <p className="text-sm text-fg-muted">No hay información del grupo disponible</p>
      </Card>
    );
  }

  return (
    <>
      <Card className="overflow-hidden p-0">
        <div className="p-5 sm:p-6 lg:p-7">
          <Grid cols={1} className="lg:grid-cols-3 gap-6 lg:gap-8">
            <GroupInfoColumn group={group} />
            <GroupResearchersPanel
              researchers={activeResearchers}
              onSelectResearcher={setHistResearcher}
              onViewAll={() => setShowModal(true)}
            />
          </Grid>
        </div>
      </Card>

      <Drawer
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Investigadores del grupo"
        subtitle={group.name}
        icon={ICONS.PERSON}
        width="min(440px, 100vw)"
        bodyScroll={false}
      >
        <InvestigadoresDrawerBody
          researchers={activeResearchers}
          onSelect={(r) => {
            setShowModal(false);
            setHistResearcher(r);
          }}
        />
      </Drawer>

      <InvestigadorHistorialModal
        researcher={histResearcher}
        onClose={() => setHistResearcher(null)}
      />
    </>
  );
};

export default GroupHeaderSection;
