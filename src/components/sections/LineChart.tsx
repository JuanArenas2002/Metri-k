import React, { useMemo } from 'react';
import type { LineChartPoint } from '../../types';

interface LineChartProps {
  title: string;
  subtitle?: string;
  data: LineChartPoint[];
  isLoading?: boolean;
}

/**
 * LineChart — Colciencias category trajectory.
 *
 * Y-axis is the category ladder (A1 at the top → D at the bottom).
 * X-axis is years. The line connects (year, max-category) per year.
 *
 * When data is insufficient (< 2 unique years), renders a sample curve
 * so the layout doesn't collapse.
 */

const CATEGORY_LADDER = ['A1', 'A', 'B', 'C', 'D'] as const;
type Category = (typeof CATEGORY_LADDER)[number];

const VIEW = { w: 520, h: 200, pad: { l: 40, r: 12, t: 18, b: 16 } } as const;

function categoryToY(cat: string): number {
  const i = CATEGORY_LADDER.indexOf(cat as Category);
  if (i === -1) return VIEW.h - VIEW.pad.b; // unknown → bottom
  const range = VIEW.h - VIEW.pad.t - VIEW.pad.b;
  return VIEW.pad.t + (i / (CATEGORY_LADDER.length - 1)) * range;
}

const LineChart: React.FC<LineChartProps> = ({ title, subtitle, data, isLoading = false }) => {
  const series = useMemo(() => {
    // Reduce to (year → best category that year)
    const byYear = new Map<string, Category>();
    for (const point of data) {
      const cat = point.category as Category;
      if (!CATEGORY_LADDER.includes(cat)) continue;
      const existing = byYear.get(point.year);
      if (!existing || CATEGORY_LADDER.indexOf(cat) < CATEGORY_LADDER.indexOf(existing)) {
        byYear.set(point.year, cat);
      }
    }
    return Array.from(byYear.entries())
      .map(([year, cat]) => ({ year, category: cat }))
      .sort((a, b) => a.year.localeCompare(b.year));
  }, [data]);

  // Either real data or a tasteful placeholder curve
  const hasData = series.length >= 2;

  const points = useMemo(() => {
    if (!hasData) {
      // Smooth placeholder: D → C → B → A → A1 over 5 fake years
      return CATEGORY_LADDER
        .slice()
        .reverse()
        .map((cat, i, arr) => ({
          x: VIEW.pad.l + (i / (arr.length - 1)) * (VIEW.w - VIEW.pad.l - VIEW.pad.r),
          y: categoryToY(cat),
          year: `${2020 + i}`,
          category: cat,
        }));
    }
    const xRange = VIEW.w - VIEW.pad.l - VIEW.pad.r;
    return series.map((s, i) => ({
      x: VIEW.pad.l + (i / Math.max(1, series.length - 1)) * xRange,
      y: categoryToY(s.category),
      year: s.year,
      category: s.category,
    }));
  }, [hasData, series]);

  // Smooth path via simple cubic-Bezier interpolation
  const pathD = useMemo(() => buildSmoothPath(points), [points]);
  const areaD = useMemo(
    () =>
      pathD && points.length > 0
        ? `${pathD} L ${points[points.length - 1].x} ${VIEW.h - VIEW.pad.b} L ${points[0].x} ${VIEW.h - VIEW.pad.b} Z`
        : '',
    [pathD, points],
  );

  if (isLoading) {
    return (
      <div className="card p-5 lg:p-6">
        <div className="h-5 w-1/2 rounded shimmer mb-2" />
        <div className="h-3 w-1/3 rounded shimmer mb-7" />
        <div className="h-56 rounded-lg shimmer" />
      </div>
    );
  }

  // Y-axis grid lines — one per category
  const gridYs = CATEGORY_LADDER.map((cat) => ({ cat, y: categoryToY(cat) }));

  return (
    <div className="card p-5 lg:p-6">
      {/* Header */}
      <div className="mb-5">
        <h4
          className="text-base font-semibold tracking-tight text-text"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {title}
        </h4>
        {subtitle && <p className="text-xs mt-0.5 text-text-muted">{subtitle}</p>}
      </div>

      {/* Chart */}
      <div className="relative">
        <svg
          viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
          preserveAspectRatio="none"
          className="w-full"
          style={{ height: '220px' }}
        >
          <defs>
            <linearGradient id="lc-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Y grid */}
          {gridYs.map((g) => (
            <g key={g.cat}>
              <line
                x1={VIEW.pad.l}
                x2={VIEW.w - VIEW.pad.r}
                y1={g.y}
                y2={g.y}
                stroke="var(--chart-grid)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <text
                x={VIEW.pad.l - 8}
                y={g.y + 3}
                textAnchor="end"
                fontSize="10"
                fontFamily="var(--font-mono)"
                fill="var(--color-text-faint)"
              >
                {g.cat}
              </text>
            </g>
          ))}

          {/* Area */}
          {areaD && <path d={areaD} fill="url(#lc-area)" />}

          {/* Line */}
          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke="var(--chart-1)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Points */}
          {points.map((p, i) => (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y}
                r="4.5"
                fill="var(--color-surface)"
                stroke="var(--chart-1)"
                strokeWidth="2"
              />
            </g>
          ))}

          {/* X-axis year labels */}
          {points.map((p, i) => (
            <text
              key={i}
              x={p.x}
              y={VIEW.h - 2}
              textAnchor="middle"
              fontSize="10"
              fontFamily="var(--font-mono)"
              fill="var(--color-text-muted)"
            >
              {p.year}
            </text>
          ))}
        </svg>

        {/* Empty-data hint badge */}
        {!hasData && (
          <span
            className="pill absolute top-2 right-2 text-2xs"
            title="Visualización con datos de muestra"
          >
            <span className="dot" style={{ background: 'var(--color-warning)' }} />
            Muestra
          </span>
        )}
      </div>
    </div>
  );
};

/* ── Smooth path (Catmull-Rom → Bezier) ──────────────────────────────── */

function buildSmoothPath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;

  const d: string[] = [`M ${pts[0].x} ${pts[0].y}`];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const t = 0.25;
    const cp1x = p1.x + (p2.x - p0.x) * t;
    const cp1y = p1.y + (p2.y - p0.y) * t;
    const cp2x = p2.x - (p3.x - p1.x) * t;
    const cp2y = p2.y - (p3.y - p1.y) * t;
    d.push(`C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`);
  }
  return d.join(' ');
}

export default LineChart;
