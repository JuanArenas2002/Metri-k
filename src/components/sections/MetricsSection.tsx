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
/** Referencia estable para el default de array. */
const EMPTY: never[] = [];

const MetricsSection: React.FC<MetricsSectionProps> = ({
  kpiMetrics = EMPTY,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <section>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 rounded-xl border border-border shimmer" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {kpiMetrics.map((metric) => (
          <MetricCard
            key={metric.id}
            label={metric.label}
            value={metric.value}
            icon={metric.icon}
            period={metric.period}
            variant="large"
            trend={metric.trend}
            secondaryValue={metric.secondaryValue}
            secondaryPeriod={metric.secondaryPeriod}
          />
        ))}
      </div>
    </section>
  );
};

export default MetricsSection;
