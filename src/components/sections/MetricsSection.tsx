import React from 'react';
import MetricCard from '../common/MetricCard';
import type { KPIMetric, SecondaryMetric } from '../../types';

interface MetricsSectionProps {
  kpiMetrics?: KPIMetric[];
  secondaryMetrics?: SecondaryMetric[];
  isLoading?: boolean;
}

/**
 * MetricsSection — KPI grid (3 large + N small cards).
 *
 * All visuals consume tokens via MetricCard. Skeletons use `shimmer` utility
 * so they follow the active theme.
 */
const MetricsSection: React.FC<MetricsSectionProps> = ({
  kpiMetrics = [],
  secondaryMetrics = [],
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <section className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 lg:h-48 rounded-xl border border-border shimmer" />
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 md:h-28 rounded-xl border border-border shimmer" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
        {kpiMetrics.slice(0, 3).map((metric) => (
          <MetricCard
            key={metric.id}
            label={metric.label}
            value={metric.value}
            icon={metric.icon}
            period={metric.period}
            variant="large"
            trend={metric.trend}
          />
        ))}
      </div>

      {secondaryMetrics.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
          {secondaryMetrics.map((metric) => (
            <MetricCard
              key={metric.id}
              label={metric.label}
              value={metric.value}
              icon={metric.icon}
              variant="small"
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default MetricsSection;
