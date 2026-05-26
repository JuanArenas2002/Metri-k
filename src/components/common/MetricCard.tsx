import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: string;
  /** Optional period label (e.g. "Últimos 30 días"). Renders as a pill. */
  period?: string;
  /** "large" = hero KPI, "small" = compact grid item. */
  variant?: 'large' | 'small';
  /** Percentage trend; positive renders success, negative renders danger. */
  trend?: number;
  /** Optional accent color override (any token name or hex). Defaults to accent. */
  accent?: string;
  className?: string;
}

/**
 * MetricCard — Soft SaaS KPI tile.
 *
 * All visual values flow from tokens: a single var(--color-accent) edit
 * recolours every card in the app. Two density variants (large / small).
 */
const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  icon,
  period,
  variant = 'large',
  trend,
  accent,
  className = '',
}) => {
  const accentVar = accent ?? 'var(--color-accent)';
  const isPositive = trend !== undefined && trend > 0;
  const isNegative = trend !== undefined && trend < 0;
  const isNeutral = trend !== undefined && trend === 0;

  if (variant === 'small') {
    return (
      <div
        className={[
          'group relative card p-4 flex items-start justify-between gap-3',
          'transition-transform duration-base ease-out-soft',
          'hover:-translate-y-px',
          className,
        ].join(' ')}
      >
        <div className="min-w-0 flex-1">
          <p className="text-2xs uppercase tracking-uppercase font-medium text-text-muted leading-tight whitespace-pre-line">
            {label}
          </p>
          <p
            className="mt-2 text-2xl font-semibold tracking-tight text-text tabular-nums leading-none"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {value}
          </p>
        </div>
        <div
          className="flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-colors duration-base"
          style={{
            background: 'var(--color-accent-soft)',
            color: accentVar,
          }}
        >
          <span
            className="material-symbols-outlined text-[18px]"
            style={{ fontVariationSettings: "'FILL' 0, 'wght' 500" }}
          >
            {icon}
          </span>
        </div>
      </div>
    );
  }

  // Large variant — hero KPI
  return (
    <div
      className={[
        'group relative card p-5 lg:p-6 overflow-hidden',
        'transition-transform duration-base ease-out-soft',
        'hover:-translate-y-px',
        className,
      ].join(' ')}
    >
      {/* Ghost icon — large, behind content. Opacity is theme-aware via token. */}
      <span
        aria-hidden
        className="material-symbols-outlined absolute -right-3 -top-3 pointer-events-none transition-transform duration-slow ease-out-soft group-hover:scale-105"
        style={{
          color: accentVar,
          opacity: 'var(--ghost-opacity)',
          fontSize: '6.5rem',
          lineHeight: 1,
        }}
      >
        {icon}
      </span>

      <div className="relative flex flex-col gap-3">
        {/* Top row: label + icon chip */}
        <div className="flex items-start justify-between gap-3">
          <p className="text-2xs uppercase tracking-uppercase font-medium text-text-muted">
            {label}
          </p>
          <div
            className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center"
            style={{
              background: 'var(--color-accent-soft)',
              color: accentVar,
            }}
          >
            <span
              className="material-symbols-outlined text-[16px]"
              style={{ fontVariationSettings: "'FILL' 0, 'wght' 500" }}
            >
              {icon}
            </span>
          </div>
        </div>

        {/* Value */}
        <h3
          className="text-3xl lg:text-4xl font-semibold tracking-tight text-text tabular-nums leading-none"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {value}
        </h3>

        {/* Bottom row: period + trend */}
        {(period || trend !== undefined) && (
          <div className="flex items-center gap-2 flex-wrap">
            {period && (
              <span className="pill">
                <span className="material-symbols-outlined text-[12px] text-text-faint">
                  schedule
                </span>
                {period}
              </span>
            )}
            {trend !== undefined && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-2xs font-semibold tabular-nums"
                style={{
                  background: isPositive
                    ? 'var(--color-success-soft)'
                    : isNegative
                    ? 'var(--color-danger-soft)'
                    : 'var(--color-bg-soft)',
                  color: isPositive
                    ? 'var(--color-success-fg)'
                    : isNegative
                    ? 'var(--color-danger-fg)'
                    : 'var(--color-text-muted)',
                }}
              >
                <span aria-hidden>
                  {isPositive ? '↑' : isNegative ? '↓' : isNeutral ? '–' : '•'}
                </span>
                {Math.abs(trend)}%
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MetricCard;
