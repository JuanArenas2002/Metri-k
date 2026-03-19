import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: string;
  period?: string;
  variant?: 'large' | 'small';
  trend?: number;
  className?: string;
}

/**
 * MetricCard Component
 * Displays a metric with label, value, and icon
 * Can be rendered in two sizes: large or small
 */
const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  icon,
  period,
  variant = 'large',
  trend,
  className,
}) => {
  if (variant === 'small') {
    return (
      <div className={`bg-white p-3 lg:p-4 rounded-lg lg:rounded-xl ghost-shadow flex flex-col gap-2 lg:gap-3 metric-card-hover border border-slate-100 ${className}`}>
        <div className="flex items-center justify-between">
          <span className="material-symbols-outlined text-primary/40 text-xl lg:text-2xl">{icon}</span>
          <span className="text-xl lg:text-2xl font-bold text-primary font-headline">{value}</span>
        </div>
        <p className="text-[9px] lg:text-[10px] font-bold text-slate-500 uppercase tracking-wide leading-tight whitespace-pre-line">
          {label}
        </p>
      </div>
    );
  }

  return (
    <div className={`bg-surface-container-lowest p-4 lg:p-6 rounded-lg lg:rounded-xl ghost-shadow relative overflow-hidden group metric-card-hover ${className}`}>
      <span className="material-symbols-outlined absolute -right-2 -top-2 text-6xl lg:text-8xl text-primary-fixed-dim opacity-10">
        {icon}
      </span>
      <p className="text-[0.6rem] lg:text-[0.6875rem] uppercase tracking-widest text-on-surface-variant font-bold mb-1">
        {label}
      </p>
      <h3 className="text-3xl lg:text-5xl font-extrabold font-headline text-primary">{value}</h3>
      {period && (
        <div className="mt-4 flex items-center gap-2">
          <span className="bg-on-secondary-container/10 text-on-secondary-container text-xs font-bold px-2 py-1 rounded">
            {period}
          </span>
        </div>
      )}
      {trend !== undefined && (
        <div className="mt-4 text-xs font-medium text-slate-500">
          <span className={trend > 0 ? 'text-green-600' : 'text-red-600'}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        </div>
      )}
    </div>
  );
};

export default MetricCard;
