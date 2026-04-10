import React from 'react';
import { type CoverageStats } from '../../hooks/useAuthorIdsCoverage';

interface CoverageStatsHeaderProps {
  stats: CoverageStats;
}

/**
 * CoverageStatsHeader — Muestra resumen de estadísticas
 * Responsabilidad única: Mostrar KPIs de cobertura
 */
const CoverageStatsHeader: React.FC<CoverageStatsHeaderProps> = ({ stats }) => {
  return (
    <div className="p-6 space-y-4">
      {/* Average coverage */}
      <div>
        <div className="flex items-baseline justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
            Cobertura promedio
          </h3>
          <div className="text-right">
            <p className="text-3xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
              {stats.avgCoverage}%
            </p>
          </div>
        </div>
        {/* Progress indicator */}
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all duration-700"
            style={{ width: `${stats.avgCoverage}%` }}
            role="progressbar"
            aria-valuenow={stats.avgCoverage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Promedio de cobertura"
          />
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-3">
        {/* Total */}
        <div className="p-3 bg-slate-50 rounded-lg text-center">
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
            Total
          </p>
          <p className="text-xl font-extrabold text-slate-800 mt-1">
            {stats.totalAuthors}
          </p>
        </div>
        {/* Fully covered */}
        <div className="p-3 bg-emerald-50 rounded-lg text-center">
          <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider">
            Completo
          </p>
          <p className="text-xl font-extrabold text-emerald-700 mt-1">
            {stats.fullyCovered}
          </p>
        </div>
        {/* Partial */}
        <div className="p-3 bg-blue-50 rounded-lg text-center">
          <p className="text-xs text-blue-600 font-bold uppercase tracking-wider">
            Parcial
          </p>
          <p className="text-xl font-extrabold text-blue-700 mt-1">
            {stats.partialCoverage}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CoverageStatsHeader;
