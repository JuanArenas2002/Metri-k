/**
 * Constantes de categorías Minciencias.
 * Orden visual: de mayor a menor mérito (A1 → Reconocido).
 */

export const CATEGORIA_ORDER = ['A1', 'A', 'B', 'C', 'D', 'Reconocido'] as const;
export type CategoriaKnown = (typeof CATEGORIA_ORDER)[number];

/** Mapeo ordinal para series temporales: A1=5 alto, Reconocido=0 bajo. */
export const CATEGORIA_ORDINAL: Record<string, number> = {
  A1: 5,
  A: 4,
  B: 3,
  C: 2,
  D: 1,
  Reconocido: 0,
};

export const ORDINAL_TO_CATEGORIA: Record<number, string> = {
  5: 'A1',
  4: 'A',
  3: 'B',
  2: 'C',
  1: 'D',
  0: 'Reconocido',
};

/** Tono semántico de Badge por categoría (paleta Metrik UI). */
export type BadgeTone = 'primary' | 'success' | 'accent' | 'warning' | 'danger' | 'neutral';

export const CATEGORIA_TONE: Record<string, BadgeTone> = {
  A1: 'primary',
  A: 'success',
  B: 'accent',
  C: 'warning',
  D: 'danger',
  Reconocido: 'neutral',
};

/** Color de relleno para charts. Rampas primitivas Metrik, theme-independent. */
export const CATEGORIA_COLOR: Record<string, string> = {
  A1: 'var(--metrik-teal-600)',
  A: 'var(--metrik-teal-500)',
  B: 'var(--metrik-coral-500)',
  C: 'var(--metrik-amber-500)',
  D: 'var(--metrik-coral-700)',
  Reconocido: 'var(--metrik-slate-400)',
};

/** Devuelve las categorías presentes en `data` ordenadas por mérito (A1 primero). */
export function categoriasOrdenadas(cats: Iterable<string>): string[] {
  const set = new Set(cats);
  const conocidas = CATEGORIA_ORDER.filter((c) => set.has(c));
  const otras = Array.from(set)
    .filter((c) => !CATEGORIA_ORDER.includes(c as CategoriaKnown))
    .sort();
  return [...conocidas, ...otras];
}

/** Ordinal o null si la categoría no está mapeada. */
export function categoriaOrdinal(cat: string): number | null {
  return cat in CATEGORIA_ORDINAL ? CATEGORIA_ORDINAL[cat] : null;
}
