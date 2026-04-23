import React from 'react';
import { type CoverageStats } from '../../hooks/useAuthorIdsCoverage';

interface CoverageStatsHeaderProps {
  stats: CoverageStats;
}

const CoverageStatsHeader: React.FC<CoverageStatsHeaderProps> = ({ stats }) => {
  const pct = stats.avgCoverage;
  const color = pct >= 75 ? '#16A34A' : pct >= 40 ? '#D97706' : '#DC2626';

  return (
    <div className="p-6 space-y-5">
      {/* Average coverage */}
      <div>
        <div className="flex items-end justify-between mb-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] mb-0.5" style={{ color: '#94A3B8' }}>
              Cobertura promedio
            </p>
            <p className="text-4xl font-extrabold leading-none" style={{ fontFamily: "'Fira Code', monospace", color }}>
              {pct}%
            </p>
          </div>
          {/* Donut-style ring indicator */}
          <div className="relative w-14 h-14 flex-shrink-0">
            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(203,213,225,0.4)" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15.9" fill="none"
                stroke={color} strokeWidth="3"
                strokeDasharray={`${pct} ${100 - pct}`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dasharray 0.7s ease' }}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold"
              style={{ color, fontFamily: "'Fira Code', monospace" }}>
              {pct}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'rgba(203,213,225,0.3)' }}>
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}cc, ${color})` }}
            role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
          />
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total',    value: stats.totalAuthors,  bg: 'rgba(30,64,175,0.06)',  color: '#1E3A8A',  border: 'rgba(30,64,175,0.10)' },
          { label: 'Completo', value: stats.fullyCovered,  bg: 'rgba(22,163,74,0.07)',  color: '#15803D',  border: 'rgba(22,163,74,0.15)' },
          { label: 'Parcial',  value: stats.partialCoverage, bg: 'rgba(245,158,11,0.07)', color: '#B45309', border: 'rgba(245,158,11,0.15)' },
        ].map(({ label, value, bg, color: c, border }) => (
          <div key={label} className="rounded-xl p-3 text-center"
            style={{ background: bg, border: `1px solid ${border}` }}>
            <p className="text-[9px] font-bold uppercase tracking-wider mb-1" style={{ color: c, opacity: 0.7 }}>{label}</p>
            <p className="text-xl font-extrabold" style={{ fontFamily: "'Fira Code', monospace", color: c }}>{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CoverageStatsHeader;
