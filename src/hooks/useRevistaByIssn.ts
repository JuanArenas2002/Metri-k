import { useState, useCallback, useEffect } from 'react';
import { api } from '../services/api';
import type { RevistaRead } from '../types';

interface UseRevistaByIssnResult {
  data: RevistaRead | null;
  isLoading: boolean;
  error: string | null;
  notFound: boolean;
  refetch: () => void;
}

export const useRevistaByIssn = (issn: string, anio?: number): UseRevistaByIssnResult => {
  const [data, setData]           = useState<RevistaRead | null>(null);
  const [isLoading, setIsLoading] = useState(!!issn);
  const [error, setError]         = useState<string | null>(null);
  const [notFound, setNotFound]   = useState(false);

  const fetchRevista = useCallback(async (targetIssn: string, targetAnio?: number) => {
    if (!targetIssn.trim()) return;
    setIsLoading(true);
    setError(null);
    setNotFound(false);
    setData(null);
    try {
      const result = await api.getRevistaByIssn(targetIssn.trim(), targetAnio);
      setData(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error desconocido';
      if (msg.includes('404')) {
        setNotFound(true);
      } else {
        setError(msg);
      }
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (issn) fetchRevista(issn, anio);
  }, [issn, anio, fetchRevista]);

  return {
    data,
    isLoading,
    error,
    notFound,
    refetch: () => fetchRevista(issn, anio),
  };
};

export default useRevistaByIssn;
