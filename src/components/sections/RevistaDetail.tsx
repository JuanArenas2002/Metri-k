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
import { useState, useEffect } from 'react';
import {
  Card,
  Badge,
  Button,
  Alert,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  type BadgeProps,
} from '@juanarenas31/metrik-ui';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@juanarenas31/metrik-ui/table';
import { useRevistaByIssn } from '../../hooks/useRevistaByIssn';
import type { RevistaRead, RevistaMetricaAnual, RevistaCategoriaMetrica } from '../../types';
import { SJRChart, CuartilChart, DocsChart } from './RevistaMetricasCharts';
import { getCountryISO2 } from '../../utils/paisISO';

// ── Helpers ──────────────────────────────────────────────────────────────────

type Tone = NonNullable<BadgeProps['tone']>;

// Cuartil → tono semántico oficial (Q1 mejor → success ... Q4 → danger).
const CUARTIL_TONE: Record<string, Tone> = {
  Q1: 'success',
  Q2: 'primary',
  Q3: 'warning',
  Q4: 'danger',
};

function cuartilTone(cuartil?: string): Tone {
  return CUARTIL_TONE[(cuartil ?? '').toUpperCase()] ?? 'neutral';
}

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

function CuartilBadge({ cuartil }: { cuartil?: string }) {
  if (!cuartil) return <span className="text-sm text-fg-subtle">—</span>;
  return (
    <Badge tone={cuartilTone(cuartil)} size="sm">
      {cuartil.toUpperCase()}
    </Badge>
  );
}

// ── Metrics Panel (right side) ────────────────────────────────────────────────

