import {
  FiBookOpen,
  FiAlertCircle,
  FiRefreshCw,
  FiInfo,
  FiDollarSign,
  FiTrendingUp,
  FiList,
  FiBarChart2,
  FiCalendar,
} from 'react-icons/fi';
import ReactCountryFlag from 'react-country-flag';
import openAccessLogo from '../../assets/open-access.svg';
import closedAccessLogo from '../../assets/closed-access.svg';
import { useState } from 'react';
import { useRevistaByIssn } from '../../hooks';
import type { RevistaMetricaAnual, RevistaCategoriaMetrica } from '../../types';
import { SJRChart, CuartilChart, DocsChart } from './RevistaMetricasCharts';
import { getCountryISO2 } from '../../utils/paisISO';

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatCategorias(categorias?: RevistaCategoriaMetrica[] | string): string {
  if (!categorias) return '—';
  if (typeof categorias === 'string') return categorias;
  return categorias.map((c) => c.categoria).join(', ');
}

function formatAreasT(areas?: string[] | string): string | null {
  if (!areas) return null;
  if (Array.isArray(areas)) return areas.join(', ');
  return areas;
}

function isOA(val?: boolean | string | null): boolean {
  if (val == null) return false;
  if (typeof val === 'boolean') return val;
  return ['sí', 'si', 'yes', 'true'].includes(String(val).toLowerCase());
}

// ── Cuartil config ────────────────────────────────────────────────────────────

const CUARTIL_CONFIG: Record<string, { bgColor: string; textColor: string; borderColor: string }> = {
  Q1: { bgColor: 'rgba(22,163,74,0.08)',  textColor: '#15803D', borderColor: 'rgba(22,163,74,0.25)'  },
  Q2: { bgColor: 'rgba(59,130,246,0.08)', textColor: '#1D4ED8', borderColor: 'rgba(59,130,246,0.25)' },
  Q3: { bgColor: 'rgba(245,158,11,0.08)', textColor: '#B45309', borderColor: 'rgba(245,158,11,0.25)' },
  Q4: { bgColor: 'rgba(220,38,38,0.08)',  textColor: '#B91C1C', borderColor: 'rgba(220,38,38,0.25)'  },
};

function CuartilBadge({ cuartil }: { cuartil?: string }) {
  if (!cuartil) return <span className="text-sm text-slate-300">—</span>;
  const key = cuartil.toUpperCase();
  const cfg = CUARTIL_CONFIG[key] ?? { bgColor: 'rgba(203,213,225,0.3)', textColor: '#475569', borderColor: 'rgba(203,213,225,0.5)' };
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold"
      style={{ background: cfg.bgColor, color: cfg.textColor, border: `1px solid ${cfg.borderColor}` }}
    >
      {key}
    </span>
  );
}

// ── Metrics Panel (right side) ────────────────────────────────────────────────

interface MetricsPanelProps {
  metrica: RevistaMetricaAnual;
}

