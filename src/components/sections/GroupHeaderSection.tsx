import React from 'react';
import Badge from '../common/Badge';
import { ICONS } from '../../constants';
import type { ResearchGroup, Researcher } from '../../types';

interface GroupHeaderSectionProps {
  group?: ResearchGroup;
  researchers?: Researcher[];
  isLoading?: boolean;
}

/**
 * GroupHeaderSection Component
 * Displays research group information and key researchers
 * Left side: group details and research lines
 * Right side: list of researchers
 */
const GroupHeaderSection: React.FC<GroupHeaderSectionProps> = ({
  group,
  researchers = [],
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <section className="p-4 md:p-6 lg:p-8 xl:p-10 rounded-xl flex flex-col justify-between items-start gap-6 lg:gap-8 bg-white shadow-sm animate-pulse">
        <div className="h-32 md:h-40 bg-slate-200 rounded w-full" />
      </section>
    );
  }

  return (
    <section className="p-8 rounded-xl flex flex-col justify-between items-start gap-6 bg-white shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
        {/* Left Side: Group Info */}
        <div className="md:col-span-2">
          {group ? (
            <>
              <h1 className="text-2xl font-extrabold font-headline text-primary tracking-tight mb-4">
                {group.name}
                <span className="text-lg font-medium text-slate-500 ml-2">- {group.code}</span>
              </h1>

              {/* Group Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-8 mb-6 lg:mb-8">
                <div className="flex items-center gap-3 text-on-surface-variant text-sm md:text-base">
                  <span className="material-symbols-outlined text-lg text-primary/60">{ICONS.PERSON}</span>
                  <span className="font-medium">
                    Líder: <span className="text-on-surface">{group.leader}</span>
                  </span>
                </div>

                <div className="flex items-center gap-3 text-on-surface-variant text-sm md:text-base">
                  <span className="material-symbols-outlined text-lg text-primary/60">{ICONS.STAR}</span>
                  <span className="font-medium">
                    Categoría: <span className="bg-primary text-white text-[10px] px-2 py-0.5 rounded font-bold ml-1">{group.category}</span>
                  </span>
                </div>

                <div className="flex items-center gap-3 text-on-surface-variant text-sm md:text-base">
                  <span className="material-symbols-outlined text-lg text-primary/60">{ICONS.ACCOUNT_BALANCE}</span>
                  <span className="font-medium text-on-surface">{group.institution}</span>
                </div>

                <div className="flex items-center gap-3 text-on-surface-variant text-sm md:text-base">
                  <span className="material-symbols-outlined text-lg text-primary/60">{ICONS.LOCATION}</span>
                  <span className="font-medium text-on-surface">{group.location}</span>
                </div>

                <div className="flex items-center gap-3 text-on-surface-variant text-sm md:text-base">
                  <span className="material-symbols-outlined text-lg text-primary/60">{ICONS.SCIENCE}</span>
                  <span className="font-medium text-on-surface">{group.center}</span>
                </div>

                <div className="flex items-center gap-3 text-on-surface-variant text-sm md:text-base">
                  <span className="material-symbols-outlined text-lg text-primary/60">{ICONS.EVENT}</span>
                  <span className="font-medium">
                    Creación: <span className="text-on-surface font-mono">{group.createdDate}</span>
                  </span>
                </div>

                <div className="flex items-center gap-3 text-on-surface-variant text-sm md:text-base col-span-1 md:col-span-2">
                  <span className="material-symbols-outlined text-lg text-primary/60">{ICONS.MEDICAL}</span>
                  <span className="font-medium text-on-surface">{group.area}</span>
                </div>

                {group.groupLACUrl && (
                  <div className="flex items-center gap-3 text-on-surface-variant text-sm md:text-base">
                    <span className="material-symbols-outlined text-lg text-primary/60">{ICONS.OPEN_IN_NEW}</span>
                    <a href={group.groupLACUrl} target="_blank" rel="noopener noreferrer" className="text-primary font-bold hover:underline">
                      GrupLAC
                    </a>
                  </div>
                )}
              </div>

              {/* Research Lines */}
              {group.researchLines && group.researchLines.length > 0 && (
                <div className="mt-6 lg:mt-8 pt-6 lg:pt-8 border-t border-slate-100">
                  <h4 className="text-[10px] md:text-xs font-extrabold uppercase tracking-widest text-primary mb-3 lg:mb-4">
                    LÍNEAS DE INVESTIGACIÓN
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {group.researchLines.map((line, index) => (
                      <Badge key={index} text={line} />
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-slate-500 text-center py-8">
              No hay información del grupo disponible
            </div>
          )}
        </div>

        {/* Right Side: Researchers List */}
        <div className="md:col-span-1 bg-slate-50/50 rounded-xl p-5 border border-slate-100/80 shadow-sm">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-sm font-bold text-primary uppercase tracking-wider">Investigadores</h3>
            <a href="#" className="text-[10px] font-bold text-primary/60 hover:text-primary transition-colors tracking-widest">
              VER TODOS
            </a>
          </div>

          <div className="space-y-1 max-h-80 overflow-y-auto">
            {researchers.length > 0 ? (
              researchers.map((researcher) => (
                <div
                  key={researcher.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-white hover:shadow-sm transition-all cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-full bg-blue-100 border border-blue-200 flex-shrink-0 flex items-center justify-center overflow-hidden">
                    {researcher.profileImage ? (
                      <img
                        src={researcher.profileImage}
                        alt={researcher.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="material-symbols-outlined text-blue-400 text-xl">{ICONS.PERSON}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-primary truncate">{researcher.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{researcher.specialty}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-primary bg-primary/5 px-1.5 py-0.5 rounded">
                      H-{researcher.hIndex}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-slider-500 text-xs text-center py-4">
                No hay investigadores disponibles
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default GroupHeaderSection;
