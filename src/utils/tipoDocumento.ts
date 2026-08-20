/**
 * Etiquetas en español para `canonical_publications.publication_type`.
 *
 * El backend normaliza el tipo a un conjunto cerrado en mayúsculas y en inglés
 * (migración v12). Es el TIPO DE DOCUMENTO — no confundir con el
 * `product_type` de GrupLAC, que dice dónde se publicó ("Publicado en revista
 * especializada") y no qué es.
 */
const ETIQUETAS: Record<string, string> = {
  ARTICLE: 'Artículo',
  REVIEW: 'Revisión',
  'CONFERENCE PAPER': 'Ponencia',
  'CONFERENCE ABSTRACT': 'Resumen de congreso',
  'BOOK CHAPTER': 'Capítulo de libro',
  BOOK: 'Libro',
  PREPRINT: 'Preprint',
  EDITORIAL: 'Editorial',
  LETTER: 'Carta',
  NOTE: 'Nota',
  ERRATUM: 'Fe de erratas',
  RETRACTED: 'Retractado',
  DATASET: 'Conjunto de datos',
  OTHER: 'Otro',
};

/** Etiqueta legible. Un tipo desconocido se devuelve tal cual, no se oculta. */
export function etiquetaTipoDocumento(tipo?: string | null): string {
  if (!tipo) return '';
  return ETIQUETAS[tipo.toUpperCase()] ?? tipo;
}
