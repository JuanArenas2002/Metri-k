import React, { useEffect, useRef } from "react";
import * as echarts from "echarts";
import type { RevistaMetricaAnual } from "../../types";

const CUARTIL_COLOR: Record<string, string> = {
  Q1: "#6ad190",
  Q2: "#5a93ee",
  Q3: "#f1b54e",
  Q4: "#f76d6d",
};
const CUARTIL_NUM: Record<string, number> = { Q1: 4, Q2: 3, Q3: 2, Q4: 1 };

function useEChart(
  ref: React.RefObject<HTMLDivElement | null>,
  option: echarts.EChartsOption | null,
) {
  useEffect(() => {
    if (!ref.current || !option) return;
    const container = ref.current;
    const chart = echarts.init(container);
    chart.setOption(option);
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(container);
    const onResize = () => chart.resize();
    window.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      chart.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [option]);
}

export const SJRChart: React.FC<{ data: RevistaMetricaAnual[] }> = ({
  data,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const sorted = [...data]
    .sort((a, b) => a.anio - b.anio)
    .filter((d) => d.sjr != null);

  const option: echarts.EChartsOption | null =
    sorted.length === 0
      ? null
      : {
          tooltip: {
            trigger: "axis",
            backgroundColor: "rgba(31,41,55,0.95)",
            borderColor: "#4b5563",
            textStyle: { color: "#f3f4f6", fontSize: 12 },
            formatter: (params: any) => {
              const p = Array.isArray(params) ? params[0] : params;
              return `<div style="font-weight:bold;color:#93C5FD;margin-bottom:4px">Año: ${p.axisValue}</div><div>SJR: <strong>${Number(p.value).toFixed(3)}</strong></div>`;
            },
          },
          grid: {
            top: 20,
            left: 50,
            right: 30,
            bottom: 40,
            containLabel: true,
          },
          xAxis: {
            type: "category",
            data: sorted.map((d) => d.anio),
            axisLabel: { color: "#6b7280", fontSize: 11 },
            axisLine: { lineStyle: { color: "#d1d5db" } },
          },
          yAxis: {
            type: "value",
            axisLabel: {
              color: "#3B82F6",
              fontSize: 11,
              formatter: (v: number) => v.toFixed(2),
            },
            axisLine: { lineStyle: { color: "#3B82F6" } },
            splitLine: { lineStyle: { color: "#e5e7eb", type: "dashed" } },
          },
          series: [
            {
              type: "line",
              data: sorted.map((d) => d.sjr!),
              smooth: true,
              symbol: "circle",
              symbolSize: 7,
              itemStyle: {
                color: "#3B82F6",
                borderColor: "#fff",
                borderWidth: 2,
              },
              lineStyle: { color: "#3B82F6", width: 2.5 },
              areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: "rgba(59,130,246,0.25)" },
                  { offset: 1, color: "rgba(59,130,246,0.02)" },
                ]),
              },
              label: {
                show: true,
                position: "top",
                fontSize: 11,
                fontWeight: "bold" as const,
                color: "#1E40AF",
                formatter: (p: any) => Number(p.value).toFixed(3),
              },
            },
          ],
          toolbox: {
            show: true,
            right: 10,
            top: 5,
            feature: { saveAsImage: { title: "Guardar", pixelRatio: 2 } },
          },
        };

  useEChart(ref, option);

  if (!option)
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center justify-center h-64 text-slate-400 text-sm">
        Sin datos de SJR disponibles
      </div>
    );

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="px-4 pt-4 pb-1">
        <p
          className="text-sm font-bold"
          style={{ color: "#1E3A8A", fontFamily: "'Fira Code', monospace" }}
        >
          Evolución SJR
        </p>
      </div>
      <div ref={ref} style={{ height: 280, width: "100%" }} />
    </div>
  );
};

/**
 * Heatmap Cuartil × Año × Categoría (área de conocimiento).
 * - eje X = años disponibles (orden ascendente)
 * - eje Y = categorías únicas (orden alfabético)
 * - celda = cuartil de esa categoría en ese año, coloreado por Q
 */
