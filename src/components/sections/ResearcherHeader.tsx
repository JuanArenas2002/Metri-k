import React from 'react';
import type { ResearcherProfile } from '../../types';
import { platformUrl } from '../../config/externalLinks';

interface ResearcherHeaderProps {
  researcher?: ResearcherProfile;
  isLoading?: boolean;
}

// ── Platform badge definitions ────────────────────────────────────────────────
function getPlatforms(r: ResearcherProfile) {
  return [
    {
      key: 'orcid',
      label: 'ORCID',
      shortId: r.orcid?.replace('https://orcid.org/', ''),
      url: platformUrl.orcid(r.orcid),
      bg: 'rgba(166,206,57,0.10)',
      border: 'rgba(166,206,57,0.35)',
      text: '#5e7a1a',
      dot: '#a6ce39',
    },
    {
      key: 'scopus',
      label: 'Scopus',
      shortId: r.scopusId,
      url: platformUrl.scopus(r.scopusId),
      bg: 'rgba(249,115,22,0.08)',
      border: 'rgba(249,115,22,0.25)',
      text: '#c2410c',
      dot: '#f97316',
    },
    {
      key: 'wos',
      label: 'Web of Science',
      shortId: r.wosId,
      url: platformUrl.wos(r.wosId),
      bg: 'rgba(14,165,233,0.08)',
      border: 'rgba(14,165,233,0.25)',
      text: '#0369a1',
      dot: '#0ea5e9',
    },
    {
      key: 'cvlac',
      label: 'CvLAC',
      shortId: r.cvlacId,
      url: platformUrl.cvlac(r.cvlacId),
      bg: 'rgba(239,68,68,0.08)',
      border: 'rgba(239,68,68,0.25)',
      text: '#b91c1c',
      dot: '#ef4444',
    },
    {
      key: 'openalex',
      label: 'OpenAlex',
      shortId: r.openalexId?.split('/').pop(),
      url: platformUrl.openalex(r.openalexId),
      bg: 'rgba(139,92,246,0.08)',
      border: 'rgba(139,92,246,0.25)',
      text: '#6d28d9',
      dot: '#8b5cf6',
    },
    {
      key: 'googleScholar',
      label: 'Google Scholar',
      shortId: r.googleScholarId,
      url: platformUrl.googleScholar(r.googleScholarId),
      bg: 'rgba(66,133,244,0.08)',
      border: 'rgba(66,133,244,0.25)',
      text: '#1d4ed8',
      dot: '#4285f4',
    },
  ].filter((p) => p.shortId && p.url);
}

// ── Stat pill ─────────────────────────────────────────────────────────────────
function StatPill({ icon, label, value }: { icon: string; label: string; value?: number | null }) {
  return (
    <div
      className="flex items-center gap-3 rounded-xl px-5 py-3 min-w-[110px]"
      style={{
        background: 'rgba(240,245,255,0.85)',
        border: '1px solid rgba(203,213,225,0.5)',
        boxShadow: '0 1px 4px rgba(15,23,42,0.05)',
      }}
    >
      <span className="material-symbols-outlined text-[22px]" style={{ color: 'rgba(59,130,246,0.55)' }}>{icon}</span>
      <div>
        <p className="text-xl font-extrabold leading-none" style={{ color: '#1E3A8A', fontFamily: "'Fira Code', monospace" }}>
          {value != null ? value.toLocaleString() : '—'}
        </p>
        <p className="text-[10px] font-bold uppercase tracking-wider mt-0.5" style={{ color: '#94A3B8' }}>
          {label}
        </p>
      </div>
    </div>
  );
}

