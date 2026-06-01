import React, { useMemo } from 'react';
import * as echarts from 'echarts';
import { Card, Alert, Button } from '@juanarenas31/metrik-ui';
import { useGrafoRelaciones } from '../hooks/useGrafoRelaciones';
import { readChartTheme, useThemeVersion, type ChartTheme } from '../utils/chartTheme';
import { subtipoInstKey } from '../utils/filtrarGrafo';
import { categoriasOrdenadas, CATEGORIA_COLOR } from '../constants/categorias';
import EChartsStatCard from '../components/sections/EChartsStatCard';
import type { SubtipoInstKey } from '../types/grafo';

/** Resuelve `var(--token)` al valor concreto del documento. */
function resolveVar(value: string, cs: CSSStyleDeclaration, fallback: string): string {
  const m = value.match(/var\((--[^)]+)\)/);
  if (m) return cs.getPropertyValue(m[1]).trim() || fallback;
  return value || fallback;
}

interface Agg {
  nInst: number;
  nGrupo: number;
  relaciones: number;
  avaladas: number;
  instTipo: Record<SubtipoInstKey, number>;
  clasifCount: Map<string, number>;
  clasifOrden: string[];
  topInst: { nombre: string; count: number }[];
  buckets: Record<'1' | '2' | '3' | '4+', number>;
  avalPorTipo: Record<SubtipoInstKey, number>;
}

function KpiCard({ value, label }: { value: number | string; label: string }) {
  return (
    <Card className="p-4 flex flex-col gap-1">
      <span className="text-2xl font-semibold tracking-tight text-fg tabular-nums">{value}</span>
      <span className="text-[12px] text-fg-muted">{label}</span>
    </Card>
  );
}

/**
 * RelacionEmpresarialDashboard — estadísticas generales de la red
 * institución/empresa–grupo. Consume GET /gruplac/grafo y agrega en cliente.
 */