export const CuartilChart: React.FC<{ data: RevistaMetricaAnual[] }> = ({
  data,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  // Build lookup categoria -> año -> cuartil
  const sortedYears = [...data]
    .sort((a, b) => a.anio - b.anio)
    .map((d) => d.anio);
  const lookup = new Map<string, Map<number, string>>();
  for (const m of data) {
    const cats = Array.isArray(m.categorias) ? m.categorias : [];
    for (const c of cats) {
      if (!c?.categoria || !c?.cuartil) continue;
      const inner = lookup.get(c.categoria) ?? new Map<number, string>();
      inner.set(m.anio, c.cuartil.toUpperCase());
      lookup.set(c.categoria, inner);
    }
  }
  const categorias = Array.from(lookup.keys()).sort((a, b) =>
    a.localeCompare(b),
  );

  // Triplete plano [xIdx, yIdx, cuartilNum]. visualMap mapea num→color.
  const points: Array<[number, number, number]> = [];
  categorias.forEach((cat, yIdx) => {
    sortedYears.forEach((year, xIdx) => {
      const q = lookup.get(cat)?.get(year);
      if (q && CUARTIL_NUM[q]) {
        points.push([xIdx, yIdx, CUARTIL_NUM[q]]);
      }
    });
  });

  const numToQ = (n: number): string =>
    n === 4 ? "Q1" : n === 3 ? "Q2" : n === 2 ? "Q3" : n === 1 ? "Q4" : "";

  const empty = categorias.length === 0 || sortedYears.length === 0;
  const chartHeight = empty
    ? 280
    : Math.max(220, Math.min(720, categorias.length * 28 + 60));

  const option: echarts.EChartsOption | null = empty
    ? null
    : {
        tooltip: {
          backgroundColor: "rgba(31,41,55,0.95)",
          borderColor: "#4b5563",
          textStyle: { color: "#f3f4f6", fontSize: 12 },
          formatter: (p: unknown) => {
            const arr = (p as { data: [number, number, number] }).data;
            const [x, y, n] = arr;
            const q = numToQ(n);
            const col = CUARTIL_COLOR[q] ?? "#94A3B8";
            return (
              `<div style="font-weight:bold;color:#93C5FD;margin-bottom:4px">${categorias[y]}</div>` +
              `<div>Año: <strong>${sortedYears[x]}</strong></div>` +
              `<div>Cuartil: <strong style="color:${col}">${q}</strong></div>`
            );
          },
        },
        grid: { top: 20, left: 10, right: 30, bottom: 20, containLabel: true },
        xAxis: {
          type: "category",
          data: sortedYears.map(String),
          splitArea: { show: true },
          axisLabel: { color: "#6b7280", fontSize: 11 },
          axisLine: { lineStyle: { color: "#d1d5db" } },
        },
        yAxis: {
          type: "category",
          data: categorias,
          splitArea: { show: true },
          axisLabel: {
            color: "#475569",
            fontSize: 11,
            width: 240,
            overflow: "truncate",
          },
          axisLine: { lineStyle: { color: "#d1d5db" } },
        },
        visualMap: {
          type: "piecewise",
          show: false,
          min: 1,
          max: 4,
          pieces: [
            { min: 3.5, max: 4.5, label: "Q1", color: CUARTIL_COLOR.Q1 },
            { min: 2.5, max: 3.5, label: "Q2", color: CUARTIL_COLOR.Q2 },
            { min: 1.5, max: 2.5, label: "Q3", color: CUARTIL_COLOR.Q3 },
            { min: 0.5, max: 1.5, label: "Q4", color: CUARTIL_COLOR.Q4 },
          ],
        },
        series: [
          {
            type: "heatmap",
            data: points,
            label: {
              show: true,
              formatter: (p: unknown) => {
                const n = (p as { data: [number, number, number] }).data[2];
                return numToQ(n);
              },
              color: "#fff",
              fontSize: 11,
              fontWeight: "bold" as const,
            },
            itemStyle: { borderColor: "#fff", borderWidth: 2 },
            emphasis: {
              itemStyle: { shadowBlur: 8, shadowColor: "rgba(0,0,0,0.35)" },
            },
          },
        ],
        toolbox: {
          show: true,
          right: 10,
          top: 5,
          feature: { saveAsImage: { title: "Guardar", pixelRatio: 2 } },
        },
      };

  useEChart(ref, option);

  if (empty)
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center justify-center h-64 text-slate-400 text-sm">
        Sin datos de cuartil por categoría
      </div>
    );

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="px-4 pt-4 pb-1 flex items-center justify-between">
        <p
          className="text-sm font-bold"
          style={{ color: "#1E3A8A", fontFamily: "'Fira Code', monospace" }}
        >
          Cuartil por categoría y año
        </p>
        <span
          className="text-[10px] font-semibold uppercase tracking-wider"
          style={{ color: "#94A3B8" }}
        >
          {categorias.length} categorías · {sortedYears.length} años
        </span>
      </div>
      <div ref={ref} style={{ height: chartHeight, width: "100%" }} />
      <div className="flex items-center justify-center gap-4 pb-3 pt-1">
        {(["Q1", "Q2", "Q3", "Q4"] as const).map((q) => (
          <span
            key={q}
            className="inline-flex items-center gap-1.5 text-xs font-bold"
            style={{ color: "#475569" }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: 3,
                background: CUARTIL_COLOR[q],
                display: "inline-block",
                boxShadow: "0 0 0 1px rgba(15,23,42,0.08)",
              }}
            />
            {q}
          </span>
        ))}
      </div>
    </div>
  );
};

