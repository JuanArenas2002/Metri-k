import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiBarChart2 } from 'react-icons/fi';
import ResearcherHeader from '../components/sections/ResearcherHeader';
import OdsContributionsSection from '../components/sections/OdsContributionsSection';
import AuthorAnalysisCharts from '../components/sections/AuthorAnalysisCharts';
import AuthorInventorySection from '../components/sections/AuthorInventorySection';
import AuthorMetricsSection from '../components/sections/AuthorMetricsSection';
import Drawer from '../components/ui/Drawer';
import { useResearcherProfile } from '../hooks/useResearcherProfile';
import type { ProductionMetrics } from '../types';

// ── Bar chart ────────────────────────────────────────────────────────────────

interface BarData {
  label: string;
  shortLabel: string;
  value: number;
  from: string;
  to: string;
}

const BAR_COLORS: BarData[] = [
  { label: 'Nuevo Conocimiento',        shortLabel: 'GNC', value: 0, from: '#9333ea', to: '#c084fc' },
  { label: 'Desarrollo Tecnológico',    shortLabel: 'DTI', value: 0, from: '#e11d48', to: '#fb7185' },
  { label: 'Apropiación / Divulgación', shortLabel: 'ASC', value: 0, from: '#14b8a6', to: '#5eead4' },
  { label: 'Formación Rec. Humano',     shortLabel: 'FRH', value: 0, from: '#f59e0b', to: '#fcd34d' },
];

function buildBars(metrics?: ProductionMetrics): BarData[] {
  if (!metrics) return BAR_COLORS;
  return [
    { ...BAR_COLORS[0], value: metrics.gnc },
    { ...BAR_COLORS[1], value: metrics.dti },
    { ...BAR_COLORS[2], value: metrics.asc },
    { ...BAR_COLORS[3], value: metrics.frh },
  ];
}

// ── Page ─────────────────────────────────────────────────────────────────────

const ResearcherProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [yearRange] = useState('2018 - 2025');
  const [showMetrics, setShowMetrics] = useState(false);

  const {
    profile,
    publications,
    totalPublications,
    productionMetrics,
    odsContributions,
    isLoading,
  } = useResearcherProfile(id);

  const bars = buildBars(productionMetrics);
  const maxVal = Math.max(...bars.map((b) => b.value), 1);

  // KPI cards definition
  const kpiCards = [
    { label: 'Nuevo Conocimiento',          icon: 'description',   value: productionMetrics?.gnc },
    { label: 'Desarrollo Tecnológico',      icon: 'settings',      value: productionMetrics?.dti },
    { label: 'Apropiación, Divulgación',    icon: 'group',         value: productionMetrics?.asc },
    { label: 'Formación de Recurso Humano', icon: 'school',        value: productionMetrics?.frh },
    { label: 'Proyectos',                   icon: 'folder_shared', value: productionMetrics?.projects },
  ];

  return (
    <>
      {/* Breadcrumb */}
      <nav className="flex text-xs font-medium text-slate-500 gap-2 mb-8">
        <button
          onClick={() => navigate('/investigadores')}
          className="hover:text-blue-600 cursor-pointer hover:underline transition-colors"
        >
          Investigadores
        </button>
        <span>&gt;</span>
        <span className="text-slate-800 font-bold">{profile?.name || 'Cargando...'}</span>
      </nav>

      {/* ── Researcher header card ── */}
      <ResearcherHeader researcher={profile} isLoading={isLoading} />

      {/* ── Metrics button ── */}
      {id && (
        <div className="flex justify-end mb-6 -mt-2">
          <button
            onClick={() => setShowMetrics(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow transition-colors"
          >
            <FiBarChart2 size={16} />
            Ver métricas bibliométricas
          </button>
        </div>
      )}

      {/* ── Group card ── */}
      {(profile?.groupName || isLoading) && (
        <section className="bg-white rounded-xl border border-slate-200 border-l-4 border-l-blue-600 p-6 mb-8 shadow-sm">
          {isLoading ? (
            <div className="animate-pulse space-y-3">
              <div className="h-6 bg-slate-200 rounded w-64" />
              <div className="h-4 bg-slate-200 rounded w-80" />
            </div>
          ) : (
            <>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-baseline gap-2">
                {profile!.groupName}
                {profile!.groupId && (
                  <span className="text-sm font-medium text-slate-500">
                    — {profile!.groupId}
                  </span>
                )}
              </h2>
              {profile!.researchLines && profile!.researchLines.length > 0 && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100 pt-4">
                  {profile!.researchLines.slice(0, 1).map((line) => (
                    <div key={line}>
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">
                        Línea Principal
                      </p>
                      <div className="mt-1">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                          <span className="w-2 h-2 bg-blue-500 rounded-full" />
                          {line}
                        </span>
                      </div>
                    </div>
                  ))}
                  {profile!.researchLines.slice(1, 2).map((line) => (
                    <div key={line}>
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">
                        Línea Secundaria
                      </p>
                      <div className="mt-1">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                          <span className="w-2 h-2 bg-blue-500 rounded-full" />
                          {line}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* ── Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 mb-6">
        {/* Bar chart — Producción por Tipología */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="font-bold text-lg text-slate-800">Producción por Tipología</h3>
              <p className="text-xs font-medium text-slate-400">Producción científica</p>
            </div>
            <span className="text-xs font-semibold text-slate-500 border border-slate-200 rounded-full px-3 py-1 bg-slate-50">
              {yearRange}
            </span>
          </div>

          {/* Y-axis + bars */}
          <div className="relative h-52">
            {/* Horizontal grid lines + y-labels */}
            {[100, 75, 50, 25, 0].map((pct) => (
              <div
                key={pct}
                className="absolute w-full flex items-center gap-2"
                style={{ bottom: `${pct}%` }}
              >
                <span className="text-[10px] text-slate-400 w-8 text-right flex-shrink-0">
                  {Math.round((maxVal * pct) / 100)}
                </span>
                <div className="flex-1 border-t border-dashed border-slate-100" />
              </div>
            ))}

            {/* Bars */}
            <div className="absolute inset-0 pl-10 flex items-end justify-around gap-4 pb-0">
              {bars.map((bar) => (
                <div key={bar.shortLabel} className="flex flex-col items-center gap-2 flex-1">
                  <div className="relative w-full flex items-end justify-center h-full">
                    <div
                      className="w-10 rounded-t-lg transition-all duration-500 hover:brightness-110 shadow-sm"
                      style={{
                        height: bar.value > 0 ? `${(bar.value / maxVal) * 100}%` : '4px',
                        background: `linear-gradient(to top, ${bar.from}, ${bar.to})`,
                        minHeight: '4px',
                      }}
                      title={`${bar.label}: ${bar.value}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2">
            {bars.map((bar) => (
              <div key={bar.shortLabel} className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-sm flex-shrink-0"
                  style={{ background: `linear-gradient(to right, ${bar.from}, ${bar.to})` }}
                />
                <span className="text-[11px] text-slate-500 truncate">{bar.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Analysis of Citations Chart */}
        {id && (
          <AuthorAnalysisCharts authorId={id} />
        )}
      </div>

      {/* ── Production KPIs ── */}
      <section className="mb-8">
        <h3 className="text-xl font-bold text-slate-800 mb-6 tracking-tight">
          Producción Investigativa
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-5">
          {kpiCards.map((card) => (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider leading-tight">
                  {card.label}
                </span>
                <span className="material-symbols-outlined text-blue-600/20 text-3xl">
                  {card.icon}
                </span>
              </div>
              <div className="text-center py-4">
                {isLoading ? (
                  <div className="h-10 bg-slate-200 rounded animate-pulse" />
                ) : (
                  <span className="text-4xl font-extrabold text-slate-800">
                    {card.value ?? '—'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── ODS ── */}
      <OdsContributionsSection odsContributions={odsContributions} isLoading={isLoading} />

      {/* ── Inventory ── */}
      {id && <AuthorInventorySection authorId={id} />}

      {/* ── Metrics Drawer ── */}
      {id && (
        <Drawer
          isOpen={showMetrics}
          onClose={() => setShowMetrics(false)}
          title="Métricas Bibliométricas"
          subtitle={profile?.name}
          icon={<FiBarChart2 size={14} className="text-white" />}
        >
          <div className="p-4 sm:p-5">
            <AuthorMetricsSection authorId={id} />
          </div>
        </Drawer>
      )}
    </>
  );
};

export default ResearcherProfile;
