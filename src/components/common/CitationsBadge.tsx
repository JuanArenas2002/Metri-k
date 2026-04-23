import { useState } from 'react';

const SOURCE_LABELS: Record<string, string> = {
  openalex: 'OpenAlex',
  scopus: 'Scopus',
  wos: 'Web of Science',
  cvlac: 'CvLAC',
  datos_abiertos: 'Datos Abiertos',
  google_scholar: 'Google Scholar',
};

interface CitationsBadgeProps {
  citation_count: number;
  citations_by_source?: Record<string, number> | null;
  /** When true, renders a full static breakdown (for detail pages). */
  breakdown?: boolean;
}

function getActiveSources(map: Record<string, number> | null | undefined) {
  if (!map) return [];
  return Object.entries(map)
    .filter(([, n]) => n > 0)
    .sort(([, a], [, b]) => b - a);
}

export default function CitationsBadge({
  citation_count,
  citations_by_source,
  breakdown = false,
}: CitationsBadgeProps) {
  const [open, setOpen] = useState(false);
  const sources = getActiveSources(citations_by_source);

  if (citation_count === 0 && sources.length === 0) {
    return <span className="text-sm font-bold text-slate-300">—</span>;
  }

  // Detail page: always-visible full breakdown
  if (breakdown) {
    return (
      <div>
        <p
          className="text-sm font-bold"
          style={{ color: '#1E40AF', fontFamily: "'Fira Code', monospace" }}
        >
          {citation_count.toLocaleString()}
        </p>
        {sources.length > 0 && (
          <div className="mt-1 flex flex-col gap-0.5">
            {sources.map(([src, count]) => (
              <span key={src} className="text-xs" style={{ color: '#475569' }}>
                {SOURCE_LABELS[src] ?? src}:{' '}
                <strong style={{ color: '#1E40AF', fontFamily: "'Fira Code', monospace" }}>
                  {count}
                </strong>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  // List / table cell: compact with optional popover for multi-source
  const tooltipText =
    sources.length > 1
      ? sources.map(([s, n]) => `${SOURCE_LABELS[s] ?? s}: ${n}`).join(' · ')
      : undefined;

  if (sources.length <= 1 || !tooltipText) {
    return (
      <span
        className="text-sm font-bold text-red-500"
        title={tooltipText}
        style={{ fontFamily: "'Fira Code', monospace" }}
      >
        {citation_count.toLocaleString()}
      </span>
    );
  }

  return (
    <div className="relative inline-flex flex-col items-center">
      <button
        className="text-sm font-bold text-red-500 hover:text-red-600 underline decoration-dotted underline-offset-2"
        style={{ fontFamily: "'Fira Code', monospace" }}
        title={tooltipText}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        {citation_count.toLocaleString()}
      </button>
      {open && (
        <div
          className="absolute top-full mt-1 left-1/2 -translate-x-1/2 z-20 bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2 flex flex-col gap-0.5 min-w-max"
          onClick={(e) => e.stopPropagation()}
        >
          {sources.map(([src, count]) => (
            <span key={src} className="text-[11px] whitespace-nowrap" style={{ color: '#475569' }}>
              {SOURCE_LABELS[src] ?? src}:{' '}
              <strong style={{ color: '#1E40AF' }}>{count}</strong>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
