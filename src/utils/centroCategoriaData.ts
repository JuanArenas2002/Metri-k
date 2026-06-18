import { CATEGORIA_COLOR, categoriasOrdenadas } from '../constants/categorias';
import type { CentroGrupo } from '../types';

const SIN_CLASIFICAR = 'Sin clasificar';
const COLOR_FALLBACK = 'var(--metrik-slate-400)';

/** Punto de datos para el gráfico de grupos por categoría de un centro. */
export interface CentroCategoriaDatum {
  categoria: string;
  count: number;
  color: string;
}

/**
 * Agrupa los grupos de un centro por clasificación Minciencias, los ordena por
 * el orden de dominio (A1, A, B, …; "Sin clasificar" al final) y les asigna su
 * color. Función pura (sin React) → testeable y separada del render.
 */
export function buildCentroCategoriaData(grupos: CentroGrupo[]): CentroCategoriaDatum[] {
  const counts = grupos.reduce<Record<string, number>>((acc, g) => {
    const cat = g.clasificacion ?? SIN_CLASIFICAR;
    acc[cat] = (acc[cat] ?? 0) + 1;
    return acc;
  }, {});

  const ordered = categoriasOrdenadas(Object.keys(counts).filter((cat) => cat !== SIN_CLASIFICAR));
  if (counts[SIN_CLASIFICAR]) ordered.push(SIN_CLASIFICAR);

  return ordered.map((cat) => ({
    categoria: cat,
    count: counts[cat],
    color: CATEGORIA_COLOR[cat] ?? COLOR_FALLBACK,
  }));
}
