import { useState } from 'react';
import { api } from '../services/api';
import type { EnrichByDoiResponse } from '../types';

export function useEnrichByDoi() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EnrichByDoiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function enrich(doi: string): Promise<EnrichByDoiResponse | null> {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data: EnrichByDoiResponse = await api.enrichByDoi(doi);
      setResult(data);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al consultar fuentes');
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { enrich, loading, result, error };
}
