import type { PublicationRead } from '../types';

/**
 * Filtro avanzado de la tabla de publicaciones. Lógica pura, fuera del
 * componente: se prueba sin montar React (ver aplicarFiltro.test.ts).
 */
export interface FiltroPublicaciones {
  anioDesde: string;
  anioHasta: string;
  /** publication_type crudo (ARTICLE, BOOK CHAPTER…), no la etiqueta. */
  tipo: string;
  categoria: string;
  /** '' todos · 'si' · 'no' */
  conDoi: string;
}

export const FILTRO_VACIO: FiltroPublicaciones = {
  anioDesde: '',
  anioHasta: '',
  tipo: '',
  categoria: '',
  conDoi: '',
};

/** Aplica el filtro. Fuera del componente para poder probarlo sin montar React. */
export function aplicarFiltro(
  pubs: PublicationRead[],
  f: FiltroPublicaciones,
): PublicationRead[] {
  const desde = f.anioDesde ? Number(f.anioDesde) : null;
  const hasta = f.anioHasta ? Number(f.anioHasta) : null;
  return pubs.filter((p) => {
    const anio = p.publication_year ?? null;
    if (desde !== null && (anio === null || anio < desde)) return false;
    if (hasta !== null && (anio === null || anio > hasta)) return false;
    if (f.tipo && (p.publication_type ?? '') !== f.tipo) return false;
    // Misma fuente que la columna: oficial, y si no la proyectada.
    if (f.categoria && (p.nme_categoria_pd ?? p.categoria_proyectada ?? '') !== f.categoria)
      return false;
    if (f.conDoi === 'si' && !p.doi) return false;
    if (f.conDoi === 'no' && p.doi) return false;
    return true;
  });
}
