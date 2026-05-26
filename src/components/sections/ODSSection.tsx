import React from 'react';
import type { ODS } from '../../types';

interface ODSSectionProps {
  odsItems: ODS[];
  isLoading?: boolean;
}

/**
 * ODSSection — UN Sustainable Development Goals grid.
 *
 * The colour per ODS comes from the data (official UN palette). Card chrome
 * and typography flow from tokens — only the iconography preserves the ODS
 * brand colour.
 */
const ODSSection: React.FC<ODSSectionProps> = ({ odsItems, isLoading = false }) => {
  if (isLoading) {
    return (
      <section className="space-y-4">
        <div className="h-6 w-56 rounded shimmer" />
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '0.75rem',
          }}
        >
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-32 rounded-xl border border-border shimmer" />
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
          <h4
            className="text-lg font-semibold tracking-tight text-text"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            ODS de las Naciones Unidas
          </h4>
          <p className="text-xs mt-0.5 text-text-muted">
            Contribución a la Agenda 2030
          </p>
        </div>
        <span className="pill tabular-nums">
          <span className="material-symbols-outlined text-[12px] text-text-faint">
            target
          </span>
          {odsItems.length} objetivos
        </span>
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
      className="group card p-4 flex flex-col items-center text-center gap-3 transition-all duration-base ease-out-soft hover:-translate-y-0.5 relative overflow-hidden"
      style={
        {
          '--ods-color': accent,
        } as React.CSSProperties
      }
    >
      {/* Bottom accent bar (uses ODS official colour) */}
      <span
        aria-hidden
        className="absolute left-0 right-0 bottom-0 h-[3px]"
        style={{ background: accent }}
      />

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
        <p
          className="text-2xs uppercase tracking-uppercase font-semibold mb-0.5"
          style={{ color: accent }}
        >
          ODS {ods.code}
        </p>
        <p className="text-xs font-medium leading-snug text-text">{ods.title}</p>
      </div>
    </button>
  );
};

export default ODSSection;
