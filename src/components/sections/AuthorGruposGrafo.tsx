import React, { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import { readChartTheme, useThemeVersion } from '../../utils/chartTheme';
import type { GrupoGruplacProduccion } from '../../types/authors';

interface Props {
  authorName?: string;
  grupos: GrupoGruplacProduccion[];
  className?: string;
  /** Click en un nodo de grupo. El nodo central del autor no dispara nada. */
  onSelectGrupo?: (cod: string, nombre?: string | null) => void;
}

/**
 * Mapa de nodos investigador → grupos, con el mismo lenguaje visual que
 * /grupos/grafo (force layout de ECharts, roam, tokens de tema).
 *
 * No se reutiliza GrafoRelacionesChart: ese es bipartito institución↔grupo y
 * sus tooltips hablan de "avala". Aquí la arista es "publicaciones del
 * investigador avaladas por el grupo", que es otra relación.
 */

/** Bajo este ancho el grafo se compacta (caso: barra lateral). */
const ANCHO_ESTRECHO = 420;

const AuthorGruposGrafo: React.FC<Props> = ({
  authorName,
  grupos,
  className,
  onSelectGrupo,
}) => {
  const elRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const themeVersion = useThemeVersion();
  // En un ref para que el handler de ECharts, que se registra una vez por
  // efecto, no capture una versión vieja del callback.
  const selectRef = useRef(onSelectGrupo);
  selectRef.current = onSelectGrupo;
  // null hasta la primera medida: el primer render usa el ancho real del div.
  const [esEstrecho, setEsEstrecho] = useState<boolean | null>(null);

  useEffect(() => {
    if (!elRef.current || grupos.length === 0) return;
    if (!chartRef.current) {
      chartRef.current = echarts.init(elRef.current, null, { renderer: 'canvas' });
    }
    const inst = chartRef.current;
    const t = readChartTheme();

    const maxPubs = Math.max(...grupos.map((g) => g.n_pubs), 1);
    const centro = 'autor';

    // En la barra lateral el ancho es la mitad: nodos y etiquetas se encogen,
    // si no el grafo se sale del lienzo y no se lee nada.
    const estrecho = esEstrecho ?? (elRef.current.clientWidth || 480) < ANCHO_ESTRECHO;
    const esc = estrecho ? 0.72 : 1;

    // Área ∝ nº de publicaciones para que el tamaño se lea como cantidad, no
    // como un ranking: el diámetro solo crece con la raíz.
    const tamano = (n: number) => (14 + 26 * Math.sqrt(n / maxPubs)) * esc;

    const nodes = [
      {
        id: centro,
        name: authorName || 'Investigador',
        symbol: 'roundRect',
        symbolSize: 30 * esc,
        itemStyle: { color: t.accent, borderColor: t.surface, borderWidth: 2 },
        label: {
          show: true,
          position: 'bottom' as const,
          color: t.text,
          backgroundColor: t.surface,
          padding: [2, 5] as [number, number],
          borderRadius: 4,
          fontSize: 11,
          fontWeight: 600 as const,
        },
        tooltipTexto: `${grupos.length} grupo(s) detectado(s) en sus publicaciones`,
      },
      ...grupos.map((g, i) => ({
        id: g.gruplac_group_id,
        name: g.nme_grupo_gr || g.gruplac_group_id,
        symbol: 'circle',
        symbolSize: tamano(g.n_pubs),
        value: g.n_pubs,
        itemStyle: {
          color: t.palette[i % t.palette.length],
          borderColor: t.surface,
          borderWidth: 1.5,
        },
        label: {
          // En estrecho solo el grupo dominante lleva etiqueta fija; el resto
          // aparece al pasar el cursor (emphasis).
          show: g.n_pubs >= maxPubs * (estrecho ? 0.75 : 0.4),
          position: 'right' as const,
          color: t.text,
          backgroundColor: t.surface,
          padding: [2, 5] as [number, number],
          borderRadius: 4,
          fontSize: estrecho ? 10 : 11,
          width: estrecho ? 84 : 130,
          overflow: 'truncate' as const,
        },
        tooltipTexto: `${g.n_pubs} publicación(es) · GrupLAC ${g.gruplac_group_id}`,
      })),
    ];

    const links = grupos.map((g) => ({
      source: centro,
      target: g.gruplac_group_id,
      lineStyle: {
        color: t.border,
        width: 1 + 3 * (g.n_pubs / maxPubs),
        opacity: 0.55,
        curveness: 0.08,
      },
    }));

    inst.setOption(
      {
        tooltip: {
          trigger: 'item',
          confine: true,
          backgroundColor: t.tooltipBg,
          borderColor: t.tooltipBg,
          textStyle: { color: t.tooltipFg, fontSize: 12 },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          formatter: (p: any) =>
            p.dataType === 'edge'
              ? ''
              : `<b>${p.data.name}</b><br/>${p.data.tooltipTexto ?? ''}`,
        },
        series: [
          {
            type: 'graph',
            layout: 'force',
            // 'move', no true: con zoom por rueda el grafo se traga el scroll
            // de la página, y va embebido en una columna que se recorre.
            roam: 'move',
            draggable: true,
            data: nodes,
            links,
            force: {
              repulsion: estrecho ? 130 : 320,
              edgeLength: estrecho ? [34, 62] : [70, 130],
              gravity: estrecho ? 0.18 : 0.08,
            },
            emphasis: { focus: 'adjacency', label: { show: true } },
            lineStyle: { color: t.border },
          },
        ],
      },
      { notMerge: true },
    );

    // off antes de on: el efecto se re-ejecuta y los handlers se apilarían.
    inst.off('click');
    inst.on('click', (p) => {
      if (p.dataType !== 'node') return;
      // ECharts tipa `data` como OptionDataItem: hay que estrecharlo a mano.
      const nodo = p.data as { id?: string; name?: string } | null;
      const id = nodo?.id;
      if (!id || id === centro) return;
      selectRef.current?.(id, nodo?.name);
    });

    const el = elRef.current;
    const ro = new ResizeObserver(() => {
      inst.resize();
      // Al cruzar el umbral hay que recalcular tamaños, no solo redibujar.
      setEsEstrecho(el.clientWidth < ANCHO_ESTRECHO);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [grupos, authorName, themeVersion, esEstrecho]);

  useEffect(
    () => () => {
      chartRef.current?.dispose();
      chartRef.current = null;
    },
    [],
  );

  return (
    <div
      ref={elRef}
      className={className ?? 'h-72 w-full'}
      style={onSelectGrupo ? { cursor: 'pointer' } : undefined}
    />
  );
};

export default AuthorGruposGrafo;
