import React from 'react';
import type { ODS } from '../../types';

interface ODSSectionProps {
  odsItems: ODS[];
  isLoading?: boolean;
}

const ODSSection: React.FC<ODSSectionProps> = ({ odsItems, isLoading = false }) => {
  if (isLoading) {
    return (
      <section className="space-y-5 animate-pulse">
        <div className="h-7 bg-slate-200 rounded-lg w-48" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[1,2,3,4,5].map((i) => (
            <div key={i} className="h-36 bg-slate-200 rounded-2xl" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h4
            className="text-lg font-bold"
            style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A' }}
          >
            ODS de las Naciones Unidas
          </h4>
          <p className="text-[12px] mt-0.5" style={{ color: '#94A3B8' }}>
            Contribución a la Agenda 2030
          </p>
        </div>
        <span
          className="text-[10px] font-bold px-3 py-1.5 rounded-full"
          style={{ background: 'rgba(30,64,175,0.07)', color: '#1E40AF', border: '1px solid rgba(30,64,175,0.12)' }}
        >
          {odsItems.length} objetivos
        </span>
      </div>

      {/* ODS Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '1rem',
        }}
      >
        {odsItems.map((ods) => (
          <div
            key={ods.id}
            className="group cursor-pointer flex flex-col items-center text-center gap-3 p-4 rounded-2xl transition-all duration-200 hover:-translate-y-1"
            style={{
              background: 'rgba(255,255,255,0.88)',
              border: '1px solid rgba(203,213,225,0.6)',
              boxShadow: '0 1px 6px rgba(15,23,42,0.05)',
              borderBottom: `3px solid ${ods.color}`,
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.boxShadow = `0 6px 20px rgba(15,23,42,0.10), 0 0 0 1px ${ods.color}30`;
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 6px rgba(15,23,42,0.05)';
            }}
          >
            {/* Icon */}
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105"
              style={{
                backgroundColor: ods.color,
                boxShadow: `0 4px 12px ${ods.color}50`,
              }}
            >
              <span
                className="material-symbols-outlined text-white text-[22px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                {ods.icon}
              </span>
            </div>

            {/* Text */}
            <div>
              <p
                className="text-[9px] font-bold uppercase tracking-widest mb-0.5"
                style={{ color: ods.color }}
              >
                ODS {ods.code}
              </p>
              <p
                className="text-[11px] font-semibold leading-tight"
                style={{ color: '#1E3A8A' }}
              >
                {ods.title}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ODSSection;
