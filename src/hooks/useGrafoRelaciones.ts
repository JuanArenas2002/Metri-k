import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { api } from '../services/api';
import type { GrafoResponse } from '../types/grafo';

export interface GrafoFoco {
  institucionId?: number;
  grupoId?: number;
}

/**
 * useGrafoRelaciones
 * Carga el grafo institución–grupo desde GET /gruplac/grafo.
 * `foco.institucionId` o `foco.grupoId` centran el grafo (refetch al cambiar).
 * Cancela peticiones en vuelo al cambiar de foco o desmontar.
 */
export function useGrafoRelaciones(foco?: GrafoFoco) {
  const institucionId = foco?.institucionId;
  const grupoId = foco?.grupoId;

  const [data, setData] = useState<GrafoResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const doFetch = useCallback(async (f: GrafoFoco) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);
    try {
      const res = await api.getGrupalcGrafo(f, controller.signal);
      setData({
        nodos: Array.isArray(res?.nodos) ? res.nodos : [],
        aristas: Array.isArray(res?.aristas) ? res.aristas : [],
      });
    } catch (err) {
      if (axios.isCancel(err) || (err as { name?: string })?.name === 'CanceledError') return;
      setError(err instanceof Error ? err.message : 'Error al cargar el grafo de relaciones');
      setData(null);
    } finally {
      if (abortRef.current === controller) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    doFetch({ institucionId, grupoId });
    return () => abortRef.current?.abort();
  }, [institucionId, grupoId, doFetch]);

  return {
    data,
    isLoading,
    error,
    refetch: () => doFetch({ institucionId, grupoId }),
  };
}

export default useGrafoRelaciones;
