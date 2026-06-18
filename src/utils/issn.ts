/** Utilidades de ISSN para revistas. */

function validIssn(v?: string): string {
  if (!v) return '';
  const t = v.trim();
  return t === '-' || t.toLowerCase() === 'n/a' || t === '' ? '' : t;
}

/** Devuelve el primer ISSN válido (impreso o electrónico) o cadena vacía. */
export function extractIssn(r: { issn_print?: string; eissn?: string }): string {
  return validIssn(r.issn_print) || validIssn(r.eissn) || '';
}
