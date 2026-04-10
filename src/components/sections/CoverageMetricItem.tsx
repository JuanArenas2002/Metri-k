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

/**
 * CoverageMetricItem — Componente individual para cada métrica de cobertura
 * Responsabilidad única: Mostrar una métrica y su lista expandible
 */
const CoverageMetricItem: React.FC<CoverageMetricItemProps> = ({
  metric,
  totalAuthors,
  isExpanded,
  onToggle,
}) => {
  return (
    <div className="transition-all duration-200">
      {/* Header — clickable */}
      <button
        onClick={onToggle}
        className="w-full p-4 text-left hover:bg-slate-50 transition-colors group focus:outline-none"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3 flex-1">
            {/* Color indicator */}
            <div
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: metric.color }}
              aria-hidden="true"
            />
            {/* Label */}
            <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">
              {metric.platform}
            </span>
          </div>
          {/* Stats */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-bold text-slate-600">
                {metric.count}
                <span className="text-slate-400 font-normal">/{totalAuthors}</span>
              </p>
              <p className="text-xs text-slate-400 font-semibold mt-0.5">
                {metric.percentage}%
              </p>
            </div>
            {/* Chevron */}
            <FiChevronDown
              size={16}
              className={`text-slate-400 flex-shrink-0 transition-transform duration-300 ${
                isExpanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${metric.percentage}%`,
              backgroundColor: metric.color,
            }}
            role="progressbar"
            aria-valuenow={metric.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      </button>

      {/* Expandable list */}
      {isExpanded && (
        <AuthorsList authors={metric.authors} platformColor={metric.color} />
      )}
    </div>
  );
};

/**
 * AuthorsList — Listado expandible de autores
 * Componente separado para reutilización
 */
interface AuthorsListProps {
  authors: Author[];
  platformColor: string;
}

const AuthorsList: React.FC<AuthorsListProps> = ({ authors, platformColor }) => {
  return (
    <div className="bg-gradient-to-b from-slate-50 to-white p-4 border-t border-slate-100 max-h-96 overflow-y-auto">
      <div className="space-y-2">
        {authors.map((author) => (
          <div
            key={author.id}
            className="flex items-center gap-2.5 p-2.5 bg-white rounded-lg border border-slate-100 text-sm"
          >
            {/* Avatar */}
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0"
              style={{
                background: `linear-gradient(135deg, ${platformColor}99, ${platformColor})`,
              }}
              title={author.name}
            >
              {author.name
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('')
                .toUpperCase()}
            </div>
            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-700 truncate">
                {author.name}
              </p>
              {author.is_institutional && (
                <p className="text-[10px] text-blue-600 font-semibold">
                  Institucional
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CoverageMetricItem;
