import { useState, useCallback, useEffect } from 'react';
import { api } from '../services/api';

/**
 * Author type matching API response
 */
export interface Author {
  id: number;
  name: string;
  normalized_name: string;
  orcid?: string;
  openalex_id?: string;
  scopus_id?: string;
  wos_id?: string;
  cvlac_id?: string;
  is_institutional: boolean;
  pub_count: number;
  created_at: string;
  updated_at: string;
}

interface UseResearchersOptions {
  skip?: number;
  limit?: number;
  search?: string;
}

/**
 * useResearchers Hook
 * Manages researchers/authors list state and data fetching
 * Integrated with API endpoints
 */
export const useResearchers = (options?: UseResearchersOptions) => {
  const [researchers, setResearchers] = useState<Author[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(options?.skip || 0);
  const [limit, setLimit] = useState(options?.limit || 20);

  // Fetch researchers from API
  const fetchResearchers = useCallback(async (fetchOptions?: UseResearchersOptions) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = {
        skip: fetchOptions?.skip ?? skip,
        limit: fetchOptions?.limit ?? limit,
        search: fetchOptions?.search,
      };

      const response = await api.getAuthors(params);

      // Handle both array and paginated response formats
      if (Array.isArray(response)) {
        setResearchers(response);
        setTotal(response.length);
      } else if (response?.data && Array.isArray(response.data)) {
        setResearchers(response.data);
        setTotal(response.total || response.data.length);
      } else if (response?.results && Array.isArray(response.results)) {
        // Handle results key format
        setResearchers(response.results);
        setTotal(response.total || response.count || response.results.length);
      } else if (typeof response === 'object' && response !== null) {
        // Try to find any array in the response
        const arrayKey = Object.keys(response).find(key => Array.isArray(response[key]));
        if (arrayKey) {
          setResearchers(response[arrayKey]);
          setTotal(response.total || response[arrayKey].length);
        } else {
          throw new Error('Could not find array in API response');
        }
      } else {
        throw new Error(`Invalid API response format: ${typeof response}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch researchers');
      console.error('Error fetching researchers:', err);
      setResearchers([]);
    } finally {
      setIsLoading(false);
    }
  }, [skip, limit]);

  // Auto-fetch on mount or when options change
  useEffect(() => {
    fetchResearchers(options);
  }, []);

  // Search researchers
  const search = useCallback((query: string) => {
    setSkip(0);
    fetchResearchers({ skip: 0, limit, search: query });
  }, [limit, fetchResearchers]);

  // Pagination handlers
  const nextPage = useCallback(() => {
    const newSkip = skip + limit;
    setSkip(newSkip);
    fetchResearchers({ skip: newSkip, limit });
  }, [skip, limit, fetchResearchers]);

  const prevPage = useCallback(() => {
    const newSkip = Math.max(0, skip - limit);
    setSkip(newSkip);
    fetchResearchers({ skip: newSkip, limit });
  }, [skip, limit, fetchResearchers]);

  return {
    researchers,
    isLoading,
    error,
    total,
    skip,
    limit,
    setLimit,
    search,
    fetchResearchers,
    nextPage,
    prevPage,
  };
};

export default useResearchers;
