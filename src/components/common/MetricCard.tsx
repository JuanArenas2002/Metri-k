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
      <div
        className={`relative overflow-hidden rounded-xl p-3 lg:p-4 flex flex-col gap-2 cursor-default group transition-all duration-200 hover:-translate-y-0.5 ${className}`}
        style={{
          background: 'rgba(255,255,255,0.85)',
          border: '1px solid rgba(203,213,225,0.7)',
          boxShadow: '0 1px 6px rgba(15,23,42,0.05)',
        }}
      >
        {/* Subtle gradient backdrop */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.04) 0%, transparent 60%)' }}
        />
        <div className="relative flex items-center justify-between">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(30,64,175,0.08)' }}
          >
            <span
              className="material-symbols-outlined text-[18px]"
              style={{ color: '#1E40AF' }}
            >
              {icon}
            </span>
          </div>
          <span
            className="text-xl lg:text-2xl font-bold"
            style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A' }}
          >
            {value}
          </span>
        </div>
        <p className="relative text-[9px] lg:text-[10px] font-semibold uppercase tracking-wider leading-tight whitespace-pre-line"
          style={{ color: '#64748B' }}>
          {label}
        </p>
      </div>
    );
  }

  // Large variant
  const isPositive = trend !== undefined && trend > 0;
  const isNegative = trend !== undefined && trend < 0;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-5 lg:p-6 group cursor-default transition-all duration-200 hover:-translate-y-0.5 ${className}`}
      style={{
        background: 'rgba(255,255,255,0.9)',
        border: '1px solid rgba(203,213,225,0.6)',
        boxShadow: '0 2px 12px rgba(15,23,42,0.06), 0 1px 0 rgba(255,255,255,0.9) inset',
      }}
    >
      {/* Decorative gradient top bar */}
      <div
        className="absolute top-0 left-0 right-0 h-[3px]"
        style={{ background: 'linear-gradient(90deg, #1E40AF 0%, #3B82F6 50%, transparent 100%)' }}
      />

      {/* Large ghost icon */}
      <span
        className="material-symbols-outlined absolute -right-3 -top-3 text-7xl lg:text-8xl pointer-events-none transition-transform duration-300 group-hover:scale-105"
        style={{ color: 'rgba(30,64,175,0.06)', fontSize: '7rem' }}
      >
        {icon}
      </span>

      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-2xl"
        style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.04) 0%, transparent 60%)' }}
      />

      <div className="relative">
        <p
          className="text-[0.6rem] lg:text-[0.65rem] uppercase tracking-[0.12em] font-bold mb-2"
          style={{ color: '#64748B' }}
        >
          {label}
        </p>
        <h3
          className="text-3xl lg:text-5xl font-extrabold leading-none mb-3"
          style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A' }}
        >
          {value}
        </h3>

        <div className="flex items-center gap-2 flex-wrap">
          {period && (
            <span
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
              style={{ background: 'rgba(30,64,175,0.08)', color: '#1E40AF' }}
            >
              {period}
            </span>
          )}
          {trend !== undefined && (
            <span
              className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full"
              style={{
                background: isPositive ? 'rgba(22,163,74,0.1)' : isNegative ? 'rgba(220,38,38,0.1)' : 'rgba(100,116,139,0.1)',
                color: isPositive ? '#16A34A' : isNegative ? '#DC2626' : '#64748B',
              }}
            >
              <span>{isPositive ? '↑' : isNegative ? '↓' : '–'}</span>
              {Math.abs(trend)}%
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MetricCard;