// ── Loading skeleton ──────────────────────────────────────────────────────────
function HeaderSkeleton() {
  return (
    <section
      className="rounded-2xl overflow-hidden mb-6 animate-pulse"
      style={{
        background: 'rgba(255,255,255,0.92)',
        border: '1px solid rgba(203,213,225,0.6)',
        boxShadow: '0 2px 12px rgba(15,23,42,0.06)',
      }}
    >
      {/* Accent bar */}
      <div className="h-[3px]" style={{ background: 'linear-gradient(90deg, #1E40AF 0%, #3B82F6 50%, #60A5FA 100%)' }} />
      <div className="h-28" style={{ background: 'rgba(203,213,225,0.2)' }} />
      <div className="px-8 pb-8">
        <div className="flex gap-6 -mt-12 mb-6">
          <div className="w-24 h-24 rounded-2xl flex-shrink-0" style={{ background: 'rgba(203,213,225,0.3)', border: '4px solid rgba(255,255,255,0.9)' }} />
          <div className="flex-1 pt-14 space-y-2">
            <div className="h-7 rounded-lg w-72" style={{ background: 'rgba(203,213,225,0.3)' }} />
            <div className="h-4 rounded-lg w-48" style={{ background: 'rgba(203,213,225,0.2)' }} />
          </div>
        </div>
        <div className="flex gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-xl w-32" style={{ background: 'rgba(203,213,225,0.2)' }} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
const ResearcherHeader: React.FC<ResearcherHeaderProps> = ({ researcher, isLoading = false }) => {
  if (isLoading) return <HeaderSkeleton />;

  if (!researcher) {
    return (
      <section
        className="rounded-2xl p-8 mb-6 text-center"
        style={{
          background: 'rgba(255,255,255,0.92)',
          border: '1px solid rgba(203,213,225,0.6)',
          color: '#94A3B8',
        }}
      >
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
    <section
      className="rounded-2xl overflow-hidden mb-6"
      style={{
        background: 'rgba(255,255,255,0.92)',
        border: '1px solid rgba(203,213,225,0.6)',
        boxShadow: '0 2px 12px rgba(15,23,42,0.06)',
      }}
    >
      {/* ── Top accent bar ── */}
      <div className="h-[3px]" style={{ background: 'linear-gradient(90deg, #1E40AF 0%, #3B82F6 50%, #60A5FA 100%)' }} />

      {/* ── Banner ── */}
      <div className="h-28 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0D1829 0%, #0F2447 55%, #1E3A8A 100%)' }}>
        {/* Dot-grid pattern */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.07]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="rh-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="white" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#rh-dots)" />
        </svg>
        {/* Glow blobs */}
        <div className="absolute top-0 right-0 w-48 h-48 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, rgba(59,130,246,0.18) 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 inset-x-0 h-10 pointer-events-none"
          style={{ background: 'linear-gradient(to top, rgba(255,255,255,0.06), transparent)' }} />
      </div>

      {/* ── Body ── */}
      <div className="px-8 pb-8">

        {/* Photo + Name row */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-5 -mt-14 mb-6">

          {/* Photo */}
          <div className="flex-shrink-0 relative">
            {researcher.profileImage ? (
              <img
                src={researcher.profileImage}
                alt={researcher.name}
                className="w-24 h-24 rounded-2xl object-cover"
                style={{
                  border: '4px solid rgba(255,255,255,0.95)',
                  boxShadow: '0 4px 20px rgba(15,23,42,0.18)',
                }}
              />
            ) : (
              <div
                className="w-24 h-24 rounded-2xl flex items-center justify-center text-white font-extrabold text-3xl select-none"
                style={{
                  background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
                  border: '4px solid rgba(255,255,255,0.95)',
                  boxShadow: '0 4px 20px rgba(30,64,175,0.35)',
                  fontFamily: "'Fira Code', monospace",
                }}
              >
                {initials}
              </div>
            )}
            {researcher.isInstitutional && (
              <div
                className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full flex items-center justify-center shadow"
                style={{ background: 'linear-gradient(135deg, #1E40AF, #3B82F6)', border: '2px solid white' }}
                title="Investigador institucional"
              >
                <span className="material-symbols-outlined text-white text-[13px]">verified</span>
              </div>
            )}
          </div>

          {/* Name + affiliation */}
          <div className="flex-1 pb-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-0.5">
              <h1 className="text-2xl font-extrabold tracking-tight leading-tight" style={{ color: '#1E3A8A', fontFamily: "'Fira Sans', sans-serif" }}>
                {researcher.name}
              </h1>
              {researcher.isInstitutional && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-white text-[10px] font-bold uppercase tracking-wider flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #1E40AF, #3B82F6)' }}
                >
                  <span className="material-symbols-outlined text-[12px]">verified</span>
                  Institucional
                </span>
              )}
            </div>

            {researcher.institution && (
              <p className="text-sm font-semibold mb-1" style={{ color: '#3B82F6' }}>
                {researcher.institution}
              </p>
            )}

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {researcher.specialty && (
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold"
                  style={{ background: 'rgba(203,213,225,0.25)', color: '#475569', border: '1px solid rgba(203,213,225,0.5)' }}
                >
                  <span className="material-symbols-outlined text-[13px]" style={{ color: '#94A3B8' }}>science</span>
                  {researcher.specialty}
                </span>
              )}
              {researcher.researchCategory && (
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold"
                  style={{ background: 'rgba(59,130,246,0.08)', color: '#1E40AF', border: '1px solid rgba(59,130,246,0.2)' }}
                >
                  <span className="material-symbols-outlined text-[13px]" style={{ color: '#3B82F6' }}>workspace_premium</span>
                  {researcher.researchCategory}
                </span>
              )}
              {researcher.degree && (
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold"
                  style={{ background: 'rgba(99,102,241,0.08)', color: '#4338ca', border: '1px solid rgba(99,102,241,0.2)' }}
                >
                  <span className="material-symbols-outlined text-[13px]" style={{ color: '#6366f1' }}>school</span>
                  {researcher.degree}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── Divider ── */}
        <div className="mb-6" style={{ borderTop: '1px solid rgba(203,213,225,0.4)' }} />

        {/* ── Stats + Platform IDs ── */}
        <div className="flex flex-col lg:flex-row gap-6 lg:items-start lg:justify-between">

          {/* Stats */}
          <div className="flex flex-wrap gap-3">
            <StatPill icon="description"   label="Productos"  value={researcher.publicationCount} />
            <StatPill icon="format_quote"  label="Citaciones" value={researcher.citationCount} />
            <StatPill icon="trending_up"   label="Índice H"   value={researcher.hIndex} />
            {researcher.documents != null && (
              <StatPill icon="folder_open" label="Documentos" value={researcher.documents} />
            )}
          </div>

          {/* Platform identifiers */}
          {(platforms.length > 0 || researcher.cedula) && (
            <div className="flex flex-col gap-3">
              <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#94A3B8' }}>
                Perfiles académicos
              </p>
              <div className="flex flex-wrap gap-2 mb-1">
                {platforms.map((p) => (
                  <a
                    key={p.key}
                    href={p.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200"
                    style={{ background: p.bg, color: p.text, border: `1px solid ${p.border}` }}
                    title={`Ver perfil en ${p.label}: ${p.shortId}`}
                  >
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.dot }} />
                    {p.label}
                    <span className="material-symbols-outlined text-[13px] opacity-60">open_in_new</span>
                  </a>
                ))}
              </div>
              {researcher.cedula && (
                <p className="text-xs" style={{ color: '#64748B' }}>
                  <span className="font-bold" style={{ color: '#475569' }}>Cédula:</span> {researcher.cedula}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Bio */}
        {researcher.bio && (
          <div className="mt-6 pt-5" style={{ borderTop: '1px solid rgba(203,213,225,0.4)' }}>
            <p className="text-sm leading-relaxed max-w-3xl" style={{ color: '#475569', fontFamily: "'Fira Sans', sans-serif" }}>
              {researcher.bio}
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ResearcherHeader;
