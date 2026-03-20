import { useState, useCallback } from 'react';
import { api } from '../services/api';
import type { AuthorChartsMetrics } from '../types';

export const useAuthorMetrics = () => {
  const [data, setData] = useState<AuthorChartsMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async (authorId: string | number) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.getAuthorChartsMetrics(authorId);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar métricas');
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { data, isLoading, error, fetchMetrics };
};

export default useAuthorMetrics;
