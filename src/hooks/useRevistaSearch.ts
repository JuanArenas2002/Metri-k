import { useState, useEffect, useRef, useCallback } from 'react';
import debounce from 'lodash.debounce';
import { api } from '../services/api';
import type { RevistaSearchItem } from '../types';

const MIN_CHARS = 3;
const DEBOUNCE_MS = 400;

interface UseRevistaSearchResult {
  query: string;
  setQuery: (v: string) => void;
  resultados: RevistaSearchItem[];
  loading: boolean;
  error: string | null;
  seleccionada: RevistaSearchItem | null;
  select: (revista: RevistaSearchItem) => void;
  clearSelection: () => void;
}

export const useRevistaSearch = (): UseRevistaSearchResult => {
  const [query, setQueryState]           = useState('');
  const [resultados, setResultados]      = useState<RevistaSearchItem[]>([]);
  const [loading, setLoading]            = useState(false);
  const [error, setError]                = useState<string | null>(null);
  const [seleccionada, setSeleccionada]  = useState<RevistaSearchItem | null>(null);

  const fetchRef = useRef(
    debounce(async (q: string) => {
      if (q.length < MIN_CHARS) {
        setResultados([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const data = await api.searchRevistas(q);
        const validIssn = (v?: string) => {
          if (!v) return false;
          const t = v.trim();
          return t !== '' && t !== '-' && t.toLowerCase() !== 'n/a';
        };
        const todos: RevistaSearchItem[] = data.resultados ?? [];
        const conIssn = todos.filter(r => validIssn(r.issn_print) || validIssn(r.eissn));
        setResultados(conIssn.length > 0 ? conIssn : todos);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al buscar');
        setResultados([]);
      } finally {
        setLoading(false);
      }
    }, DEBOUNCE_MS)
  );

  useEffect(() => {
    const debounced = fetchRef.current;
    return () => { debounced.cancel(); };
  }, []);

  const setQuery = useCallback((v: string) => {
    setQueryState(v);
    if (v.length < MIN_CHARS) {
      setResultados([]);
      setError(null);
      setSeleccionada(null);
      fetchRef.current.cancel();
      setLoading(false);
    } else {
      setLoading(true);
      fetchRef.current(v);
    }
  }, []);

  const select = useCallback((revista: RevistaSearchItem) => {
    setSeleccionada(revista);
    setQueryState(revista.titulo);
    setResultados([]);
  }, []);

  const clearSelection = useCallback(() => {
    setSeleccionada(null);
    setQueryState('');
    setResultados([]);
    setError(null);
  }, []);

  return { query, setQuery, resultados, loading, error, seleccionada, select, clearSelection };
};

export default useRevistaSearch;
