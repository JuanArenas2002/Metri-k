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
      cls: 'bg-[#a6ce39]/10 text-[#5e7a1a] border border-[#a6ce39]/40 hover:bg-[#a6ce39]/20',
      dot: '#a6ce39',
    },
    {
      key: 'scopus',
      label: 'Scopus',
      shortId: r.scopusId,
      url: platformUrl.scopus(r.scopusId),
      cls: 'bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100',
      dot: '#f97316',
    },
    {
      key: 'wos',
      label: 'Web of Science',
      shortId: r.wosId,
      url: platformUrl.wos(r.wosId),
      cls: 'bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100',
      dot: '#0ea5e9',
    },
    {
      key: 'cvlac',
      label: 'CvLAC',
      shortId: r.cvlacId,
      url: platformUrl.cvlac(r.cvlacId),
      cls: 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100',
      dot: '#ef4444',
    },
    {
      key: 'openalex',
      label: 'OpenAlex',
      shortId: r.openalexId?.split('/').pop(),
      url: platformUrl.openalex(r.openalexId),
      cls: 'bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100',
      dot: '#8b5cf6',
    },
  ].filter((p) => p.shortId && p.url);
}

// ── Stat pill ─────────────────────────────────────────────────────────────────
function StatPill({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value?: number | null;
}) {
  return (
    <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-5 py-3 min-w-[110px]">
      <span className="material-symbols-outlined text-[22px] text-blue-600/60">{icon}</span>
      <div>
        <p className="text-xl font-extrabold text-slate-800 leading-none">
          {value != null ? value.toLocaleString() : '—'}
        </p>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
          {label}
        </p>
      </div>
    </div>
  );
}

// ── Loading skeleton ──────────────────────────────────────────────────────────
function HeaderSkeleton() {
  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6 animate-pulse">
      <div className="h-28 bg-slate-200" />
      <div className="px-8 pb-8">
        <div className="flex gap-6 -mt-12 mb-6">
          <div className="w-24 h-24 rounded-2xl bg-slate-300 border-4 border-white flex-shrink-0" />
          <div className="flex-1 pt-14 space-y-2">
            <div className="h-7 bg-slate-200 rounded w-72" />
            <div className="h-4 bg-slate-200 rounded w-48" />
          </div>
        </div>
        <div className="border-t border-slate-100 pt-6 flex gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-slate-100 rounded-xl w-32" />
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
const ResearcherHeader: React.FC<ResearcherHeaderProps> = ({
  researcher,
  isLoading = false,
}) => {
  if (isLoading) return <HeaderSkeleton />;

  if (!researcher) {
    return (
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 mb-6 text-center text-slate-400">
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
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">

      {/* ── Banner ── */}
      <div
        className="h-28 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #002442 0%, #003a6b 45%, #0056b3 100%)',
        }}
      >
        {/* Subtle dot-grid pattern */}
        <svg
          className="absolute inset-0 w-full h-full opacity-10"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="white" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dots)" />
        </svg>
        {/* Bottom fade */}
        <div className="absolute bottom-0 inset-x-0 h-8 bg-gradient-to-t from-white/10 to-transparent" />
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
                className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg"
              />
            ) : (
              <div
                className="w-24 h-24 rounded-2xl border-4 border-white shadow-lg flex items-center justify-center text-white font-extrabold text-3xl select-none"
                style={{
                  background: 'linear-gradient(135deg, #0056b3, #003a6b)',
                }}
              >
                {initials}
              </div>
            )}
            {researcher.isInstitutional && (
              <div
                className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center shadow"
                title="Investigador institucional"
              >
                <span className="material-symbols-outlined text-white text-[13px]">verified</span>
              </div>
            )}
          </div>

          {/* Name + affiliation */}
          <div className="flex-1 pb-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-0.5">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {researcher.name}
              </h1>
              {researcher.isInstitutional && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider flex-shrink-0">
                  <span className="material-symbols-outlined text-[12px]">verified</span>
                  Institucional
                </span>
              )}
            </div>

            {/* Institution */}
            {researcher.institution && (
              <p className="text-sm font-semibold text-blue-700 mb-1">
                {researcher.institution}
              </p>
            )}

            {/* Tags row: specialty · category · degree */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {researcher.specialty && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-semibold">
                  <span className="material-symbols-outlined text-[13px] text-slate-400">science</span>
                  {researcher.specialty}
                </span>
              )}
              {researcher.researchCategory && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold">
                  <span className="material-symbols-outlined text-[13px] text-blue-400">workspace_premium</span>
                  {researcher.researchCategory}
                </span>
              )}
              {researcher.degree && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-semibold">
                  <span className="material-symbols-outlined text-[13px] text-indigo-400">school</span>
                  {researcher.degree}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── Divider ── */}
        <div className="border-t border-slate-100 mb-6" />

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
          {platforms.length > 0 && (
            <div className="flex flex-col gap-3">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Perfiles academicos
              </p>
              <div className="flex flex-wrap gap-2 mb-3">
                {platforms.map((p) => (
                  <a
                    key={p.key}
                    href={p.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 hover:shadow-md ${p.cls}`}
                    title={`Ver perfil en ${p.label}: ${p.shortId}`}
                  >
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: p.dot }}
                    />
                    {p.label}
                    <span className="material-symbols-outlined text-[13px] opacity-60">
                      open_in_new
                    </span>
                  </a>
                ))}
              </div>

              {/* Data synchronization buttons */}
              {(researcher.scopusId || researcher.openalexId || researcher.cvlacId) && (
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">
                    Sincronizar informacion
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {researcher.scopusId && (
                      <button
                        className="inline-flex items-center gap-2 px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-bold transition-all duration-200 hover:shadow-md active:scale-95 group"
                        title="Sincronizar datos de Scopus"
                      >
                        <span className="material-symbols-outlined text-sm group-hover:animate-spin">
                          sync
                        </span>
                        Scopus
                      </button>
                    )}
                    {researcher.openalexId && (
                      <button
                        className="inline-flex items-center gap-2 px-3 py-2 bg-violet-500 hover:bg-violet-600 text-white rounded-lg text-xs font-bold transition-all duration-200 hover:shadow-md active:scale-95 group"
                        title="Sincronizar datos de OpenAlex"
                      >
                        <span className="material-symbols-outlined text-sm group-hover:animate-spin">
                          sync
                        </span>
                        OpenAlex
                      </button>
                    )}
                    {researcher.cvlacId && (
                      <button
                        className="inline-flex items-center gap-2 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-bold transition-all duration-200 hover:shadow-md active:scale-95 group"
                        title="Sincronizar datos de CvLAC"
                      >
                        <span className="material-symbols-outlined text-sm group-hover:animate-spin">
                          sync
                        </span>
                        CvLAC
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bio */}
        {researcher.bio && (
          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
              {researcher.bio}
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ResearcherHeader;