export const DocsChart: React.FC<{ data: RevistaMetricaAnual[] }> = ({
  data,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const sorted = [...data]
    .sort((a, b) => a.anio - b.anio)
    .filter((d) => d.total_docs != null);

  const option: echarts.EChartsOption | null =
    sorted.length === 0
      ? null
      : {
          tooltip: {
            trigger: "axis",
            backgroundColor: "rgba(31,41,55,0.95)",
            borderColor: "#4b5563",
            textStyle: { color: "#f3f4f6", fontSize: 12 },
            formatter: (params: any) => {
              if (!Array.isArray(params)) return "";
              let html = `<div style="font-weight:bold;color:#93C5FD;margin-bottom:4px">Año: ${params[0].axisValue}</div>`;
              params.forEach((p: any) => {
                html += `<div><span style="color:${p.color}">● </span>${p.seriesName}: <strong>${p.value}</strong></div>`;
              });
              return html;
            },
          },
          legend: {
            data: ["Documentos", "Citas (3a)"],
            top: 5,
            textStyle: { color: "#6b7280", fontSize: 11 },
          },
          grid: {
            top: 55,
            left: 50,
            right: 60,
            bottom: 40,
            containLabel: true,
          },
          xAxis: {
            type: "category",
            data: sorted.map((d) => d.anio),
            axisLabel: { color: "#6b7280", fontSize: 11 },
            axisLine: { lineStyle: { color: "#d1d5db" } },
          },
          yAxis: [
            {
              type: "value",
              name: "Docs",
              axisLabel: { color: "#3e67ee", fontSize: 11 },
              axisLine: { lineStyle: { color: "#a0b6ff" } },
              splitLine: { lineStyle: { color: "#e5e7eb", type: "dashed" } },
            },
            {
              type: "value",
              name: "Citas",
              position: "right",
              axisLabel: { color: "#e9b8b8", fontSize: 11 },
              axisLine: { lineStyle: { color: "#140b0b" } },
              splitLine: { show: false },
            },
          ],
          series: [
            {
              name: "Documentos",
              type: "bar",
              yAxisIndex: 0,
              data: sorted.map((d) => d.total_docs!),
              barMaxWidth: 40,
              itemStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: "#3B82F6" },
                  { offset: 1, color: "#1E40AF" },
                ]),
                borderRadius: [4, 4, 0, 0],
              },
              label: {
                show: true,
                position: "top",
                fontSize: 11,
                fontWeight: "bold",
                color: "#1E40AF",
              },
            },
            {
              name: "Citas (3a)",
              type: "line",
              yAxisIndex: 1,
              data: sorted.map((d) => d.total_citas_3years ?? 0),
              smooth: true,
              symbol: "circle",
              symbolSize: 6,
              itemStyle: {
                color: "#EF4444",
                borderColor: "#fff",
                borderWidth: 2,
              },
              lineStyle: { color: "#EF4444", width: 2 },
              areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: "rgba(239,68,68,0.15)" },
                  { offset: 1, color: "rgba(239,68,68,0.01)" },
                ]),
              },
            },
          ],
          toolbox: {
            show: true,
            right: 10,
            top: 5,
            feature: { saveAsImage: { title: "Guardar", pixelRatio: 2 } },
          },
        };

  useEChart(ref, option);

  if (!option)
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center justify-center h-64 text-slate-400 text-sm">
        Sin datos de documentos disponibles
      </div>
    );

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="px-4 pt-4 pb-1">
        <p
          className="text-sm font-bold"
          style={{ color: "#1E3A8A", fontFamily: "'Fira Code', monospace" }}
        >
          Producción y Citas
        </p>
      </div>
      <div ref={ref} style={{ height: 320, width: "100%" }} />
    </div>
  );
};
