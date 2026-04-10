import { useState, useCallback, useEffect, useRef } from 'react';
import { api } from '../services/api';

/**
 * Author type matching API response
 */
export interface Author {
  id: number;
  name: string;
  normalized_name: string;
  orcid?: string;
  openalex_id?: string;
  scopus_id?: string;
  wos_id?: string;
  cvlac_id?: string;
  google_scholar_id?: string | null;
  cedula?: string | null;
  is_institutional: boolean;
  pub_count: number;
  created_at: string;
  updated_at: string;
}

interface UseResearchersOptions {
  limit?: number;
}

const DEBOUNCE_MS = 350;

/**
 * Normalise a single raw API item into a typed Author.
 * Handles field name variations between /authors and /authors/search endpoints.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeAuthor(raw: any): Author {
  return {
    id:              raw.id,
    name:            raw.name ?? raw.full_name ?? '',
    normalized_name: raw.normalized_name ?? raw.normalizedName ?? raw.name ?? '',
    orcid:             raw.orcid ?? undefined,
    openalex_id:       raw.openalex_id ?? raw.openalexId ?? raw.openalex ?? undefined,
    scopus_id:         raw.scopus_id ?? raw.scopusId ?? raw.scopus ?? undefined,
    wos_id:            raw.wos_id ?? raw.wosId ?? raw.wos ?? undefined,
    cvlac_id:          raw.cvlac_id ?? raw.cvlacId ?? raw.cvlac ?? undefined,
    google_scholar_id: raw.google_scholar_id ?? raw.googleScholarId ?? null,
    cedula:            raw.cedula ?? null,
    is_institutional:  raw.is_institutional ?? raw.isInstitutional ?? raw.institutional ?? false,
    // pub_count might come under several names depending on the endpoint
    pub_count: raw.pub_count
      ?? raw.publication_count
      ?? raw.publications_count
      ?? raw.products_count
      ?? raw.total_publications
      ?? raw.pubCount
      ?? 0,
    created_at: raw.created_at ?? raw.createdAt ?? '',
    updated_at: raw.updated_at ?? raw.updatedAt ?? '',
  };
}

/**
 * Extract and normalise any API response shape into Author[]
 */
function extractAuthors(response: unknown): Author[] {
  let raw: unknown[] = [];

  if (Array.isArray(response)) {
    raw = response;
  } else if (response && typeof response === 'object') {
    const r = response as Record<string, unknown>;
    for (const key of ['data', 'results', 'items', 'authors']) {
      if (Array.isArray(r[key])) { raw = r[key] as unknown[]; break; }
    }
  }

  return raw.map(normalizeAuthor);
}

/**
 * useResearchers Hook
 * Manages researchers list with debounced quick-search
 * Uses /authors/search?q=...&limit=... when a query is provided,
 * falls back to /authors?limit=... for the initial load.
 */
export const useResearchers = (options?: UseResearchersOptions) => {
  const limit = options?.limit ?? 20;

  const [researchers, setResearchers] = useState<Author[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Low-level fetch ──────────────────────────────────────────────────────
  const doFetch = useCallback(async (q: string) => {
    setIsLoading(true);
    setError(null);
    try {
      let response: unknown;
      if (q.trim().length > 0) {
        response = await api.searchAuthors({ q: q.trim(), limit });
      } else {
        response = await api.getAuthors({ limit });
      }

      let authors = extractAuthors(response);

      // If the search endpoint returned authors without pub_count, enrich them
      // individually using getAuthorById (only for small result sets).
      const missing = authors.filter((a) => a.pub_count === 0);
      if (missing.length > 0 && missing.length === authors.length && missing.length <= 20) {
        const enriched = await Promise.allSettled(
          authors.map((a) => api.getAuthorById(a.id))
        );
        authors = authors.map((a, i) => {
          const result = enriched[i];
          if (result.status === 'fulfilled') {
            return normalizeAuthor({ ...a, ...result.value });
          }
          return a;
        });
      }

      setResearchers(authors);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar investigadores');
      setResearchers([]);
    } finally {
      setIsLoading(false);
    }
  }, [limit]);

  // ── Initial load ─────────────────────────────────────────────────────────
  useEffect(() => {
    doFetch('');
  }, [doFetch]);

  // ── Debounced search ─────────────────────────────────────────────────────
  const search = useCallback((value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      doFetch(value);
    }, DEBOUNCE_MS);
  }, [doFetch]);

  // Cleanup on unmount
  useEffect(() => () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
  }, []);

  return {
    researchers,
    isLoading,
    error,
    query,
    search,
    refetch: () => doFetch(query),
  };
};

export default useResearchers;
