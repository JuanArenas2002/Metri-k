import React from 'react';
import type { ResearcherProfile } from '../../types';
import { platformUrl } from '../../config/externalLinks';

interface ResearcherHeaderProps {
  researcher?: ResearcherProfile;
  isLoading?: boolean;
}

/* ── Platform identifiers (brand dot colour preserved, chrome from tokens) ── */

function getPlatforms(r: ResearcherProfile) {
  return [
    { key: 'orcid', label: 'ORCID', shortId: r.orcid?.replace('https://orcid.org/', ''), url: platformUrl.orcid(r.orcid), dot: '#a6ce39' },
    { key: 'scopus', label: 'Scopus', shortId: r.scopusId, url: platformUrl.scopus(r.scopusId), dot: '#e9711c' },
    { key: 'wos', label: 'Web of Science', shortId: r.wosId, url: platformUrl.wos(r.wosId), dot: '#0ea5e9' },
    { key: 'cvlac', label: 'CvLAC', shortId: r.cvlacId, url: platformUrl.cvlac(r.cvlacId), dot: '#ef4444' },
    { key: 'openalex', label: 'OpenAlex', shortId: r.openalexId?.split('/').pop(), url: platformUrl.openalex(r.openalexId), dot: '#8b5cf6' },
    { key: 'googleScholar', label: 'Google Scholar', shortId: r.googleScholarId, url: platformUrl.googleScholar(r.googleScholarId), dot: '#4285f4' },
  ].filter((p) => p.shortId && p.url);
}

/* ── Stat pill ───────────────────────────────────────────────────────── */

function StatPill({ icon, label, value }: { icon: string; label: string; value?: number | null }) {
  return (
    <div className="flex items-center gap-3 rounded-lg px-4 py-2.5 min-w-[110px] bg-bg-soft border border-border">
      <span className="material-symbols-outlined text-[20px] text-accent">{icon}</span>
      <div>
        <p
          className="text-lg font-semibold leading-none tabular-nums text-text"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {value != null ? value.toLocaleString() : '—'}
        </p>
        <p className="text-2xs uppercase tracking-uppercase font-medium mt-0.5 text-text-muted">
          {label}
        </p>
      </div>
    </div>
  );
}

/* ── Tag chip ────────────────────────────────────────────────────────── */

function Tag({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-bg-soft text-text-soft border border-border">
      <span className="material-symbols-outlined text-[13px] text-text-faint">{icon}</span>
      {children}
    </span>
  );
}

/* ── Skeleton ────────────────────────────────────────────────────────── */

