import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Badge,
  Alert,
  Skeleton,
  EmptyState,
  Grid,
  Stack,
  Progress,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  DataTable,
  Spinner,
  type ChartConfig,
  type ColumnDef,
} from '@juanarenas31/metrik-ui';
import {
  BarChart as RBarChart,
  Bar as RBar,
  CartesianGrid as RGrid,
  XAxis as RXAxis,
  YAxis as RYAxis,
  Tooltip as RTooltip,
  Legend as RLegend,
  ResponsiveContainer,
} from 'recharts';
import { historial } from '../services/historial';
import {
  CATEGORIA_COLOR,
  CATEGORIA_TONE,
  categoriasOrdenadas,
} from '../constants/categorias';
import type { HistorialRow, ResultadoConvocatoriaRow } from '../types/historial';
import ChartDownloadButton from '../components/sections/ChartDownloadButton';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../services/api';
import GroupsTable, { type GrupoItem } from '../components/sections/GroupsTable';
import type { Centro } from '../types';

type BadgeTone = 'primary' | 'success' | 'accent' | 'warning' | 'neutral';

const CAT_ORDER = ['A1', 'A', 'B', 'C', 'D'];
const SIN_CAT = 'Sin clasificar';

/* Category tier → Metrik Badge tone (mirrors GroupsList). */
const CAT_TONE: Record<string, BadgeTone> = {
  A1: 'primary',
  A: 'success',
  B: 'accent',
  C: 'warning',
  D: 'neutral',
};

/* Category tier → chart fill, drawn from Metrik primitive ramps. */
const CAT_COLOR: Record<string, string> = {
  A1: 'var(--metrik-teal-600)',
  A: 'var(--metrik-fg-muted)',
  B: 'var(--metrik-coral-500)',
  C: 'var(--metrik-amber-500)',
  D: 'var(--metrik-slate-400)',
  [SIN_CAT]: 'var(--metrik-slate-300)',
};

interface CategoryDatum {
  key: string;
  count: number;
  color: string;
  tone: BadgeTone;
}

/* ── KPI tile ────────────────────────────────────────────────────────── */

function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: string;
  label: string;
  value: React.ReactNode;
  hint?: string;
}) {
  return (
    <Card className="p-5">
      <Stack direction="row" align="center" justify="between" className="mb-3">
        <span className="text-xs font-medium uppercase tracking-wide text-fg-muted">{label}</span>
        <span className="material-symbols-outlined text-[18px] text-fg-subtle">{icon}</span>
      </Stack>
      <p className="text-3xl font-semibold tabular-nums tracking-tight text-fg leading-none">
        {value}
      </p>
      {hint && <p className="text-xs text-fg-muted mt-2">{hint}</p>}
    </Card>
  );
}

function StatSkeleton() {
  return (
    <Card className="p-5">
      <Skeleton className="h-3 w-24 mb-4" />
      <Skeleton className="h-8 w-16 mb-2" />
      <Skeleton className="h-3 w-20" />
    </Card>
  );
}

/* ── Overview dashboard ──────────────────────────────────────────────── */

const GroupsOverviewDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [grupos, setGrupos] = useState<GrupoItem[]>([]);
  const [centros, setCentros] = useState<Centro[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingCentros, setIsLoadingCentros] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [historialRows, setHistorialRows] = useState<HistorialRow[]>([]);
  const [isLoadingHistorial, setIsLoadingHistorial] = useState(true);

  // Drilldown: click sobre una convocatoria del chart institucional
  const [selectedConv, setSelectedConv] = useState<{
    id: number;
    numero: number;
    anio: number;
    nombre: string;
  } | null>(null);
  const [resultados, setResultados] = useState<ResultadoConvocatoriaRow[]>([]);
  const [isLoadingResultados, setIsLoadingResultados] = useState(false);
  const [resultadosError, setResultadosError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getGrupalcGrupos()
      .then((data: GrupoItem[]) => setGrupos(Array.isArray(data) ? data : []))
      .catch(() => setError('No se pudo cargar la información de los grupos'))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    api
      .listCentros()
      .then((data) => setCentros(Array.isArray(data) ? data : []))
      .catch(() => setCentros([]))
      .finally(() => setIsLoadingCentros(false));
  }, []);

  useEffect(() => {
    historial
      .getHistorial()
      .then((data) => setHistorialRows(Array.isArray(data) ? data : []))
      .catch(() => {
        // No bloquea la página; el chart institucional simplemente no se muestra
      })
      .finally(() => setIsLoadingHistorial(false));
  }, []);

  /* ── Chart institucional histórico ───────────────────────────────── */
  const sortedConvs = useMemo(() => {
    const seen = new Map<number, { id: number; numero: number; anio: number; nombre: string }>();
    for (const r of historialRows) {
      if (!seen.has(r.convocatoria_id)) {
        seen.set(r.convocatoria_id, {
          id: r.convocatoria_id,
          numero: r.numero,
          anio: r.anio,
          nombre: r.convocatoria,
        });
      }
    }
    return Array.from(seen.values()).sort((a, b) => a.anio - b.anio || a.numero - b.numero);
  }, [historialRows]);

  const catsHistoricas = useMemo(() => {
    const recentIds = new Set(sortedConvs.slice(-5).map((c) => c.id));
    const s = new Set<string>();
    for (const r of historialRows) {
      if (recentIds.has(r.convocatoria_id)) s.add(r.categoria);
    }
    return categoriasOrdenadas(s);
  }, [historialRows, sortedConvs]);

  /** Últimas 5 convocatorias (oldest→newest entre ellas). */
  const recentConvs = useMemo(() => sortedConvs.slice(-5), [sortedConvs]);

  const histChartData = useMemo(() => {
    const recentIds = new Set(recentConvs.map((c) => c.id));
    const byConv = new Map<number, Record<string, number>>();
    for (const r of historialRows) {
      if (!recentIds.has(r.convocatoria_id)) continue;
      const bucket = byConv.get(r.convocatoria_id) ?? {};
      bucket[r.categoria] = (bucket[r.categoria] ?? 0) + 1;
      byConv.set(r.convocatoria_id, bucket);
    }
    return recentConvs.map((c) => ({
      convId: c.id,
      label: `Convocatoria ${c.numero} de ${c.anio}`,
      ...byConv.get(c.id),
    }));
  }, [historialRows, recentConvs]);

  /* ── Drilldown: click sobre barra del chart institucional ─────────── */

  // Carga los resultados cuando se selecciona una convocatoria
  useEffect(() => {
    if (!selectedConv) return;
    setIsLoadingResultados(true);
    setResultadosError(null);
    setResultados([]);
    historial
      .getResultadosConvocatoria(selectedConv.id)
      .then((data) => {
        // Acepta tanto array directo como respuestas envueltas {resultados:[...]} o {data:[...]}
        const raw: unknown = data;
        let list: ResultadoConvocatoriaRow[] = [];
        if (Array.isArray(raw)) {
          list = raw as ResultadoConvocatoriaRow[];
        } else if (raw && typeof raw === 'object') {
          const obj = raw as Record<string, unknown>;
          const candidate = obj.resultados ?? obj.data ?? obj.items;
          if (Array.isArray(candidate)) list = candidate as ResultadoConvocatoriaRow[];
        }
        console.debug('[resultados convocatoria]', selectedConv.id, raw);
        setResultados(list);
      })
      .catch((err: Error) => {
        console.error('Error cargando resultados de convocatoria', err);
        setResultadosError(err?.message ?? 'No se pudieron cargar los resultados de la convocatoria');
      })
      .finally(() => setIsLoadingResultados(false));
  }, [selectedConv]);

  /** Recharts pasa un objeto rico con activePayload; tomamos convId del datum
   *  en vez de matchear por label (más robusto). */
  const handleBarChartClick = (e: unknown) => {
    const payload = (e as { activePayload?: Array<{ payload?: { convId?: number } }> } | null | undefined)
      ?.activePayload?.[0]?.payload;
    const convId = payload?.convId;
    if (convId == null) return;
    const conv = recentConvs.find((c) => c.id === convId);
    if (conv) setSelectedConv(conv);
  };

  /** Distribución por categoría dentro de la convocatoria seleccionada. */
  const resultadosBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of resultados) counts[r.categoria] = (counts[r.categoria] ?? 0) + 1;
    return categoriasOrdenadas(Object.keys(counts)).map((cat) => ({
      cat,
      count: counts[cat],
    }));
  }, [resultados]);

  const resultadoColumns = useMemo<ColumnDef<ResultadoConvocatoriaRow>[]>(
    () => [
      {
        accessorKey: 'categoria',
        header: 'Cat.',
        cell: ({ row }) => (
          <Badge
            tone={CATEGORIA_TONE[row.original.categoria] ?? 'neutral'}
            size="sm"
            className="w-12 justify-center"
          >
            {row.original.categoria}
          </Badge>
        ),
      },
      {
        accessorKey: 'grupo',
        header: 'Grupo',
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="text-sm font-medium text-fg truncate">{row.original.grupo}</p>
            <p className="text-[11px] font-mono text-fg-subtle mt-0.5 tabular-nums">
              {row.original.cod_minciencias ?? row.original.nro_gruplac}
            </p>
          </div>
        ),
      },
    ],
    [],
  );

  const total = grupos.length;

  const categoryData = useMemo<CategoryDatum[]>(() => {
    const counts = grupos.reduce<Record<string, number>>((acc, g) => {
      const key = g.clasificacion ?? SIN_CAT;
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});
    const tiers = [...CAT_ORDER, SIN_CAT].filter((k) => (counts[k] ?? 0) > 0);
    return tiers.map((key) => ({
      key,
      count: counts[key] ?? 0,
      color: CAT_COLOR[key] ?? 'var(--metrik-slate-400)',
      tone: CAT_TONE[key] ?? 'neutral',
    }));
  }, [grupos]);

  const centrosData = useMemo(() => {
    return [...centros]
      .filter((centro) => centro.grupos_count > 0)
      .sort((a, b) => b.grupos_count - a.grupos_count)
      .slice(0, 8)
      .map((centro) => ({
        id: centro.id,
        centro: centro.siglas ?? centro.codigo,
        count: centro.grupos_count,
      }));
  }, [centros]);

  const centrosConGrupos = useMemo(
    () => centros.filter((centro) => centro.grupos_count > 0).length,
    [centros],
  );

  const handleCentroChartClick = (e: unknown) => {
    const payload = (e as { activePayload?: Array<{ payload?: { id?: number } }> } | null | undefined)
      ?.activePayload?.[0]?.payload;
    const centroId = payload?.id;
    if (centroId == null) return;
    navigate(`/grupos/centros/${centroId}`);
  };

  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  const catConfig: ChartConfig = { count: { label: 'Grupos' } };
  const centroConfig: ChartConfig = { count: { label: 'Grupos' } };

  // Refs para descarga PNG (uno por chart)
  const institucionalRef = useRef<HTMLDivElement>(null);
  const categoriaChartRef = useRef<HTMLDivElement>(null);
  const centrosChartRef = useRef<HTMLDivElement>(null);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-fg">
          Panorama de Grupos por Centro
        </h2>
        <p className="text-sm mt-0.5 text-fg-muted">
          {isLoading
            ? 'Calculando métricas…'
            : `Vista agregada de ${total} grupo${total !== 1 ? 's' : ''} y su relación con centros`}
        </p>
      </div>

      {error && <Alert tone="danger">{error}</Alert>}

      {/* KPIs — 3 cards en una fila; el central es el Resumen por categoría */}
      <Grid cols={1} gap="md" className="grid-cols-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <StatSkeleton key={i} />)
        ) : (
          <>
            <StatCard icon="groups" label="Total de grupos" value={total} hint="Registrados en GrupLAC" />

            {/* Resumen por categoría (en lugar de "Clasificados") */}
            <Card className="p-5">
              <Stack direction="row" align="center" justify="between" className="mb-3">
                <span className="text-xs font-medium uppercase tracking-wide text-fg-muted">
                  Resumen por categoría
                </span>
                <span className="material-symbols-outlined text-[18px] text-fg-subtle">
                  workspace_premium
                </span>
              </Stack>
              <Stack gap="sm">
                {categoryData.map((d) => (
                  <div key={d.key} className="flex items-center gap-2">
                    <Badge tone={d.tone} size="sm" className="w-9 justify-center flex-shrink-0">
                      {d.key}
                    </Badge>
                    <Progress value={total > 0 ? (d.count / total) * 100 : 0} className="flex-1" />
                    <span className="text-xs font-medium tabular-nums text-fg w-6 text-right flex-shrink-0">
                      {d.count}
                    </span>
                    <span className="text-[11px] tabular-nums text-fg-muted w-8 text-right flex-shrink-0">
                      {pct(d.count)}%
                    </span>
                  </div>
                ))}
              </Stack>
            </Card>

            <StatCard
              icon="apartment"
              label="Centros"
              value={centrosConGrupos}
              hint="Con al menos un grupo"
            />
          </>
        )}
      </Grid>

      {/* Empty state */}
      {!isLoading && !error && total === 0 && (
        <EmptyState
          icon={<span className="material-symbols-outlined text-[28px]">groups</span>}
          title="Sin grupos para mostrar"
          description="Aún no hay grupos cargados en el sistema."
        />
      )}

      {/* Chart institucional: distribución por convocatoria (todos los grupos) */}
      {(isLoadingHistorial || historialRows.length > 0) && (
        <Card className="p-5">
          <Stack direction="row" align="center" justify="between" className="mb-4">
            <div>
              <h3 className="text-sm font-semibold text-fg">
                Distribución institucional por convocatoria
              </h3>
              <p className="text-xs text-fg-muted mt-0.5">
                Todos los grupos en base de datos · últimas 5 convocatorias
              </p>
            </div>
            <ChartDownloadButton
              targetRef={institucionalRef}
              filename="distribucion-institucional-convocatorias"
            />
          </Stack>
          {isLoadingHistorial ? (
            <Skeleton className="h-[260px] w-full" />
          ) : sortedConvs.length === 0 ? (
            <p className="text-sm text-fg-muted py-8 text-center">
              Sin historial cargado todavía.
            </p>
          ) : (
            <>
              <p className="text-xs text-fg-muted mb-2">
                Click en una convocatoria para ver el detalle de sus grupos
              </p>
              <div className="h-[260px] w-full" ref={institucionalRef}>
                <ResponsiveContainer width="100%" height="100%">
                  <RBarChart
                    data={histChartData}
                    margin={{ top: 8, right: 8, left: 4, bottom: 0 }}
                    onClick={handleBarChartClick}
                    style={{ cursor: 'pointer' }}
                  >
                    <RGrid vertical={false} stroke="var(--metrik-border)" strokeDasharray="3 3" />
                    <RXAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={6}
                      tick={{ fill: 'var(--metrik-fg-muted)', fontSize: 11 }}
                    />
                    <RYAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      width={48}
                      label={{
                        value: 'Cantidad',
                        angle: -90,
                        position: 'insideLeft',
                        style: { fill: 'var(--metrik-fg-muted)', fontSize: 11, textAnchor: 'middle' },
                      }}
                      tick={{ fill: 'var(--metrik-fg-muted)', fontSize: 11 }}
                    />
                    <RTooltip
                      contentStyle={{
                        background: 'var(--metrik-surface)',
                        border: '1px solid var(--metrik-border)',
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      cursor={{ fill: 'var(--metrik-surface-muted)' }}
                    />
                    <RLegend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
                    {catsHistoricas.map((c) => (
                      <RBar
                        key={c}
                        dataKey={c}
                        fill={CATEGORIA_COLOR[c] ?? 'var(--metrik-slate-400)'}
                        maxBarSize={28}
                      >
                        <LabelList
                          dataKey={c}
                          position="top"
                          className="fill-fg"
                          fontSize={10}
                          formatter={(v: number | undefined) => (v ? String(v) : '')}
                        />
                      </RBar>
                    ))}
                  </RBarChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </Card>
      )}

      {/* Charts */}
      {(isLoading || total > 0) && (
        <Grid cols={1} gap="md" className="lg:grid-cols-2">
          {/* Distribución por categoría */}
          <Card className="p-5">
            <Stack direction="row" align="center" justify="between" className="mb-4">
              <div>
                <h3 className="text-sm font-semibold text-fg">Distribución por categoría</h3>
                <p className="text-xs text-fg-muted mt-0.5">Clasificación Minciencias</p>
              </div>
              <ChartDownloadButton
                targetRef={categoriaChartRef}
                filename="distribucion-por-categoria"
              />
            </Stack>
            {isLoading ? (
              <Skeleton className="h-[260px] w-full" />
            ) : (
              <div ref={categoriaChartRef}>
              <ChartContainer config={catConfig} className="aspect-auto h-[260px] w-full">
                <BarChart data={categoryData} margin={{ top: 16, right: 12, left: 4, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--metrik-border)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="key"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tick={{ fill: 'var(--metrik-fg-muted)', fontSize: 12 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    width={36}
                    tickMargin={4}
                    tick={{ fill: 'var(--metrik-fg-muted)', fontSize: 12 }}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={64}>
                    {categoryData.map((d) => (
                      <Cell key={d.key} fill={d.color} />
                    ))}
                    <LabelList dataKey="count" position="top" className="fill-fg-muted" fontSize={11} />
                  </Bar>
                </BarChart>
              </ChartContainer>
              </div>
            )}
          </Card>

          {/* Relación por centros */}
          <Card className="p-5">
            <Stack direction="row" align="center" justify="between" className="mb-4">
              <div>
                <h3 className="text-sm font-semibold text-fg">Principales centros</h3>
                <p className="text-xs text-fg-muted mt-0.5">Top 8 por número de grupos asociados</p>
              </div>
              <ChartDownloadButton
                targetRef={centrosChartRef}
                filename="top-centros-grupos"
              />
            </Stack>
            {isLoading || isLoadingCentros ? (
              <Skeleton className="h-[300px] w-full" />
            ) : centrosData.length === 0 ? (
              <p className="text-sm text-fg-muted py-12 text-center">Sin datos de centros</p>
            ) : (
              <div ref={centrosChartRef}>
              <ChartContainer config={centroConfig} className="aspect-auto h-[300px] w-full">
                <BarChart
                  data={centrosData}
                  layout="vertical"
                  margin={{ top: 0, right: 32, left: 4, bottom: 0 }}
                  onClick={handleCentroChartClick}
                  style={{ cursor: 'pointer' }}
                >
                  <CartesianGrid horizontal={false} stroke="var(--metrik-border)" strokeDasharray="3 3" />
                  <XAxis type="number" allowDecimals={false} hide />
                  <YAxis
                    type="category"
                    dataKey="centro"
                    width={140}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={6}
                    interval={0}
                    tick={{ fill: 'var(--metrik-fg-muted)', fontSize: 12 }}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]} fill="var(--metrik-primary)" maxBarSize={26}>
                    <LabelList dataKey="count" position="right" className="fill-fg-muted" fontSize={11} />
                  </Bar>
                </BarChart>
              </ChartContainer>
              <p className="text-xs text-fg-muted mt-2">Haz clic en un centro para abrir su detalle.</p>
              </div>
            )}
          </Card>
        </Grid>
      )}

      {/* Listado de grupos */}
      {!isLoading && total > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-fg">Listado de grupos por centro</h3>
          <GroupsTable grupos={grupos} pageSize={10} />
        </div>
      )}

      {/* Sheet: resultados de la convocatoria seleccionada */}
      <Sheet open={!!selectedConv} onOpenChange={(o) => !o && setSelectedConv(null)}>
        <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="truncate">
              {selectedConv
                ? `Convocatoria ${selectedConv.numero} de ${selectedConv.anio}`
                : 'Resultados'}
            </SheetTitle>
            <SheetDescription>
              {isLoadingResultados
                ? 'Cargando resultados…'
                : `${resultados.length} grupo${resultados.length !== 1 ? 's' : ''} clasificado${resultados.length !== 1 ? 's' : ''}`}
            </SheetDescription>
          </SheetHeader>

          <div className="mt-5 space-y-4">
            {resultadosError && <Alert tone="danger">{resultadosError}</Alert>}

            {isLoadingResultados ? (
              <div className="flex flex-col items-center gap-3 py-10 text-fg-muted">
                <Spinner size="lg" />
                <p className="text-sm">Cargando…</p>
              </div>
            ) : (
              !resultadosError &&
              resultados.length > 0 && (
                <>
                  {/* Breakdown por categoría */}
                  <div className="flex flex-wrap gap-1.5">
                    {resultadosBreakdown.map((b) => (
                      <Badge
                        key={b.cat}
                        tone={CATEGORIA_TONE[b.cat] ?? 'neutral'}
                        size="sm"
                      >
                        {b.cat}: {b.count}
                      </Badge>
                    ))}
                  </div>

                  <DataTable
                    columns={resultadoColumns}
                    data={resultados}
                    filterColumn="grupo"
                    filterPlaceholder="Buscar grupo…"
                    pageSize={12}
                  />
                </>
              )
            )}

            {!isLoadingResultados && !resultadosError && resultados.length === 0 && (
              <EmptyState
                icon={<span className="material-symbols-outlined text-[28px]">inbox</span>}
                title="Sin resultados"
                description="Esta convocatoria no tiene grupos clasificados."
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default GroupsOverviewDashboard;
