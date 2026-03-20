import { useState, useCallback } from 'react';
import api from '../services/api';
import type { ScopusAnalysisResponse } from '../types';

/**
 * useAuthorChartsAnalysis Hook
 * Manages author Scopus analysis data for charts
 * Handles publications by year, citations, and detailed statistics
 */
export const useAuthorChartsAnalysis = () => {
  const [analysisData, setAnalysisData] = useState<ScopusAnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch Scopus analysis data for a specific author
   * @param authorId - Author ID (required)
   * @param yearFrom - Optional starting year filter
   * @param yearTo - Optional ending year filter
   * @param campo - Optional disciplinary field
   */
  const fetchAuthorAnalysis = useCallback(
    async (authorId: string | number, yearFrom?: number, yearTo?: number, campo?: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await api.getAuthorChartsAnalysis(authorId, yearFrom, yearTo, campo);
        setAnalysisData(response);
        return response;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch author analysis';
        setError(errorMessage);
        console.error('Error fetching author charts analysis:', err);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /**
   * Reset analysis data
   */
  const resetAnalysis = useCallback(() => {
    setAnalysisData(null);
    setError(null);
  }, []);

  return {
    analysisData,
    isLoading,
    error,
    fetchAuthorAnalysis,
    resetAnalysis,
  };
};
