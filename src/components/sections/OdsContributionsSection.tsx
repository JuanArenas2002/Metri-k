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
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8 animate-pulse">
        <div className="h-6 bg-slate-200 rounded w-48 mb-4" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-32 bg-slate-100 rounded-lg" />
          ))}
        </div>
      </section>
    );
  }

  if (odsContributions.length === 0) {
    return (
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8 text-center text-slate-400">
        <p className="text-sm">No hay contribuciones a ODS registradas</p>
      </section>
    );
  }

  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8">
      <h3 className="text-xl font-bold text-slate-800 mb-4 tracking-tight">
        ODS de las Naciones Unidas
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {odsContributions.map((ods) => (
          <div
            key={ods.id}
            className="flex flex-col items-center p-4 rounded-lg bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-default"
          >
            <div
              className="w-16 h-16 flex items-center justify-center rounded-lg mb-3"
              style={{ backgroundColor: ods.color }}
            >
              <span className="material-symbols-outlined text-white text-3xl">
                {ods.icon}
              </span>
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">
              ODS {ods.code}
            </p>
            <p className="text-xs font-bold text-slate-700 text-center mt-1 leading-tight">
              {ods.title}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default OdsContributionsSection;