function HeaderSkeleton() {
  return (
    <section className="card overflow-hidden mb-6">
      <div className="h-28 shimmer" />
      <div className="px-6 lg:px-8 pb-8">
        <div className="flex gap-5 -mt-12 mb-6">
          <div className="w-24 h-24 rounded-xl shimmer flex-shrink-0 ring-4 ring-surface" />
          <div className="flex-1 pt-14 space-y-2">
            <div className="h-7 w-72 rounded shimmer" />
            <div className="h-4 w-48 rounded shimmer" />
          </div>
        </div>
        <div className="flex gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 w-32 rounded-lg shimmer" />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Main ────────────────────────────────────────────────────────────── */

const ResearcherHeader: React.FC<ResearcherHeaderProps> = ({ researcher, isLoading = false }) => {
  if (isLoading) return <HeaderSkeleton />;

  if (!researcher) {
    return (
      <section className="card p-8 mb-6 text-center text-text-muted">
        No hay datos del investigador
      </section>
    );
  }

  const platforms = getPlatforms(researcher);
  const initials = researcher.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <section className="card overflow-hidden mb-6">
      {/* Banner — accent gradient with dot pattern (works in both themes) */}
      <div
        className="h-28 relative overflow-hidden"
        style={{
          background:
            'linear-gradient(120deg, var(--color-accent-active) 0%, var(--color-accent) 60%, var(--color-accent-hover) 100%)',
        }}
      >
        <svg className="absolute inset-0 w-full h-full opacity-[0.12]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="rh-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="white" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#rh-dots)" />
        </svg>
        <div
          aria-hidden
          className="absolute top-0 right-0 w-48 h-48 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, rgba(255,255,255,0.18) 0%, transparent 70%)' }}
        />
      </div>

      {/* Body */}
      <div className="px-6 lg:px-8 pb-8">
        {/* Photo + name */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-5 -mt-14 mb-6">
          <div className="flex-shrink-0 relative">
            {researcher.profileImage ? (
              <img
                src={researcher.profileImage}
                alt={researcher.name}
                className="w-24 h-24 rounded-xl object-cover ring-4 ring-surface shadow-md"
              />
            ) : (
              <div
                className="w-24 h-24 rounded-xl flex items-center justify-center text-white font-semibold text-3xl select-none ring-4 ring-surface shadow-md"
                style={{
                  background:
                    'linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-active) 100%)',
                  fontFamily: 'var(--font-display)',
                }}
              >
                {initials}
              </div>
            )}
            {researcher.isInstitutional && (
              <div
                className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full flex items-center justify-center ring-2 ring-surface"
                style={{ background: 'var(--color-accent)' }}
                title="Investigador institucional"
              >
                <span className="material-symbols-outlined text-white text-[13px]">verified</span>
              </div>
            )}
          </div>

          <div className="flex-1 pb-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1
                className="text-2xl font-semibold tracking-tight leading-tight text-text"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {researcher.name}
              </h1>
              {researcher.isInstitutional && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-white text-2xs font-semibold uppercase tracking-wide flex-shrink-0"
                  style={{ background: 'var(--color-accent)' }}
                >
                  <span className="material-symbols-outlined text-[12px]">verified</span>
                  Institucional
                </span>
              )}
            </div>

            {researcher.institution && (
              <p className="text-sm font-medium mb-2 text-accent">{researcher.institution}</p>
            )}

            <div className="flex flex-wrap gap-1.5">
              {researcher.specialty && <Tag icon="science">{researcher.specialty}</Tag>}
              {researcher.researchCategory && (
                <Tag icon="workspace_premium">{researcher.researchCategory}</Tag>
              )}
              {researcher.degree && <Tag icon="school">{researcher.degree}</Tag>}
            </div>
          </div>
        </div>

        <hr className="editorial-rule mb-6" />

        {/* Stats + platforms */}
        <div className="flex flex-col lg:flex-row gap-6 lg:items-start lg:justify-between">
          <div className="flex flex-wrap gap-3">
            <StatPill icon="description" label="Productos" value={researcher.publicationCount} />
            <StatPill icon="format_quote" label="Citaciones" value={researcher.citationCount} />
            <StatPill icon="trending_up" label="Índice H" value={researcher.hIndex} />
            {researcher.documents != null && (
              <StatPill icon="folder_open" label="Documentos" value={researcher.documents} />
            )}
          </div>

          {(platforms.length > 0 || researcher.cedula) && (
            <div className="flex flex-col gap-2.5">
              <p className="text-2xs uppercase tracking-uppercase font-medium text-text-muted">
                Perfiles académicos
              </p>
              <div className="flex flex-wrap gap-2">
                {platforms.map((p) => (
                  <a
                    key={p.key}
                    href={p.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-surface text-text-soft border border-border hover:border-border-strong hover:bg-bg-soft transition-colors duration-fast"
                    title={`Ver perfil en ${p.label}: ${p.shortId}`}
                  >
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.dot }} />
                    {p.label}
                    <span className="material-symbols-outlined text-[13px] text-text-faint">open_in_new</span>
                  </a>
                ))}
              </div>
              {researcher.cedula && (
                <p className="text-xs text-text-muted">
                  <span className="font-medium text-text-soft">Cédula:</span> {researcher.cedula}
                </p>
              )}
            </div>
          )}
        </div>

        {researcher.bio && (
          <div className="mt-6 pt-5 border-t border-border">
            <p className="text-sm leading-relaxed max-w-3xl text-text-soft">{researcher.bio}</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ResearcherHeader;
