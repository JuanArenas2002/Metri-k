import React, { useState, useMemo } from 'react';
import { useAuthorChartsAnalysis } from '../../hooks';
import PublicationsAndCitationsChart from './PublicationsAndCitationsChartECharts';
import PublicationsByYearChart from './PublicationsByYearChartECharts';
import PublicationTypesChart from './PublicationTypesChartECharts';
import JournalsDistributionChart from './JournalsDistributionChartECharts';
import FindingsSection from './FindingsSection';
import CollapsibleSection from './CollapsibleSection';
import { exportAnalysisAsJSON, copyToClipboard } from '../../utils/exportUtils';
import {
  FiBarChart2,
  FiDownload,
  FiCopy,
  FiLoader,
  FiAlertCircle,
  FiTrendingUp,
  FiFileText,
  FiRefreshCw,
  FiFilter,
  FiActivity,
  FiAward,
  FiBookOpen,
  FiTarget,
  FiZap,
  FiCheck,
} from 'react-icons/fi';

interface AuthorAnalysisChartsProps {
  authorId: string | number;
}

// ── Constants ─────────────────────────────────────────────────────────────────
const CAMPOS = [
  { value: 'CIENCIAS_SALUD', label: 'Ciencias de la Salud' },
  { value: 'CIENCIAS_BASICAS', label: 'Ciencias Básicas' },
  { value: 'INGENIERIA', label: 'Ingeniería' },
  { value: 'CIENCIAS_SOCIALES', label: 'Ciencias Sociales' },
  { value: 'ARTES_HUMANIDADES', label: 'Artes y Humanidades' },
];

// ── Sub-components ─────────────────────────────────────────────────────────────

const FeatureCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}> = ({ icon, title, description, color }) => (
  <div className="flex items-start gap-3 p-4 rounded-lg bg-surface border border-border hover:border-border-strong hover:shadow-sm transition-all duration-base">
    <div
      className="w-9 h-9 rounded-md flex items-center justify-center flex-shrink-0 text-white"
      style={{ backgroundColor: color }}
    >
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-text mb-0.5">{title}</p>
      <p className="text-xs text-text-muted leading-relaxed">{description}</p>
    </div>
  </div>
);

const StatItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
  hint?: string;
}> = ({ icon, label, value, color, hint }) => (
  <div className="flex items-center gap-3 px-5 py-4 flex-1 min-w-0">
    <div
      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-white"
      style={{ backgroundColor: color }}
    >
      {icon}
    </div>
    <div className="min-w-0">
      <div
        className="text-2xl font-semibold leading-none tracking-tight truncate tabular-nums"
        style={{ color, fontFamily: 'var(--font-display)' }}
      >
        {value}
      </div>
      <p className="text-2xs font-medium uppercase tracking-uppercase text-text-muted mt-0.5 leading-tight">
        {label}
      </p>
      {hint && <p className="text-2xs text-text-faint mt-0.5 truncate">{hint}</p>}
    </div>
  </div>
);

const YearSelect: React.FC<{
  label: string;
  value: number | '';
  onChange: (v: number | '') => void;
}> = ({ label, value, onChange }) => {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1989 }, (_, i) => currentYear - i);
  return (
    <div>
      <label className="block text-2xs font-medium text-text-muted uppercase tracking-uppercase mb-1.5">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value === '' ? '' : parseInt(e.target.value))}
        className="w-full px-3 py-2 border border-border rounded-md text-sm bg-surface focus:border-accent focus:shadow-focus outline-none text-text font-medium transition-colors hover:border-border-strong"
      >
        <option value="">Todos los años</option>
        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
    </div>
  );
};

const HeroBanner: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    className="relative overflow-hidden px-6 lg:px-8 py-6"
    style={{
      background:
        'linear-gradient(120deg, var(--color-accent-active) 0%, var(--color-accent) 60%, var(--color-accent-hover) 100%)',
    }}
  >
    <svg className="absolute inset-0 w-full h-full opacity-[0.12]" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="hero-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="white" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hero-dots)" />
    </svg>
    <div
      aria-hidden
      className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20 pointer-events-none"
      style={{
        background: 'radial-gradient(circle, rgba(255,255,255,0.5) 0%, transparent 70%)',
        transform: 'translate(35%, -35%)',
      }}
    />
    <div className="relative">{children}</div>
  </div>
);

