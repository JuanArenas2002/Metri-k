/**
 * External platform base URLs — sourced from .env
 * Change the values in .env to update all links across the app.
 */

const ORCID_BASE          = import.meta.env.VITE_ORCID_BASE_URL          ?? 'https://orcid.org';
const SCOPUS_BASE         = import.meta.env.VITE_SCOPUS_BASE_URL          ?? 'https://www.scopus.com/authid/detail.uri?authorId=';
const WOS_BASE            = import.meta.env.VITE_WOS_BASE_URL             ?? 'https://www.webofscience.com/wos/author/record/';
const CVLAC_BASE          = import.meta.env.VITE_CVLAC_BASE_URL           ?? 'https://scienti.minciencias.gov.co/cvlac/visualizador/generarCurriculoCv.do?cod_rh=';
const OPENALEX_BASE       = import.meta.env.VITE_OPENALEX_BASE_URL        ?? 'https://openalex.org';
const GOOGLE_SCHOLAR_BASE = import.meta.env.VITE_GOOGLE_SCHOLAR_BASE_URL  ?? 'https://scholar.google.com/citations?user=';

/**
 * Build a full profile URL for each platform given its ID.
 * Returns null if the id is falsy.
 */
export const platformUrl = {
  orcid: (id?: string | null): string | null => {
    if (!id) return null;
    return id.startsWith('http') ? id : `${ORCID_BASE}/${id}`;
  },

  scopus: (id?: string | null): string | null => {
    if (!id) return null;
    return `${SCOPUS_BASE}${id}`;
  },

  wos: (id?: string | null): string | null => {
    if (!id) return null;
    return `${WOS_BASE}${id}`;
  },

  cvlac: (id?: string | null): string | null => {
    if (!id) return null;
    return `${CVLAC_BASE}${id}`;
  },

  openalex: (id?: string | null): string | null => {
    if (!id) return null;
    return id.startsWith('http') ? id : `${OPENALEX_BASE}/${id}`;
  },

  googleScholar: (id?: string | null): string | null => {
    if (!id) return null;
    return `${GOOGLE_SCHOLAR_BASE}${id}`;
  },
} as const;
