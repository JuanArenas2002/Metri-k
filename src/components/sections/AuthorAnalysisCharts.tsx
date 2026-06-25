import React, { useState, useMemo } from 'react';
import { Button } from '@juanarenas31/metrik-ui';
import { useAuthorChartsAnalysis } from '../../hooks/useAuthorChartsAnalysis';
import PublicationsAndCitationsChart from './PublicationsAndCitationsChartECharts';
import PublicationsByYearChart from './PublicationsByYearChartECharts';
import PublicationTypesChart from './PublicationTypesChartECharts';
import JournalsDistributionChart from './JournalsDistributionChartECharts';
import FindingsSection from './FindingsSection';
import CollapsibleSection from './CollapsibleSection';
import { exportAnalysisAsJSON, copyToClipboard } from '../../utils/exportUtils';
import type { ScopusAnalysisResponse } from '../../types';
import { buildAnalysisChartData, type AnalysisChartData } from '../../utils/analysisChartData';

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
      <p className="text-sm font-medium text-fg mb-0.5">{title}</p>
      <p className="text-xs text-fg-muted leading-relaxed">{description}</p>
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
        className="text-2xl font-semibold leading-none tracking-tight truncate tabular-nums font-display"
        style={{ color }}
      >
        {value}
      </div>
      <p className="text-2xs font-medium uppercase tracking-uppercase text-fg-muted mt-0.5 leading-tight">
        {label}
      </p>
      {hint && <p className="text-2xs text-fg-subtle mt-0.5 truncate">{hint}</p>}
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
      <label className="block text-2xs font-medium text-fg-muted uppercase tracking-uppercase mb-1.5">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value === '' ? '' : parseInt(e.target.value))}
        className="w-full px-3 py-2 border border-border rounded-md text-sm bg-surface focus:border-accent focus:shadow-focus outline-none text-fg font-medium transition-colors hover:border-border-strong"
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
const LOADING_STEPS = [
  { label: 'Consultando datos de autor en Scopus', active: false, done: true },
  { label: 'Procesando publicaciones y citaciones', active: true, done: false },
  { label: 'Generando hallazgos con inteligencia artificial', active: false, done: false },
];

