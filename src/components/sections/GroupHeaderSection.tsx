import React, { useState } from 'react';
import Badge from '../common/Badge';
import { ICONS } from '../../constants';
import type { ResearchGroup, Researcher } from '../../types';

interface GroupHeaderSectionProps {
  group?: ResearchGroup;
  researchers?: Researcher[];
  isLoading?: boolean;
}

function InstitutionList({ raw }: { raw: string }) {
  const [expanded, setExpanded] = useState(false);
  const items = raw.split(' · ').filter(Boolean);
  const visible = expanded ? items : items.slice(0, 3);
  return (
    <div className="space-y-1 mt-0.5">
      {visible.map((inst, i) => (
        <div key={i} className="flex items-start gap-1.5">
          <span className="mt-2 w-1 h-1 rounded-full flex-shrink-0" style={{ background: 'rgba(30,64,175,0.35)' }} />
          <span>{inst}</span>
        </div>
      ))}
      {items.length > 3 && (
        <button
          onClick={() => setExpanded(e => !e)}
          className="font-semibold mt-0.5 transition-opacity hover:opacity-70"
          style={{ color: '#3B82F6' }}
        >
          {expanded ? 'Ver menos' : `+${items.length - 3} más`}
        </button>
      )}
    </div>
  );
}

const InfoRow: React.FC<{ icon: string; label?: string; children: React.ReactNode }> = ({ icon, label, children }) => (
  <div className="flex items-center gap-3">
    <span
      className="material-symbols-outlined text-[18px] flex-shrink-0 leading-none"
      style={{ color: 'rgba(30,64,175,0.5)' }}
    >
      {icon}
    </span>
    <div className="text-sm" style={{ color: '#475569' }}>
      {label && <span className="font-medium" style={{ color: '#64748B' }}>{label}: </span>}
      {children}
    </div>
  </div>
);

interface ModalInvestigadoresProps {
  researchers: Researcher[];
  onClose: () => void;
}

type ActiveFilter = 'all' | 'active' | 'inactive';

