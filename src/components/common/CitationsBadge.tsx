import { useEffect, useRef, useState } from 'react';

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
  const popoverRef = useRef<HTMLDivElement>(null);
  const sources = getActiveSources(citations_by_source);

  // Close popover on outside click / Esc
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!popoverRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // No citations
  if (citation_count === 0 && sources.length === 0) {
    return <span className="text-sm text-text-faint">—</span>;
  }

  // Breakdown — detail pages
  if (breakdown) {
    return (
      <div>
        <p
          className="text-base font-semibold text-text tabular-nums"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {citation_count.toLocaleString()}
        </p>
        {sources.length > 0 && (
          <ul className="mt-1.5 flex flex-col gap-0.5">
            {sources.map(([src, count]) => (
              <li key={src} className="text-xs text-text-muted flex items-center justify-between gap-3">
                <span>{SOURCE_LABELS[src] ?? src}</span>
                <span className="font-medium text-text tabular-nums font-mono text-[11.5px]">
                  {count.toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  // Compact list/table cell
  const tooltipText =
    sources.length > 1
      ? sources.map(([s, n]) => `${SOURCE_LABELS[s] ?? s}: ${n}`).join(' · ')
      : undefined;

  // Single source or none — no popover
  if (sources.length <= 1 || !tooltipText) {
    return (
      <span
        className="text-sm font-semibold text-text tabular-nums"
        title={tooltipText}
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {citation_count.toLocaleString()}
      </span>
    );
  }

  // Multi-source — popover trigger
  return (
    <div ref={popoverRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={[
          'text-sm font-semibold tabular-nums',
          'underline decoration-dotted decoration-text-faint underline-offset-4',
          'transition-colors duration-fast',
          'text-text hover:text-accent hover:decoration-accent',
          'focus:outline-none focus:text-accent',
        ].join(' ')}
        style={{ fontFamily: 'var(--font-display)' }}
        title={tooltipText}
        aria-expanded={open}
      >
        {citation_count.toLocaleString()}
      </button>
      {open && (
        <div
          role="dialog"
          className="absolute top-full mt-2 left-1/2 -translate-x-1/2 z-overlay min-w-[180px] card p-2.5 shadow-lg animate-fade-up"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="text-2xs uppercase tracking-uppercase text-text-faint font-medium mb-1.5 px-1">
            Fuentes
          </p>
          <ul className="flex flex-col gap-0.5">
            {sources.map(([src, count]) => (
              <li
                key={src}
                className="flex items-center justify-between gap-4 px-1 py-1 text-xs"
              >
                <span className="text-text-soft whitespace-nowrap">
                  {SOURCE_LABELS[src] ?? src}
                </span>
                <span className="font-medium text-text tabular-nums font-mono">
                  {count.toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
