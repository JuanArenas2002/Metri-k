import React, { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  Spinner,
  EmptyState,
  Alert,
  Badge,
} from '@juanarenas31/metrik-ui';
import { useThemeVersion } from '../../utils/chartTheme';
import {
  NIVEL_LABELS,
  nivelDeCategoria as nivelDe,
  toneDeCategoria,
} from '../../utils/categoriaMinciencias';
import ChartDownloadButton from './ChartDownloadButton';
import { api } from '../../services/api';
import type { HistorialCategoriaItem, Researcher } from '../../types';

function readColors() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  return {
    primary: v('--metrik-primary'),
    fg: v('--metrik-fg'),
    fgMuted: v('--metrik-fg-muted'),
    border: v('--metrik-border'),
    surface: v('--metrik-surface'),
  };
}

/* ── Chart (ECharts step line, theme-aware, renderer SVG) ─────────────────── */

const CategoriaChart: React.FC<{ data: HistorialCategoriaItem[] }> = ({ data }) => {
  const ref = useRef<HTMLDivElement>(null);
  const themeVersion = useThemeVersion();
  const inst = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const c = readColors();
    if (!inst.current) {
      inst.current = echarts.init(ref.current, null, { renderer: 'svg' });
    }
    inst.current.setOption(
      {
        grid: { top: 28, left: 96, right: 24, bottom: 32, containLabel: false },
        tooltip: {
          trigger: 'axis',
          backgroundColor: c.fg,
          borderColor: c.fg,
          textStyle: { color: c.surface, fontSize: 12 },
          formatter: (params: any) => {
            const p = Array.isArray(params) ? params[0] : params;
            const item = data[p.dataIndex];
            if (!item) return '';
            return (
              `<div style="font-weight:bold;margin-bottom:4px">${item.convocatoria_nombre}</div>` +
              `<div>Categoría: <strong>${item.categoria}</strong></div>` +
              (item.nivel_formacion ? `<div>Nivel: ${item.nivel_formacion}</div>` : '')
            );
          },
        },
        xAxis: {
          type: 'category',
          data: data.map((d) => String(d.convocatoria_anio)),
          boundaryGap: data.length === 1,
          axisLabel: { color: c.fgMuted, fontSize: 11 },
          axisLine: { lineStyle: { color: c.border } },
        },
        yAxis: {
          type: 'value',
          min: 0,
          max: 4,
          interval: 1,
          axisLabel: {
            color: c.fgMuted,
            fontSize: 11,
            formatter: (v: number) => NIVEL_LABELS[v] ?? '',
          },
          axisLine: { show: false },
          splitLine: { lineStyle: { color: c.border, type: 'dashed' } },
        },
        series: [
          {
            type: 'line',
            step: 'end',
            data: data.map((d) => nivelDe(d.categoria)),
            symbol: 'circle',
            symbolSize: 9,
            itemStyle: { color: c.primary, borderColor: c.surface, borderWidth: 2 },
            lineStyle: { color: c.primary, width: 2.5 },
            label: {
              show: true,
              position: 'top',
              fontSize: 10,
              fontWeight: 'bold',
              color: c.fg,
              formatter: (p: any) =>
                (data[p.dataIndex]?.categoria ?? '').replace(/^Investigador\s+/i, ''),
            },
          },
        ],
      },
      { notMerge: true },
    );
    const ro = new ResizeObserver(() => inst.current?.resize());
    ro.observe(ref.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, themeVersion]);

  useEffect(
    () => () => {
      inst.current?.dispose();
      inst.current = null;
    },
    [],
  );

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-3 pb-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
          Evolución de categoría
        </p>
        <ChartDownloadButton targetRef={ref} filename="historial-categorias-investigador" />
      </div>
      <div ref={ref} style={{ height: 280, width: '100%' }} />
    </div>
  );
};

/* ── Modal ────────────────────────────────────────────────────────────────── */

interface InvestigadorHistorialModalProps {
  researcher: Researcher | null;
  onClose: () => void;
}

/**
 * Cuerpo del modal. Se monta (con `key={researcher.id}`) sólo cuando hay un
 * investigador seleccionado, de modo que su estado arranca fresco en cada
 * apertura y el fetch ocurre en el efecto de montaje, sin resetear estado desde
 * un efecto que reacciona a la prop.
 */
const HistorialBody: React.FC<{ researcher: Researcher }> = ({ researcher }) => {
  const [data, setData] = useState<HistorialCategoriaItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .getIntegranteHistorialCategorias(researcher.id)
      .then((res) => {
        if (!cancelled) setData(Array.isArray(res) ? res : []);
      })
      .catch((err) => {
        if (cancelled) return;
        const e = err as { response?: { status?: number; data?: { detail?: string } } };
        if (e.response?.status === 404) setNotFound(true);
        else setError(e.response?.data?.detail ?? 'No se pudo cargar el historial de categorías');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [researcher.id]);

  const isEmpty = notFound || (data !== null && data.length === 0);
  // Última categoría obtenida = registro más reciente (array ya ordenado por año).
  const latest = data && data.length > 0 ? data[data.length - 1] : null;

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 flex-wrap pr-6">
          <span className="truncate">{researcher.name}</span>
          {latest && (
            <Badge tone={toneDeCategoria(latest.categoria)} size="sm">
              {latest.categoria}
            </Badge>
          )}
        </DialogTitle>
        <DialogDescription>Historial de categorías Minciencias por convocatoria</DialogDescription>
      </DialogHeader>

      <div className="mt-2 min-h-[200px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-fg-muted">
            <Spinner size="lg" />
            <p className="text-sm">Cargando historial…</p>
          </div>
        ) : error ? (
          <Alert tone="danger">{error}</Alert>
        ) : isEmpty ? (
          <EmptyState
            icon={<span className="material-symbols-outlined text-[28px]">timeline</span>}
            title="Sin historial de categorías"
            description="Este investigador no tiene registros de categoría en las convocatorias."
            className="py-12"
          />
        ) : data ? (
          <CategoriaChart data={data} />
        ) : null}
      </div>
    </>
  );
};

const InvestigadorHistorialModal: React.FC<InvestigadorHistorialModalProps> = ({
  researcher,
  onClose,
}) => (
  <Dialog open={!!researcher} onOpenChange={(o) => !o && onClose()}>
    <DialogContent className="max-w-2xl">
      {researcher && <HistorialBody key={researcher.id} researcher={researcher} />}
    </DialogContent>
  </Dialog>
);

export default InvestigadorHistorialModal;