function AnalysisFilters({
  yearFrom,
  yearTo,
  campo,
  onYearFromChange,
  onYearToChange,
  onCampoChange,
}: {
  yearFrom: number | '';
  yearTo: number | '';
  campo: string;
  onYearFromChange: (v: number | '') => void;
  onYearToChange: (v: number | '') => void;
  onCampoChange: (v: string) => void;
}) {
  return (
    <>
              <YearSelect label="Año inicial" value={yearFrom} onChange={onYearFromChange} />
              <YearSelect label="Año final" value={yearTo} onChange={onYearToChange} />
              <div>
                <label htmlFor="aac-campo" className="block text-2xs font-medium text-fg-muted uppercase tracking-uppercase mb-1.5">
                  Campo disciplinar
                </label>
                <select
                  id="aac-campo"
                  value={campo}
                  onChange={(e) => onCampoChange(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-md text-sm bg-surface focus:border-accent focus:shadow-focus outline-none text-fg font-medium hover:border-border-strong transition-colors"
                >
                  {CAMPOS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
    </>
  );
}

function AnalysisIntro({
  yearFrom,
  yearTo,
  campo,
  onYearFromChange,
  onYearToChange,
  onCampoChange,
  onGenerate,
  onReset,
}: {
  yearFrom: number | '';
  yearTo: number | '';
  campo: string;
  onYearFromChange: (v: number | '') => void;
  onYearToChange: (v: number | '') => void;
  onCampoChange: (v: string) => void;
  onGenerate: () => void;
  onReset: () => void;
}) {
  return (
      <div className="card overflow-hidden">
        <HeroBanner>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-white/15 backdrop-blur flex items-center justify-center flex-shrink-0 border border-white/20">
              <span className="material-symbols-outlined text-[22px] text-white">monitoring</span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <h3 className="text-xl font-semibold text-white leading-tight font-display">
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
            <FeatureCard icon={<span className="material-symbols-outlined text-[16px]">bar_chart</span>} title="Producción investigativa" description="Publicaciones y citaciones por año con gráficos interactivos" color="var(--chart-1)" />
            <FeatureCard icon={<span className="material-symbols-outlined text-[16px]">workspace_premium</span>} title="Índices de impacto" description="H-Index, CPP, porcentaje de citados y métricas avanzadas" color="var(--chart-6)" />
            <FeatureCard icon={<span className="material-symbols-outlined text-[16px]">bolt</span>} title="Hallazgos con IA" description="Aspectos positivos, áreas de mejora y notas aclaratorias automáticas" color="var(--chart-2)" />
          </div>

          <hr className="editorial-rule" />

          <div>
            <p className="text-sm font-medium text-fg mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[14px] text-fg-subtle">filter_alt</span>
              Filtros opcionales
              <span className="text-xs font-normal text-fg-muted">— puedes dejar los valores predeterminados</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <AnalysisFilters
                  yearFrom={yearFrom}
                  yearTo={yearTo}
                  campo={campo}
                  onYearFromChange={onYearFromChange}
                  onYearToChange={onYearToChange}
                  onCampoChange={onCampoChange}
                />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2 border-t border-border">
            <Button variant="ghost" size="sm" onClick={onReset}>
              Restablecer filtros
            </Button>
            <Button variant="primary" onClick={onGenerate} leftIcon={<span className="material-symbols-outlined text-[17px]">bar_chart</span>}>
              Generar Análisis
            </Button>
          </div>
        </div>
      </div>
  );
}

function AnalysisCharts({
  analysisData,
  charts,
}: {
  analysisData: ScopusAnalysisResponse;
  charts: AnalysisChartData | null;
}) {
  return (
    <>
      {/* Charts */}
      <CollapsibleSection
        title="Producción Investigativa"
        subtitle="Publicaciones, citaciones y tendencias por año"
        icon={<span className="material-symbols-outlined text-[18px]">bar_chart</span>}
        defaultOpen={true}
      >
        <div className="w-full space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {charts && <PublicationsByYearChart data={analysisData.publications_by_year} />}
            {charts && <PublicationTypesChart data={charts.publicationTypes} />}
          </div>
          {charts && (
            <PublicationsAndCitationsChart data={charts.publicationsAndCitations} />
          )}
        </div>
      </CollapsibleSection>

      <CollapsibleSection
        title="Distribución de Revistas Científicas"
        subtitle="Top 10 revistas por número de publicaciones"
        icon={<span className="material-symbols-outlined text-[18px]">menu_book</span>}
      >
        {charts && <JournalsDistributionChart data={charts.journals} />}
      </CollapsibleSection>

      {((analysisData.findings_positive?.length ?? 0) > 0 ||
        (analysisData.findings_negative?.length ?? 0) > 0 ||
        (analysisData.findings_notes?.length ?? 0) > 0) && (
        <CollapsibleSection
          title="Análisis Profesional"
          subtitle="Hallazgos generados por IA: aspectos positivos, mejoras y notas"
          icon={<span className="material-symbols-outlined text-[18px]">description</span>}
        >
          <FindingsSection
            positive={analysisData.findings_positive || []}
            negative={analysisData.findings_negative || []}
            notes={analysisData.findings_notes || []}
          />
        </CollapsibleSection>
      )}

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-lg text-xs bg-surface-muted border border-border">
        <span className="text-fg-muted">
          Generado el{' '}
          <strong className="text-fg font-medium">
            {new Date(analysisData.generated_at).toLocaleDateString('es-ES', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </strong>
        </span>
        <span className="flex items-center gap-1.5 text-fg-subtle">
          <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
          <span className="font-mono truncate max-w-[220px]">{analysisData.query_used}</span>
        </span>
      </div>
    </>
  );
}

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
  const transformedData = useMemo(() => buildAnalysisChartData(analysisData), [analysisData]);

  const isValidResponse =
    analysisData?.success && analysisData.statistics && analysisData.total_publications > 0;

  if (!hasRequested) {
    return (
      <AnalysisIntro
        yearFrom={yearFrom}
        yearTo={yearTo}
        campo={campo}
        onYearFromChange={setYearFrom}
        onYearToChange={setYearTo}
        onCampoChange={setCampo}
        onGenerate={handleGenerateAnalysis}
        onReset={handleResetFilters}
      />
    );
  }

  // ── Loading state ────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="card overflow-hidden">
        <div className="px-6 lg:px-8 py-5 border-b border-border bg-surface-muted">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined animate-spin text-accent flex-shrink-0 text-[22px]">progress_activity</span>
            <div>
              <h4 className="font-semibold text-fg">Generando análisis Scopus…</h4>
              <p className="text-xs text-fg-muted mt-0.5">Este proceso puede tomar algunos segundos</p>
            </div>
          </div>
        </div>
        <div className="p-6 lg:p-8 space-y-5">
          {LOADING_STEPS.map((step) => (
            <div key={step.label} className="flex items-center gap-3">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border ${
                  step.done
                    ? 'bg-success-soft border-success'
                    : step.active
                    ? 'bg-accent-soft border-accent'
                    : 'bg-surface-muted border-border'
                }`}
              >
                {step.done ? (
                  <span className="material-symbols-outlined text-[14px] text-success">check</span>
                ) : step.active ? (
                  <span className="material-symbols-outlined text-[14px] text-accent animate-spin">progress_activity</span>
                ) : (
                  <span className="w-2 h-2 rounded-full bg-text-faint block" />
                )}
              </div>
              <p className={`text-sm ${step.done ? 'text-fg-subtle line-through' : step.active ? 'text-fg font-medium' : 'text-fg-subtle'}`}>
                {step.label}
              </p>
            </div>
          ))}
          <div className="mt-6 h-1.5 bg-surface-muted rounded-full overflow-hidden">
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
            <span className="material-symbols-outlined text-[20px] text-white">error</span>
          </div>
          <div>
            <h4 className="font-semibold text-danger">Error al generar el análisis</h4>
            <p className="text-xs text-danger opacity-80 mt-0.5">Revisa la conexión o intenta con otros filtros</p>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-4 bg-danger-soft rounded-lg text-sm text-danger font-mono leading-relaxed break-words">
            {errorMessage}
          </div>
          <Button variant="secondary" size="sm" onClick={() => setHasRequested(false)} leftIcon={<span className="material-symbols-outlined text-[14px]">refresh</span>}>
            Volver e intentar de nuevo
          </Button>
        </div>
      </div>
    );
  }

  // ── Empty state ──────────────────────────────────────────────────────────────
  if (!isValidResponse) {
    return (
      <div className="card p-10 text-center">
        <div className="w-14 h-14 rounded-xl bg-surface-muted flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-[24px] text-fg-subtle">description</span>
        </div>
        <h4 className="font-semibold text-fg mb-1">Sin publicaciones encontradas</h4>
        <p className="text-sm text-fg-muted mb-6 max-w-sm mx-auto leading-relaxed">
          No se encontraron publicaciones para este autor con los filtros aplicados. Intenta
          ampliar el rango de años o cambia el campo disciplinar.
        </p>
        <Button variant="primary" size="sm" onClick={() => setHasRequested(false)}>
          Ajustar filtros
        </Button>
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
              <h2 className="text-xl font-semibold text-white tracking-tight font-display">
                {authorName}
              </h2>
            </div>
            <div className="text-right">
              <div className="text-4xl font-semibold text-white leading-none tabular-nums font-display">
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
          <StatItem icon={<span className="material-symbols-outlined text-[17px]">bar_chart</span>} label="Citaciones" value={stats.total_citations.toLocaleString()} color="var(--chart-4)" />
          <StatItem icon={<span className="material-symbols-outlined text-[17px]">workspace_premium</span>} label="H-Index" value={stats.h_index} color="var(--chart-6)" />
          <StatItem icon={<span className="material-symbols-outlined text-[17px]">trending_up</span>} label="CPP" value={stats.citation_per_publication.toFixed(2)} color="var(--chart-3)" hint="citas por publicación" />
          <StatItem icon={<span className="material-symbols-outlined text-[17px]">adjust</span>} label="% Citados" value={`${stats.percent_cited.toFixed(0)}%`} color="var(--chart-2)" />
        </div>
      </div>

      {/* Action toolbar */}
      <div className="card px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setHasRequested(false)} leftIcon={<span className="material-symbols-outlined text-[13px]">refresh</span>} title="Volver al panel inicial">
              Nueva consulta
            </Button>
            <Button
              variant={showFilters ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              leftIcon={<span className="material-symbols-outlined text-[14px]">filter_alt</span>}
              title="Ajustar filtros y regenerar"
            >
              Filtros
              <span className="opacity-60">{showFilters ? '▲' : '▼'}</span>
            </Button>
          </div>
          <div className="flex items-center gap-2">
            {exportMessage && <span className="text-xs font-medium text-success">{exportMessage}</span>}
            <Button variant="secondary" size="sm" onClick={handleExportJSON} leftIcon={<span className="material-symbols-outlined text-[13px]">download</span>} title="Descargar como JSON">
              JSON
            </Button>
            <Button variant="ghost" size="sm" onClick={handleCopyJSON} leftIcon={<span className="material-symbols-outlined text-[13px]">content_copy</span>} title="Copiar al portapapeles">
              Copiar
            </Button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-3 pt-3 border-t border-border space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <AnalysisFilters
                yearFrom={yearFrom}
                yearTo={yearTo}
                campo={campo}
                onYearFromChange={setYearFrom}
                onYearToChange={setYearTo}
                onCampoChange={setCampo}
              />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                Limpiar filtros
              </Button>
              <Button variant="primary" size="sm" onClick={handleGenerateAnalysis} leftIcon={<span className="material-symbols-outlined text-[12px]">refresh</span>}>
                Regenerar análisis
              </Button>
            </div>
          </div>
        )}
      </div>

        <AnalysisCharts analysisData={analysisData} charts={transformedData} />
    </div>
  );
};

export default AuthorAnalysisCharts;
