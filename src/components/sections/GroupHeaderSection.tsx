import React, { useState } from 'react';
import Badge from '../common/Badge';
import { Badge as MetrikBadge } from '@juanarenas31/metrik-ui';
import Drawer from '../ui/Drawer';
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
  const visible = expanded ? items : items.slice(0, 3);
  return (
    <div className="space-y-1 mt-0.5">
      {visible.map((inst, i) => (
        <div key={i} className="flex items-start gap-2">
          <span
            aria-hidden
            className="mt-[7px] w-1 h-1 rounded-full flex-shrink-0 bg-text-faint"
          />
          <span>{inst}</span>
        </div>
      ))}
      {items.length > 3 && (
        <button
          onClick={() => setExpanded((e) => !e)}
          className="text-xs font-medium text-[var(--metrik-teal-500)] hover:opacity-80 transition-opacity duration-fast mt-1"
        >
          {expanded ? 'Ver menos' : `+${items.length - 3} más`}
        </button>
      )}
    </div>
  );
}

const InfoRow: React.FC<{ icon: string; label?: string; children: React.ReactNode }> = ({
  icon,
  label,
  children,
}) => (
  <div className="flex items-center gap-2.5">
    <span className="material-symbols-outlined text-[18px] leading-none flex-shrink-0 text-text-faint">
      {icon}
    </span>
    <div className="text-sm text-text-soft min-w-0">
      {label && <span className="font-medium text-text-muted">{label}: </span>}
      {children}
    </div>
  </div>
);

