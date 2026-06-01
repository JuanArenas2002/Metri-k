import { Popover, PopoverContent, PopoverTrigger } from '@juanarenas31/metrik-ui';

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
  const sources = getActiveSources(citations_by_source);

  // No citations
  if (citation_count === 0 && sources.length === 0) {
    return <span className="text-sm text-fg-subtle">—</span>;
  }

  // Breakdown — detail pages
  if (breakdown) {
    return (
      <div>
        <p className="text-base font-semibold text-fg tabular-nums">
          {citation_count.toLocaleString()}
        </p>
        {sources.length > 0 && (
          <ul className="mt-1.5 flex flex-col gap-0.5">
            {sources.map(([src, count]) => (
              <li
                key={src}
                className="text-xs text-fg-muted flex items-center justify-between gap-3"
              >
                <span>{SOURCE_LABELS[src] ?? src}</span>
                <span className="font-medium text-fg tabular-nums font-mono text-[11.5px]">
                  {count.toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  const tooltipText =
    sources.length > 1
      ? sources.map(([s, n]) => `${SOURCE_LABELS[s] ?? s}: ${n}`).join(' · ')
      : undefined;

  // Single source or none — no popover
  if (sources.length <= 1 || !tooltipText) {
    return (
      <span className="text-sm font-semibold text-fg tabular-nums" title={tooltipText}>
        {citation_count.toLocaleString()}
      </span>
    );
  }

  // Multi-source — popover trigger
  return (
    <Popover>
      <PopoverTrigger
        onClick={(e) => e.stopPropagation()}
        className="text-sm font-semibold tabular-nums underline decoration-dotted decoration-fg-subtle underline-offset-4 transition-colors duration-fast text-fg hover:text-primary hover:decoration-primary focus:outline-none focus-visible:text-primary"
        title={tooltipText}
      >
        {citation_count.toLocaleString()}
      </PopoverTrigger>
      <PopoverContent
        align="center"
        className="min-w-[180px] w-auto p-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-[11px] uppercase tracking-widest text-fg-subtle font-medium mb-1.5 px-1">
          Fuentes
        </p>
        <ul className="flex flex-col gap-0.5">
          {sources.map(([src, count]) => (
            <li key={src} className="flex items-center justify-between gap-4 px-1 py-1 text-xs">
              <span className="text-fg-muted whitespace-nowrap">{SOURCE_LABELS[src] ?? src}</span>
              <span className="font-medium text-fg tabular-nums font-mono">
                {count.toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
