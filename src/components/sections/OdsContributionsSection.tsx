import React from 'react';
import type { ODS } from '../../types';

interface OdsContributionsSectionProps {
  odsContributions?: ODS[];
  isLoading?: boolean;
}

const OdsContributionsSection: React.FC<OdsContributionsSectionProps> = ({
  odsContributions = [],
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <section className="space-y-4 lg:space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3 lg:gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-lg" />
          ))}
        </div>
      </section>
    );
  }

  if (odsContributions.length === 0) {
    return (
      <section className="bg-white p-6 lg:p-8 rounded-lg ghost-shadow text-center text-slate-500">
        <p className="text-sm">No ODS contributions found</p>
      </section>
    );
  }

  return (
    <section className="space-y-4 lg:space-y-6">
      <h2 className="text-2xl font-bold font-headline text-primary">ODS - Contribuciones</h2>
      <p className="text-sm text-slate-600 mb-4">
        Objetivos de Desarrollo Sostenible a los que contribuyen los trabajos de este investigador
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3 lg:gap-4">
        {odsContributions.map((ods) => (
          <div
            key={ods.id}
            className="group bg-white p-3 lg:p-4 rounded-lg ghost-shadow flex flex-col items-center text-center gap-2 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer"
            style={{ borderBottom: `4px solid ${ods.color}` }}
          >
            {/* Icon Container */}
            <div
              className="w-12 h-12 lg:w-14 lg:h-14 rounded-lg flex items-center justify-center text-white flex-shrink-0"
              style={{ backgroundColor: ods.color }}
            >
              <span className="material-symbols-outlined text-2xl lg:text-3xl">{ods.icon}</span>
            </div>

            {/* Content */}
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">ODS {ods.code}</p>
              <p className="text-[11px] lg:text-xs font-bold text-slate-800 font-headline leading-tight group-hover:text-primary transition-colors">
                {ods.title}
              </p>
            </div>

            {/* Description (tooltip on hover) */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-800 text-white text-xs px-3 py-2 rounded whitespace-nowrap z-50">
              {ods.description}
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default OdsContributionsSection;