// ── Main component ─────────────────────────────────────────────────────────────
const AuthorAnalysisCharts: React.FC<AuthorAnalysisChartsProps> = ({ authorId }) => {
  const [hasRequested, setHasRequested] = useState(false);
  const [yearFrom, setYearFrom] = useState<number | ''>('');
  const [yearTo, setYearTo] = useState<number | ''>('');
  const [campo, setCampo] = useState('CIENCIAS_SALUD');
  const [showFilters, setShowFilters] = useState(false);
  const { analysisData, isLoading, error, fetchAuthorAnalysis } = useAuthorChartsAnalysis();
  const [exportMessage, setExportMessage] = useState<string>('');

  const handleGenerateAnalysis = async () => {
    setHasRequested(true);
    setShowFilters(false);
    await fetchAuthorAnalysis(
      authorId,
      yearFrom !== '' ? yearFrom : undefined,
      yearTo !== '' ? yearTo : undefined,
      campo,
    );
  };

  const handleResetFilters = () => {
    setYearFrom('');
    setYearTo('');
    setCampo('CIENCIAS_SALUD');
  };

  const transformedData = useMemo(() => {
    if (!analysisData) return null;

    const publicationTypesArray = Object.entries(
      analysisData.publication_types_distribution || {},
    ).map(([type, count]) => ({
      type,
      count,
      percentage:
        analysisData.total_publications > 0
          ? (count / analysisData.total_publications) * 100
          : 0,
    }));

    const journalsArray = Object.entries(analysisData.journals_distribution || {}).map(
      ([journal, publications]) => {
        const journalCitations =
          analysisData.publications_detail
            ?.filter((pub) => pub.source_journal?.includes(journal))
            .reduce((sum, pub) => sum + (pub.citations || 0), 0) || 0;
        return { journal, publications, citations: journalCitations, h_index: undefined };
      },
    );

    const combinedData =
      analysisData.publications_by_year?.map((pubYear) => ({
        year: pubYear.year,
        publications: pubYear.count,
        citations: pubYear.citations,
        cpp: pubYear.avg_citations_per_publication,
      })) || [];

    return {
      publicationTypes: publicationTypesArray,
      journals: journalsArray,
      publicationsAndCitations: combinedData,
    };
  }, [analysisData]);

  const isValidResponse =
    analysisData?.success && analysisData.statistics && analysisData.total_publications > 0;

  // ── Initial / Hero state ────────────────────────────────────────────────────
  if (!hasRequested) {
    return (
      <div className="card overflow-hidden">
        <HeroBanner>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-white/15 backdrop-blur flex items-center justify-center flex-shrink-0 border border-white/20">
              <FiActivity size={22} className="text-white" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <h3 className="text-xl font-semibold text-white leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
                  Análisis Profesional de Scopus
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-2xs font-semibold uppercase tracking-wide border border-white/25">
                  IA · Scopus
                </span>
              </div>
              <p className="text-sm text-white/85 leading-relaxed max-w-2xl">
                Genera un análisis completo de publicaciones, citaciones e impacto científico a
                partir de datos Scopus. Incluye gráficos interactivos y hallazgos generados con
                inteligencia artificial.
              </p>
            </div>
          </div>
        </HeroBanner>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <FeatureCard icon={<FiBarChart2 size={16} />} title="Producción investigativa" description="Publicaciones y citaciones por año con gráficos interactivos" color="var(--chart-1)" />
            <FeatureCard icon={<FiAward size={16} />} title="Índices de impacto" description="H-Index, CPP, porcentaje de citados y métricas avanzadas" color="var(--chart-6)" />
            <FeatureCard icon={<FiZap size={16} />} title="Hallazgos con IA" description="Aspectos positivos, áreas de mejora y notas aclaratorias automáticas" color="var(--chart-2)" />
          </div>

          <hr className="editorial-rule" />

          <div>
            <p className="text-sm font-medium text-text mb-4 flex items-center gap-2">
              <FiFilter size={14} className="text-text-faint" />
              Filtros opcionales
              <span className="text-xs font-normal text-text-muted">— puedes dejar los valores predeterminados</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <YearSelect label="Año inicial" value={yearFrom} onChange={setYearFrom} />
              <YearSelect label="Año final" value={yearTo} onChange={setYearTo} />
              <div>
                <label className="block text-2xs font-medium text-text-muted uppercase tracking-uppercase mb-1.5">
                  Campo disciplinar
                </label>
                <select
                  value={campo}
                  onChange={(e) => setCampo(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-md text-sm bg-surface focus:border-accent focus:shadow-focus outline-none text-text font-medium hover:border-border-strong transition-colors"
                >
                  {CAMPOS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2 border-t border-border">
            <button onClick={handleResetFilters} className="btn btn-ghost text-sm">
              Restablecer filtros
            </button>
            <button onClick={handleGenerateAnalysis} className="btn btn-primary">
              <FiBarChart2 size={17} />
              Generar Análisis
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Loading state ────────────────────────────────────────────────────────────
  if (isLoading) {
    const steps = [
      { label: 'Consultando datos de autor en Scopus', active: false, done: true },
      { label: 'Procesando publicaciones y citaciones', active: true, done: false },
      { label: 'Generando hallazgos con inteligencia artificial', active: false, done: false },
    ];
    return (
      <div className="card overflow-hidden">
        <div className="px-6 lg:px-8 py-5 border-b border-border bg-bg-soft">
          <div className="flex items-center gap-3">
            <FiLoader className="animate-spin text-accent flex-shrink-0" size={22} />
            <div>
              <h4 className="font-semibold text-text">Generando análisis Scopus…</h4>
              <p className="text-xs text-text-muted mt-0.5">Este proceso puede tomar algunos segundos</p>
            </div>
          </div>
        </div>
        <div className="p-6 lg:p-8 space-y-5">
          {steps.map((step, i) => (
            <div key={i} className="flex items-center gap-3">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border ${
                  step.done
                    ? 'bg-success-soft border-success'
                    : step.active
                    ? 'bg-accent-soft border-accent'
                    : 'bg-bg-soft border-border'
                }`}
              >
                {step.done ? (
                  <FiCheck size={13} className="text-success" />
                ) : step.active ? (
                  <FiLoader size={12} className="text-accent animate-spin" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-text-faint block" />
                )}
              </div>
              <p className={`text-sm ${step.done ? 'text-text-faint line-through' : step.active ? 'text-text font-medium' : 'text-text-faint'}`}>
                {step.label}
              </p>
            </div>
          ))}
          <div className="mt-6 h-1.5 bg-bg-soft rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-accent" style={{ width: '55%' }} />
          </div>
        </div>
      </div>
    );
  }

  // ── Error state ──────────────────────────────────────────────────────────────
  if (error || (analysisData && !analysisData.success)) {
    const errorMessage = error || analysisData?.message || 'Error desconocido';
    return (
      <div className="card overflow-hidden">
        <div className="px-6 py-4 bg-danger-soft border-b border-border flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'var(--color-danger)' }}>
            <FiAlertCircle className="text-white" size={20} />
          </div>
          <div>
            <h4 className="font-semibold text-danger-fg">Error al generar el análisis</h4>
            <p className="text-xs text-danger-fg opacity-80 mt-0.5">Revisa la conexión o intenta con otros filtros</p>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-4 bg-danger-soft rounded-lg text-sm text-danger-fg font-mono leading-relaxed break-words">
            {errorMessage}
          </div>
          <button onClick={() => setHasRequested(false)} className="btn btn-secondary text-sm">
            <FiRefreshCw size={14} />
            Volver e intentar de nuevo
          </button>
        </div>
      </div>
    );
  }

  // ── Empty state ──────────────────────────────────────────────────────────────
  if (!isValidResponse) {
    return (
      <div className="card p-10 text-center">
        <div className="w-14 h-14 rounded-xl bg-bg-soft flex items-center justify-center mx-auto mb-4">
          <FiFileText className="text-text-faint" size={24} />
        </div>
        <h4 className="font-semibold text-text mb-1">Sin publicaciones encontradas</h4>
        <p className="text-sm text-text-muted mb-6 max-w-sm mx-auto leading-relaxed">
          No se encontraron publicaciones para este autor con los filtros aplicados. Intenta
          ampliar el rango de años o cambia el campo disciplinar.
        </p>
        <button onClick={() => setHasRequested(false)} className="btn btn-primary text-sm">
          Ajustar filtros
        </button>
      </div>
    );
  }

  const stats = analysisData.statistics;
  const message = analysisData.message || '';
  const authorNameMatch = message.match(/^Análisis de (.*?) completado/);
  const authorName = authorNameMatch ? authorNameMatch[1] : 'Investigador';
  const campoLabel = CAMPOS.find((c) => c.value === campo)?.label || campo;

  const handleExportJSON = () => {
    const success = exportAnalysisAsJSON(analysisData, `scopus_analysis_${authorName}`);
    setExportMessage(success ? 'JSON descargado' : 'Error al descargar');
    setTimeout(() => setExportMessage(''), 3000);
  };

  const handleCopyJSON = async () => {
    const success = await copyToClipboard(analysisData);
    setExportMessage(success ? 'Copiado' : 'Error al copiar');
    setTimeout(() => setExportMessage(''), 3000);
  };

  return (
    <div className="space-y-4">
      {/* Results header */}
      <div className="card overflow-hidden">
        <HeroBanner>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 border border-white/25 text-white text-2xs font-semibold uppercase tracking-wide">
                  <span className="w-1.5 h-1.5 rounded-full bg-white block" />
                  Scopus
                </span>
                <span className="text-white/80 text-xs tabular-nums">
                  {stats.min_year}–{stats.max_year} · {campoLabel}
                </span>
              </div>
              <h2 className="text-xl font-semibold text-white tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
                {authorName}
              </h2>
            </div>
            <div className="text-right">
              <div className="text-4xl font-semibold text-white leading-none tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
                {stats.total_publications}
              </div>
              <div className="text-2xs text-white/80 font-medium uppercase tracking-uppercase mt-1">
                publicaciones
              </div>
            </div>
          </div>
        </HeroBanner>

        {/* KPI stats bar */}
        <div className="flex flex-wrap divide-x divide-border bg-surface">
          <StatItem icon={<FiBarChart2 size={17} />} label="Citaciones" value={stats.total_citations.toLocaleString()} color="var(--chart-4)" />
          <StatItem icon={<FiAward size={17} />} label="H-Index" value={stats.h_index} color="var(--chart-6)" />
          <StatItem icon={<FiTrendingUp size={17} />} label="CPP" value={stats.citation_per_publication.toFixed(2)} color="var(--chart-3)" hint="citas por publicación" />
          <StatItem icon={<FiTarget size={17} />} label="% Citados" value={`${stats.percent_cited.toFixed(0)}%`} color="var(--chart-2)" />
        </div>
      </div>

      {/* Action toolbar */}
      <div className="card px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button onClick={() => setHasRequested(false)} className="btn btn-secondary text-xs" title="Volver al panel inicial">
              <FiRefreshCw size={13} />
              Nueva consulta
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`btn text-xs ${showFilters ? 'btn-primary' : 'btn-secondary'}`}
              title="Ajustar filtros y regenerar"
            >
              <FiFilter size={13} />
              Filtros
              <span className="opacity-60">{showFilters ? '▲' : '▼'}</span>
            </button>
          </div>
          <div className="flex items-center gap-2">
            {exportMessage && <span className="text-xs font-medium text-success">{exportMessage}</span>}
            <button onClick={handleExportJSON} className="btn btn-secondary text-xs" title="Descargar como JSON">
              <FiDownload size={13} />
              JSON
            </button>
            <button onClick={handleCopyJSON} className="btn btn-ghost text-xs" title="Copiar al portapapeles">
              <FiCopy size={13} />
              Copiar
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-3 pt-3 border-t border-border space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <YearSelect label="Año inicial" value={yearFrom} onChange={setYearFrom} />
              <YearSelect label="Año final" value={yearTo} onChange={setYearTo} />
              <div>
                <label className="block text-2xs font-medium text-text-muted uppercase tracking-uppercase mb-1.5">
                  Campo disciplinar
                </label>
                <select
                  value={campo}
                  onChange={(e) => setCampo(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-md text-sm bg-surface focus:border-accent focus:shadow-focus outline-none text-text font-medium hover:border-border-strong transition-colors"
                >
                  {CAMPOS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleResetFilters} className="btn btn-secondary text-xs">
                Limpiar filtros
              </button>
              <button onClick={handleGenerateAnalysis} className="btn btn-primary text-xs">
                <FiRefreshCw size={12} />
                Regenerar análisis
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Charts */}
      <CollapsibleSection
        title="Producción Investigativa"
        subtitle="Publicaciones, citaciones y tendencias por año"
        icon={<FiBarChart2 size={18} />}
        defaultOpen={true}
      >
        <div className="w-full space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {transformedData && <PublicationsByYearChart data={analysisData.publications_by_year} />}
            {transformedData && <PublicationTypesChart data={transformedData.publicationTypes} />}
          </div>
          {transformedData && (
            <PublicationsAndCitationsChart data={transformedData.publicationsAndCitations} />
          )}
        </div>
      </CollapsibleSection>

      <CollapsibleSection
        title="Distribución de Revistas Científicas"
        subtitle="Top 10 revistas por número de publicaciones"
        icon={<FiBookOpen size={18} />}
      >
        {transformedData && <JournalsDistributionChart data={transformedData.journals} />}
      </CollapsibleSection>

      {((analysisData.findings_positive?.length ?? 0) > 0 ||
        (analysisData.findings_negative?.length ?? 0) > 0 ||
        (analysisData.findings_notes?.length ?? 0) > 0) && (
        <CollapsibleSection
          title="Análisis Profesional"
          subtitle="Hallazgos generados por IA: aspectos positivos, mejoras y notas"
          icon={<FiFileText size={18} />}
        >
          <FindingsSection
            positive={analysisData.findings_positive || []}
            negative={analysisData.findings_negative || []}
            notes={analysisData.findings_notes || []}
          />
        </CollapsibleSection>
      )}

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-lg text-xs bg-bg-soft border border-border">
        <span className="text-text-muted">
          Generado el{' '}
          <strong className="text-text font-medium">
            {new Date(analysisData.generated_at).toLocaleDateString('es-ES', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </strong>
        </span>
        <span className="flex items-center gap-1.5 text-text-faint">
          <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
          <span className="font-mono truncate max-w-[220px]">{analysisData.query_used}</span>
        </span>
      </div>
    </div>
  );
};

export default AuthorAnalysisCharts;