const ModalInvestigadores: React.FC<ModalInvestigadoresProps> = ({ researchers, onClose }) => {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('all');

  const filtered = researchers.filter(r => {
    const matchesQuery = !query.trim() || r.name.toLowerCase().includes(query.toLowerCase());
    const matchesActive =
      activeFilter === 'all' ||
      (activeFilter === 'active' && r.active === true) ||
      (activeFilter === 'inactive' && r.active === false);
    return matchesQuery && matchesActive;
  });

  const counts = {
    all: researchers.length,
    active: researchers.filter(r => r.active === true).length,
    inactive: researchers.filter(r => r.active === false).length,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl overflow-hidden flex flex-col"
        style={{
          background: 'white',
          boxShadow: '0 24px 60px rgba(15,23,42,0.18)',
          maxHeight: '80vh',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b"
          style={{ borderColor: 'rgba(203,213,225,0.5)' }}
        >
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em]" style={{ color: '#64748B' }}>
              Investigadores
            </p>
            <p className="text-[12px]" style={{ color: '#94A3B8' }}>
              {filtered.length} de {researchers.length}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-slate-100"
            style={{ color: '#64748B' }}
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Search + filters */}
        <div className="px-5 py-3 border-b space-y-2.5" style={{ borderColor: 'rgba(203,213,225,0.4)' }}>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'rgba(241,245,249,0.8)', border: '1px solid rgba(203,213,225,0.5)' }}>
            <span className="material-symbols-outlined text-[16px]" style={{ color: '#94A3B8' }}>search</span>
            <input
              autoFocus
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Buscar investigador..."
              className="flex-1 bg-transparent text-[13px] outline-none"
              style={{ color: '#0F172A' }}
            />
            {query && (
              <button onClick={() => setQuery('')}>
                <span className="material-symbols-outlined text-[14px]" style={{ color: '#94A3B8' }}>close</span>
              </button>
            )}
          </div>
          <div className="flex gap-1.5">
            {(['all', 'active', 'inactive'] as ActiveFilter[]).map(f => {
              const labels = { all: 'Todos', active: 'Activo', inactive: 'Inactivo' };
              const isSelected = activeFilter === f;
              return (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className="text-[11px] font-semibold px-3 py-1 rounded-full transition-all"
                  style={{
                    background: isSelected
                      ? f === 'active' ? 'rgba(34,197,94,0.15)' : f === 'inactive' ? 'rgba(148,163,184,0.2)' : 'rgba(59,130,246,0.12)'
                      : 'rgba(241,245,249,0.8)',
                    color: isSelected
                      ? f === 'active' ? '#16A34A' : f === 'inactive' ? '#64748B' : '#1E40AF'
                      : '#94A3B8',
                    border: `1px solid ${isSelected
                      ? f === 'active' ? 'rgba(34,197,94,0.3)' : f === 'inactive' ? 'rgba(148,163,184,0.3)' : 'rgba(59,130,246,0.25)'
                      : 'rgba(203,213,225,0.5)'}`,
                  }}
                >
                  {labels[f]} <span style={{ opacity: 0.7 }}>({counts[f]})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* List */}
        <div className="overflow-y-auto flex-1 p-3">
          {filtered.length === 0 ? (
            <p className="text-[12px] text-center py-8" style={{ color: '#94A3B8' }}>Sin resultados</p>
          ) : (
            <div className="space-y-1">
              {filtered.map(r => (
                <div
                  key={r.id}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors hover:bg-slate-50"
                >
                  <div
                    className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center overflow-hidden"
                    style={{ background: 'linear-gradient(135deg,#3B82F6 0%,#1D4ED8 100%)' }}
                  >
                    {r.profileImage ? (
                      <img src={r.profileImage} alt={r.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white text-[12px] font-bold">
                        {r.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-[13px] font-semibold truncate" style={{ color: '#1E3A8A' }}>
                        {r.name}
                      </p>
                      {r.active !== undefined && (
                        <span
                          className="text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0"
                          style={{
                            background: r.active ? 'rgba(34,197,94,0.12)' : 'rgba(148,163,184,0.15)',
                            color: r.active ? '#16A34A' : '#94A3B8',
                          }}
                        >
                          {r.active ? 'Activo' : 'Inactivo'}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px]" style={{ color: '#94A3B8' }}>
                      {r.timeActive ?? r.specialty}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const GroupHeaderSection: React.FC<GroupHeaderSectionProps> = ({
  group,
  researchers = [],
  isLoading = false,
}) => {
  const [showModal, setShowModal] = useState(false);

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
    <>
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

      <div className="p-4 sm:p-6 lg:p-8">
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
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8 mb-6">
                  <InfoRow icon={ICONS.PERSON} label="Líder">
                    <span className="font-semibold" style={{ color: '#0F172A' }}>{group.leader}</span>
                  </InfoRow>
                  {group.category && (
                    <InfoRow icon="grade" label="Categoría">
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded"
                        style={{
                          background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
                          color: 'white',
                          boxShadow: '0 2px 6px rgba(30,64,175,0.3)',
                        }}
                      >
                        {group.category}
                      </span>
                    </InfoRow>
                  )}
                  {group.institution && (
                    <InfoRow icon={ICONS.ACCOUNT_BALANCE}>
                      <InstitutionList raw={group.institution} />
                    </InfoRow>
                  )}
                  <InfoRow icon={ICONS.LOCATION}>
                    <span style={{ color: '#0F172A' }}>{group.location}</span>
                  </InfoRow>
                  <InfoRow icon={ICONS.SCIENCE}>
                    <span style={{ color: '#0F172A' }}>{group.center}</span>
                  </InfoRow>
                  <InfoRow icon={ICONS.EVENT} label="Creación">
                    <span className="font-mono font-semibold" style={{ color: '#1E40AF' }}>{group.createdDate}</span>
                  </InfoRow>
                  {group.area && (
                    <InfoRow icon={ICONS.MEDICAL}>
                      <span style={{ color: '#0F172A' }}>
                        {group.area.replace(/ -- /g, ' · ')}
                      </span>
                    </InfoRow>
                  )}
                  {group.website && (
                    <InfoRow icon="language">
                      <a
                        href={group.website.startsWith('http') ? group.website : `https://${group.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold hover:underline transition-colors truncate block max-w-[220px]"
                        style={{ color: '#1E40AF' }}
                      >
                        {group.website.replace(/^https?:\/\//, '')} ↗
                      </a>
                    </InfoRow>
                  )}
                  {group.email && (
                    <InfoRow icon="mail">
                      <a
                        href={`mailto:${group.email}`}
                        className="font-semibold hover:underline transition-colors"
                        style={{ color: '#1E40AF' }}
                      >
                        {group.email}
                      </a>
                    </InfoRow>
                  )}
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
            className="rounded-xl p-4 self-start lg:block"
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
                {researchers.length > 0 && (
                  <span className="ml-1.5 font-normal normal-case tracking-normal" style={{ color: '#94A3B8' }}>
                    ({researchers.length})
                  </span>
                )}
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="text-[10px] font-bold transition-opacity hover:opacity-70"
                style={{ color: '#3B82F6' }}
              >
                Ver todos →
              </button>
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
                      <div className="flex items-center gap-1.5">
                        <p className="text-[12px] font-semibold truncate" style={{ color: '#1E3A8A' }}>
                          {r.name}
                        </p>
                        {r.active !== undefined && (
                          <span
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0"
                            style={{
                              background: r.active ? 'rgba(34,197,94,0.12)' : 'rgba(148,163,184,0.15)',
                              color: r.active ? '#16A34A' : '#94A3B8',
                            }}
                          >
                            {r.active ? 'Activo' : 'Inactivo'}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] truncate" style={{ color: '#94A3B8' }}>
                        {r.timeActive ?? r.specialty}
                      </p>
                    </div>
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

    {/* Modal todos los investigadores */}
    {showModal && (
      <ModalInvestigadores
        researchers={researchers}
        onClose={() => setShowModal(false)}
      />
    )}
    </>
  );
};

export default GroupHeaderSection;
