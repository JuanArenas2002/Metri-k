import React from 'react';
import type { ODS } from '../../types';

interface OdsContributionsSectionProps {
  odsContributions?: ODS[];
  isLoading?: boolean;
}

/**
 * OdsContributionsSection — author's contribution to UN Sustainable Development Goals.
 *
 * Same visual language as ODSSection (grid of cards with UN brand colour
 * preserved per ODS), card chrome from tokens.
 */
/** Referencia estable para el default de array. */
const EMPTY: never[] = [];

const OdsContributionsSection: React.FC<OdsContributionsSectionProps> = ({
  odsContributions = EMPTY,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <section className="card p-6 mb-6">
        <div className="h-5 w-48 rounded shimmer mb-4" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-32 rounded-lg shimmer" />
          ))}
        </div>
      </section>
    );
  }

  if (odsContributions.length === 0) {
    return (
      <section className="card p-6 mb-6 text-center">
        <p className="text-sm text-text-muted">No hay contribuciones a ODS registradas</p>
      </section>
    );
  }

  return (
    <section className="card p-6 mb-6">
      <h3
        className="text-lg font-semibold tracking-tight text-text mb-4"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        ODS de las Naciones Unidas
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {odsContributions.map((ods) => (
          <div
            key={ods.id}
            className="group card p-4 flex flex-col items-center text-center gap-2 transition-transform duration-base ease-out-soft hover:-translate-y-0.5 relative overflow-hidden"
          >
            <span
              aria-hidden
              className="absolute left-0 right-0 bottom-0 h-[3px]"
              style={{ background: ods.color }}
            />
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform duration-base group-hover:scale-105"
              style={{ background: ods.color }}
            >
              <span
                className="material-symbols-outlined text-white text-[24px]"
                style={{ fontVariationSettings: "'FILL' 1, 'wght' 500" }}
              >
                {ods.icon}
              </span>
            </div>
            <p
              className="text-2xs uppercase tracking-uppercase font-semibold mt-1"
              style={{ color: ods.color }}
            >
              ODS {ods.code}
            </p>
            <p className="text-xs font-medium leading-snug text-text">{ods.title}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default OdsContributionsSection;
