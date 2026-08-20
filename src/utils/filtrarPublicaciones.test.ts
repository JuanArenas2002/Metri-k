import { describe, it, expect } from 'vitest';
import { aplicarFiltro, FILTRO_VACIO } from './filtrarPublicaciones';
import type { PublicationRead } from '../types';

const pub = (p: Partial<PublicationRead>): PublicationRead =>
  ({ id: 1, title: 't', citation_count: 0, ...p }) as PublicationRead;

const datos = [
  pub({ id: 1, publication_year: 2020, publication_type: 'BOOK CHAPTER', gruplac_product_type: 'Capítulo de libro', gruplac_avalado: true, doi: '10.1/a', nme_categoria_pd: 'Con Calidad A1' }),
  pub({ id: 2, publication_year: 2024, publication_type: 'ARTICLE', gruplac_product_type: 'Publicado en revista especializada', gruplac_avalado: false }),
  // Sin dato de GrupLAC: no está en la extracción.
  pub({ id: 3, publication_year: 2024, publication_type: 'ARTICLE' }),
];

describe('aplicarFiltro', () => {
  it('sin filtros no descarta nada', () => {
    expect(aplicarFiltro(datos, FILTRO_VACIO)).toHaveLength(3);
  });

  it('filtra por rango de años, inclusive en los extremos', () => {
    expect(aplicarFiltro(datos, { ...FILTRO_VACIO, anioDesde: '2024' }).map((p) => p.id)).toEqual([2, 3]);
    expect(aplicarFiltro(datos, { ...FILTRO_VACIO, anioHasta: '2020' }).map((p) => p.id)).toEqual([1]);
  });

  it('el tipo filtra por tipo de DOCUMENTO, no por el product_type de GrupLAC', () => {
    // La #1 es 'Capítulo de libro' en GrupLAC pero BOOK CHAPTER como documento.
    expect(aplicarFiltro(datos, { ...FILTRO_VACIO, tipo: 'BOOK CHAPTER' }).map((p) => p.id)).toEqual([1]);
    expect(aplicarFiltro(datos, { ...FILTRO_VACIO, tipo: 'ARTICLE' }).map((p) => p.id)).toEqual([2, 3]);
    // 'Publicado en revista especializada' no es un tipo de documento.
    expect(aplicarFiltro(datos, { ...FILTRO_VACIO, tipo: 'Publicado en revista especializada' })).toEqual([]);
  });

  it('filtra por DOI y por categoría', () => {
    expect(aplicarFiltro(datos, { ...FILTRO_VACIO, conDoi: 'si' }).map((p) => p.id)).toEqual([1]);
    expect(aplicarFiltro(datos, { ...FILTRO_VACIO, conDoi: 'no' }).map((p) => p.id)).toEqual([2, 3]);
    expect(aplicarFiltro(datos, { ...FILTRO_VACIO, categoria: 'Con Calidad A1' }).map((p) => p.id)).toEqual([1]);
  });

  it('combina condiciones con AND', () => {
    const r = aplicarFiltro(datos, { ...FILTRO_VACIO, anioDesde: '2024', conDoi: 'no' });
    expect(r.map((p) => p.id)).toEqual([2, 3]);
  });
});
