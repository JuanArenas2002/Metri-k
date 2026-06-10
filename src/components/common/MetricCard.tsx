import React from 'react';
import { Card } from '@juanarenas31/metrik-ui';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: string;
  period?: string;
  variant?: 'large' | 'small';
  trend?: number;
  accent?: string;
  className?: string;
  secondaryValue?: number;
  secondaryPeriod?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  icon,
  period,
  variant = 'large',
  trend,
  className = '',
  secondaryValue,
  secondaryPeriod,
}) => {
  const isPositive = trend !== undefined && trend > 0;
  const isNegative = trend !== undefined && trend < 0;
  const isNeutral = trend !== undefined && trend === 0;

  if (variant === 'small') {
    return (
      <Card
        className={[
          'group p-4 flex items-start justify-between gap-3',
          'transition-transform duration-base ease-metrik hover:-translate-y-px',
          className,
        ].join(' ')}
      >
        <div className="min-w-0 flex-1">
          <p className="text-[11px] uppercase tracking-widest font-medium text-fg-muted leading-tight whitespace-pre-line">
            {label}
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-fg tabular-nums leading-none">
            {value}
          </p>
        </div>
        <div className="flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center bg-primary-soft text-primary">
          <span
            className="material-symbols-outlined text-[18px]"
            style={{ fontVariationSettings: "'FILL' 0, 'wght' 500" }}
          >
            {icon}
          </span>
        </div>
      </Card>
    );
  }

  // Large variant — hero KPI
  return (
    <Card
      className={[
        'group relative p-5 lg:p-6 overflow-hidden',
        'transition-transform duration-base ease-metrik hover:-translate-y-px',
        className,
      ].join(' ')}
    >
      {/* Ghost icon — large, behind content */}
      <span
        aria-hidden
        className="material-symbols-outlined absolute -right-3 -top-3 pointer-events-none text-primary opacity-[0.06] dark:opacity-[0.12] transition-transform duration-slow ease-metrik group-hover:scale-105 text-[6.5rem] leading-none"
      >
        {icon}
      </span>

      <div className="relative flex flex-col gap-3">
        {/* Top row: label + icon chip */}
        <div className="flex items-start justify-between gap-3">
          <p className="text-[11px] uppercase tracking-widest font-medium text-fg-muted">{label}</p>
          <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center bg-primary-soft text-primary">
            <span
              className="material-symbols-outlined text-[16px]"
              style={{ fontVariationSettings: "'FILL' 0, 'wght' 500" }}
            >
              {icon}
            </span>
          </div>
        </div>

        {/* Value — split horizontal when hay secondaryValue */}
        {secondaryValue != null ? (
          <div className="flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="text-3xl lg:text-4xl font-semibold tracking-tight text-fg tabular-nums leading-none">
                {typeof value === 'number' ? value.toLocaleString('es-CO') : value}
              </h3>
              {period && <p className="mt-1 text-xs text-fg-muted">{period}</p>}
            </div>
            <div className="w-px self-stretch bg-border" />
            <div className="flex-1 min-w-0">
              <h3 className="text-3xl lg:text-4xl font-semibold tracking-tight text-fg tabular-nums leading-none">
                {secondaryValue.toLocaleString('es-CO')}
              </h3>
              {secondaryPeriod && <p className="mt-1 text-xs text-fg-muted">{secondaryPeriod}</p>}
            </div>
          </div>
        ) : (
          <>
            <h3 className="text-3xl lg:text-4xl font-semibold tracking-tight text-fg tabular-nums leading-none">
              {value}
            </h3>
            {/* Bottom row: period + trend */}
            {(period || trend !== undefined) && (
              <div className="flex items-center gap-2 flex-wrap">
                {period && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-fg-muted">
                    <span className="material-symbols-outlined text-[12px] text-fg-subtle">schedule</span>
                    {period}
                  </span>
                )}
                {trend !== undefined && (
                  <span
                    className={[
                      'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums',
                      isPositive
                        ? 'bg-success-soft text-success'
                        : isNegative
                          ? 'bg-danger-soft text-danger'
                          : 'bg-surface-muted text-fg-muted',
                    ].join(' ')}
                  >
                    <span aria-hidden>
                      {isPositive ? '↑' : isNegative ? '↓' : isNeutral ? '–' : '•'}
                    </span>
                    {Math.abs(trend)}%
                  </span>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  );
};

export default MetricCard;
