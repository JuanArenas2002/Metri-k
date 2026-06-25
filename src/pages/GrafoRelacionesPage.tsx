import React, { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Card,
  Button,
  Alert,
  Badge,
  Spinner,
  EmptyState,
  Separator,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  useMediaQuery,
} from '@juanarenas31/metrik-ui';
import { DataTable, type ColumnDef } from '@juanarenas31/metrik-ui/table';
import { useGrafoRelaciones } from '../hooks/useGrafoRelaciones';
import { useInstitucionesCatalogo, useGruposCatalogo } from '../hooks/useGrafoCatalogos';
import { filtrarGrafo, clasificacionesDisponibles } from '../utils/filtrarGrafo';
import { FILTROS_INICIALES, type FiltrosCliente, type GrafoFocusMode } from '../types/grafo';
import { CATEGORIA_ORDER, CATEGORIA_COLOR, CATEGORIA_TONE } from '../constants/categorias';
import GrafoFiltrosPanel from '../components/sections/GrafoFiltrosPanel';
import GrafoRelacionesChart, {
  type GrafoRelacionesHandle,
  type GrafoLayout,
} from '../components/sections/GrafoRelacionesChart';

/* ── Leyenda ──────────────────────────────────────────────────────────── */

interface LegendItem {
  label: string;
  color: string;
  shape: 'square' | 'circle' | 'diamond';
}

const LEYENDA_INSTITUCIONES: LegendItem[] = [
  { label: 'Empresa', color: 'var(--metrik-amber-500)', shape: 'diamond' },
  { label: 'Institución', color: 'var(--chart-1)', shape: 'square' },
  { label: 'Sin clasificar', color: 'var(--color-text-muted)', shape: 'square' },
];

const LEYENDA_GRUPOS: LegendItem[] = CATEGORIA_ORDER.map((cat) => ({
  label: cat,
  color: CATEGORIA_COLOR[cat],
  shape: 'circle' as const,
}));

function Swatch({ color, shape }: { color: string; shape: LegendItem['shape'] }) {
  const form =
    shape === 'circle' ? 'rounded-full' : shape === 'diamond' ? 'rounded-[2px] rotate-45' : 'rounded-sm';
  return (
    <span className="inline-flex w-3.5 h-3.5 items-center justify-center flex-shrink-0">
      <span className={`inline-block w-3 h-3 ${form}`} style={{ backgroundColor: color }} />
    </span>
  );
}

function LegendGroup({ title, items }: { title: string; items: LegendItem[] }) {
  return (
    <div className="flex items-center gap-x-3 gap-y-1.5 flex-wrap">
      <span className="text-[11px] uppercase tracking-wider font-medium text-fg-subtle">{title}</span>
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1.5 text-[12px] text-fg-muted">
          <Swatch color={it.color} shape={it.shape} />
          {it.label}
        </span>
      ))}
    </div>
  );
}

/* ── Tabla de nodos visibles ──────────────────────────────────────────── */

interface NodoRow {
  id: string;
  tipo: 'institucion' | 'grupo';
  tipoLabel: string;
  nombre: string;
  subtipo: string;
  cod: string;
  relaciones: number;
}

const NODO_COLUMNS: ColumnDef<NodoRow>[] = [
  {
    accessorKey: 'tipoLabel',
    header: 'Tipo',
    cell: ({ row }) => (
      <Badge tone={row.original.tipo === 'institucion' ? 'primary' : 'accent'} size="sm">
        {row.original.tipoLabel}
      </Badge>
    ),
  },
  {
    accessorKey: 'nombre',
    header: 'Nombre',
    cell: ({ row }) => <span className="text-sm text-fg">{row.original.nombre}</span>,
  },
  {
    accessorKey: 'subtipo',
    header: 'Subtipo / Clasificación',
    cell: ({ row }) =>
      row.original.tipo === 'grupo' ? (
        <Badge tone={CATEGORIA_TONE[row.original.subtipo] ?? 'neutral'} size="sm" className="justify-center min-w-10">
          {row.original.subtipo || '—'}
        </Badge>
      ) : (
        <span className="text-[13px] text-fg-muted capitalize">{row.original.subtipo || '—'}</span>
      ),
  },
  {
    accessorKey: 'cod',
    header: 'Cód. Minciencias',
    cell: ({ row }) => (
      <span className="text-[12px] font-mono text-fg-subtle tabular-nums">{row.original.cod}</span>
    ),
  },
  {
    accessorKey: 'relaciones',
    header: 'Relaciones',
    cell: ({ row }) => <span className="tabular-nums text-fg-muted">{row.original.relaciones}</span>,
  },
];

/* ── Página ───────────────────────────────────────────────────────────── */

/**
 * GrafoRelacionesPage — grafo institución–grupo con panel de filtros.
 * Modo de foco (refetch por query param) + filtros de cliente (AND).
 * El modo y la selección se reflejan en la URL para compartir/recargar.
 */
const GrafoRelacionesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  const [layout, setLayout] = useState<GrafoLayout>('force');
  const [filtros, setFiltros] = useState<FiltrosCliente>(FILTROS_INICIALES);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const chartRef = useRef<GrafoRelacionesHandle>(null);

  // ── Estado de foco derivado de la URL ──────────────────────────────────
  const mode = ((searchParams.get('focus') as GrafoFocusMode) || 'todo') as GrafoFocusMode;
  const institucionValue = searchParams.get('institucion_id') ?? '';
  const grupoValue = searchParams.get('grupo_id') ?? '';
  const institucionId = mode === 'institucion' && institucionValue ? Number(institucionValue) : undefined;
  const grupoId = mode === 'grupo' && grupoValue ? Number(grupoValue) : undefined;

  const { data, isLoading, error, refetch } = useGrafoRelaciones({ institucionId, grupoId });

  // Catálogos (carga perezosa según el modo activo).
  const institucionesCat = useInstitucionesCatalogo(mode === 'institucion');
  const gruposCat = useGruposCatalogo(mode === 'grupo');

  // ── Filtrado en cliente ────────────────────────────────────────────────
  const clasifDisponibles = useMemo(() => clasificacionesDisponibles(data), [data]);
  const filtrado = useMemo(() => filtrarGrafo(data, filtros), [data, filtros]);

  const totalCargados = data?.nodos.length ?? 0;
  const hayResultados = filtrado.nodos.length > 0;

  // Filas de la tabla = nodos visibles tras los filtros, con su nº de relaciones.
  const nodoRows = useMemo<NodoRow[]>(() => {
    const deg = new Map<string, number>();
    for (const a of filtrado.aristas) {
      deg.set(a.source, (deg.get(a.source) ?? 0) + 1);
      deg.set(a.target, (deg.get(a.target) ?? 0) + 1);
    }
    return filtrado.nodos.map((n) => ({
      id: n.id,
      tipo: n.tipo,
      tipoLabel: n.tipo === 'institucion' ? 'Institución' : 'Grupo',
      nombre: n.nombre,
      subtipo: n.subtipo ?? '',
      cod: n.tipo === 'grupo' ? n.cod_minciencias ?? '—' : '—',
      relaciones: deg.get(n.id) ?? 0,
    }));
  }, [filtrado]);

  // ── Handlers de URL/foco ───────────────────────────────────────────────
  const setMode = (m: GrafoFocusMode) => {
    const next = new URLSearchParams(searchParams);
    next.set('focus', m);
    if (m !== 'institucion') next.delete('institucion_id');
    if (m !== 'grupo') next.delete('grupo_id');
    setSearchParams(next);
  };

  const selectInstitucion = (value: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('focus', 'institucion');
    next.delete('grupo_id');
    if (value) next.set('institucion_id', value);
    else next.delete('institucion_id');
    setSearchParams(next);
  };

  const selectGrupo = (value: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('focus', 'grupo');
    next.delete('institucion_id');
    if (value) next.set('grupo_id', value);
    else next.delete('grupo_id');
    setSearchParams(next);
  };

  const limpiar = () => {
    setFiltros(FILTROS_INICIALES);
    setSearchParams(new URLSearchParams());
  };

  // Click en nodo → enfocar (institución o grupo).
  const onNodeFocus = (n: { tipo: 'institucion' | 'grupo'; ref_id: number }) => {
    if (n.tipo === 'institucion') selectInstitucion(String(n.ref_id));
    else selectGrupo(String(n.ref_id));
  };

  const handleDownload = () => {
    const sufijo = institucionId ? `-inst-${institucionId}` : grupoId ? `-grupo-${grupoId}` : '';
    chartRef.current?.downloadPng(`grafo-relaciones${sufijo}`);
  };

  const panel = (
    <GrafoFiltrosPanel
      mode={mode}
      onModeChange={setMode}
      institucionValue={institucionValue}
      grupoValue={grupoValue}
      onSelectInstitucion={selectInstitucion}
      onSelectGrupo={selectGrupo}
      institucionesCat={institucionesCat}
      gruposCat={gruposCat}
      filtros={filtros}
      onFiltrosChange={setFiltros}
      clasifDisponibles={clasifDisponibles}
      counts={filtrado.counts}
      onLimpiar={limpiar}
    />
  );

  return (
    <div>
      {/* Header */}
      <div className="flex items-end justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-fg">Grafo de relaciones</h1>
          <p className="text-sm text-fg-muted mt-0.5">
            Instituciones y los grupos que avalan. Click en un nodo para enfocar.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {!isDesktop && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDrawerOpen(true)}
              leftIcon={<span className="material-symbols-outlined text-[16px]">tune</span>}
            >
              Filtros
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDownload}
            disabled={!hayResultados}
            title="Descargar como PNG"
            aria-label="Descargar grafo como PNG"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 items-start">
        {/* Panel lateral (desktop) */}
        {isDesktop && (
          <Card className="w-[300px] flex-shrink-0 p-4 max-h-[80vh] overflow-y-auto">
            {panel}
          </Card>
        )}

        {/* Lienzo */}
        <Card className="flex-1 min-w-0 p-0 overflow-hidden w-full">
          {/* Leyenda + layout */}
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 px-4 py-3">
            <div className="flex flex-col gap-2 min-w-0">
              <LegendGroup title="Instituciones" items={LEYENDA_INSTITUCIONES} />
              <LegendGroup title="Grupos" items={LEYENDA_GRUPOS} />
              <div className="flex items-center gap-x-4 gap-y-1.5 flex-wrap">
                <span className="text-[11px] uppercase tracking-wider font-medium text-fg-subtle">Aristas</span>
                <span className="inline-flex items-center gap-1.5 text-[12px] text-fg-muted">
                  <span className="inline-block w-6 h-0 border-t-2" style={{ borderColor: 'var(--color-accent)' }} />
                  Avalada
                </span>
                <span className="inline-flex items-center gap-1.5 text-[12px] text-fg-muted">
                  <span className="inline-block w-6 h-0 border-t border-dashed" style={{ borderColor: 'var(--color-border)' }} />
                  No avalada
                </span>
              </div>
            </div>

            <div className="inline-flex gap-1 flex-shrink-0">
              <Button size="sm" variant={layout === 'force' ? 'primary' : 'outline'} onClick={() => setLayout('force')}>
                Fuerza
              </Button>
              <Button size="sm" variant={layout === 'columnas' ? 'primary' : 'outline'} onClick={() => setLayout('columnas')}>
                Columnas
              </Button>
            </div>
          </div>

          <Separator />

          {/* Grafo */}
          <div className="relative w-full h-[clamp(440px,72vh,800px)]">
            {isLoading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface/70 backdrop-blur-[1px]">
                <div className="flex flex-col items-center gap-2 text-fg-muted">
                  <Spinner />
                  <span className="text-sm">Cargando grafo…</span>
                </div>
              </div>
            )}

            {error && !isLoading && (
              <div className="absolute inset-0 flex items-center justify-center p-6">
                <div className="w-full max-w-md flex flex-col gap-3">
                  <Alert tone="danger">{error}</Alert>
                  <Button variant="outline" size="sm" onClick={refetch} className="self-center">
                    Reintentar
                  </Button>
                </div>
              </div>
            )}

            {!error && !isLoading && !hayResultados && (
              <div className="absolute inset-0 flex items-center justify-center p-6">
                <EmptyState
                  icon={<span className="material-symbols-outlined text-[28px]">share</span>}
                  title={totalCargados > 0 ? 'Ningún nodo coincide con los filtros' : 'Sin relaciones para mostrar'}
                  description={
                    totalCargados > 0
                      ? 'Ajusta o limpia los filtros para ver más nodos.'
                      : 'No hay datos del grafo disponibles para este foco.'
                  }
                  action={
                    <Button variant="outline" size="sm" onClick={limpiar}>
                      Limpiar filtros
                    </Button>
                  }
                />
              </div>
            )}

            {!error && hayResultados && (
              <GrafoRelacionesChart
                ref={chartRef}
                data={filtrado}
                layout={layout}
                onNodeFocus={onNodeFocus}
                className="w-full h-full"
              />
            )}
          </div>
        </Card>
      </div>

      <p className="text-[11px] text-fg-subtle mt-2 px-1">
        Arrastra los nodos para reorganizar · rueda para zoom · arrastra el fondo para desplazar.
      </p>

      {/* Tabla de nodos visibles (refleja los filtros) */}
      <Card className="mt-4 p-0 overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <h2 className="text-sm font-semibold text-fg">Detalle de nodos visibles</h2>
          <span className="text-[12px] text-fg-muted tabular-nums">
            {filtrado.counts.instituciones} instituciones · {filtrado.counts.grupos} grupos
          </span>
        </div>
        <Separator />
        <div className="p-3">
          {nodoRows.length > 0 ? (
            <DataTable
              columns={NODO_COLUMNS}
              data={nodoRows}
              filterColumn="nombre"
              filterPlaceholder="Buscar en la tabla…"
              pageSize={10}
            />
          ) : (
            <p className="text-sm text-fg-muted px-1 py-6 text-center">
              No hay nodos que mostrar con los filtros actuales.
            </p>
          )}
        </div>
      </Card>

      {/* Drawer de filtros (móvil) */}
      {!isDesktop && (
        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Filtros</SheetTitle>
            </SheetHeader>
            <div className="mt-4">{panel}</div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
};

export default GrafoRelacionesPage;