function MetricsPanel({ metrica }: MetricsPanelProps) {
  const cuartilKey = metrica.cuartil?.toUpperCase();
  const cuartilCfg = cuartilKey
    ? CUARTIL_CONFIG[cuartilKey] ?? { bgColor: 'rgba(203,213,225,0.3)', textColor: '#475569', borderColor: 'rgba(203,213,225,0.5)' }
    : null;

  const stats = [
    {
      label: 'Cuartil',
      value: cuartilKey ?? '—',
      isQuartile: true,
      cfg: cuartilCfg,
    },
    {
      label: 'SJR',
      value: metrica.sjr != null ? metrica.sjr.toFixed(3) : '—',
      isQuartile: false,
      cfg: null,
    },
    {
      label: 'H-Index',
      value: metrica.h_index != null ? String(metrica.h_index) : '—',
      isQuartile: false,
      cfg: null,
    },
    {
      label: 'Citas/doc',
      value: metrica.citas_por_doc != null ? metrica.citas_por_doc.toFixed(2) : '—',
      isQuartile: false,
      cfg: null,
    },
  ];

  return (
    <div
      className="rounded-xl p-3 flex flex-col gap-2 w-full sm:w-auto sm:min-w-[280px] xl:min-w-[440px]"
      style={{
        background: 'rgba(240,245,255,0.7)',
        border: '1px solid rgba(59,130,246,0.15)',
      }}
    >
      {/* Year label */}
      <div className="flex items-center gap-1.5">
        <FiTrendingUp size={11} style={{ color: '#3B82F6' }} />
        <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: '#3B82F6' }}>
          Métricas {metrica.anio}
        </span>
      </div>

      {/* Stat cards — 2x2 en mobile, 4 en una fila en sm+ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-lg px-3 py-2.5 flex flex-col gap-1 min-w-0"
            style={{
              background: s.isQuartile && s.cfg ? s.cfg.bgColor : 'rgba(255,255,255,0.85)',
              border: s.isQuartile && s.cfg ? `1px solid ${s.cfg.borderColor}` : '1px solid rgba(203,213,225,0.5)',
            }}
          >
            <span className="text-[9px] font-bold uppercase tracking-wider truncate" style={{ color: '#94A3B8' }}>
              {s.label}
            </span>
            <span
              className="text-base sm:text-lg font-bold leading-tight truncate"
              style={{
                fontFamily: "'Fira Code', monospace",
                color: s.isQuartile && s.cfg ? s.cfg.textColor : '#1E3A8A',
              }}
            >
              {s.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function SkeletonDetail() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 12px rgba(15,23,42,0.06)' }}>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-xl bg-slate-200 flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-5 bg-slate-200 rounded-lg w-3/4" />
            <div className="h-3 bg-slate-100 rounded-lg w-1/2" />
          </div>
        </div>
        <div className="flex gap-2 mb-4">
          {[60, 80, 72].map((w, i) => <div key={i} className="h-5 bg-slate-100 rounded-full" style={{ width: w }} />)}
        </div>
      </div>
      <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(203,213,225,0.6)' }}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4 px-6 py-3 border-b border-slate-100">
            {[40, 50, 70, 60, 60, 60, 70, 70, 120].map((w, j) => <div key={j} className="h-3 bg-slate-100 rounded" style={{ width: w }} />)}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Metric table row ──────────────────────────────────────────────────────────

function MetricRow({ metrica, highlighted }: { metrica: RevistaMetricaAnual; highlighted?: boolean }) {
  return (
    <tr style={{ background: highlighted ? 'rgba(59,130,246,0.04)' : 'transparent', borderBottom: '1px solid rgba(203,213,225,0.35)' }}>
      <td className="px-4 py-3 whitespace-nowrap">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold" style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A' }}>
            {metrica.anio}
          </span>
          {highlighted && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider"
              style={{ background: 'rgba(59,130,246,0.10)', color: '#1D4ED8', border: '1px solid rgba(59,130,246,0.25)' }}>
              consultado
            </span>
          )}
        </div>
      </td>
      <td className="px-4 py-3"><CuartilBadge cuartil={metrica.cuartil} /></td>
      <td className="px-4 py-3 text-sm font-mono" style={{ color: '#475569' }}>
        {metrica.sjr != null ? metrica.sjr.toFixed(3) : '—'}
      </td>
      <td className="px-4 py-3 text-sm font-semibold" style={{ color: '#334155' }}>
        {metrica.h_index ?? '—'}
      </td>
      <td className="px-4 py-3 text-sm" style={{ color: '#475569' }}>{metrica.total_docs ?? '—'}</td>
      <td className="px-4 py-3 text-sm" style={{ color: '#475569' }}>{metrica.total_docs_3years ?? '—'}</td>
      <td className="px-4 py-3 text-sm" style={{ color: '#475569' }}>{metrica.total_citas_3years ?? '—'}</td>
      <td className="px-4 py-3 text-sm" style={{ color: '#475569' }}>
        {metrica.citas_por_doc != null ? metrica.citas_por_doc.toFixed(2) : '—'}
      </td>
      <td className="px-4 py-3 text-xs max-w-[200px] truncate" style={{ color: '#64748B' }}
        title={formatCategorias(metrica.categorias)}>
        {formatCategorias(metrica.categorias)}
      </td>
    </tr>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface RevistaDetailProps {
  issn: string;
  anio?: number;
}

export default function RevistaDetail({ issn, anio }: RevistaDetailProps) {
  const [metricasTab, setMetricasTab] = useState<'tabla' | 'graficos'>('tabla');
  const { data, isLoading, error, notFound, refetch } = useRevistaByIssn(issn, anio);

  if (isLoading) return <SkeletonDetail />;

  if (notFound) {
    return (
      <div className="rounded-xl p-4 flex items-center gap-3"
        style={{ background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)' }}>
        <FiAlertCircle size={16} className="flex-shrink-0" style={{ color: '#DC2626' }} />
        <div>
          <p className="text-sm font-semibold" style={{ color: '#B91C1C' }}>Revista no encontrada</p>
          <p className="text-xs mt-0.5" style={{ color: '#DC2626' }}>
            No existe ninguna revista con ISSN <span className="font-mono font-bold">{issn}</span>
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl p-4 flex items-start gap-3"
        style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)' }}>
        <FiAlertCircle size={16} className="flex-shrink-0 mt-0.5" style={{ color: '#D97706' }} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold" style={{ color: '#92400E' }}>
            {error?.includes('500') ? 'Error del servidor' : 'Error al cargar la revista'}
          </p>
          <p className="text-xs mt-0.5" style={{ color: '#B45309' }}>
            {error?.includes('500')
              ? 'El servidor no pudo procesar esta revista. Prueba con un año distinto o intenta más tarde.'
              : error}
          </p>
        </div>
        <button onClick={refetch}
          className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors hover:bg-amber-100"
          style={{ background: 'rgba(245,158,11,0.10)', color: '#B45309', border: '1px solid rgba(245,158,11,0.25)' }}>
          <FiRefreshCw size={11} />
          Reintentar
        </button>
      </div>
    );
  }

  if (!data) return null;

  const sortedMetrics = (data.metricas_anuales ?? []).slice().sort((a, b) => b.anio - a.anio);
  // Most recent metric for the right panel
  const latestMetric = sortedMetrics[0] ?? null;

  const yearMismatch  = data.anio_consultado != null && data.anio_encontrado != null && data.anio_consultado !== data.anio_encontrado;
  const areasDisplay  = formatAreasT(data.areas_tematicas);
  const openAccess    = data.open_access != null;
  const oaPositive    = isOA(data.open_access);
  return (
    <div className="space-y-5">

      {/* ── Header card ──────────────────────────────────────────────────── */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 12px rgba(15,23,42,0.06)' }}>

        <div className="px-4 sm:px-6 pt-5 sm:pt-6 pb-5">
          {/* Top row: [icon + title block] | [flag + metrics panel]
              - Stacks vertically below xl breakpoint
              - Right group flex-wraps so flag + metrics each take their own row on mobile */}
          <div className="flex flex-col xl:flex-row xl:items-start gap-4">

            {/* ── Left group: icon + title block ── */}
            <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
              {/* Icon */}
              <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)', boxShadow: '0 4px 12px rgba(30,64,175,0.3)' }}>
                <FiBookOpen size={20} className="text-white" />
              </div>

              {/* Title + meta */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-bold leading-snug break-words"
                    style={{ fontFamily: "'Fira Code', monospace", color: '#1E3A8A' }}>
                    {data.titulo}
                  </h2>
                  {openAccess && (
                    <img
                      src={oaPositive ? openAccessLogo : closedAccessLogo}
                      alt={oaPositive ? 'Open Access' : 'Closed Access'}
                      title={oaPositive ? 'Open Access' : 'Closed Access'}
                      style={{ width: 14, height: 22, flexShrink: 0, marginTop: 4 }}
                    />
                  )}
                </div>
                {data.editorial && (
                  <p className="text-sm mt-0.5 break-words" style={{ color: '#64748B' }}>{data.editorial}</p>
                )}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
                  {data.issn_print && (
                    <span className="text-xs font-mono" style={{ color: '#475569' }}>
                      <span className="font-bold text-slate-500">ISSN: </span>{data.issn_print}
                    </span>
                  )}
                  {data.eissn && (
                    <span className="text-xs font-mono" style={{ color: '#475569' }}>
                      <span className="font-bold text-slate-500">eISSN: </span>{data.eissn}
                    </span>
                  )}
                </div>

                {/* Cobertura — bajo el ISSN, presentación visual */}
                {data.cobertura && data.cobertura.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-3">
                    <span
                      className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest mr-1"
                      style={{ color: '#64748B' }}
                    >
                      <FiCalendar size={10} /> Cobertura
                    </span>
                    {data.cobertura
                      .slice()
                      .sort((a, b) => a.anio_inicio - b.anio_inicio)
                      .map((c, i) => {
                        const sameYear = c.anio_inicio === c.anio_fin;
                        const span = sameYear ? 1 : c.anio_fin - c.anio_inicio + 1;
                        return (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
                            style={{
                              background: 'linear-gradient(135deg, rgba(59,130,246,0.10) 0%, rgba(30,64,175,0.06) 100%)',
                              border: '1px solid rgba(59,130,246,0.25)',
                              color: '#1E40AF',
                              fontFamily: "'Fira Code', monospace",
                            }}
                          >
                            <FiCalendar size={10} style={{ color: '#3B82F6' }} />
                            {sameYear ? c.anio_inicio : `${c.anio_inicio} – ${c.anio_fin}`}
                            <span
                              className="text-[9px] font-bold uppercase tracking-wider px-1 py-0.5 rounded"
                              style={{ background: 'rgba(59,130,246,0.15)', color: '#1D4ED8' }}
                            >
                              {span} {span === 1 ? 'año' : 'años'}
                            </span>
                          </span>
                        );
                      })}
                  </div>
                )}

                {/* Badges (tipo / frecuencia / APC) */}
                {(data.tipo || data.frecuencia || data.apc_usd != null) && (
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {data.tipo && (
                      <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-full">
                        {data.tipo}
                      </span>
                    )}
                    {data.frecuencia && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                        style={{ background: 'rgba(139,92,246,0.08)', color: '#7C3AED', border: '1px solid rgba(139,92,246,0.25)' }}>
                        {data.frecuencia}
                      </span>
                    )}
                    {data.apc_usd != null && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border"
                        style={{ background: 'rgba(22,163,74,0.08)', color: '#15803D', border: '1px solid rgba(22,163,74,0.25)' }}>
                        <FiDollarSign size={9} />
                        APC {data.apc_usd.toLocaleString('es-CO')} USD
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>{/* /Left group */}

            {/* ── Right group: flag + metrics ── */}
            <div className="flex flex-wrap items-stretch gap-3 xl:flex-shrink-0">
              {(() => {
                const iso2 = getCountryISO2(data.pais);
                if (!iso2 && !data.pais) return null;
                return (
                  <div
                    className="flex-shrink-0 flex flex-col items-center justify-center gap-2 px-4 py-3 rounded-xl"
                    style={{
                      background: 'rgba(240,245,255,0.6)',
                      border: '1px solid rgba(203,213,225,0.5)',
                      minWidth: 110,
                    }}
                    title={data.pais ?? undefined}
                  >
                    {iso2 ? (
                      <ReactCountryFlag
                        countryCode={iso2}
                        svg
                        title={data.pais}
                        style={{
                          width: 64,
                          height: 44,
                          borderRadius: 6,
                          boxShadow: '0 2px 6px rgba(15,23,42,0.18), 0 0 0 1px rgba(15,23,42,0.10)',
                          display: 'block',
                        }}
                      />
                    ) : (
                      <span className="text-3xl">🌐</span>
                    )}
                    {data.pais && (
                      <span
                        className="text-xs font-bold text-center leading-tight"
                        style={{ color: '#1E3A8A', maxWidth: 100 }}
                      >
                        {data.pais}
                      </span>
                    )}
                    {data.region && (
                      <span
                        className="text-[10px] uppercase tracking-wider font-semibold"
                        style={{ color: '#94A3B8' }}
                      >
                        {data.region}
                      </span>
                    )}
                  </div>
                );
              })()}

              {latestMetric && (
                <MetricsPanel metrica={latestMetric} />
              )}
            </div>{/* /Right group */}
          </div>
        </div>

        {/* Info: áreas temáticas (la cobertura se muestra en el header, junto al ISSN) */}
        {areasDisplay && (
          <div className="px-4 sm:px-6 py-4 text-xs"
            style={{ background: 'rgba(240,245,255,0.5)', borderTop: '1px solid rgba(203,213,225,0.5)' }}>
            <p className="font-bold uppercase tracking-wider mb-1.5" style={{ color: '#94A3B8', fontSize: 9 }}>Áreas temáticas</p>
            <div className="flex flex-wrap gap-1.5">
              {(Array.isArray(data.areas_tematicas)
                ? data.areas_tematicas
                : (data.areas_tematicas as string).split(',').map(a => a.trim())
              ).map((area, i) => (
                <span key={i} className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full"
                  style={{ background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.18)', color: '#4338CA' }}>
                  {area}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Datos Latindex */}
        {(data.naturaleza_publicacion || data.derechos_uso || data.arbitrada != null || data.organismo_responsable || data.indizaciones || data.notas) && (
          <div className="px-4 sm:px-6 py-4 flex flex-col gap-3 text-xs"
            style={{ background: 'rgba(255,255,255,0.95)', borderTop: '1px solid rgba(203,213,225,0.5)' }}>
            <div className="flex flex-col sm:flex-row sm:items-start gap-3">
              {/* Columna izquierda */}
              <div className="flex-1 flex flex-col gap-3">
                {data.naturaleza_publicacion && (
                  <div>
                    <p className="font-bold uppercase tracking-wider mb-0.5" style={{ color: '#94A3B8', fontSize: 9 }}>Naturaleza de la publicación</p>
                    <p style={{ color: '#334155' }}>{data.naturaleza_publicacion}</p>
                  </div>
                )}
                {data.organismo_responsable && (
                  <div>
                    <p className="font-bold uppercase tracking-wider mb-0.5" style={{ color: '#94A3B8', fontSize: 9 }}>Organismo responsable</p>
                    <p style={{ color: '#334155' }}>{data.organismo_responsable}</p>
                  </div>
                )}
              </div>
              {/* Columna derecha */}
              {(data.arbitrada != null || data.derechos_uso) && (
                <div className="flex-1 flex flex-col gap-3">
                  {data.arbitrada != null && (
                    <div>
                      <p className="font-bold uppercase tracking-wider mb-0.5" style={{ color: '#94A3B8', fontSize: 9 }}>Arbitrada</p>
                      <p style={{ color: '#334155' }}>
                        {['sí','si','true'].includes(String(data.arbitrada).toLowerCase()) ? 'Sí' : 'No'}
                      </p>
                    </div>
                  )}
                  {data.derechos_uso && (
                    <div>
                      <p className="font-bold uppercase tracking-wider mb-0.5" style={{ color: '#94A3B8', fontSize: 9 }}>Derechos de uso</p>
                      <p style={{ color: '#334155' }}>{data.derechos_uso}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            {data.indizaciones && (
              <div>
                <p className="font-bold uppercase tracking-wider mb-1" style={{ color: '#94A3B8', fontSize: 9 }}>Indizaciones</p>
                <ul className="flex flex-col gap-0.5">
                  {(Array.isArray(data.indizaciones)
                    ? data.indizaciones
                    : (data.indizaciones as string).split(/(?<=[a-z\d\)])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/)
                  ).map((idx, i) => (
                    <li key={i} className="flex items-start gap-1.5" style={{ color: '#475569' }}>
                      <span className="mt-1.5 flex-shrink-0 w-1 h-1 rounded-full" style={{ background: '#94A3B8' }} />
                      {idx.trim()}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {data.notas && (
              <div className="flex items-start gap-1.5">
                <FiInfo size={11} className="flex-shrink-0 mt-0.5" style={{ color: '#94A3B8' }} />
                <p style={{ color: '#334155' }}>{data.notas}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Year mismatch banner ───────────────────────────────────────────── */}
      {yearMismatch && (
        <div className="rounded-xl px-4 py-3 flex items-center gap-2.5"
          style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)' }}>
          <FiInfo size={14} className="flex-shrink-0" style={{ color: '#D97706' }} />
          <p className="text-sm" style={{ color: '#92400E' }}>
            No hay métricas para{' '}
            <span className="font-bold" style={{ color: '#B45309' }}>{data.anio_consultado}</span>.
            {' '}Mostrando el año más cercano:{' '}
            <span className="font-bold" style={{ color: '#B45309' }}>{data.anio_encontrado}</span>.
          </p>
        </div>
      )}

      {/* ── Métrica del año ───────────────────────────────────────────────── */}
      {data.metrica_del_anio && (
        <div className="rounded-2xl overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(59,130,246,0.25)', boxShadow: '0 2px 12px rgba(30,64,175,0.08)' }}>
          <div className="px-4 sm:px-5 py-3 flex items-center gap-2"
            style={{ background: 'rgba(59,130,246,0.05)', borderBottom: '1px solid rgba(59,130,246,0.15)' }}>
            <FiTrendingUp size={14} style={{ color: '#3B82F6' }} />
            <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: '#3B82F6' }}>
              Métrica del año
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[640px]">
              <thead>
                <tr style={{ background: 'rgba(240,245,255,0.8)', borderBottom: '1px solid rgba(203,213,225,0.5)' }}>
                  {['Año', 'Cuartil', 'SJR', 'H-Index', 'Docs', 'Docs 3a', 'Citas 3a', 'Citas/doc', 'Categorías'].map((h) => (
                    <th key={h} className="text-left px-4 py-2.5 text-[9px] font-bold uppercase tracking-widest" style={{ color: '#94A3B8' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <MetricRow metrica={data.metrica_del_anio} highlighted />
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Métricas anuales ──────────────────────────────────────────────── */}
      {sortedMetrics.length > 0 && (
        <div className="rounded-2xl overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(203,213,225,0.6)', boxShadow: '0 2px 12px rgba(15,23,42,0.06)' }}>

          {/* Header + tabs */}
          <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2"
            style={{ background: 'rgba(240,245,255,0.8)', borderBottom: '1px solid rgba(203,213,225,0.5)' }}>
            <div className="flex items-center gap-3">
              <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: '#94A3B8' }}>
                Métricas anuales
              </p>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(203,213,225,0.4)', color: '#64748B' }}>
                {sortedMetrics.length} {sortedMetrics.length === 1 ? 'año' : 'años'}
              </span>
            </div>
            {/* Tab switcher */}
            <div className="flex items-center gap-1 p-0.5 rounded-lg"
              style={{ background: 'rgba(203,213,225,0.3)', border: '1px solid rgba(203,213,225,0.5)' }}>
              <button
                onClick={() => setMetricasTab('tabla')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-semibold transition-all duration-150 cursor-pointer"
                style={metricasTab === 'tabla'
                  ? { background: 'white', color: '#1E3A8A', boxShadow: '0 1px 4px rgba(15,23,42,0.1)' }
                  : { background: 'transparent', color: '#94A3B8' }}
              >
                <FiList size={11} />
                Tabla
              </button>
              <button
                onClick={() => setMetricasTab('graficos')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-semibold transition-all duration-150 cursor-pointer"
                style={metricasTab === 'graficos'
                  ? { background: 'white', color: '#1E3A8A', boxShadow: '0 1px 4px rgba(15,23,42,0.1)' }
                  : { background: 'transparent', color: '#94A3B8' }}
              >
                <FiBarChart2 size={11} />
                Gráficos
              </button>
            </div>
          </div>

          {/* Tab content */}
          {metricasTab === 'tabla' ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[640px]">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(203,213,225,0.5)' }}>
                    {['Año', 'Cuartil', 'SJR', 'H-Index', 'Docs', 'Docs 3a', 'Citas 3a', 'Citas/doc', 'Categorías'].map((h) => (
                      <th key={h} className="text-left px-4 py-2.5 text-[9px] font-bold uppercase tracking-widest" style={{ color: '#94A3B8' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedMetrics.map((m) => (
                    <MetricRow key={m.anio} metrica={m} />
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-3 sm:p-5 space-y-4" key={`charts-${issn}`}>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <SJRChart data={sortedMetrics} key={`sjr-${issn}`} />
                <DocsChart data={sortedMetrics} key={`docs-${issn}`} />
              </div>
              <CuartilChart data={sortedMetrics} key={`cuartil-${issn}`} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}