function MetricsPanel({ metrica }: { metrica: RevistaMetricaAnual }) {
  const cuartilKey = metrica.cuartil?.toUpperCase();

  const stats = [
    { label: 'Cuartil', value: cuartilKey ?? '—', isQuartile: true },
    { label: 'SJR', value: metrica.sjr != null ? metrica.sjr.toFixed(3) : '—', isQuartile: false },
    { label: 'H-Index', value: metrica.h_index != null ? String(metrica.h_index) : '—', isQuartile: false },
    { label: 'Citas/doc', value: metrica.citas_por_doc != null ? metrica.citas_por_doc.toFixed(2) : '—', isQuartile: false },
  ];

  return (
    <div className="rounded-xl p-3 flex flex-col gap-2 w-full sm:w-auto sm:min-w-[280px] xl:min-w-[440px] bg-primary/5 border border-primary/15">
      {/* Year label */}
      <div className="flex items-center gap-1.5">
        <FiTrendingUp size={11} className="text-primary" />
        <span className="text-2xs font-bold uppercase tracking-widest text-primary">
          Métricas {metrica.anio}
        </span>
      </div>

      {/* Stat cards — 2x2 en mobile, 4 en una fila en sm+ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {stats.map((s) =>
          s.isQuartile && cuartilKey ? (
            <div
              key={s.label}
              className="rounded-lg px-3 py-2.5 flex flex-col gap-1 min-w-0 bg-surface border border-border"
            >
              <span className="text-2xs font-bold uppercase tracking-wider truncate text-fg-muted">
                {s.label}
              </span>
              <Badge tone={cuartilTone(cuartilKey)} size="md" className="w-fit font-mono">
                {s.value}
              </Badge>
            </div>
          ) : (
            <div
              key={s.label}
              className="rounded-lg px-3 py-2.5 flex flex-col gap-1 min-w-0 bg-surface border border-border"
            >
              <span className="text-2xs font-bold uppercase tracking-wider truncate text-fg-muted">
                {s.label}
              </span>
              <span className="text-base sm:text-lg font-bold leading-tight truncate font-mono text-fg">
                {s.value}
              </span>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function SkeletonDetail() {
  return (
    <div className="space-y-4">
      <Card className="p-6">
        <div className="flex items-center gap-4 mb-4">
          <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 rounded-lg w-3/4" />
            <Skeleton className="h-3 rounded-lg w-1/2" />
          </div>
        </div>
        <div className="flex gap-2">
          {[60, 80, 72].map((w, i) => (
            <Skeleton key={i} className="h-5 rounded-full" style={{ width: w }} />
          ))}
        </div>
      </Card>
      <Card className="overflow-hidden p-0">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4 px-6 py-3 border-b border-border last:border-0">
            {[40, 50, 70, 60, 60, 60, 70, 70, 120].map((w, j) => (
              <Skeleton key={j} className="h-3 rounded" style={{ width: w }} />
            ))}
          </div>
        ))}
      </Card>
    </div>
  );
}

// ── Metric table row ──────────────────────────────────────────────────────────

function MetricRow({ metrica, highlighted }: { metrica: RevistaMetricaAnual; highlighted?: boolean }) {
  return (
    <TableRow className={highlighted ? 'bg-primary/5' : ''}>
      <TableCell label="Año" className="whitespace-nowrap">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold font-mono text-fg">{metrica.anio}</span>
          {highlighted && (
            <Badge tone="primary" size="sm" className="uppercase tracking-wider">
              consultado
            </Badge>
          )}
        </div>
      </TableCell>
      <TableCell label="Cuartil">
        <CuartilBadge cuartil={metrica.cuartil} />
      </TableCell>
      <TableCell label="SJR" className="text-sm font-mono text-fg-muted">
        {metrica.sjr != null ? metrica.sjr.toFixed(3) : '—'}
      </TableCell>
      <TableCell label="H-Index" className="text-sm font-semibold text-fg">{metrica.h_index ?? '—'}</TableCell>
      <TableCell label="Docs" className="text-sm text-fg-muted">{metrica.total_docs ?? '—'}</TableCell>
      <TableCell label="Docs 3a" className="text-sm text-fg-muted">{metrica.total_docs_3years ?? '—'}</TableCell>
      <TableCell label="Citas 3a" className="text-sm text-fg-muted">{metrica.total_citas_3years ?? '—'}</TableCell>
      <TableCell label="Citas/doc" className="text-sm text-fg-muted">
        {metrica.citas_por_doc != null ? metrica.citas_por_doc.toFixed(2) : '—'}
      </TableCell>
      <TableCell
        label="Categorías"
        className="text-xs max-w-[200px] truncate text-fg-muted"
        title={formatCategorias(metrica.categorias)}
      >
        {formatCategorias(metrica.categorias)}
      </TableCell>
    </TableRow>
  );
}

const METRIC_HEADERS = ['Año', 'Cuartil', 'SJR', 'H-Index', 'Docs', 'Docs 3a', 'Citas 3a', 'Citas/doc', 'Categorías'];


function RevistaHeaderCard({
  data,
  latestMetric,
}: {
  data: RevistaRead;
  latestMetric: RevistaMetricaAnual | null;
}) {
  const areasDisplay = formatAreasT(data.areas_tematicas);
  const openAccess = data.open_access != null;
  const oaPositive = isOA(data.open_access);
  return (
      <Card className="overflow-hidden p-0">
        <div className="px-4 sm:px-6 pt-5 sm:pt-6 pb-5">
          <div className="flex flex-col xl:flex-row xl:items-start gap-4">
            {/* ── Left group: icon + title block ── */}
            <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-primary to-primary-hover text-primary-fg shadow-md">
                <FiBookOpen size={20} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-bold leading-snug break-words text-fg">{data.titulo}</h2>
                  {openAccess && (
                    <img
                      src={oaPositive ? openAccessLogo : closedAccessLogo}
                      alt={oaPositive ? 'Open Access' : 'Closed Access'}
                      title={oaPositive ? 'Open Access' : 'Closed Access'}
                      style={{ width: 14, height: 22, flexShrink: 0, marginTop: 4 }}
                    />
                  )}
                </div>
                {data.editorial && <p className="text-sm mt-0.5 break-words text-fg-muted">{data.editorial}</p>}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
                  {data.issn_print && (
                    <span className="text-xs font-mono text-fg-muted">
                      <span className="font-bold">ISSN: </span>
                      {data.issn_print}
                    </span>
                  )}
                  {data.eissn && (
                    <span className="text-xs font-mono text-fg-muted">
                      <span className="font-bold">eISSN: </span>
                      {data.eissn}
                    </span>
                  )}
                </div>

                {/* Cobertura */}
                {data.cobertura && data.cobertura.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-3">
                    <span className="inline-flex items-center gap-1 text-2xs font-bold uppercase tracking-widest mr-1 text-fg-muted">
                      <FiCalendar size={10} /> Cobertura
                    </span>
                    {data.cobertura
                      .slice()
                      .sort((a, b) => a.anio_inicio - b.anio_inicio)
                      .map((c) => {
                        const sameYear = c.anio_inicio === c.anio_fin;
                        const span = sameYear ? 1 : c.anio_fin - c.anio_inicio + 1;
                        return (
                          <Badge key={`${c.anio_inicio}-${c.anio_fin}`} tone="primary" size="sm" className="gap-1.5 rounded-full font-mono">
                            <FiCalendar size={10} />
                            {sameYear ? c.anio_inicio : `${c.anio_inicio} – ${c.anio_fin}`}
                            <span className="text-2xs font-bold uppercase tracking-wider">
                              {span} {span === 1 ? 'año' : 'años'}
                            </span>
                          </Badge>
                        );
                      })}
                  </div>
                )}

                {/* Badges (tipo / frecuencia / APC) */}
                {(data.tipo || data.frecuencia || data.apc_usd != null) && (
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {data.tipo && (
                      <Badge tone="primary" size="sm" className="rounded-full">
                        {data.tipo}
                      </Badge>
                    )}
                    {data.frecuencia && (
                      <Badge tone="primary" size="sm" className="rounded-full">
                        {data.frecuencia}
                      </Badge>
                    )}
                    {data.apc_usd != null && (
                      <Badge tone="success" size="sm" className="gap-1 rounded-full">
                        <FiDollarSign size={9} />
                        APC {data.apc_usd.toLocaleString('es-CO')} USD
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* ── Right group: flag + metrics ── */}
            <div className="flex flex-wrap items-stretch gap-3 xl:flex-shrink-0">
              {(() => {
                const iso2 = getCountryISO2(data.pais);
                if (!iso2 && !data.pais) return null;
                return (
                  <div
                    className="flex-shrink-0 flex flex-col items-center justify-center gap-2 px-4 py-3 rounded-xl bg-primary/5 border border-border min-w-[110px]"
                    title={data.pais ?? undefined}
                  >
                    {iso2 ? (
                      <ReactCountryFlag
                        countryCode={iso2}
                        svg
                        title={data.pais}
                        className="block rounded-md shadow-sm ring-1 ring-border"
                        style={{ width: 64, height: 44 }}
                      />
                    ) : (
                      <span className="text-3xl">🌐</span>
                    )}
                    {data.pais && (
                      <span className="text-xs font-bold text-center leading-tight text-fg max-w-[100px]">
                        {data.pais}
                      </span>
                    )}
                    {data.region && (
                      <span className="text-2xs uppercase tracking-wider font-semibold text-fg-muted">
                        {data.region}
                      </span>
                    )}
                  </div>
                );
              })()}

              {latestMetric && <MetricsPanel metrica={latestMetric} />}
            </div>
          </div>
        </div>

        {/* Áreas temáticas */}
        {areasDisplay && (
          <div className="px-4 sm:px-6 py-4 text-xs bg-surface-muted/50 border-t border-border">
            <p className="font-bold uppercase tracking-wider mb-1.5 text-fg-muted text-2xs">Áreas temáticas</p>
            <div className="flex flex-wrap gap-1.5">
              {(Array.isArray(data.areas_tematicas)
                ? data.areas_tematicas
                : (data.areas_tematicas as string).split(',').map((a) => a.trim())
              ).map((area) => (
                <Badge key={area} tone="primary" size="sm" className="rounded-full">
                  {area}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Datos Latindex */}
        {(data.naturaleza_publicacion ||
          data.derechos_uso ||
          data.arbitrada != null ||
          data.organismo_responsable ||
          data.indizaciones ||
          data.notas) && (
          <div className="px-4 sm:px-6 py-4 flex flex-col gap-3 text-xs bg-surface border-t border-border">
            <div className="flex flex-col sm:flex-row sm:items-start gap-3">
              <div className="flex-1 flex flex-col gap-3">
                {data.naturaleza_publicacion && (
                  <div>
                    <p className="font-bold uppercase tracking-wider mb-0.5 text-fg-muted text-2xs">
                      Naturaleza de la publicación
                    </p>
                    <p className="text-fg">{data.naturaleza_publicacion}</p>
                  </div>
                )}
                {data.organismo_responsable && (
                  <div>
                    <p className="font-bold uppercase tracking-wider mb-0.5 text-fg-muted text-2xs">
                      Organismo responsable
                    </p>
                    <p className="text-fg">{data.organismo_responsable}</p>
                  </div>
                )}
              </div>
              {(data.arbitrada != null || data.derechos_uso) && (
                <div className="flex-1 flex flex-col gap-3">
                  {data.arbitrada != null && (
                    <div>
                      <p className="font-bold uppercase tracking-wider mb-0.5 text-fg-muted text-2xs">Arbitrada</p>
                      <p className="text-fg">
                        {['sí', 'si', 'true'].includes(String(data.arbitrada).toLowerCase()) ? 'Sí' : 'No'}
                      </p>
                    </div>
                  )}
                  {data.derechos_uso && (
                    <div>
                      <p className="font-bold uppercase tracking-wider mb-0.5 text-fg-muted text-2xs">
                        Derechos de uso
                      </p>
                      <p className="text-fg">{data.derechos_uso}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            {data.indizaciones && (
              <div>
                <p className="font-bold uppercase tracking-wider mb-1 text-fg-muted text-2xs">Indizaciones</p>
                <ul className="flex flex-col gap-0.5">
                  {(Array.isArray(data.indizaciones)
                    ? data.indizaciones
                    : (data.indizaciones as string).split(/(?<=[a-z\d\)])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/)
                  ).map((indizacion) => (
                    <li key={indizacion} className="flex items-start gap-1.5 text-fg">
                      <span className="mt-1.5 flex-shrink-0 w-1 h-1 rounded-full bg-fg-muted" />
                      {indizacion.trim()}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {data.notas && (
              <div className="flex items-start gap-1.5">
                <FiInfo size={11} className="flex-shrink-0 mt-0.5 text-fg-muted" />
                <p className="text-fg">{data.notas}</p>
              </div>
            )}
          </div>
        )}
      </Card>
  );
}

function RevistaMetricsSection({
  metrics,
  metricaDelAnio,
  issn,
}: {
  metrics: RevistaMetricaAnual[];
  metricaDelAnio: RevistaMetricaAnual | null;
  issn: string;
}) {
  const [metricasTab, setMetricasTab] = useState<'tabla' | 'graficos'>('tabla');
  return (
    <>
      {metricaDelAnio && (
        <Card className="overflow-hidden p-0 border-primary/25">
          <div className="px-4 sm:px-5 py-3 flex items-center gap-2 bg-primary/5 border-b border-primary/15">
            <FiTrendingUp size={14} className="text-primary" />
            <p className="text-2xs font-bold uppercase tracking-widest text-primary">Métrica del año</p>
          </div>
          <div className="overflow-x-auto">
            <Table className="min-w-[640px]">
              <TableHeader>
                <TableRow>
                  {METRIC_HEADERS.map((h) => (
                    <TableHead key={h}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                <MetricRow metrica={metricaDelAnio} highlighted />
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
      {metrics.length > 0 && (
        <Card className="overflow-hidden p-0">
          <Tabs value={metricasTab} onValueChange={(v) => setMetricasTab(v as 'tabla' | 'graficos')}>
            {/* Header + tabs */}
            <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 bg-surface-muted/50 border-b border-border">
              <div className="flex items-center gap-3">
                <p className="text-2xs font-bold uppercase tracking-widest text-fg-muted">Métricas anuales</p>
                <Badge tone="neutral" size="sm">
                  {metrics.length} {metrics.length === 1 ? 'año' : 'años'}
                </Badge>
              </div>
              <TabsList variant="pill">
                <TabsTrigger value="tabla" className="gap-1.5">
                  <FiList size={11} />
                  Tabla
                </TabsTrigger>
                <TabsTrigger value="graficos" className="gap-1.5">
                  <FiBarChart2 size={11} />
                  Gráficos
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Tab content */}
            <TabsContent value="tabla" className="m-0">
              <div className="overflow-x-auto">
                <Table stackable className="sm:min-w-[640px]">
                  <TableHeader>
                    <TableRow>
                      {METRIC_HEADERS.map((h) => (
                        <TableHead key={h}>{h}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {metrics.map((m) => (
                      <MetricRow key={m.anio} metrica={m} />
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            <TabsContent value="graficos" className="m-0">
              <div className="p-3 sm:p-5 space-y-4" key={`charts-${issn}`}>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  <SJRChart data={metrics} key={`sjr-${issn}`} />
                  <DocsChart data={metrics} key={`docs-${issn}`} />
                </div>
                <CuartilChart data={metrics} key={`cuartil-${issn}`} />
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      )}
    </>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface RevistaDetailProps {
  issn: string;
  anio?: number;
  onTitleResolved?: (title: string) => void;
}

export default function RevistaDetail({ issn, anio, onTitleResolved }: RevistaDetailProps) {
  const { data, isLoading, error, notFound, refetch } = useRevistaByIssn(issn, anio);

  useEffect(() => {
    if (data?.titulo) onTitleResolved?.(data.titulo);
  }, [data?.titulo]);

  if (isLoading) return <SkeletonDetail />;

  if (notFound) {
    return (
      <Alert tone="danger" className="items-center gap-3">
        <FiAlertCircle size={16} className="flex-shrink-0" />
        <div>
          <p className="text-sm font-semibold">Revista no encontrada</p>
          <p className="text-xs mt-0.5">
            No existe ninguna revista con ISSN <span className="font-mono font-bold">{issn}</span>
          </p>
        </div>
      </Alert>
    );
  }

  if (error) {
    return (
      <Alert tone="warning" className="items-start gap-3">
        <FiAlertCircle size={16} className="flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">
            {error?.includes('500') ? 'Error del servidor' : 'Error al cargar la revista'}
          </p>
          <p className="text-xs mt-0.5">
            {error?.includes('500')
              ? 'El servidor no pudo procesar esta revista. Prueba con un año distinto o intenta más tarde.'
              : error}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={refetch} leftIcon={<FiRefreshCw size={11} />}>
          Reintentar
        </Button>
      </Alert>
    );
  }

  if (!data) return null;

  const sortedMetrics = (data.metricas_anuales ?? []).slice().sort((a, b) => b.anio - a.anio);
  const latestMetric = sortedMetrics[0] ?? null;

  const yearMismatch =
    data.anio_consultado != null && data.anio_encontrado != null && data.anio_consultado !== data.anio_encontrado;

  return (
    <div className="space-y-5">
      <RevistaHeaderCard data={data} latestMetric={latestMetric} />

      {/* ── Year mismatch banner ───────────────────────────────────────────── */}
      {yearMismatch && (
        <Alert tone="warning" className="items-center gap-2.5">
          <FiInfo size={14} className="flex-shrink-0" />
          <p className="text-sm">
            No hay métricas para <span className="font-bold">{data.anio_consultado}</span>. Mostrando el año más
            cercano: <span className="font-bold">{data.anio_encontrado}</span>.
          </p>
        </Alert>
      )}

      <RevistaMetricsSection
        metrics={sortedMetrics}
        metricaDelAnio={data.metrica_del_anio ?? null}
        issn={issn}
      />
    </div>
  );
}
