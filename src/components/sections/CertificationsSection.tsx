import React from 'react';
import { ICONS } from '../../constants';
import type { Certification } from '../../types';

interface CertificationsSectionProps {
  certifications?: Certification[];
  isLoading?: boolean;
}

const CertificationsSection: React.FC<CertificationsSectionProps> = ({
  certifications = [],
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <section className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-slate-200 rounded-lg" />
          ))}
        </div>
      </section>
    );
  }

  if (certifications.length === 0) {
    return (
      <section className="bg-white p-6 lg:p-8 rounded-lg ghost-shadow text-center text-slate-500">
        <span className="material-symbols-outlined text-4xl mb-2 opacity-20">{ICONS.VERIFIED}</span>
        <p className="text-sm">No certifications found</p>
      </section>
    );
  }

  const isExpired = (expiryDate?: string) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold font-headline text-primary">Certificaciones</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {certifications.map((cert) => (
          <div
            key={cert.id}
            className={`bg-white p-4 lg:p-6 rounded-lg ghost-shadow hover:shadow-md transition-all border-l-4 ${
              isExpired(cert.expiryDate) ? 'border-l-error' : 'border-l-primary'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-slate-800 text-sm leading-tight flex-1">{cert.title}</h3>
                <span className="material-symbols-outlined text-primary flex-shrink-0">{ICONS.VERIFIED}</span>
              </div>

              <p className="text-xs text-slate-600">{cert.issuer}</p>

              <div className="flex flex-col gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">{ICONS.CALENDAR}</span>
                  <span>Emitido: {new Date(cert.issueDate).toLocaleDateString('es-ES')}</span>
                </div>

                {cert.expiryDate && (
                  <div className={`flex items-center gap-1 ${isExpired(cert.expiryDate) ? 'text-error' : ''}`}>
                    <span className="material-symbols-outlined text-sm">
                      {isExpired(cert.expiryDate) ? ICONS.ERROR : ICONS.INFO}
                    </span>
                    <span>
                      {isExpired(cert.expiryDate) ? 'Vencido: ' : 'Vence: '}
                      {new Date(cert.expiryDate).toLocaleDateString('es-ES')}
                    </span>
                  </div>
                )}
              </div>

              {cert.credentialUrl && (
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary text-[10px] font-semibold hover:underline pt-2"
                >
                  <span className="material-symbols-outlined text-sm">{ICONS.OPEN_IN_NEW}</span>
                  Ver credencial
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CertificationsSection;