const StatusDot: React.FC<{ active?: boolean }> = ({ active }) => {
  if (active === undefined) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 text-2xs font-medium px-1.5 py-0.5 rounded-full ${
        active
          ? 'bg-success-soft text-success-fg'
          : 'bg-bg-soft text-text-muted'
      }`}
    >
      <span
        className="dot"
        style={{ background: active ? 'var(--color-success)' : 'var(--color-text-faint)' }}
      />
      {active ? 'Activo' : 'Inactivo'}
    </span>
  );
};

const ResearcherAvatar: React.FC<{ researcher: Researcher; size?: number }> = ({
  researcher,
  size = 32,
}) => (
  <div
    className="rounded-full flex-shrink-0 flex items-center justify-center overflow-hidden ring-1 ring-border"
    style={{
      width: size,
      height: size,
      background:
        'linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-active) 100%)',
    }}
  >
    {researcher.profileImage ? (
      <img
        src={researcher.profileImage}
        alt={researcher.name}
        className="w-full h-full object-cover"
      />
    ) : (
      <span className="text-white font-semibold" style={{ fontSize: size * 0.4 }}>
        {researcher.name.charAt(0).toUpperCase()}
      </span>
    )}
  </div>
);

/* ── Drawer body: all researchers ─────────────────────────────────────
   Pure content — the surrounding Drawer (portal, scroll-lock, animation,
   esc handler) lives in <Drawer>.                                       */

type ActiveFilter = 'all' | 'active' | 'inactive';

interface InvestigadoresDrawerBodyProps {
  researchers: Researcher[];
}

const InvestigadoresDrawerBody: React.FC<InvestigadoresDrawerBodyProps> = ({
  researchers,
}) => {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('all');

  const filtered = researchers.filter((r) => {
    const matchesQuery = !query.trim() || r.name.toLowerCase().includes(query.toLowerCase());
    const matchesActive =
      activeFilter === 'all' ||
      (activeFilter === 'active' && r.active === true) ||
      (activeFilter === 'inactive' && r.active === false);
    return matchesQuery && matchesActive;
  });

  const counts = {
    all: researchers.length,
    active: researchers.filter((r) => r.active === true).length,
    inactive: researchers.filter((r) => r.active === false).length,
  };

  const FILTERS: { key: ActiveFilter; label: string }[] = [
    { key: 'all', label: 'Todos' },
    { key: 'active', label: 'Activos' },
    { key: 'inactive', label: 'Inactivos' },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar — fixed at the top of the drawer body (NOT sticky inside scroll) */}
      <div className="flex-shrink-0 bg-bg border-b border-border px-4 py-3 space-y-2.5">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-text-faint pointer-events-none">
            search
          </span>
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar investigador…"
            className="w-full pl-8 pr-8 py-1.5 text-sm bg-surface border border-border rounded-md outline-none text-text placeholder:text-text-faint focus:border-[var(--metrik-teal-500)] focus:shadow-focus transition-colors duration-fast"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-text-faint hover:text-text transition-colors"
              aria-label="Limpiar búsqueda"
            >
              <span className="material-symbols-outlined text-[14px]">close</span>
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex gap-1 flex-wrap">
            {FILTERS.map((f) => {
              const isSelected = activeFilter === f.key;
              return (
                <button
                  key={f.key}
                  onClick={() => setActiveFilter(f.key)}
                  className={[
                    'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors duration-fast',
                    isSelected
                      ? 'bg-[var(--metrik-teal-500)] text-white'
                      : 'bg-surface text-text-muted hover:text-text border border-border',
                  ].join(' ')}
                >
                  {f.label}
                  <span className="tabular-nums opacity-80">({counts[f.key]})</span>
                </button>
              );
            })}
          </div>

          <p className="text-2xs text-text-muted tabular-nums whitespace-nowrap">
            {filtered.length} de {researchers.length}
          </p>
        </div>
      </div>

      {/* List — owns its own scroll region */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3">
        {filtered.length === 0 ? (
          <p className="text-sm text-text-muted text-center py-12">Sin resultados</p>
        ) : (
          <ul className="space-y-1">
            {filtered.map((r) => (
              <li
                key={r.id}
                className="flex items-center gap-3 px-2 py-2 rounded-md hover:bg-surface transition-colors duration-fast cursor-pointer"
              >
                <ResearcherAvatar researcher={r} size={36} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <p className="text-sm font-medium text-text truncate">{r.name}</p>
                    <StatusDot active={r.active} />
                  </div>
                  <p className="text-xs text-text-muted truncate">
                    {r.timeActive ?? r.specialty}
                  </p>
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

const GroupHeaderSection: React.FC<GroupHeaderSectionProps> = ({
  group,
  researchers = [],
  isLoading = false,
}) => {
  const [showModal, setShowModal] = useState(false);

  if (isLoading) {
    return (
      <section className="card p-6 lg:p-7">
        <div className="h-7 w-2/3 rounded shimmer mb-5" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-5 rounded shimmer" />
          ))}
        </div>
        <div className="h-32 rounded-lg shimmer" />
      </section>
    );
  }

  if (!group) {
    return (
      <section className="card p-12 flex flex-col items-center justify-center text-center">
        <span className="material-symbols-outlined text-4xl text-text-faint mb-2">
          {ICONS.GROUP}
        </span>
        <p className="text-sm text-text-muted">No hay información del grupo disponible</p>
      </section>
    );
  }

  return (
    <>
      <section className="card overflow-hidden">
        <div className="p-5 sm:p-6 lg:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Left: Group info */}
            <div className="lg:col-span-2 min-w-0">
              {/* Title row */}
              <div className="flex items-start gap-3 mb-5">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-active) 100%)',
                  }}
                >
                  <span
                    className="material-symbols-outlined text-white text-[20px]"
                    style={{ fontVariationSettings: "'FILL' 1, 'wght' 500" }}
                  >
                    {ICONS.GROUP}
                  </span>
                </div>
                <div className="min-w-0">
                  <h1
                    className="text-xl lg:text-2xl font-semibold leading-tight tracking-tight text-text"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {group.name}
                  </h1>
                  <p className="text-sm mt-1 text-text-muted">
                    Código:{' '}
                    <span className="font-mono text-text font-medium tabular-nums">
                      {group.code}
                    </span>
                  </p>
                </div>
              </div>

              {/* Details grid — two independent columns to avoid uneven row-height coupling */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 mb-5">
                {/* Left column — identidad y afiliación */}
                <div className="flex flex-col gap-3">
                  <InfoRow icon={ICONS.PERSON} label="Líder">
                    <span className="font-medium text-text">{group.leader}</span>
                  </InfoRow>

                  {group.institution && (
                    <InfoRow icon={ICONS.ACCOUNT_BALANCE}>
                      <InstitutionList raw={group.institution} />
                    </InfoRow>
                  )}

                  <InfoRow icon={ICONS.SCIENCE}>
                    <span className="text-text">{group.center}</span>
                  </InfoRow>

                  {group.area && (
                    <InfoRow icon={ICONS.MEDICAL}>
                      <span className="text-text">{group.area.replace(/ -- /g, ' · ')}</span>
                    </InfoRow>
                  )}
                </div>

                {/* Right column — metadata y contacto */}
                <div className="flex flex-col gap-3 mt-3 sm:mt-0">
                  {group.category && (
                    <InfoRow icon="grade" label="Categoría">
                      <MetrikBadge tone={CAT_TONE[group.category] ?? 'neutral'} size="md" className="w-8 justify-center">
                        {group.category}
                      </MetrikBadge>
                    </InfoRow>
                  )}

                  <InfoRow icon="hub" label="Interinstitucional">
                    <MetrikBadge tone={group.interinstitucional ? 'primary' : 'neutral'} size="sm">
                      {group.interinstitucional ? 'Sí' : 'No'}
                    </MetrikBadge>
                  </InfoRow>

                  <InfoRow icon={ICONS.LOCATION}>
                    <span className="text-text">{group.location}</span>
                  </InfoRow>

                  <InfoRow icon={ICONS.EVENT} label="Creación">
                    <span className="font-mono text-text font-medium tabular-nums">
                      {group.createdDate}
                    </span>
                  </InfoRow>

                  {group.website && (
                    <InfoRow icon="language">
                      <a
                        href={group.website.startsWith('http') ? group.website : `https://${group.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[var(--metrik-teal-500)] hover:opacity-80 transition-opacity duration-fast truncate block max-w-[240px]"
                      >
                        {group.website.replace(/^https?:\/\//, '')}{' '}
                        <span className="material-symbols-outlined text-[12px] align-baseline">
                          north_east
                        </span>
                      </a>
                    </InfoRow>
                  )}

                  {group.email && (
                    <InfoRow icon="mail">
                      <a
                        href={`mailto:${group.email}`}
                        className="font-medium text-[var(--metrik-teal-500)] hover:opacity-80 transition-opacity duration-fast"
                      >
                        {group.email}
                      </a>
                    </InfoRow>
                  )}

                  {group.groupLACUrl && (
                    <InfoRow icon={ICONS.OPEN_IN_NEW}>
                      <a
                        href={group.groupLACUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[var(--metrik-teal-500)] hover:opacity-80 transition-opacity duration-fast"
                      >
                        Ver en GrupLAC{' '}
                        <span className="material-symbols-outlined text-[12px] align-baseline">
                          north_east
                        </span>
                      </a>
                    </InfoRow>
                  )}
                </div>
              </div>

              {/* Research lines */}
              {group.researchLines && group.researchLines.length > 0 && (
                <div className="pt-5 border-t border-border">
                  <p className="text-2xs uppercase tracking-uppercase font-medium text-text-muted mb-3">
                    Líneas de investigación
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {group.researchLines.map((line, i) => (
                      <Badge key={i} text={line} variant="default" />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Researchers panel */}
            <div className="rounded-lg p-4 self-start bg-bg-soft border border-border">
              <div className="flex justify-between items-center mb-3">
                <p className="text-2xs uppercase tracking-uppercase font-medium text-text-muted">
                  Investigadores
                  {researchers.length > 0 && (
                    <span className="ml-1.5 normal-case tracking-normal text-text-faint tabular-nums">
                      ({researchers.length})
                    </span>
                  )}
                </p>
                <button
                  onClick={() => setShowModal(true)}
                  className="text-2xs font-semibold text-[var(--metrik-teal-500)] hover:opacity-80 transition-opacity duration-fast inline-flex items-center gap-0.5"
                >
                  Ver todos
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>

              <ul className="space-y-1 max-h-80 overflow-y-auto pr-1">
                {researchers.length > 0 ? (
                  researchers.slice(0, 12).map((r) => (
                    <li
                      key={r.id}
                      className="flex items-center gap-2.5 p-2 rounded-md hover:bg-surface transition-colors duration-fast cursor-pointer border border-transparent hover:border-border"
                    >
                      <ResearcherAvatar researcher={r} size={32} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <p className="text-sm font-medium text-text truncate">{r.name}</p>
                          <StatusDot active={r.active} />
                        </div>
                        <p className="text-2xs text-text-muted truncate">
                          {r.timeActive ?? r.specialty}
                        </p>
                      </div>
                    </li>
                  ))
                ) : (
                  <p className="text-xs text-text-muted text-center py-6">No hay investigadores</p>
                )}
              </ul>

              {researchers.length > 12 && (
                <button
                  onClick={() => setShowModal(true)}
                  className="w-full mt-2 text-xs font-medium text-text-soft hover:text-text py-1.5 rounded-md hover:bg-surface transition-colors duration-fast"
                >
                  + {researchers.length - 12} más
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <Drawer
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Investigadores del grupo"
        subtitle={group.name}
        icon={ICONS.PERSON}
        width="min(440px, 100vw)"
        bodyScroll={false}
      >
        <InvestigadoresDrawerBody researchers={researchers} />
      </Drawer>
    </>
  );
};

export default GroupHeaderSection;
