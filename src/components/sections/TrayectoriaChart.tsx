import React, { useMemo } from 'react';
import { Badge } from '@juanarenas31/metrik-ui';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CATEGORIA_ORDINAL,
  CATEGORIA_TONE,
  ORDINAL_TO_CATEGORIA,
} from '../../constants/categorias';

/** Forma mínima que necesita el chart. Tanto `TrayectoriaPunto` (endpoint
 *  /gruplac/grupos/{...}/historial) como `HistorialRow` (endpoint
 *  /gruplac/historial) la satisfacen. */
export interface TrayectoriaPoint {
  convocatoria_id: number;
  numero: number;
  anio: number;
  convocatoria: string;
  categoria: string;
}

interface Props {
  points: TrayectoriaPoint[];
  height?: number;
  /** Texto si no hay datos. */
  emptyMessage?: string;
}

const TrayectoriaChart: React.FC<Props> = ({
  points,
  height = 280,
  emptyMessage = 'Sin historial disponible para este grupo.',
}) => {
  const sorted = useMemo(
    () => [...points].sort((a, b) => a.anio - b.anio || a.numero - b.numero),
    [points],
  );

  const data = useMemo(
    () =>
      sorted.map((p) => ({
        label: `${p.numero}·${p.anio}`,
        ordinal: CATEGORIA_ORDINAL[p.categoria] ?? null,
        categoria: p.categoria,
      })),
    [sorted],
  );

  if (sorted.length === 0) {
    return <p className="text-sm text-fg-muted py-8 text-center">{emptyMessage}</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {sorted.map((p) => (
          <Badge
            key={p.convocatoria_id}
            tone={CATEGORIA_TONE[p.categoria] ?? 'neutral'}
            size="sm"
          >
            {p.numero}·{p.anio}: {p.categoria}
          </Badge>
        ))}
      </div>
      <div className="w-full" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 16, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--metrik-border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={6}
              tick={{ fill: 'var(--metrik-fg-muted)', fontSize: 11 }}
            />
            <YAxis
              type="number"
              domain={[0, 5]}
              ticks={[0, 1, 2, 3, 4, 5]}
              tickFormatter={(v: number) => ORDINAL_TO_CATEGORIA[v] ?? ''}
              tickLine={false}
              axisLine={false}
              width={70}
              tick={{ fill: 'var(--metrik-fg-muted)', fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--metrik-surface)',
                border: '1px solid var(--metrik-border)',
                borderRadius: 8,
                fontSize: 12,
              }}
              labelStyle={{ color: 'var(--metrik-fg)', fontWeight: 500 }}
              formatter={(_v: unknown, _n: unknown, p: { payload?: { categoria?: string } }) => [
                p?.payload?.categoria ?? '—',
                'Categoría',
              ]}
            />
            <Line
              type="stepAfter"
              dataKey="ordinal"
              stroke="var(--metrik-primary)"
              strokeWidth={2}
              dot={{ r: 4, fill: 'var(--metrik-primary)' }}
              activeDot={{ r: 6 }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TrayectoriaChart;
