import React from 'react';
import Badge from '../common/Badge';
import { ICONS } from '../../constants';
import type { ResearchGroup, Researcher } from '../../types';

interface GroupHeaderSectionProps {
  group?: ResearchGroup;
  researchers?: Researcher[];
  isLoading?: boolean;
}

const InfoRow: React.FC<{ icon: string; label?: string; children: React.ReactNode }> = ({ icon, label, children }) => (
  <div className="flex items-start gap-3">
    <span
      className="material-symbols-outlined text-[18px] flex-shrink-0 mt-0.5"
      style={{ color: 'rgba(30,64,175,0.5)' }}
    >
      {icon}
    </span>
    <span className="text-sm" style={{ color: '#475569' }}>
      {label && <span className="font-medium" style={{ color: '#64748B' }}>{label}: </span>}
      {children}
    </span>
  </div>
);

const GroupHeaderSection: React.FC<GroupHeaderSectionProps> = ({
  group,
  researchers = [],
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <section
        className="rounded-2xl p-6 lg:p-8 animate-pulse"
        style={{
          background: 'rgba(255,255,255,0.9)',
          border: '1px solid rgba(203,213,225,0.6)',
          boxShadow: '0 2px 12px rgba(15,23,42,0.06)',
        }}
      >
        <div className="h-8 bg-slate-200 rounded-lg w-2/3 mb-4" />
        <div className="grid grid-cols-2 gap-3 mb-6">
          {[1,2,3,4].map(i => <div key={i} className="h-5 bg-slate-100 rounded" />)}
        </div>
        <div className="h-40 bg-slate-100 rounded-xl" />
      </section>
    );
  }

  return (
    <section
      className="rounded-2xl overflow-hidden"
      style={{
        background: 'rgba(255,255,255,0.92)',
        border: '1px solid rgba(203,213,225,0.6)',
        boxShadow: '0 2px 16px rgba(15,23,42,0.07), 0 1px 0 rgba(255,255,255,0.9) inset',
      }}
    >
      {/* Top accent bar */}
      <div className="h-[3px]" style={{ background: 'linear-gradient(90deg, #1E40AF 0%, #3B82F6 40%, #60A5FA 100%)' }} />

      <div className="p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">

          {/* Left: Group info */}
          <div className="lg:col-span-2">
            {group ? (
              <>
                {/* Title row */}
                <div className="flex flex-wrap items-start gap-3 mb-5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)', boxShadow: '0 0 14px rgba(59,130,246,0.35)' }}
                  >
                    <span className="material-symbols-outlined text-white text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}>
                      {ICONS.GROUP}
                    </span>
                  </div>
                  <div>
                    <h1
                      className="text-xl lg:text-2xl font-bold leading-tight"
                      style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A' }}
                    >
                      {group.name}
                    </h1>
                    <p className="text-sm mt-0.5" style={{ color: '#64748B' }}>
                      Código: <span className="font-mono font-semibold">{group.code}</span>
                    </p>
                  </div>
                  {group.category && (
                    <span
                      className="ml-auto text-[11px] font-bold px-3 py-1 rounded-full flex-shrink-0"
                      style={{
                        background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
                        color: 'white',
                        boxShadow: '0 2px 8px rgba(30,64,175,0.3)',
                      }}
                    >
                      {group.category}
                    </span>
                  )}
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8 mb-6">
                  <InfoRow icon={ICONS.PERSON} label="Líder">
                    <span className="font-semibold" style={{ color: '#0F172A' }}>{group.leader}</span>
                  </InfoRow>
                  <InfoRow icon={ICONS.ACCOUNT_BALANCE}>
                    <span style={{ color: '#0F172A' }}>{group.institution}</span>
                  </InfoRow>
                  <InfoRow icon={ICONS.LOCATION}>
                    <span style={{ color: '#0F172A' }}>{group.location}</span>
                  </InfoRow>
                  <InfoRow icon={ICONS.SCIENCE}>
                    <span style={{ color: '#0F172A' }}>{group.center}</span>
                  </InfoRow>
                  <InfoRow icon={ICONS.EVENT} label="Creación">
                    <span className="font-mono font-semibold" style={{ color: '#1E40AF' }}>{group.createdDate}</span>
                  </InfoRow>
                  <InfoRow icon={ICONS.MEDICAL}>
                    <span style={{ color: '#0F172A' }}>{group.area}</span>
                  </InfoRow>
                  {group.groupLACUrl && (
                    <InfoRow icon={ICONS.OPEN_IN_NEW}>
                      <a
                        href={group.groupLACUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold hover:underline transition-colors"
                        style={{ color: '#1E40AF' }}
                      >
                        Ver en GrupLAC ↗
                      </a>
                    </InfoRow>
                  )}
                </div>

                {/* Research lines */}
                {group.researchLines && group.researchLines.length > 0 && (
                  <div
                    className="pt-5 mt-5 border-t"
                    style={{ borderColor: 'rgba(203,213,225,0.5)' }}
                  >
                    <p
                      className="text-[10px] font-bold uppercase tracking-[0.14em] mb-3"
                      style={{ color: '#94A3B8' }}
                    >
                      Líneas de investigación
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {group.researchLines.map((line, i) => (
                        <Badge key={i} text={line} variant="default" />
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <span className="material-symbols-outlined text-5xl mb-3" style={{ color: '#CBD5E1' }}>
                  {ICONS.GROUP}
                </span>
                <p className="text-sm" style={{ color: '#94A3B8' }}>
                  No hay información del grupo disponible
                </p>
              </div>
            )}
          </div>

          {/* Right: Researchers list */}
          <div
            className="rounded-xl p-4"
            style={{
              background: 'rgba(240,245,255,0.7)',
              border: '1px solid rgba(203,213,225,0.5)',
            }}
          >
            <div className="flex justify-between items-center mb-4">
              <p
                className="text-[10px] font-bold uppercase tracking-[0.12em]"
                style={{ color: '#64748B' }}
              >
                Investigadores
              </p>
              <a
                href="#"
                className="text-[10px] font-bold transition-colors hover:underline"
                style={{ color: '#3B82F6' }}
              >
                Ver todos →
              </a>
            </div>

            <div className="space-y-1 max-h-80 overflow-y-auto">
              {researchers.length > 0 ? (
                researchers.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center gap-3 p-2.5 rounded-lg cursor-pointer group transition-all duration-150 hover:bg-white"
                    style={{ border: '1px solid transparent' }}
                    onMouseEnter={e => (e.currentTarget.style.border = '1px solid rgba(203,213,225,0.6)')}
                    onMouseLeave={e => (e.currentTarget.style.border = '1px solid transparent')}
                  >
                    <div
                      className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center overflow-hidden"
                      style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)' }}
                    >
                      {r.profileImage ? (
                        <img src={r.profileImage} alt={r.name} className="w-full h-full object-cover" />
                      ) : (
                        <span
                          className="text-white text-[11px] font-bold"
                          style={{ fontFamily: "'Fira Code', monospace" }}
                        >
                          {r.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold truncate" style={{ color: '#1E3A8A' }}>
                        {r.name}
                      </p>
                      <p className="text-[10px] truncate" style={{ color: '#94A3B8' }}>
                        {r.specialty}
                      </p>
                    </div>
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0"
                      style={{ background: 'rgba(30,64,175,0.08)', color: '#1E40AF', fontFamily: "'Fira Code', monospace" }}
                    >
                      H-{r.hIndex}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-[12px] text-center py-6" style={{ color: '#94A3B8' }}>
                  No hay investigadores
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GroupHeaderSection;
