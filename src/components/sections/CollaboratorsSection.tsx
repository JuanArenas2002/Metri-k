import React from 'react';
import { ICONS } from '../../constants';
import type { Researcher } from '../../types';

interface CollaboratorsSectionProps {
  collaborators?: Researcher[];
  isLoading?: boolean;
}

const CollaboratorsSection: React.FC<CollaboratorsSectionProps> = ({
  collaborators = [],
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <section className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-lg" />
          ))}
        </div>
      </section>
    );
  }

  if (collaborators.length === 0) {
    return (
      <section className="bg-white p-6 lg:p-8 rounded-lg ghost-shadow text-center text-slate-500">
        <span className="material-symbols-outlined text-4xl mb-2 opacity-20">{ICONS.PEOPLE}</span>
        <p className="text-sm">No collaborators found</p>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold font-headline text-primary">Colaboradores</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {collaborators.map((collab) => (
          <div key={collab.id} className="bg-white p-4 rounded-lg ghost-shadow hover:shadow-md transition-all text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-2xl font-bold text-primary flex-shrink-0">
                {collab.profileImage ? (
                  <img
                    src={collab.profileImage}
                    alt={collab.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  collab.name.charAt(0)
                )}
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 text-sm">{collab.name}</h3>
                <p className="text-xs text-slate-600 mt-1">{collab.specialty}</p>
              </div>
              <div className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full font-medium">
                h-index: {collab.hIndex}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CollaboratorsSection;
