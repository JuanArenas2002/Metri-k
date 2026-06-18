import React from 'react';
import { type CoverageMetric } from '../../hooks/useAuthorIdsCoverage';
import { type Author } from '../../hooks/useResearchers';

interface CoverageMetricItemProps {
  metric: CoverageMetric;
  totalAuthors: number;
  isExpanded: boolean;
  onToggle: () => void;
}

/**
 * CoverageMetricItem — one expandable platform row.
 *
 * The per-platform brand colour (metric.color) is preserved from the data;
 * everything else flows from tokens.
 */
const CoverageMetricItem: React.FC<CoverageMetricItemProps> = ({
  metric,
  totalAuthors,
  isExpanded,
  onToggle,
}) => {
  const pct = metric.percentage;

  return (
    <div className="border-t border-border first:border-t-0">
      <button type="button"
        onClick={onToggle}
        className={[
          'w-full px-5 py-4 text-left cursor-pointer transition-colors duration-fast',
          'focus:outline-none focus-visible:bg-bg-soft',
          isExpanded ? 'bg-bg-soft' : 'hover:bg-bg-soft',
        ].join(' ')}
        aria-expanded={isExpanded}
      >
        <div className="flex items-center justify-between mb-2.5 gap-3">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: metric.color }}
              aria-hidden
            />
            <span className="text-sm font-medium truncate text-text">{metric.platform}</span>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="text-right">
              <p className="text-xs font-medium font-mono tabular-nums text-text-soft">
                {metric.count}
                <span className="text-text-faint font-normal">/{totalAuthors}</span>
              </p>
              <p className="text-2xs font-semibold tabular-nums" style={{ color: metric.color }}>
                {pct}%
              </p>
            </div>
            <span
              className={`material-symbols-outlined text-[18px] text-text-faint flex-shrink-0 transition-transform duration-base ${
                isExpanded ? 'rotate-180' : ''
              }`}
              aria-hidden
            >
              expand_more
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1.5 rounded-full overflow-hidden bg-bg-soft">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out-soft"
            style={{ width: `${pct}%`, backgroundColor: metric.color }}
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      </button>

      {isExpanded && <AuthorsList authors={metric.authors} platformColor={metric.color} />}
    </div>
  );
};

/* ── Expanded authors list ───────────────────────────────────────────── */

interface AuthorsListProps {
  authors: Author[];
  platformColor: string;
}

const AuthorsList: React.FC<AuthorsListProps> = ({ authors, platformColor }) => (
  <div className="px-5 pb-4 max-h-96 overflow-y-auto bg-bg-soft">
    <div className="space-y-1.5">
      {authors.map((author) => {
        const initials = author.name
          .split(' ')
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase();
        return (
          <div
            key={author.id}
            className="flex items-center gap-2.5 p-2.5 rounded-lg bg-surface border border-border"
          >
            <div
              className="w-7 h-7 rounded-md flex items-center justify-center text-white font-semibold text-[10px] flex-shrink-0 font-mono"
              style={{ background: platformColor }}
              title={author.name}
            >
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate text-text">{author.name}</p>
              {author.is_institutional && (
                <p className="text-2xs font-medium text-accent">Institucional</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export default CoverageMetricItem;
