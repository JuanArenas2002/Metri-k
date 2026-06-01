import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as echarts from 'echarts';
import { readChartTheme, useThemeVersion } from '../../utils/chartTheme';
import { CATEGORIA_COLOR } from '../../constants/categorias';
import type { GrafoNodo, GrafoResponse } from '../../types/grafo';

export interface GrafoRelacionesHandle {
  /** Exporta el grafo actual como PNG. */
  downloadPng: (filename: string) => void;
}

export type GrafoLayout = 'force' | 'columnas';

interface Props {
  data: GrafoResponse;
  /** Click en un nodo → enfocar el grafo en él (institución o grupo). */
  onNodeFocus?: (node: { tipo: GrafoNodo['tipo']; ref_id: number }) => void;
  /** Algoritmo de disposición de nodos. */
  layout?: GrafoLayout;
  /** Mostrar sólo aristas avaladas (oculta nodos que queden aislados). */
  soloAvaladas?: boolean;
  className?: string;
}

/** Resuelve `var(--token)` al valor concreto leído del documento. */
function resolveCssVar(value: string, cs: CSSStyleDeclaration, fallback: string): string {
  const m = value.match(/var\((--[^)]+)\)/);
  if (m) return cs.getPropertyValue(m[1]).trim() || fallback;
  return value || fallback;
}

/** Datos crudos que se adjuntan a cada nodo para tooltip/click. */
interface NodeData extends GrafoNodo {
  name: string;
  value: number;
  symbol: string;
  symbolSize: number;
  itemStyle: { color: string; borderColor: string; borderWidth: number };
}

/**
 * GrafoRelacionesChart — grafo bipartito institución–grupo con ECharts.
 * Force layout: drag de nodos, zoom y pan (roam). Theme-aware vía tokens.
 */
