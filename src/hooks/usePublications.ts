import { useState, useCallback } from 'react';
import { api } from '../services/api';
import type { PublicationFilters, PublicationsPaginatedResponse } from '../types';

export const usePublications = () => {
  const [data, setData]           = useState<PublicationsPaginatedResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  const fetchPublications = useCallback(async (filters?: PublicationFilters) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.getPublications(filters);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar publicaciones');
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { data, isLoading, error, fetchPublications };
};

export default usePublications;
