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
  <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all duration-200">
    <div
      className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-white shadow-sm"
      style={{ backgroundColor: color }}
    >
      {icon}
    </div>
    <div>
      <p className="text-sm font-semibold text-slate-800 mb-0.5">{title}</p>
      <p className="text-xs text-slate-500 leading-relaxed">{description}</p>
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
      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white shadow-sm"
      style={{ backgroundColor: color }}
    >
      {icon}
    </div>
    <div className="min-w-0">
      <div
        className="text-2xl font-black leading-none tracking-tight truncate"
        style={{ color }}
      >
        {value}
      </div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-0.5 leading-tight">
        {label}
      </p>
      {hint && <p className="text-[9px] text-slate-300 mt-0.5 truncate">{hint}</p>}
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
      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value === '' ? '' : parseInt(e.target.value))}
        className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-700 font-medium transition-all hover:border-slate-300"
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
    className="relative overflow-hidden px-8 py-7"
    style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #0056b3 60%, #0070e0 100%)' }}
  >
    <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="hero-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="white" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hero-dots)" />
    </svg>
    <div
      className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-15 pointer-events-none"
      style={{
        background: 'radial-gradient(circle, #FF6B00 0%, transparent 70%)',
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
      campo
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
      analysisData.publication_types_distribution || {}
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
      }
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
      <div className="rounded-2xl border border-slate-200 shadow-sm overflow-hidden bg-white">
        <HeroBanner>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center flex-shrink-0 border border-white/20 shadow-inner">
              <FiActivity size={22} className="text-white" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <h3 className="text-xl font-extrabold text-white leading-tight">
                  Análisis Profesional de Scopus
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-orange-400/25 text-orange-200 text-[10px] font-bold uppercase tracking-wider border border-orange-400/35">
                  IA · Scopus
                </span>
              </div>
              <p className="text-sm text-blue-100 leading-relaxed max-w-2xl">
                Genera un análisis completo de publicaciones, citaciones e impacto científico a
                partir de datos Scopus. Incluye gráficos interactivos y hallazgos generados con
                inteligencia artificial.
              </p>
            </div>
          </div>
        </HeroBanner>

        <div className="p-6 space-y-6">
          {/* Feature highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <FeatureCard
              icon={<FiBarChart2 size={16} />}
              title="Producción investigativa"
              description="Publicaciones y citaciones por año con gráficos interactivos"
              color="#3B82F6"
            />
            <FeatureCard
              icon={<FiAward size={16} />}
              title="Índices de impacto"
              description="H-Index, CPP, porcentaje de citados y métricas avanzadas"
              color="#8B5CF6"
            />
            <FeatureCard
              icon={<FiZap size={16} />}
              title="Hallazgos con IA"
              description="Aspectos positivos, áreas de mejora y notas aclaratorias automáticas"
              color="#10B981"
            />
          </div>

          <div className="border-t border-slate-100" />

          {/* Filters */}
          <div>
            <p className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
              <FiFilter size={14} className="text-slate-400" />
              Filtros opcionales
              <span className="text-xs font-normal text-slate-400">
                — puedes dejar los valores predeterminados
              </span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <YearSelect label="Año inicial" value={yearFrom} onChange={setYearFrom} />
              <YearSelect label="Año final" value={yearTo} onChange={setYearTo} />
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Campo disciplinar
                </label>
                <select
                  value={campo}
                  onChange={(e) => setCampo(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-700 font-medium hover:border-slate-300"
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

          {/* Action row */}
          <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-slate-600 transition-colors"
            >
              Restablecer filtros
            </button>
            <button
              onClick={handleGenerateAnalysis}
              className="flex items-center gap-2.5 px-7 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-bold hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98]"
            >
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
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div
          className="px-8 py-5 border-b border-slate-100"
          style={{ background: 'linear-gradient(135deg, #f0f7ff 0%, #e8f0fe 100%)' }}
        >
          <div className="flex items-center gap-3">
            <FiLoader className="animate-spin text-blue-600 flex-shrink-0" size={22} />
            <div>
              <h4 className="font-bold text-slate-800">Generando análisis Scopus...</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Este proceso puede tomar algunos segundos
              </p>
            </div>
          </div>
        </div>
        <div className="p-8 space-y-5">
          {[
            { label: 'Consultando datos de autor en Scopus', active: false, done: true },
            { label: 'Procesando publicaciones y citaciones', active: true, done: false },
            { label: 'Generando hallazgos con inteligencia artificial', active: false, done: false },
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-3">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border-2 ${
                  step.done
                    ? 'bg-green-100 border-green-300'
                    : step.active
                    ? 'bg-blue-100 border-blue-300'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                {step.done ? (
                  <FiCheck size={13} className="text-green-600" />
                ) : step.active ? (
                  <FiLoader size={12} className="text-blue-600 animate-spin" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-slate-300 block" />
                )}
              </div>
              <p
                className={`text-sm ${
                  step.done
                    ? 'text-slate-400 line-through'
                    : step.active
                    ? 'text-slate-800 font-semibold'
                    : 'text-slate-400'
                }`}
              >
                {step.label}
              </p>
            </div>
          ))}
          <div className="mt-6 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full"
              style={{
                width: '55%',
                animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // ── Error state ──────────────────────────────────────────────────────────────
  if (error || (analysisData && !analysisData.success)) {
    const errorMessage = error || analysisData?.message || 'Error desconocido';
    return (
      <div className="bg-white rounded-2xl border border-red-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-red-50 to-orange-50 border-b border-red-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
            <FiAlertCircle className="text-red-600" size={20} />
          </div>
          <div>
            <h4 className="font-bold text-red-900">Error al generar el análisis</h4>
            <p className="text-xs text-red-600 mt-0.5">
              Revisa la conexión o intenta con otros filtros
            </p>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="p-4 bg-red-50 rounded-xl border border-red-100 text-sm text-red-700 font-mono leading-relaxed break-words">
            {errorMessage}
          </div>
          <button
            onClick={() => setHasRequested(false)}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-white rounded-xl text-sm font-semibold hover:bg-slate-900 transition-colors"
          >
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
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
          <FiFileText className="text-slate-400" size={24} />
        </div>
        <h4 className="font-bold text-slate-800 mb-1">Sin publicaciones encontradas</h4>
        <p className="text-sm text-slate-500 mb-6 max-w-sm mx-auto leading-relaxed">
          No se encontraron publicaciones para este autor con los filtros aplicados. Intenta
          ampliar el rango de años o cambia el campo disciplinar.
        </p>
        <button
          onClick={() => setHasRequested(false)}
          className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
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
      {/* ── Results Header ── */}
      <div className="rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <HeroBanner>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-400/25 border border-orange-400/35 text-orange-200 text-[10px] font-bold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-400 block" />
                  Scopus
                </span>
                <span className="text-blue-300 text-xs">
                  {stats.min_year}–{stats.max_year} · {campoLabel}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-white tracking-tight">{authorName}</h2>
            </div>
            <div className="text-right">
              <div className="text-4xl font-black text-white leading-none">
                {stats.total_publications}
              </div>
              <div className="text-[11px] text-blue-200 font-bold uppercase tracking-widest mt-1">
                publicaciones
              </div>
            </div>
          </div>
        </HeroBanner>

        {/* KPI Stats — barra horizontal */}
        <div className="flex flex-wrap divide-x divide-slate-100 bg-white">
          <StatItem
            icon={<FiBarChart2 size={17} />}
            label="Citaciones"
            value={stats.total_citations.toLocaleString()}
            color="#F87171"
          />
          <StatItem
            icon={<FiAward size={17} />}
            label="H-Index"
            value={stats.h_index}
            color="#A78BFA"
          />
          <StatItem
            icon={<FiTrendingUp size={17} />}
            label="CPP"
            value={stats.citation_per_publication.toFixed(2)}
            color="#FBBF24"
            hint="citas por publicación"
          />
          <StatItem
            icon={<FiTarget size={17} />}
            label="% Citados"
            value={`${stats.percent_cited.toFixed(0)}%`}
            color="#34D399"
          />
        </div>
      </div>

      {/* ── Action Toolbar ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setHasRequested(false)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
              title="Volver al panel inicial"
            >
              <FiRefreshCw size={13} />
              Nueva consulta
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                showFilters
                  ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 border border-amber-200'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              title="Ajustar filtros y regenerar"
            >
              <FiFilter size={13} />
              Filtros
              <span className="opacity-60">{showFilters ? '▲' : '▼'}</span>
            </button>
          </div>
          <div className="flex items-center gap-2">
            {exportMessage && (
              <span className="text-xs font-semibold text-green-600 animate-pulse">
                {exportMessage}
              </span>
            )}
            <button
              onClick={handleExportJSON}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors border border-blue-100"
              title="Descargar como JSON"
            >
              <FiDownload size={13} />
              JSON
            </button>
            <button
              onClick={handleCopyJSON}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
              title="Copiar al portapapeles"
            >
              <FiCopy size={13} />
              Copiar
            </button>
          </div>
        </div>

        {/* Collapsible filter panel */}
        {showFilters && (
          <div className="mt-3 pt-3 border-t border-slate-100 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <YearSelect label="Año inicial" value={yearFrom} onChange={setYearFrom} />
              <YearSelect label="Año final" value={yearTo} onChange={setYearTo} />
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Campo disciplinar
                </label>
                <select
                  value={campo}
                  onChange={(e) => setCampo(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-700 font-medium hover:border-slate-300"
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
              <button
                onClick={handleResetFilters}
                className="px-3 py-1.5 text-xs font-semibold text-slate-500 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Limpiar filtros
              </button>
              <button
                onClick={handleGenerateAnalysis}
                className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                <FiRefreshCw size={12} />
                Regenerar análisis
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Charts ── */}
      <CollapsibleSection
        title="Producción Investigativa"
        subtitle="Publicaciones, citaciones y tendencias por año"
        icon={<FiBarChart2 size={18} />}
        defaultOpen={true}
      >
        <div className="w-full space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {transformedData && (
              <PublicationsByYearChart data={analysisData.publications_by_year} />
            )}
            {transformedData && (
              <PublicationTypesChart data={transformedData.publicationTypes} />
            )}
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

      {/* ── Footer ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-slate-900 rounded-xl text-xs border border-slate-800">
        <span className="text-slate-400">
          Generado el{' '}
          <strong className="text-slate-200">
            {new Date(analysisData.generated_at).toLocaleDateString('es-ES', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </strong>
        </span>
        <span className="flex items-center gap-1.5 text-slate-500">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-400 flex-shrink-0" />
          <span className="font-mono truncate max-w-[220px]">{analysisData.query_used}</span>
        </span>
      </div>
    </div>
  );
};

export default AuthorAnalysisCharts;
