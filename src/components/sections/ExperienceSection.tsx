import React from 'react';
import { ICONS } from '../../constants';
import type { WorkExperience } from '../../types';

interface ExperienceSectionProps {
  experience?: WorkExperience[];
  isLoading?: boolean;
}

const ExperienceSection: React.FC<ExperienceSectionProps> = ({
  experience = [],
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <section className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-slate-200 rounded-lg" />
        ))}
      </section>
    );
  }

  if (experience.length === 0) {
    return (
      <section className="bg-white p-6 lg:p-8 rounded-lg ghost-shadow text-center text-slate-500">
        <span className="material-symbols-outlined text-4xl mb-2 opacity-20">{ICONS.BUSINESS_CENTER}</span>
        <p className="text-sm">No work experience found</p>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold font-headline text-primary">Experiencia Laboral</h2>
      <div className="space-y-3">
        {experience.map((exp, index) => (
          <div key={exp.id} className="relative">
            {/* Timeline connector */}
            {index !== experience.length - 1 && (
              <div className="absolute left-4 top-12 bottom-0 w-1 bg-gradient-to-b from-primary to-slate-200" />
            )}

            <div className="bg-white p-4 lg:p-6 rounded-lg ghost-shadow hover:shadow-md transition-all pl-14">
              {/* Timeline dot */}
              <div className="absolute left-0 top-6 w-8 h-8 bg-primary rounded-full border-4 border-white flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-white text-sm">{ICONS.WORK}</span>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold text-slate-800 text-base">{exp.position}</h3>
                <p className="text-sm text-primary font-medium">{exp.institution}</p>

                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <span className="material-symbols-outlined text-sm">{ICONS.CALENDAR}</span>
                  <span>
                    {new Date(exp.startDate).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                    })}
                    {exp.endDate ? (
                      <>
                        {' - '}
                        {new Date(exp.endDate).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                        })}
                      </>
                    ) : (
                      ' - Actual'
                    )}
                  </span>
                </div>

                {exp.description && <p className="text-sm text-slate-700 mt-2">{exp.description}</p>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ExperienceSection;
