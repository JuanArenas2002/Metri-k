import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { QsBroadArea, QsSubject, AsjcCode } from '../types';

/**
 * Hook para cargar y cachear los 3 catálogos de clasificación (QS Broad, QS Subject, ASJC).
 * Los tres se cargan una sola vez con staleTime: Infinity.
 * Devuelve los catálogos completos, loading, y error.
 */
export function useClasificacionQsAsjc() {
  const [broads, setBroads] = useState<QsBroadArea[]>([]);
  const [subjects, setSubjects] = useState<QsSubject[]>([]);
  const [asjcCodes, setAsjcCodes] = useState<AsjcCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchAll = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [broadsData, subjectsData, asjcData] = await Promise.all([
          api.getQsBroadAreas(),
          api.getQsSubjectAreas(),
          api.getAsjcCodes(),
        ]);

        if (isMounted) {
          setBroads(broadsData);
          setSubjects(subjectsData);
          setAsjcCodes(asjcData);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Error al cargar clasificaciones');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchAll();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    broads,
    subjects,
    asjcCodes,
    isLoading,
    error,
  };
}
