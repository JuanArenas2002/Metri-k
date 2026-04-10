import React, { useState } from 'react';
import { type Author } from '../../hooks/useResearchers';
import { useAuthorIdsCoverage } from '../../hooks/useAuthorIdsCoverage';
import CoverageStatsHeader from './CoverageStatsHeader';
import CoverageMetricItem from './CoverageMetricItem';

interface AuthorIdsCoverageWidgetProps {
  authors: Author[];
  loading?: boolean;
}

/**
 * AuthorIdsCoverageWidget
 * Componente principal para mostrar cobertura de identificadores
 * Orquesta sub-componentes y maneja estado de expansión
 */
const AuthorIdsCoverageWidget: React.FC<AuthorIdsCoverageWidgetProps> = ({
  authors,
  loading,
}) => {
  const [expandedPlatform, setExpandedPlatform] = useState<string | null>(null);
  const stats = useAuthorIdsCoverage(authors);

  // ── Skeleton loading ──────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="p-6 animate-pulse">
        <div className="h-7 bg-slate-200 rounded w-2/3 mb-6" />
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 bg-slate-100 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  // ── Empty state ──────────────────────────────────────────────────────────
  if (!authors.length) {
    return (
      <div className="p-10 text-center">
        <p className="text-sm text-slate-400">No hay investigadores disponibles</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-100">
      {/* Header with stats */}
      <CoverageStatsHeader stats={stats} />

      {/* Metrics list */}
      <div className="divide-y divide-slate-100">
        {stats.metrics.map((metric) => (
          <CoverageMetricItem
            key={metric.platform}
            metric={metric}
            totalAuthors={stats.totalAuthors}
            isExpanded={expandedPlatform === metric.platform}
            onToggle={() =>
              setExpandedPlatform(
                expandedPlatform === metric.platform ? null : metric.platform
              )
            }
          />
        ))}
      </div>
    </div>
  );
};

export default AuthorIdsCoverageWidget;
