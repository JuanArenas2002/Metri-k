import { useState, useCallback } from 'react';
import { api } from '../services/api';
import type { PublicationFilters, PublicationRead } from '../types';

export interface PublicationsState {
  items: PublicationRead[];
  total: number;
}

export const usePublications = () => {
  const [data, setData]           = useState<PublicationsState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  const fetchPublications = useCallback(async (filters?: Omit<PublicationFilters, 'page' | 'page_size'>) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.getPublications({ ...filters, page: 1, page_size: 500 });
      setData({ items: result.items, total: result.total });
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
