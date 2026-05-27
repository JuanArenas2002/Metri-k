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
      <div className="p-5">
        <div className="h-7 w-2/3 rounded shimmer mb-6" />
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 rounded-lg shimmer" />
          ))}
        </div>
      </div>
    );
  }

  // ── Empty state ──────────────────────────────────────────────────────────
  if (!authors.length) {
    return (
      <div className="p-10 text-center">
        <p className="text-sm text-text-muted">No hay investigadores disponibles</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header with stats */}
      <CoverageStatsHeader stats={stats} />

      {/* Metrics list */}
      <div>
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
