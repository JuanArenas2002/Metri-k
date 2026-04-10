import { useCallback } from 'react';

const CACHE_KEY = 'publication-duplicates-cache-v1';

export interface PublicationDuplicatesCache {
  filters: any;
  result: any;
  activeRec?: string;
}

export function usePublicationDuplicatesCache() {
  const saveCache = useCallback((filters: any, result: any, activeRec?: string) => {
    const data: PublicationDuplicatesCache = { filters, result, activeRec };
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
  }, []);

  const loadCache = useCallback((): PublicationDuplicatesCache | null => {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, []);

  const clearCache = useCallback(() => {
    sessionStorage.removeItem(CACHE_KEY);
  }, []);

  return { saveCache, loadCache, clearCache };
}
