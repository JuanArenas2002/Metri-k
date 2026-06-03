import React from 'react';
import { Badge, Skeleton } from '@juanarenas31/metrik-ui';
import type { ODS } from '../../types';

interface ODSSectionProps {
  odsItems: ODS[];
  isLoading?: boolean;
}

/**
 * ODSSection — grilla de Objetivos de Desarrollo Sostenible (ONU).
 *
 * El color por ODS viene de la data (paleta oficial ONU). El chrome del card
 * y la tipografía usan tokens metrik — solo la iconografía conserva el color
 * de marca del ODS.
 */
const ODSSection: React.FC<ODSSectionProps> = ({ odsItems, isLoading = false }) => {
  if (isLoading) {
    return (
      <section className="space-y-4">
        <Skeleton className="h-6 w-56" />
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '0.75rem',
          }}
        >
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h4 className="text-lg font-semibold tracking-tight text-fg">ODS de las Naciones Unidas</h4>
          <p className="text-xs mt-0.5 text-fg-muted">Contribución a la Agenda 2030</p>
        </div>
        <Badge tone="neutral" className="gap-1 tabular-nums">
          <span className="material-symbols-outlined text-[12px]">target</span>
          {odsItems.length} objetivos
        </Badge>
      </div>

      {/* Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '0.875rem',
        }}
      >
        {odsItems.map((ods) => (
          <ODSCard key={ods.id} ods={ods} />
        ))}
      </div>
    </section>
  );
};

/* ── ODS card ─────────────────────────────────────────────────────────── */

const ODSCard: React.FC<{ ods: ODS }> = ({ ods }) => {
  const accent = ods.color;
  return (
    <button
      type="button"
      className="group bg-surface border border-border rounded-2xl shadow-sm p-4 flex flex-col items-center text-center gap-3 transition-all duration-base ease-out-soft hover:-translate-y-0.5 hover:shadow-md relative overflow-hidden"
    >
      {/* Bottom accent bar (uses ODS official colour) */}
      <span aria-hidden className="absolute left-0 right-0 bottom-0 h-[3px]" style={{ background: accent }} />

      {/* Icon chip */}
      <div
        className="w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform duration-base group-hover:scale-105"
        style={{ background: accent }}
      >
        <span
          className="material-symbols-outlined text-[22px] text-white"
          style={{ fontVariationSettings: "'FILL' 1, 'wght' 500" }}
        >
          {ods.icon}
        </span>
      </div>

      <div>
        <p className="text-2xs uppercase tracking-wider font-semibold mb-0.5" style={{ color: accent }}>
          ODS {ods.code}
        </p>
        <p className="text-xs font-medium leading-snug text-fg">{ods.title}</p>
      </div>
    </button>
  );
};

export default ODSSection;
