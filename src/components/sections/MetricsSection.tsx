import React from 'react';
import MetricCard from '../common/MetricCard';
import type { KPIMetric, SecondaryMetric } from '../../types';

interface MetricsSectionProps {
  kpiMetrics?: KPIMetric[];
  secondaryMetrics?: SecondaryMetric[];
  isLoading?: boolean;
}

/**
 * MetricsSection Component
 * Displays KPI metrics in two rows:
 * 1. Main KPIs (3 large cards)
 * 2. Secondary metrics (5 small cards)
 */
const MetricsSection: React.FC<MetricsSectionProps> = ({
  kpiMetrics = [],
  secondaryMetrics = [],
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <section className="space-y-4 lg:space-y-6 xl:space-y-8 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 md:gap-6 lg:gap-8 xl:gap-10">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 md:h-48 lg:h-56 bg-slate-200 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4 lg:gap-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 md:h-28 lg:h-32 bg-slate-200 rounded-xl" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/* Main 3 KPIs Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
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

      {/* Secondary Metrics Row */}
      {secondaryMetrics.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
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
