import { useState, useCallback } from 'react';
import { api } from '../services/api';
import type { AuthorInventoryResponse } from '../types';

interface InventoryFilters {
  year?: number;
  publication_type?: string;
  source?: string;
  institutional_only?: boolean;
}

export const useAuthorInventory = () => {
  const [data, setData] = useState<AuthorInventoryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInventory = useCallback(
    async (authorId: string | number, filters?: InventoryFilters) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await api.getAuthorInventory(authorId, filters);
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar el inventario');
        setData(null);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return { data, isLoading, error, fetchInventory, reset };
};

export default useAuthorInventory;