const RelacionEmpresarialDashboard: React.FC = () => {
  const { data, isLoading, error, refetch } = useGrafoRelaciones();
  const themeVersion = useThemeVersion();

  const agg = useMemo<Agg>(() => {
    const nodos = data?.nodos ?? [];
    const aristas = data?.aristas ?? [];

    const instSubtipo = new Map<string, SubtipoInstKey>();
    const instTipo: Record<SubtipoInstKey, number> = { empresa: 0, institucion: 0, sin_clasificar: 0 };
    const clasifCount = new Map<string, number>();
    const nombre = new Map<string, string>();
    let nInst = 0;
    let nGrupo = 0;

    for (const n of nodos) {
      nombre.set(n.id, n.nombre);
      if (n.tipo === 'institucion') {
        nInst++;
        const k = subtipoInstKey(n.subtipo);
        instTipo[k]++;
        instSubtipo.set(n.id, k);
      } else {
        nGrupo++;
        const c = n.subtipo || 'Sin clasificar';
        clasifCount.set(c, (clasifCount.get(c) ?? 0) + 1);
      }
    }

    let avaladas = 0;
    const instGrupos = new Map<string, number>();
    const grupoAval = new Map<string, number>();
    const avalPorTipo: Record<SubtipoInstKey, number> = { empresa: 0, institucion: 0, sin_clasificar: 0 };

    for (const a of aristas) {
      if (a.avalado) avaladas++;
      instGrupos.set(a.source, (instGrupos.get(a.source) ?? 0) + 1);
      grupoAval.set(a.target, (grupoAval.get(a.target) ?? 0) + 1);
      const k = instSubtipo.get(a.source);
      if (k) avalPorTipo[k]++;
    }

    const topInst = [...instGrupos.entries()]
      .map(([id, count]) => ({ nombre: nombre.get(id) ?? id, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const buckets: Record<'1' | '2' | '3' | '4+', number> = { '1': 0, '2': 0, '3': 0, '4+': 0 };
    for (const c of grupoAval.values()) {
      const key = c >= 4 ? '4+' : (String(c) as '1' | '2' | '3');
      buckets[key]++;
    }

    return {
      nInst,
      nGrupo,
      relaciones: aristas.length,
      avaladas,
      instTipo,
      clasifCount,
      clasifOrden: categoriasOrdenadas([...clasifCount.keys()]),
      topInst,
      buckets,
      avalPorTipo,
    };
  }, [data]);

  // Construye todas las opciones de gráfico con los colores del tema actual.
  const opciones = useMemo(() => {
    const t: ChartTheme = readChartTheme();
    const cs = getComputedStyle(document.documentElement);
    const colorEmpresa = resolveVar('var(--metrik-amber-500)', cs, t.warning);
    const colorInst = t.palette[0] || '#2a9d8f';
    const colorGris = t.textMuted || '#94a3b8';
    const catColor = (c: string) => resolveVar(CATEGORIA_COLOR[c] ?? '', cs, colorGris);

    const baseTooltip = {
      backgroundColor: t.tooltipBg,
      borderColor: t.tooltipBg,
      textStyle: { color: t.tooltipFg, fontSize: 12 },
    };
    const cat = (type: 'category', data: string[]) => ({
      type,
      data,
      axisLabel: { color: t.axis, fontSize: 11 },
      axisLine: { lineStyle: { color: t.border } },
    });
    const val = () => ({
      type: 'value' as const,
      axisLabel: { color: t.axis, fontSize: 11 },
      splitLine: { lineStyle: { color: t.grid, type: 'dashed' as const } },
    });

    const instTipoPie: echarts.EChartsOption = {
      tooltip: { trigger: 'item', ...baseTooltip },
      legend: { bottom: 0, textStyle: { color: t.textMuted, fontSize: 11 }, icon: 'circle' },
      series: [
        {
          type: 'pie',
          radius: ['45%', '70%'],
          center: ['50%', '44%'],
          itemStyle: { borderColor: t.surface, borderWidth: 2 },
          label: { color: t.text, fontSize: 11 },
          data: [
            { value: agg.instTipo.empresa, name: 'Empresa', itemStyle: { color: colorEmpresa } },
            { value: agg.instTipo.institucion, name: 'Institución', itemStyle: { color: colorInst } },
            { value: agg.instTipo.sin_clasificar, name: 'Sin clasificar', itemStyle: { color: colorGris } },
          ],
        },
      ],
    };

    const gruposClasifBar: echarts.EChartsOption = {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, ...baseTooltip },
      grid: { left: 8, right: 16, top: 24, bottom: 8, containLabel: true },
      xAxis: cat('category', agg.clasifOrden),
      yAxis: val(),
      series: [
        {
          type: 'bar',
          barMaxWidth: 46,
          label: { show: true, position: 'top', color: t.textMuted, fontSize: 11 },
          data: agg.clasifOrden.map((c) => ({
            value: agg.clasifCount.get(c) ?? 0,
            itemStyle: { color: catColor(c), borderRadius: [4, 4, 0, 0] },
          })),
        },
      ],
    };

    const topInstBar: echarts.EChartsOption = {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, ...baseTooltip },
      grid: { left: 8, right: 28, top: 8, bottom: 8, containLabel: true },
      xAxis: val(),
      yAxis: {
        ...cat(
          'category',
          [...agg.topInst].reverse().map((d) => (d.nombre.length > 30 ? `${d.nombre.slice(0, 29)}…` : d.nombre))
        ),
      },
      series: [
        {
          type: 'bar',
          barMaxWidth: 18,
          itemStyle: { color: colorInst, borderRadius: [0, 4, 4, 0] },
          label: { show: true, position: 'right', color: t.textMuted, fontSize: 11 },
          data: [...agg.topInst].reverse().map((d) => d.count),
        },
      ],
    };

    const avalPie: echarts.EChartsOption = {
      tooltip: { trigger: 'item', ...baseTooltip },
      legend: { bottom: 0, textStyle: { color: t.textMuted, fontSize: 11 }, icon: 'circle' },
      series: [
        {
          type: 'pie',
          radius: ['45%', '70%'],
          center: ['50%', '44%'],
          itemStyle: { borderColor: t.surface, borderWidth: 2 },
          label: { color: t.text, fontSize: 11 },
          data: [
            { value: agg.avaladas, name: 'Avaladas', itemStyle: { color: t.accent || colorInst } },
            { value: Math.max(0, agg.relaciones - agg.avaladas), name: 'No avaladas', itemStyle: { color: colorGris } },
          ],
        },
      ],
    };

    const bucketKeys = ['1', '2', '3', '4+'];
    const avaladoresBar: echarts.EChartsOption = {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, ...baseTooltip },
      grid: { left: 8, right: 16, top: 24, bottom: 8, containLabel: true },
      xAxis: cat('category', bucketKeys),
      yAxis: val(),
      series: [
        {
          type: 'bar',
          barMaxWidth: 46,
          itemStyle: { color: t.palette[2] || colorInst, borderRadius: [4, 4, 0, 0] },
          label: { show: true, position: 'top', color: t.textMuted, fontSize: 11 },
          data: bucketKeys.map((k) => agg.buckets[k as keyof Agg['buckets']]),
        },
      ],
    };

    const avalPorTipoBar: echarts.EChartsOption = {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, ...baseTooltip },
      grid: { left: 8, right: 16, top: 24, bottom: 8, containLabel: true },
      xAxis: cat('category', ['Empresa', 'Institución', 'Sin clasificar']),
      yAxis: val(),
      series: [
        {
          type: 'bar',
          barMaxWidth: 46,
          label: { show: true, position: 'top', color: t.textMuted, fontSize: 11 },
          data: [
            { value: agg.avalPorTipo.empresa, itemStyle: { color: colorEmpresa, borderRadius: [4, 4, 0, 0] } },
            { value: agg.avalPorTipo.institucion, itemStyle: { color: colorInst, borderRadius: [4, 4, 0, 0] } },
            { value: agg.avalPorTipo.sin_clasificar, itemStyle: { color: colorGris, borderRadius: [4, 4, 0, 0] } },
          ],
        },
      ],
    };

    return { instTipoPie, gruposClasifBar, topInstBar, avalPie, avaladoresBar, avalPorTipoBar };
    // themeVersion fuerza recomputar colores al cambiar de tema.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agg, themeVersion]);

  const empty = !isLoading && !error && agg.relaciones === 0 && agg.nInst === 0;
  const pctAval = agg.relaciones > 0 ? Math.round((agg.avaladas / agg.relaciones) * 100) : 0;

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight text-fg">Relación empresarial</h1>
        <p className="text-sm text-fg-muted mt-0.5">
          Estadísticas generales de la red de instituciones, empresas y grupos de investigación.
        </p>
      </div>

      {error && (
        <div className="flex flex-col gap-3 max-w-md">
          <Alert tone="danger">{error}</Alert>
          <Button variant="outline" size="sm" onClick={refetch} className="self-start">
            Reintentar
          </Button>
        </div>
      )}

      {!error && (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 mb-4">
            <KpiCard value={agg.nInst} label="Instituciones" />
            <KpiCard value={agg.instTipo.empresa} label="Empresas" />
            <KpiCard value={agg.instTipo.institucion} label="Inst. académicas" />
            <KpiCard value={agg.nGrupo} label="Grupos" />
            <KpiCard value={agg.relaciones} label="Relaciones" />
            <KpiCard value={`${pctAval}%`} label="Avaladas" />
          </div>

          {/* Gráficos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <EChartsStatCard
              title="Instituciones por tipo"
              subtitle="Empresa · académica · sin clasificar"
              option={opciones.instTipoPie}
              filename="instituciones-por-tipo"
              isLoading={isLoading}
              isEmpty={empty}
            />
            <EChartsStatCard
              title="Grupos por clasificación"
              subtitle="Categoría Minciencias (A1 → Reconocido)"
              option={opciones.gruposClasifBar}
              filename="grupos-por-clasificacion"
              isLoading={isLoading}
              isEmpty={empty}
            />
            <EChartsStatCard
              title="Relaciones avaladas vs. no avaladas"
              option={opciones.avalPie}
              filename="relaciones-avaladas"
              isLoading={isLoading}
              isEmpty={empty}
            />
            <EChartsStatCard
              title="Grupos por nº de instituciones avaladoras"
              subtitle="Cuántos grupos tienen 1, 2, 3 o 4+ avaladores"
              option={opciones.avaladoresBar}
              filename="grupos-por-avaladores"
              isLoading={isLoading}
              isEmpty={empty}
            />
            <EChartsStatCard
              title="Avales por tipo de institución"
              subtitle="Relaciones aportadas por cada tipo"
              option={opciones.avalPorTipoBar}
              filename="avales-por-tipo"
              isLoading={isLoading}
              isEmpty={empty}
            />
            <EChartsStatCard
              title="Top instituciones por grupos avalados"
              subtitle="Las 10 con más grupos"
              option={opciones.topInstBar}
              filename="top-instituciones"
              height={360}
              isLoading={isLoading}
              isEmpty={empty}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default RelacionEmpresarialDashboard;