const GrafoRelacionesChart = forwardRef<GrafoRelacionesHandle, Props>(
  ({ data, onNodeFocus, layout = 'force', soloAvaladas = false, className }, ref) => {
    const elRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<echarts.ECharts | null>(null);
    const focusRef = useRef(onNodeFocus);
    const themeVersion = useThemeVersion();

    focusRef.current = onNodeFocus;

    useImperativeHandle(ref, () => ({
      downloadPng: (filename: string) => {
        const inst = chartRef.current;
        if (!inst) return;
        const surface = getComputedStyle(document.documentElement)
          .getPropertyValue('--color-surface')
          .trim() || '#ffffff';
        const url = inst.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: surface });
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.png`;
        a.click();
      },
    }));

    useEffect(() => {
      if (!elRef.current) return;
      if (!chartRef.current) {
        chartRef.current = echarts.init(elRef.current, null, { renderer: 'canvas' });
      }
      const inst = chartRef.current;
      const t = readChartTheme();
      const cs = getComputedStyle(document.documentElement);

      const colorEmpresa = resolveCssVar('var(--metrik-amber-500)', cs, t.warning || '#f59e0b');
      const colorInstitucion = t.palette[0] || '#2a9d8f';
      const colorGris = t.textMuted || '#94a3b8';

      // Aristas activas según el filtro. "Solo avaladas" reduce el ruido visual.
      const activeAristas = soloAvaladas ? data.aristas.filter((a) => a.avalado) : data.aristas;

      // Grado (nº de conexiones) → escala el tamaño de las instituciones.
      const degree = new Map<string, number>();
      const connected = new Set<string>();
      for (const a of activeAristas) {
        degree.set(a.source, (degree.get(a.source) ?? 0) + 1);
        degree.set(a.target, (degree.get(a.target) ?? 0) + 1);
        connected.add(a.source);
        connected.add(a.target);
      }

      const nodeColor = (n: GrafoNodo): string => {
        if (n.tipo === 'institucion') {
          if (n.subtipo === 'empresa') return colorEmpresa;
          if (n.subtipo === 'institucion') return colorInstitucion;
          return colorGris;
        }
        const c = CATEGORIA_COLOR[n.subtipo];
        return c ? resolveCssVar(c, cs, colorGris) : colorGris;
      };

      // Forma: institución = cuadrado · empresa = rombo · grupo = círculo.
      const nodeSymbol = (n: GrafoNodo): string => {
        if (n.tipo === 'grupo') return 'circle';
        if (n.subtipo === 'empresa') return 'diamond';
        return 'roundRect';
      };

      // Al filtrar, oculta los nodos que quedan sin conexión.
      const visibleNodos = soloAvaladas
        ? data.nodos.filter((n) => connected.has(n.id))
        : data.nodos;

      const isCol = layout === 'columnas';

      // Layout bipartito en dos columnas: instituciones a la izquierda, grupos a la
      // derecha. Los grupos se ordenan por el baricentro (y promedio) de sus
      // instituciones para minimizar el cruce de aristas.
      const coords = new Map<string, { x: number; y: number }>();
      if (isCol) {
        const insts = visibleNodos.filter((nn) => nn.tipo === 'institucion');
        const grps = visibleNodos.filter((nn) => nn.tipo === 'grupo');
        // Espaciado vertical fijo por nodo; cada columna se centra en la altura total.
        const GAP = 84;
        const Hinst = Math.max(insts.length - 1, 0) * GAP;
        const Hgrp = Math.max(grps.length - 1, 0) * GAP;
        const H = Math.max(Hinst, Hgrp, GAP);

        const colY = (i: number, Hcol: number) => (H - Hcol) / 2 + i * GAP;

        const instSorted = [...insts].sort(
          (a, b) =>
            (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0) ||
            a.nombre.localeCompare(b.nombre)
        );
        const instY = new Map<string, number>();
        instSorted.forEach((it, i) => instY.set(it.id, colY(i, Hinst)));

        const grpConns = new Map<string, number[]>();
        for (const a of activeAristas) {
          const instId = instY.has(a.source) ? a.source : instY.has(a.target) ? a.target : null;
          if (instId == null) continue;
          const grpId = instId === a.source ? a.target : a.source;
          const arr = grpConns.get(grpId) ?? [];
          arr.push(instY.get(instId)!);
          grpConns.set(grpId, arr);
        }
        const baricentro = (id: string) => {
          const arr = grpConns.get(id);
          return arr && arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : H / 2;
        };
        const grpSorted = [...grps].sort((a, b) => baricentro(a.id) - baricentro(b.id));
        const grpY = new Map<string, number>();
        grpSorted.forEach((g, i) => grpY.set(g.id, colY(i, Hgrp)));

        const xRight = Math.max(420, H * 0.5);
        insts.forEach((it) => coords.set(it.id, { x: 0, y: instY.get(it.id)! }));
        grps.forEach((g) => coords.set(g.id, { x: xRight, y: grpY.get(g.id)! }));
      }

      const nodes = visibleNodos.map((n) => {
        const isInst = n.tipo === 'institucion';
        const deg = degree.get(n.id) ?? 0;
        // Tamaño uniforme: las instituciones no crecen por nº de grupos.
        const size = isInst ? 22 : 13;
        // En columnas etiqueta toda institución; en fuerza sólo los hubs (≥2).
        const labelInReposo = isInst && (isCol ? deg >= 1 : deg >= 2);
        const c = coords.get(n.id);
        return {
          ...n,
          name: n.nombre,
          value: deg,
          symbol: nodeSymbol(n),
          symbolSize: size,
          ...(c ? { x: c.x, y: c.y, fixed: true } : {}),
          itemStyle: { color: nodeColor(n), borderColor: t.surface, borderWidth: 1.5 },
          label: {
            show: labelInReposo,
            // En columnas el texto sale hacia afuera (izq. instituciones, der. grupos).
            position: isCol ? (isInst ? 'left' : 'right') : 'right',
            color: t.text,
            backgroundColor: t.surface,
            padding: [2, 5] as [number, number],
            borderRadius: 4,
            fontSize: 11,
          },
        };
      });

      const links = activeAristas.map((a) => ({
        source: a.source,
        target: a.target,
        avalado: a.avalado,
        tipos: a.tipos,
        lineStyle: a.avalado
          ? { color: t.accent || colorInstitucion, width: 2.2, type: 'solid' as const, opacity: 0.85 }
          : { color: t.border, width: 1, type: 'dashed' as const, opacity: 0.32 },
      }));

      // Disposición adaptada al tamaño: más nodos → más repulsión y aristas largas.
      const n = nodes.length;
      const repulsion = n > 140 ? 760 : n > 70 ? 540 : 360;
      const edgeMax = n > 140 ? 300 : n > 70 ? 240 : 180;

      const option: echarts.EChartsOption = {
        tooltip: {
          trigger: 'item',
          confine: true,
          backgroundColor: t.tooltipBg,
          borderColor: t.tooltipBg,
          textStyle: { color: t.tooltipFg, fontSize: 12 },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          formatter: (p: any) => {
            if (p.dataType === 'edge') {
              const verbo = p.data.avalado ? 'Avala' : 'Relación';
              const tipos = (p.data.tipos ?? []).join(', ') || '—';
              return `<strong>${verbo}</strong><br/>Vínculo: ${tipos}`;
            }
            const d = p.data as NodeData;
            const tipoLabel = d.tipo === 'institucion' ? 'Institución' : 'Grupo';
            let html = `<strong>${d.nombre}</strong><br/>${tipoLabel} · ${d.subtipo || '—'}`;
            if (d.tipo === 'grupo' && d.cod_minciencias) {
              html += `<br/>Cód. Minciencias: ${d.cod_minciencias}`;
            }
            return html;
          },
        },
        series: [
          {
            type: 'graph',
            layout: isCol ? 'none' : 'force',
            roam: true,
            draggable: true,
            zoom: 1,
            autoCurveness: 0.18,
            label: {
              position: 'right',
              fontSize: 11,
              color: t.text,
              formatter: (p: { name: string }) =>
                p.name.length > 24 ? `${p.name.slice(0, 23)}…` : p.name,
            },
            labelLayout: { hideOverlap: true, moveOverlap: 'shiftY' },
            emphasis: {
              focus: 'adjacency',
              lineStyle: { width: 3 },
              label: { show: true, fontWeight: 'bold' },
            },
            blur: { itemStyle: { opacity: 0.18 }, lineStyle: { opacity: 0.06 }, label: { opacity: 0.15 } },
            force: {
              repulsion,
              edgeLength: [80, edgeMax],
              gravity: 0.05,
              friction: 0.45,
              layoutAnimation: true,
            },
            scaleLimit: { min: 0.25, max: 5 },
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            data: nodes as any,
            links,
            lineStyle: { opacity: 0.6 },
          },
        ],
      };

      inst.setOption(option, { notMerge: true });

      // Click en un nodo → enfocar (institución o grupo)
      inst.off('click');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      inst.on('click', (params: any) => {
        if (params.dataType === 'node' && params.data?.ref_id != null) {
          focusRef.current?.({ tipo: params.data.tipo, ref_id: params.data.ref_id });
        }
      });

      const ro = new ResizeObserver(() => inst.resize());
      ro.observe(elRef.current);
      return () => ro.disconnect();
    }, [data, themeVersion, layout, soloAvaladas]);

    // Dispose al desmontar
    useEffect(
      () => () => {
        chartRef.current?.dispose();
        chartRef.current = null;
      },
      []
    );

    return <div ref={elRef} className={className} />;
  }
);

GrafoRelacionesChart.displayName = 'GrafoRelacionesChart';

export default GrafoRelacionesChart;
