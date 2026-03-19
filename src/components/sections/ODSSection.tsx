import React from 'react';
import type { ODS } from '../../types';

interface ODSSectionProps {
  odsItems: ODS[];
  isLoading?: boolean;
}

/**
 * ODSSection Component
 * Displays Objetivos de Desarrollo Sostenible (Sustainable Development Goals)
 * Arranged in a responsive grid with color coding
 */
const ODSSection: React.FC<ODSSectionProps> = ({ odsItems, isLoading = false }) => {
  if (isLoading) {
    return (
      <section className="space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-xl" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 sm:gap-4">
        <h4 className="font-headline font-bold text-xl text-primary">ODS de las Naciones Unidas</h4>
        <span className="text-xs text-on-surface-variant font-medium">Contribución a la Agenda 2030</span>
      </div>

      {/* ODS Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '1rem' }}>
        {odsItems.map((ods) => (
          <div
            key={ods.id}
            className="bg-white p-4 rounded-xl ghost-shadow flex flex-col items-center text-center gap-3 hover:-translate-y-1 transition-transform cursor-pointer group"
            style={{ borderBottom: `4px solid ${ods.color}` }}
          >
            {/* Icon Container */}
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center text-white flex-shrink-0"
              style={{ backgroundColor: ods.color }}
            >
              <span className="material-symbols-outlined text-3xl">{ods.icon}</span>
            </div>

            {/* Content */}
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">ODS {ods.code}</p>
              <p className="text-xs font-bold text-primary font-headline leading-tight">{ods.title}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ODSSection;
