import React from 'react';
import { type CoverageStats } from '../../hooks/useAuthorIdsCoverage';

interface CoverageStatsHeaderProps {
  stats: CoverageStats;
}

/** Coverage tier → semantic token (success / warning / danger). */
function tierColor(pct: number): string {
  if (pct >= 75) return 'var(--color-success)';
  if (pct >= 40) return 'var(--color-warning)';
  return 'var(--color-danger)';
}

const CoverageStatsHeader: React.FC<CoverageStatsHeaderProps> = ({ stats }) => {
  const pct = stats.avgCoverage;
  const color = tierColor(pct);

  const kpis = [
    { label: 'Total', value: stats.totalAuthors, variant: 'accent' as const },
    { label: 'Completo', value: stats.fullyCovered, variant: 'success' as const },
    { label: 'Parcial', value: stats.partialCoverage, variant: 'warning' as const },
  ];

  const KPI_TOKENS = {
    accent: { bg: 'var(--color-accent-soft)', fg: 'var(--color-accent)' },
    success: { bg: 'var(--color-success-soft)', fg: 'var(--color-success-fg)' },
    warning: { bg: 'var(--color-warning-soft)', fg: 'var(--color-warning-fg)' },
  };

  return (
    <div className="p-5 space-y-5">
      {/* Average coverage */}
      <div>
        <div className="flex items-end justify-between mb-3">
          <div>
            <p className="text-2xs uppercase tracking-uppercase font-medium text-text-muted mb-1">
              Cobertura promedio
            </p>
            <p
              className="text-4xl font-semibold leading-none tabular-nums"
              style={{ fontFamily: 'var(--font-display)', color }}
            >
              {pct}%
            </p>
          </div>

          {/* Donut ring */}
          <div className="relative w-14 h-14 flex-shrink-0">
            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--color-border)" strokeWidth="3" />
              <circle
                cx="18"
                cy="18"
                r="15.9"
                fill="none"
                stroke={color}
                strokeWidth="3"
                strokeDasharray={`${pct} ${100 - pct}`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dasharray 0.7s var(--ease-out)' }}
              />
            </svg>
            <span
              className="absolute inset-0 flex items-center justify-center text-2xs font-semibold tabular-nums font-mono"
              style={{ color }}
            >
              {pct}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 rounded-full overflow-hidden bg-bg-soft">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out-soft"
            style={{ width: `${pct}%`, background: color }}
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-3">
        {kpis.map(({ label, value, variant }) => {
          const t = KPI_TOKENS[variant];
          return (
            <div
              key={label}
              className="rounded-lg p-3 text-center"
              style={{ background: t.bg }}
            >
              <p className="text-2xs uppercase tracking-uppercase font-medium mb-1" style={{ color: t.fg, opacity: 0.75 }}>
                {label}
              </p>
              <p
                className="text-xl font-semibold tabular-nums"
                style={{ fontFamily: 'var(--font-display)', color: t.fg }}
              >
                {value}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CoverageStatsHeader;
