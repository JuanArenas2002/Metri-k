import React from 'react';
import { Card } from '@juanarenas31/metrik-ui';

export interface BreakdownItem {
  label: string;
  value: number;
  /** Texto pequeño a la derecha del valor, p. ej. "346 avalados". */
  hint?: string;
}

interface Props {
  title: string;
  subtitle?: string;
  /** Texto a la derecha de la cabecera: total, rango de años… */
  meta?: string;
  items: BreakdownItem[];
  isLoading?: boolean;
  emptyText?: string;
  /** Cuántas filas antes de cortar. El resto se resume en una línea. */
  maxItems?: number;
}

/**
 * Lista de barras horizontales para un desglose (tipo de producto, categoría…).
 *
 * Barras en CSS y no en ECharts a propósito: son pocas filas con etiquetas
 * largas — una lista se lee mejor que un gráfico y no cuesta otro canvas.
 *
 * Color único: estos desgloses ya vienen ordenados por cantidad y colorear
 * cada fila sugeriría una agrupación que no existe.
 */
const BreakdownCard: React.FC<Props> = ({
  title,
  subtitle,
  meta,
  items,
  isLoading,
  emptyText = 'Sin datos.',
  maxItems = 8,
}) => {
  const visibles = items.slice(0, maxItems);
  const resto = items.slice(maxItems);
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <Card className="p-6">
      <div className="flex justify-between items-start gap-3 mb-4">
        <div>
          <h3 className="font-semibold text-base text-fg tracking-tight font-display">{title}</h3>
          {subtitle && <p className="text-xs text-fg-muted mt-0.5">{subtitle}</p>}
        </div>
        {meta && (
          <span className="text-xs tabular-nums font-mono text-fg-muted flex-shrink-0">{meta}</span>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-8 rounded shimmer" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="text-sm text-fg-muted py-6 text-center">{emptyText}</p>
      ) : (
        <>
          <ul className="space-y-2.5">
            {visibles.map((it) => (
              <li key={it.label}>
                <div className="flex items-baseline justify-between gap-3 mb-1">
                  <span className="text-xs text-fg truncate" title={it.label}>
                    {it.label}
                  </span>
                  <span className="text-xs tabular-nums font-mono text-fg-muted flex-shrink-0">
                    {it.hint && <span className="mr-2 text-fg-subtle">{it.hint}</span>}
                    {it.value}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-surface-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${(it.value / max) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
          {resto.length > 0 && (
            <p className="text-xs text-fg-subtle mt-3">
              +{resto.length} tipo{resto.length === 1 ? '' : 's'} más,{' '}
              {resto.reduce((s, r) => s + r.value, 0)} producto
              {resto.reduce((s, r) => s + r.value, 0) === 1 ? '' : 's'}
            </p>
          )}
        </>
      )}
    </Card>
  );
};

export default BreakdownCard;
