import { useState, useCallback } from 'react';
import { api } from '../services/api';

type SyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface UnifiedSyncResult {
  authorId:          number | null;
  authorName:        string;
  isInstitutional:   boolean;
  totalPublications: number;
  totalCitations:    number;
  platformsWithData: string[];
  extractionSummary: Record<string, { success: boolean; records_count: number; error?: string }>;
}

function parseResult(data: Record<string, unknown>): UnifiedSyncResult {
  const author  = (data.author  as Record<string, unknown>) ?? {};
  const summary = (data.summary as Record<string, unknown>) ?? {};
  return {
    authorId:          (author.id  as number)  ?? null,
    authorName:        (author.name as string) ?? '',
    isInstitutional:   (author.is_institutional as boolean) ?? false,
    totalPublications: (summary.total_publications as number) ?? 0,
    totalCitations:    (summary.total_citations    as number) ?? 0,
    platformsWithData: (summary.platforms_with_data as string[]) ?? [],
    extractionSummary: (summary.extraction_summary  as Record<string, { success: boolean; records_count: number; error?: string }>) ?? {},
  };
}

export const useUnifiedSync = () => {
  const [status, setStatus] = useState<SyncStatus>('idle');
  const [result, setResult] = useState<UnifiedSyncResult | null>(null);
  const [error,  setError]  = useState<string | null>(null);

  /** Sync an existing author by their DB id */
  const sync = useCallback(async (authorId: string | number) => {
    setStatus('loading');
    setError(null);
    setResult(null);
    try {
      const data = await api.getUnifiedProfile({ authorId });
      setResult(parseResult(data));
      setStatus('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error en sincronización');
      setStatus('error');
    }
  }, []);

  /** Create/sync an author by ORCID (creates if institutional and not yet in BD) */
  const syncByOrcid = useCallback(async (orcid: string, reconcile = true) => {
    setStatus('loading');
    setError(null);
    setResult(null);
    try {
      const data = await api.getUnifiedProfile({ orcid, reconcile });
      setResult(parseResult(data));
      setStatus('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error en sincronización');
      setStatus('error');
    }
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setResult(null);
    setError(null);
  }, []);

  return { status, result, error, sync, syncByOrcid, reset };
};

export default useUnifiedSync;
