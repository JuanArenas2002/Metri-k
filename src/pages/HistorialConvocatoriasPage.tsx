import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Badge,
  Card,
  ChipSelector,
  EmptyState,
  FileDropzone,
  Grid,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Skeleton,
  Spinner,
  Stack,
  Button,
} from '@juanarenas31/metrik-ui';
import { DataTable, type ColumnDef } from '@juanarenas31/metrik-ui/table';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from 'recharts';
import { historial } from '../services/historial';
import {
  CATEGORIA_COLOR,
  CATEGORIA_ORDER,
  CATEGORIA_ORDINAL,
  CATEGORIA_TONE,
  categoriasOrdenadas,
  type BadgeTone,
} from '../constants/categorias';
import TrayectoriaChart from '../components/sections/TrayectoriaChart';
import ChartDownloadButton from '../components/sections/ChartDownloadButton';
import type { Convocatoria, HistorialRow, UploadResult } from '../types/historial';

/* ── helpers ─────────────────────────────────────────────────────────── */

interface GrupoRowData {
  grupo_id: number;
  grupo: string;
  cod_minciencias: string | null;
  nro_gruplac: string;
  /** Categoría por convocatoria_id. */
  porConv: Record<number, string>;
  /** Última transición ordinal: +1 mejoró, -1 retrocedió, 0 estable, null sin 2 convs. */
  trend: 1 | -1 | 0 | null;
  /** Trayectoria ordenada por (anio, numero). */
  trayectoria: HistorialRow[];
}

function sortConvocatorias(convs: Convocatoria[]): Convocatoria[] {
  return [...convs].sort((a, b) => a.anio - b.anio || a.numero - b.numero);
}

function groupByGrupo(rows: HistorialRow[]): GrupoRowData[] {
  const map = new Map<number, GrupoRowData>();
  for (const r of rows) {
    let entry = map.get(r.grupo_id);
    if (!entry) {
      entry = {
        grupo_id: r.grupo_id,
        grupo: r.grupo,
        cod_minciencias: r.cod_minciencias,
        nro_gruplac: r.nro_gruplac,
        porConv: {},
        trend: null,
        trayectoria: [],
      };
      map.set(r.grupo_id, entry);
    }
    entry.porConv[r.convocatoria_id] = r.categoria;
    entry.trayectoria.push(r);
  }
  for (const g of map.values()) {
    g.trayectoria.sort((a, b) => a.anio - b.anio || a.numero - b.numero);
    const tray = g.trayectoria;
    if (tray.length >= 2) {
      const prev = tray[tray.length - 2];
      const last = tray[tray.length - 1];
      const op = CATEGORIA_ORDINAL[prev.categoria];
      const ol = CATEGORIA_ORDINAL[last.categoria];
      if (op != null && ol != null) {
        g.trend = ol > op ? 1 : ol < op ? -1 : 0;
      }
    }
  }
  return Array.from(map.values());
}

/* ── KPI tile ────────────────────────────────────────────────────────── */

