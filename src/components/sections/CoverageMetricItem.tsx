import React from 'react';
import { FiChevronDown } from 'react-icons/fi';
import { type CoverageMetric } from '../../hooks/useAuthorIdsCoverage';
import { type Author } from '../../hooks/useResearchers';

interface CoverageMetricItemProps {
  metric: CoverageMetric;
  totalAuthors: number;
  isExpanded: boolean;
  onToggle: () => void;
}

const CoverageMetricItem: React.FC<CoverageMetricItemProps> = ({
  metric,
  totalAuthors,
  isExpanded,
  onToggle,
}) => {
  const pct = metric.percentage;

  return (
    <div className="transition-all duration-200" style={{ borderTop: '1px solid rgba(203,213,225,0.35)' }}>
      {/* Header row */}
      <button
        onClick={onToggle}
        className="w-full px-5 py-4 text-left group focus:outline-none cursor-pointer transition-colors duration-150"
        style={{ background: isExpanded ? 'rgba(240,245,255,0.5)' : 'transparent' }}
        onMouseEnter={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = 'rgba(240,245,255,0.4)'; }}
        onMouseLeave={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
        aria-expanded={isExpanded}
      >
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            {/* Color dot */}
            <div
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: metric.color, boxShadow: `0 0 6px ${metric.color}60` }}
              aria-hidden="true"
            />
            {/* Platform name */}
            <span className="text-sm font-semibold transition-colors truncate"
              style={{ color: '#1E3A8A', fontFamily: "'Fira Sans', sans-serif" }}>
              {metric.platform}
            </span>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Count / total */}
            <div className="text-right">
              <p className="text-xs font-bold" style={{ color: '#475569', fontFamily: "'Fira Code', monospace" }}>
                {metric.count}<span style={{ color: '#CBD5E1', fontWeight: 400 }}>/{totalAuthors}</span>
              </p>
              <p className="text-[11px] font-bold" style={{ color: metric.color }}>
                {pct}%
              </p>
            </div>
            {/* Chevron */}
            <FiChevronDown
              size={15}
              className={`flex-shrink-0 transition-transform duration-250 ${isExpanded ? 'rotate-180' : ''}`}
              style={{ color: '#CBD5E1' }}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(203,213,225,0.3)' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: metric.color, boxShadow: `0 0 4px ${metric.color}50` }}
            role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
          />
        </div>
      </button>

      {/* Expanded authors list */}
      {isExpanded && (
        <AuthorsList authors={metric.authors} platformColor={metric.color} />
      )}
    </div>
  );
};

// ── Authors expandable list ───────────────────────────────────────────────────

interface AuthorsListProps {
  authors: Author[];
  platformColor: string;
}

const AuthorsList: React.FC<AuthorsListProps> = ({ authors, platformColor }) => (
  <div
    className="px-5 pb-4 max-h-96 overflow-y-auto"
    style={{ background: 'rgba(240,245,255,0.35)' }}
  >
    <div className="space-y-1.5">
      {authors.map((author) => {
        const initials = author.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
        return (
          <div
            key={author.id}
            className="flex items-center gap-2.5 p-2.5 rounded-xl transition-colors duration-100"
            style={{
              background: 'rgba(255,255,255,0.85)',
              border: '1px solid rgba(203,213,225,0.4)',
            }}
          >
            {/* Avatar */}
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white font-bold text-[10px] flex-shrink-0"
              style={{
                background: `linear-gradient(135deg, ${platformColor}99, ${platformColor})`,
                fontFamily: "'Fira Code', monospace",
              }}
              title={author.name}
            >
              {initials}
            </div>
            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate" style={{ color: '#1E3A8A' }}>
                {author.name}
              </p>
              {author.is_institutional && (
                <p className="text-[10px] font-semibold" style={{ color: '#3B82F6' }}>
                  Institucional
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export default CoverageMetricItem;
