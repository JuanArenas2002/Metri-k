import type { BadgeProps } from '@juanarenas31/metrik-ui';

/**
 * Escalera ordinal de categorías Minciencias para investigadores.
 * Compartido entre el listado de integrantes y el gráfico de historial.
 */

export const NIVEL_LABELS = ['No clasificado', 'Junior', 'Asociado', 'Senior', 'Emérito'];

// Nivel ordinal → tono del badge (mejor categoría = tono más fuerte).
export const NIVEL_TONE: Array<NonNullable<BadgeProps['tone']>> = [
  'neutral',
  'neutral',
  'accent',
  'primary',
  'success',
];

const CATEGORIA_NIVEL: Record<string, number> = {
  'no clasificado': 0,
  'investigador junior': 1,
  'investigador asociado': 2,
  'investigador senior': 3,
  'investigador emerito': 4,
};

export function normalizaCategoria(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // quita tildes (Sénior → senior)
    .replace(/\s*\([^)]*\)/g, '') // quita sufijo de CvLAC "(is)", "(ij)", "(ia)"…
    .trim();
}

/** Categoría (tolerante a tildes/mayúsculas) → nivel ordinal. Desconocida → 0 + warning. */
export function nivelDeCategoria(categoria: string): number {
  const key = normalizaCategoria(categoria);
  if (key in CATEGORIA_NIVEL) return CATEGORIA_NIVEL[key];
  const match = Object.entries(CATEGORIA_NIVEL).find(([k]) =>
    key.includes(k.replace('investigador ', '')),
  );
  if (match) return match[1];
  console.warn('[categoria-minciencias] categoría desconocida:', categoria);
  return 0;
}

export function toneDeCategoria(categoria: string): NonNullable<BadgeProps['tone']> {
  return NIVEL_TONE[nivelDeCategoria(categoria)] ?? 'neutral';
}

/**
 * Forma corta para badges compactos:
 *   "Investigador Senior (IS)" → "Senior"
 *   "Investigador Junior"      → "Junior"
 *   "No clasificado"           → "No clasificado"
 */
export function categoriaCorta(categoria: string): string {
  return categoria
    .replace(/\s*\([^)]*\)\s*$/, '') // quita sufijo "(IS)"
    .replace(/^Investigador\s+/i, '') // quita prefijo "Investigador "
    .trim();
}