function StatCard({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: string;
  label: string;
  value: React.ReactNode;
  hint?: string;
  tone?: 'primary' | 'success' | 'danger' | 'neutral';
}) {
  const iconClass =
    tone === 'success'
      ? 'text-[var(--metrik-teal-600)]'
      : tone === 'danger'
        ? 'text-[var(--metrik-coral-600)]'
        : tone === 'primary'
          ? 'text-primary'
          : 'text-fg-subtle';
  return (
    <Card className="p-5">
      <Stack direction="row" align="center" justify="between" className="mb-3">
        <span className="text-xs font-medium uppercase tracking-wide text-fg-muted">{label}</span>
        <span className={`material-symbols-outlined text-[18px] ${iconClass}`}>{icon}</span>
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

/* ── Upload result summary ───────────────────────────────────────────── */

function UploadResultSummary({ result }: { result: UploadResult }) {
  const [open, setOpen] = useState(false);
  const errores = result.fallidos.length;
  return (
    <Card className="p-4 mt-4 border-dashed">
      <Stack gap="sm">
        <Stack direction="row" align="center" gap="sm" wrap>
          <Badge tone="success">{result.filas_procesadas} procesadas</Badge>
          {result.filas_omitidas > 0 && (
            <Badge tone="warning">{result.filas_omitidas} omitidas</Badge>
          )}
          {result.convocatorias_creadas > 0 && (
            <Badge tone="primary">+{result.convocatorias_creadas} convocatorias</Badge>
          )}
          {errores > 0 && <Badge tone="danger">{errores} con error</Badge>}
          <span className="text-xs text-fg-muted">de {result.filas_totales} totales</span>
        </Stack>
        {errores > 0 && (
          <>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="text-xs text-primary hover:underline self-start"
            >
              {open ? 'Ocultar' : 'Ver'} {errores} fila{errores === 1 ? '' : 's'} con error
            </button>
            {open && (
              <div className="border border-border rounded-md overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-surface-muted">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium text-fg-muted">Fila</th>
                      <th className="px-3 py-2 text-left font-medium text-fg-muted">Código</th>
                      <th className="px-3 py-2 text-left font-medium text-fg-muted">Grupo</th>
                      <th className="px-3 py-2 text-left font-medium text-fg-muted">Motivo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.fallidos.map((f) => (
                      <tr key={`${f.fila}-${f.codigo}`} className="border-t border-border">
                        <td className="px-3 py-2 tabular-nums">{f.fila}</td>
                        <td className="px-3 py-2 font-mono">{f.codigo}</td>
                        <td className="px-3 py-2 text-fg-muted">{f.grupo ?? '—'}</td>
                        <td className="px-3 py-2 text-fg">{f.motivo}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </Stack>
    </Card>
  );
}

/* ── Transition matrix ───────────────────────────────────────────────── */

function TransitionMatrix({
  rows,
  convA,
  convB,
}: {
  rows: HistorialRow[];
  convA: Convocatoria | null;
  convB: Convocatoria | null;
}) {
  const matrix = useMemo(() => {
    if (!convA || !convB) return null;
    const byGroup = new Map<number, { from?: string; to?: string }>();
    for (const r of rows) {
      if (r.convocatoria_id !== convA.id && r.convocatoria_id !== convB.id) continue;
      const e = byGroup.get(r.grupo_id) ?? {};
      if (r.convocatoria_id === convA.id) e.from = r.categoria;
      if (r.convocatoria_id === convB.id) e.to = r.categoria;
      byGroup.set(r.grupo_id, e);
    }
    const counts: Record<string, Record<string, number>> = {};
    let max = 0;
    const fromSet = new Set<string>();
    const toSet = new Set<string>();
    for (const { from, to } of byGroup.values()) {
      if (!from || !to) continue;
      fromSet.add(from);
      toSet.add(to);
      counts[from] ??= {};
      counts[from][to] = (counts[from][to] ?? 0) + 1;
      if (counts[from][to] > max) max = counts[from][to];
    }
    return {
      counts,
      max,
      fromCats: categoriasOrdenadas(fromSet),
      toCats: categoriasOrdenadas(toSet),
    };
  }, [rows, convA, convB]);

  if (!convA || !convB) {
    return (
      <p className="text-sm text-fg-muted py-6 text-center">
        Selecciona dos convocatorias para ver la matriz.
      </p>
    );
  }
  if (!matrix || matrix.fromCats.length === 0) {
    return (
      <p className="text-sm text-fg-muted py-6 text-center">
        Sin grupos que aparezcan en ambas convocatorias.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="text-xs border-collapse">
        <thead>
          <tr>
            <th className="p-2 text-left text-fg-muted font-medium">
              {convA.numero} ({convA.anio}) →
            </th>
            {matrix.toCats.map((c) => (
              <th key={c} className="p-2 font-medium">
                <Badge tone={CATEGORIA_TONE[c] ?? 'neutral'} size="sm" className="w-12 justify-center">
                  {c}
                </Badge>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.fromCats.map((fc) => (
            <tr key={fc}>
              <th className="p-2 text-right">
                <Badge tone={CATEGORIA_TONE[fc] ?? 'neutral'} size="sm" className="w-12 justify-center">
                  {fc}
                </Badge>
              </th>
              {matrix.toCats.map((tc) => {
                const n = matrix.counts[fc]?.[tc] ?? 0;
                const alpha = matrix.max > 0 ? Math.round((n / matrix.max) * 100) : 0;
                const onDiagonal = fc === tc;
                return (
                  <td
                    key={tc}
                    className="p-0 border border-border text-center align-middle min-w-[56px]"
                  >
                    <div
                      className="px-3 py-3 tabular-nums font-medium text-fg"
                      style={
                        n > 0
                          ? {
                              backgroundColor: `color-mix(in srgb, var(--metrik-teal-500) ${alpha}%, transparent)`,
                            }
                          : undefined
                      }
                      title={`${fc} → ${tc}: ${n} grupo${n === 1 ? '' : 's'}${onDiagonal ? ' (estable)' : ''}`}
                    >
                      {n > 0 ? n : <span className="text-fg-subtle">·</span>}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-fg-muted mt-3">
        Filas: categoría en convocatoria {convA.numero} · Columnas: categoría en convocatoria {convB.numero}.
      </p>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────────── */

const HistorialConvocatoriasPage: React.FC = () => {
  const [convocatorias, setConvocatorias] = useState<Convocatoria[]>([]);
  const [rows, setRows] = useState<HistorialRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Upload state
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Filtros
  const [selectedConvs, setSelectedConvs] = useState<string[]>([]);
  const [selectedCats, setSelectedCats] = useState<string[]>([]);

  // Matriz de transición
  const [convA, setConvA] = useState<string>('');
  const [convB, setConvB] = useState<string>('');

  // Sheet de trayectoria
  const [selectedGroup, setSelectedGroup] = useState<GrupoRowData | null>(null);

  // Refs para descarga PNG
  const distribucionRef = useRef<HTMLDivElement>(null);
  const evolucionRef = useRef<HTMLDivElement>(null);
  const trayectoriaSheetRef = useRef<HTMLDivElement>(null);

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [convs, hist] = await Promise.all([
        historial.getConvocatorias(),
        historial.getHistorial(),
      ]);
      setConvocatorias(Array.isArray(convs) ? convs : []);
      setRows(Array.isArray(hist) ? hist : []);
    } catch (e) {
      setError((e as Error)?.message ?? 'No se pudo cargar el historial');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const sortedConvs = useMemo(() => sortConvocatorias(convocatorias), [convocatorias]);

  // Defaults para la matriz: las dos convocatorias más recientes. Se derivan en
  // render (sin duplicar en estado); la selección explícita del usuario las
  // sobreescribe vía `convA`/`convB`.
  const effectiveConvA =
    convA || (sortedConvs.length >= 2 ? String(sortedConvs[sortedConvs.length - 2].id) : '');
  const effectiveConvB =
    convB || (sortedConvs.length >= 2 ? String(sortedConvs[sortedConvs.length - 1].id) : '');

  // Categorías presentes en el dataset
  const catsPresentes = useMemo(() => {
    const s = new Set<string>();
    for (const r of rows) s.add(r.categoria);
    return categoriasOrdenadas(s);
  }, [rows]);

  // Rows filtradas
  const filteredRows = useMemo(() => {
    const convSet = selectedConvs.length ? new Set(selectedConvs.map(Number)) : null;
    const catSet = selectedCats.length ? new Set(selectedCats) : null;
    return rows.filter((r) => {
      if (convSet && !convSet.has(r.convocatoria_id)) return false;
      if (catSet && !catSet.has(r.categoria)) return false;
      return true;
    });
  }, [rows, selectedConvs, selectedCats]);

  // Convs visibles según filtro (para el eje X de los charts)
  const visibleConvs = useMemo(() => {
    if (!selectedConvs.length) return sortedConvs;
    const set = new Set(selectedConvs.map(Number));
    return sortedConvs.filter((c) => set.has(c.id));
  }, [sortedConvs, selectedConvs]);

  // Stacked bar / line chart data
  const chartData = useMemo(() => {
    const byConv = new Map<number, Record<string, number>>();
    for (const r of filteredRows) {
      const bucket = byConv.get(r.convocatoria_id) ?? {};
      bucket[r.categoria] = (bucket[r.categoria] ?? 0) + 1;
      byConv.set(r.convocatoria_id, bucket);
    }
    return visibleConvs.map((c) => ({
      label: `${c.numero}·${c.anio}`,
      anio: c.anio,
      ...byConv.get(c.id),
    }));
  }, [filteredRows, visibleConvs]);

  // Agrupados por grupo (para tabla + KPIs)
  const groupedRows = useMemo(() => groupByGrupo(filteredRows), [filteredRows]);

  // KPIs
  const kpi = useMemo(() => {
    const totalGrupos = groupedRows.length;
    const transiciones = groupedRows.filter((g) => g.trend !== null);
    const base = transiciones.length;
    const mejoraron = transiciones.filter((g) => g.trend === 1).length;
    const retrocedieron = transiciones.filter((g) => g.trend === -1).length;
    const estables = transiciones.filter((g) => g.trend === 0).length;
    const pct = (n: number) => (base > 0 ? Math.round((n / base) * 100) : 0);
    return {
      totalGrupos,
      totalConvs: visibleConvs.length,
      base,
      mejoraronPct: pct(mejoraron),
      retrocedieronPct: pct(retrocedieron),
      establesPct: pct(estables),
      mejoraron,
      retrocedieron,
      estables,
    };
  }, [groupedRows, visibleConvs]);

  /* ── Tabla: columnas dinámicas ─────────────────────────────────────── */
  const columns = useMemo<ColumnDef<GrupoRowData>[]>(() => {
    const base: ColumnDef<GrupoRowData>[] = [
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
    ];
    const dyn = visibleConvs.map<ColumnDef<GrupoRowData>>((c) => ({
      id: `conv-${c.id}`,
      header: `${c.numero}·${c.anio}`,
      enableSorting: false,
      cell: ({ row }) => {
        const cat = row.original.porConv[c.id];
        if (!cat) return <span className="text-fg-subtle">—</span>;
        return (
          <Badge tone={CATEGORIA_TONE[cat] ?? 'neutral'} size="sm" className="w-12 justify-center">
            {cat}
          </Badge>
        );
      },
    }));
    const actions: ColumnDef<GrupoRowData> = {
      id: 'actions',
      header: '',
      enableSorting: false,
      enableHiding: false,
      cell: ({ row }) => (
        <button
          type="button"
          onClick={() => setSelectedGroup(row.original)}
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
        >
          <span className="material-symbols-outlined text-[14px]">timeline</span>
          Trayectoria
        </button>
      ),
    };
    return [...base, ...dyn, actions];
  }, [visibleConvs]);

  const convocatoriaOptions = useMemo(
    () =>
      sortedConvs.map((c) => ({
        value: String(c.id),
        label: `${c.numero} (${c.anio})`,
      })),
    [sortedConvs],
  );
  const categoriaOptions = useMemo(
    () => catsPresentes.map((c) => ({ value: c, label: c })),
    [catsPresentes],
  );

  /* ── Upload handler ────────────────────────────────────────────────── */

  const handleUpload = async () => {
    if (!files[0]) return;
    setUploading(true);
    setUploadError(null);
    setUploadResult(null);
    try {
      const result = await historial.upload(files[0]);
      setUploadResult(result);
      setFiles([]);
      await fetchAll();
    } catch (e) {
      setUploadError((e as Error)?.message ?? 'No se pudo procesar el archivo');
    } finally {
      setUploading(false);
    }
  };

  const datasetVacio = !isLoading && rows.length === 0;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-fg">
          Historial de Convocatorias
        </h2>
        <p className="text-sm mt-0.5 text-fg-muted">
          Análisis de trayectoria de grupos a través de convocatorias de Minciencias
        </p>
      </div>

      {error && (
        <Alert tone="danger">
          <div className="flex items-center justify-between gap-3">
            <span>{error}</span>
            <Button size="sm" variant="outline" onClick={fetchAll}>
              Reintentar
            </Button>
          </div>
        </Alert>
      )}

      {/* ── Upload ─────────────────────────────────────────────────── */}
      <Card className="p-5">
        <Stack direction="row" align="center" justify="between" className="mb-3">
          <div>
            <h3 className="text-sm font-semibold text-fg">Cargar archivo de historial</h3>
            <p className="text-xs text-fg-muted mt-0.5">
              Formatos aceptados: .xlsx, .csv, .tsv · columnas: código, grupo, convocatoria, categoría
            </p>
          </div>
          <span className="material-symbols-outlined text-[18px] text-fg-subtle">upload_file</span>
        </Stack>
        <FileDropzone
          accept=".xlsx,.csv,.tsv"
          multiple={false}
          value={files}
          onFilesChange={setFiles}
          hint="Arrastra el archivo aquí o haz clic para buscar"
        />
        <Stack direction="row" gap="sm" align="center" className="mt-3">
          <Button
            onClick={handleUpload}
            disabled={!files[0] || uploading}
            loading={uploading}
          >
            Procesar
          </Button>
          {uploadError && (
            <span className="text-xs text-[var(--metrik-danger)]">{uploadError}</span>
          )}
        </Stack>
        {uploadResult && <UploadResultSummary result={uploadResult} />}
      </Card>

      {/* ── KPIs ──────────────────────────────────────────────────── */}
      <Grid cols={1} gap="md" className="sm:grid-cols-2 lg:grid-cols-5">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <StatSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              icon="groups"
              label="Grupos con historial"
              value={kpi.totalGrupos}
              hint={`En ${kpi.totalConvs} convocatoria${kpi.totalConvs !== 1 ? 's' : ''}`}
            />
            <StatCard
              icon="event_repeat"
              label="Convocatorias"
              value={kpi.totalConvs}
              hint={`${convocatorias.length} totales`}
            />
            <StatCard
              icon="trending_up"
              label="Mejoraron"
              value={`${kpi.mejoraronPct}%`}
              hint={`${kpi.mejoraron} de ${kpi.base} con transición`}
              tone="success"
            />
            <StatCard
              icon="trending_down"
              label="Retrocedieron"
              value={`${kpi.retrocedieronPct}%`}
              hint={`${kpi.retrocedieron} de ${kpi.base}`}
              tone="danger"
            />
            <StatCard
              icon="trending_flat"
              label="Estables"
              value={`${kpi.establesPct}%`}
              hint={`${kpi.estables} de ${kpi.base}`}
              tone="neutral"
            />
          </>
        )}
      </Grid>

      {datasetVacio && !error && (
        <EmptyState
          icon={<span className="material-symbols-outlined text-[28px]">history</span>}
          title="Sin historial cargado"
          description="Sube un archivo .xlsx, .csv o .tsv para empezar el análisis."
        />
      )}

      {/* ── Filtros ───────────────────────────────────────────────── */}
      {!isLoading && rows.length > 0 && (
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-fg mb-4">Filtros</h3>
          <Stack gap="md">
            {convocatoriaOptions.length > 0 && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-fg-muted mb-2">
                  Convocatorias
                </p>
                <ChipSelector
                  options={convocatoriaOptions}
                  value={selectedConvs}
                  onValueChange={setSelectedConvs}
                />
              </div>
            )}
            {categoriaOptions.length > 0 && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-fg-muted mb-2">
                  Categorías
                </p>
                <ChipSelector
                  options={categoriaOptions}
                  value={selectedCats}
                  onValueChange={setSelectedCats}
                />
              </div>
            )}
          </Stack>
        </Card>
      )}

      {/* ── Charts: distribución + evolución ──────────────────────── */}
      {!isLoading && rows.length > 0 && (
        <Grid cols={1} gap="md" className="lg:grid-cols-2">
          {/* Grouped bar + data table */}
          <Card className="p-5">
            <Stack direction="row" align="center" justify="between" className="mb-4">
              <div>
                <h3 className="text-sm font-semibold text-fg">Distribución por convocatoria</h3>
                <p className="text-xs text-fg-muted mt-0.5">Cantidad de grupos por categoría</p>
              </div>
              <ChartDownloadButton
                targetRef={distribucionRef}
                filename="historial-distribucion-por-convocatoria"
              />
            </Stack>
            <div className="h-[260px] w-full" ref={distribucionRef}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--metrik-border)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={6}
                    tick={{ fill: 'var(--metrik-fg-muted)', fontSize: 11 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    width={36}
                    label={{
                      value: 'Cantidad',
                      angle: -90,
                      position: 'insideLeft',
                      style: { fill: 'var(--metrik-fg-muted)', fontSize: 11, textAnchor: 'middle' },
                    }}
                    tick={{ fill: 'var(--metrik-fg-muted)', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--metrik-surface)',
                      border: '1px solid var(--metrik-border)',
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    cursor={{ fill: 'var(--metrik-surface-muted)' }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
                  {catsPresentes.map((c) => (
                    <Bar
                      key={c}
                      dataKey={c}
                      fill={CATEGORIA_COLOR[c] ?? 'var(--metrik-slate-400)'}
                      maxBarSize={28}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
            {/* Data table acompañando el chart */}
            <div className="overflow-x-auto mt-4 border border-border rounded-md">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-surface-muted">
                    <th className="px-3 py-2 text-left font-medium text-fg-muted border-r border-border">
                      Categoría
                    </th>
                    {chartData.map((c) => (
                      <th
                        key={c.label}
                        className="px-3 py-2 text-center font-medium text-fg-muted"
                      >
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {catsPresentes.map((cat) => (
                    <tr key={cat} className="border-t border-border">
                      <th className="px-3 py-2 text-left border-r border-border">
                        <Stack direction="row" align="center" gap="xs">
                          <span
                            className="inline-block w-2.5 h-2.5 rounded-sm flex-shrink-0"
                            style={{
                              backgroundColor: CATEGORIA_COLOR[cat] ?? 'var(--metrik-slate-400)',
                            }}
                            aria-hidden
                          />
                          <Badge
                            tone={CATEGORIA_TONE[cat] ?? 'neutral'}
                            size="sm"
                            className="w-12 justify-center"
                          >
                            {cat}
                          </Badge>
                        </Stack>
                      </th>
                      {chartData.map((row) => {
                        const v = (row as Record<string, unknown>)[cat] as number | undefined;
                        return (
                          <td
                            key={row.label}
                            className="px-3 py-2 text-center tabular-nums text-fg"
                          >
                            {v ?? <span className="text-fg-subtle">·</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Line evolution */}
          <Card className="p-5">
            <Stack direction="row" align="center" justify="between" className="mb-4">
              <div>
                <h3 className="text-sm font-semibold text-fg">Evolución por categoría</h3>
                <p className="text-xs text-fg-muted mt-0.5">Conteo a lo largo del tiempo</p>
              </div>
              <ChartDownloadButton
                targetRef={evolucionRef}
                filename="historial-evolucion-por-categoria"
              />
            </Stack>
            <div className="h-[300px] w-full" ref={evolucionRef}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--metrik-border)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={6}
                    tick={{ fill: 'var(--metrik-fg-muted)', fontSize: 11 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    width={36}
                    tick={{ fill: 'var(--metrik-fg-muted)', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--metrik-surface)',
                      border: '1px solid var(--metrik-border)',
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
                  {catsPresentes.map((c) => (
                    <Line
                      key={c}
                      type="monotone"
                      dataKey={c}
                      stroke={CATEGORIA_COLOR[c] ?? 'var(--metrik-slate-400)'}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      connectNulls
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Grid>
      )}

      {/* ── Matriz de transición ──────────────────────────────────── */}
      {!isLoading && sortedConvs.length >= 2 && (
        <Card className="p-5">
          <Stack direction="row" align="center" justify="between" className="mb-4" wrap>
            <div>
              <h3 className="text-sm font-semibold text-fg">Matriz de transición</h3>
              <p className="text-xs text-fg-muted mt-0.5">
                Movimiento de grupos entre dos convocatorias
              </p>
            </div>
            <Stack direction="row" gap="sm" align="center" wrap>
              <Select value={effectiveConvA} onValueChange={setConvA}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="Convocatoria origen" />
                </SelectTrigger>
                <SelectContent>
                  {sortedConvs.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.numero} ({c.anio})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="material-symbols-outlined text-[18px] text-fg-subtle">arrow_forward</span>
              <Select value={effectiveConvB} onValueChange={setConvB}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="Convocatoria destino" />
                </SelectTrigger>
                <SelectContent>
                  {sortedConvs.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.numero} ({c.anio})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Stack>
          </Stack>
          <TransitionMatrix
            rows={rows}
            convA={sortedConvs.find((c) => String(c.id) === effectiveConvA) ?? null}
            convB={sortedConvs.find((c) => String(c.id) === effectiveConvB) ?? null}
          />
        </Card>
      )}

      {/* ── Tabla detallada ──────────────────────────────────────── */}
      {!isLoading && rows.length > 0 && (
        <Card className="p-5">
          <Stack direction="row" align="center" justify="between" className="mb-4">
            <div>
              <h3 className="text-sm font-semibold text-fg">Detalle por grupo</h3>
              <p className="text-xs text-fg-muted mt-0.5">
                {groupedRows.length} grupo{groupedRows.length !== 1 ? 's' : ''} · categorías por convocatoria
              </p>
            </div>
            <span className="material-symbols-outlined text-[18px] text-fg-subtle">table_chart</span>
          </Stack>
          <DataTable
            columns={columns}
            data={groupedRows}
            filterColumn="grupo"
            filterPlaceholder="Buscar grupo por nombre…"
            pageSize={15}
          />
          <p className="text-xs text-fg-muted mt-2">
            Tip: leyenda de categorías — {CATEGORIA_ORDER.map((c) => (
              <Badge
                key={c}
                tone={CATEGORIA_TONE[c] as BadgeTone}
                size="sm"
                className="ml-1 w-10 justify-center"
              >
                {c}
              </Badge>
            ))}
          </p>
        </Card>
      )}

      {/* Loading global */}
      {isLoading && (
        <Card className="p-10">
          <div className="flex flex-col items-center gap-3 text-fg-muted">
            <Spinner size="lg" />
            <p className="text-sm">Cargando historial…</p>
          </div>
        </Card>
      )}

      {/* ── Sheet trayectoria ────────────────────────────────────── */}
      <Sheet open={!!selectedGroup} onOpenChange={(o) => !o && setSelectedGroup(null)}>
        <SheetContent side="right" className="w-full sm:max-w-lg">
          <SheetHeader>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <SheetTitle className="truncate">{selectedGroup?.grupo ?? 'Trayectoria'}</SheetTitle>
                <SheetDescription>
                  {selectedGroup?.cod_minciencias ?? selectedGroup?.nro_gruplac ?? ''}
                </SheetDescription>
              </div>
              {selectedGroup && (
                <ChartDownloadButton
                  targetRef={trayectoriaSheetRef}
                  filename={`trayectoria-${selectedGroup.cod_minciencias ?? selectedGroup.nro_gruplac}`}
                />
              )}
            </div>
          </SheetHeader>
          <div className="mt-5" ref={trayectoriaSheetRef}>
            {selectedGroup && <TrayectoriaChart points={selectedGroup.trayectoria} />}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default HistorialConvocatoriasPage;
